// src/modules/contributions/services/contributionService.ts

import {
  doc,
  setDoc,
  getDocs,
  updateDoc,
  query,
  orderBy,
  limit,
  where,
  Timestamp,
  writeBatch,
  runTransaction,
  getDoc,
  increment
} from 'firebase/firestore';
import { db } from '../../../services/firebase/firebase';
import { collections } from '../../../services/firebase/firebaseCollections';
import type {
  FeeTransaction,
  FeePaymentRequest,
} from '../../../types';
import {
  sortMonths,
  generateReceiptId,
} from '../../../utils/calculations/contributionCalculator';
import { bankTransactionService } from '../../bank-transactions';
import type { CreateBankTransactionRequest } from '../../../types/bankTransactions';

export { memberDueService } from './memberDueService';
export { summaryService } from './summaryService';

export const feesService = {
  async addFeePayment(
    request: FeePaymentRequest & {
      receiptId?: string;
      receiptFooter?: string;
      receiptPrefix?: string;
      enteredById?: string;
      enteredByName?: string;
      enteredByMemberId?: string;
      collectionStatus?: string;
      bankAccountId?: string;
      bankAccountName?: string;
      bankName?: string;
      bankReference?: string;
      collectorId?: string;
      collectorName?: string;
      collectorMemberId?: string;
      depositDate?: string;
      depositorName?: string;
      depositorId?: string;
      paymentDate?: string;
    }
  ): Promise<{ receiptId: string; transactionId: string; bankTransactionId?: string }> {
    try {
      const receiptPrefix = request.receiptPrefix || 'RCPT-';
      const finalReceiptId = request.receiptId || generateReceiptId(receiptPrefix);
      const now = Timestamp.now();
      const createdAt = now.toDate();
      const paymentDate = request.paymentDate ? new Date(request.paymentDate) : createdAt;
      const depositDate = request.depositDate ? new Date(request.depositDate) : null;

      const sortedMonths = sortMonths(request.months) as typeof request.months;

      // Duplicate check
      const transactionsRef = collections.contributions();
      const existingQuery = query(
        transactionsRef,
        where('memberId', '==', request.memberId),
        where('status', '==', 'paid')
      );
      const existingSnapshot = await getDocs(existingQuery);
      
      const existingPaidMonths: { month: string; year: number }[] = [];
      existingSnapshot.forEach(doc => {
        const data = doc.data();
        if (data.paidMonthsDetails && Array.isArray(data.paidMonthsDetails)) {
          existingPaidMonths.push(...data.paidMonthsDetails);
        }
      });

      const existingSet = new Set(
        existingPaidMonths.map(m => `${m.month}-${m.year}`)
      );
      const duplicates = sortedMonths.filter(m =>
        existingSet.has(`${m.month}-${m.year}`)
      );

      if (duplicates.length > 0) {
        const monthsList = duplicates
          .map(m => `${m.month} ${m.year}`)
          .join(', ');
        throw new Error(`এই মাসগুলো ইতিমধ্যে জমা আছে: ${monthsList}`);
      }

      const firstMonth = sortedMonths[0];
      const lastMonth = sortedMonths[sortedMonths.length - 1];
      const transactionRef = doc(transactionsRef);

      const paymentPeriod = sortedMonths.length === 1
        ? `${firstMonth.month} ${firstMonth.year}`
        : `${firstMonth.month} ${firstMonth.year} - ${lastMonth.month} ${lastMonth.year}`;

      // ============================================
      // 📦 CONTRIBUTION TRANSACTION (Business Logic)
      // ============================================
      const transactionData = {
        amount: request.totalAmount,
        feeAmount: request.totalAmount,
        balanceDue: 0,
        collectionStatus: request.collectionStatus || 'collected',
        status: 'paid',
        payType: request.paymentType,
        feeType: sortedMonths.length > 1 ? 'multiple' : 'monthly',
        isAdvancePayment: false,
        isPartialPayment: false,
        remarks: request.remarks || null,
        createdAt,
        updatedAt: null,
        paymentDate,
        paymentPeriod,
        receiptId: finalReceiptId,
        receiptFooter: request.receiptFooter || '',
        referenceNo: request.referenceNo || null,
        transferReference: null,
        memberId: request.memberId,
        memberName: request.memberName,
        memberShare: request.memberShare || 0,
        collectorId: request.collectorId || null,
        collectorMemberId: request.collectorMemberId || null,
        collectorName: request.collectorName || null,
        enteredById: request.enteredById || 'system',
        enteredByMemberId: request.enteredByMemberId || 'SYS',
        enteredByName: request.enteredByName || 'System',
        paymentMethod: request.paymentType,
        paymentReferenceNo: request.referenceNo || null,
        depositBankName: request.bankName || null,
        depositBankAccountId: request.bankAccountId || null,
        depositBankAccountName: request.bankAccountName || null,
        depositDate: depositDate,
        depositorName: request.depositorName || null,
        depositorId: request.depositorId || null,
        depositReference: request.bankReference || null,
        depositStatus: request.collectionStatus === 'deposited' ? 'deposited' : 'pending',
        feeMonthFrom: firstMonth.month,
        feeMonthTo: lastMonth.month,
        feeYearFrom: firstMonth.year,
        feeYearTo: lastMonth.year,
        month: `${firstMonth.month} ${firstMonth.year}`,
        monthsPaid: sortedMonths.length,
        paidMonths: sortedMonths.map(m => m.month),
        paidYears: [...new Set(sortedMonths.map(m => m.year))],
        paidMonthsDetails: sortedMonths,
        advanceMonths: [],
        linkedBankTransactionId: null,
      };

      // Atomic: month locks + contribution + member totals (all or nothing)
      const locks = sortedMonths.map(m => doc(db, 'fee_month_locks', `${request.memberId}_${m.year}_${m.month}`));
      await runTransaction(db, async (tx) => {
        for (const lock of locks) {
          if ((await tx.get(lock)).exists()) throw new Error('One of these months is already paid.');
        }
        locks.forEach(lock => tx.set(lock, { contributionId: transactionRef.id }));
        tx.set(transactionRef, transactionData);
        tx.update(collections.member(request.memberId), {
          'financials.totalFeesPaid': increment(request.totalAmount),
          'financials.lastFeePaidMonth': lastMonth.month,
          'financials.lastFeePaidYear': lastMonth.year,
          'financials.lastFeeReceiptId': finalReceiptId,
          updatedAt: createdAt,
        });
      });

      // ============================================
      // 🏦 BANK TRANSACTION (Simplified with holdingType)
      // ============================================
      
      let bankTransactionId: string | undefined;

      // Determine holdingType based on where money is
      // If deposited to somity bank directly → 'somity_bank'
      // Otherwise (cash/mobile/collector bank) → 'collector'
      const holdingType = (request.collectionStatus === 'deposited' && request.bankAccountId) 
        ? 'somity_bank' 
        : 'collector';
      
      // Determine destination type
      let destinationType: 'somity_bank' | 'collector_cash' | 'collector_bank' | 'mobile_wallet' | 'member_account' | 'expense_payment' = 'collector_cash';
      let handlerType: 'collector' | 'cashier' | 'member' | 'admin' = 'cashier';
      let handlerId = request.enteredById || 'system';
      let handlerName = request.enteredByName || 'System';
      let destinationBankAccountId: string | undefined = undefined;

      if (request.collectorId && request.collectorName) {
        handlerType = 'collector';
        handlerId = request.collectorId;
        handlerName = request.collectorName;
      }

      if (request.collectionStatus === 'deposited' && request.bankAccountId) {
        destinationType = 'somity_bank';
        destinationBankAccountId = request.bankAccountId;
      } else if (request.paymentType === 'cash') {
        destinationType = 'collector_cash';
      } else if (['bikash', 'nogod', 'rocket'].includes(request.paymentType)) {
        destinationType = 'mobile_wallet';
      } else if (request.paymentType === 'bank' && request.collectionStatus === 'collected') {
        destinationType = 'collector_bank';
        destinationBankAccountId = request.bankAccountId;
      }

      // Separate references
      const paymentReference = request.referenceNo || undefined;
      const depositReference = request.bankReference || (request.collectionStatus === 'deposited' ? request.referenceNo : undefined);

      const createBankTxRequest: CreateBankTransactionRequest = {
        transactionType: 'contribution',
        direction: 'in',
        sourceCollection: 'contributions',
        sourceId: transactionRef.id,
        sourceReceiptId: finalReceiptId,
        amount: request.totalAmount,
        paymentMethod: request.paymentType as any,
        paymentReference: paymentReference,
        depositReference: depositReference,
        paymentDate: paymentDate,
        handlerId: handlerId,
        handlerName: handlerName,
        handlerType: handlerType,
        holdingType: holdingType,                    // ✅ KEY FIELD
        destinationType: destinationType,
        memberId: request.memberId,
        memberName: request.memberName,
        remarks: request.remarks,
      };

      if (destinationBankAccountId) {
        createBankTxRequest.destinationBankAccountId = destinationBankAccountId;
      }

      // The payment is already saved; a bank-ledger failure is flagged, not re-thrown
      try {
        bankTransactionId = await bankTransactionService.createBankTransaction(createBankTxRequest);
        await updateDoc(transactionRef, { linkedBankTransactionId: bankTransactionId });
      } catch (e) {
        console.error('Bank transaction failed:', e);
        await updateDoc(transactionRef, { bankSyncFailed: true });
      }

      console.log(`✅ Fee payment recorded: ${finalReceiptId} for ${request.memberName}`);
      console.log(`✅ Bank transaction recorded: ${bankTransactionId} (holdingType: ${holdingType})`);
      
      return { 
        receiptId: finalReceiptId, 
        transactionId: transactionRef.id,
        bankTransactionId 
      };
    } catch (error) {
      console.error('Error adding fee payment:', error);
      throw error;
    }
  },

  async getAllTransactions(limitCount: number = 100): Promise<FeeTransaction[]> {
    try {
      const transactionsRef = collections.contributions();
      const q = query(transactionsRef, orderBy('createdAt', 'desc'), limit(limitCount));
      const snapshot = await getDocs(q);
      const transactions: FeeTransaction[] = [];

      snapshot.forEach(doc => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate?.() || data.createdAt;
        const paymentDate = data.paymentDate?.toDate?.() || data.paymentDate;
        const updatedAt = data.updatedAt?.toDate?.() || data.updatedAt;
        const depositDate = data.depositDate?.toDate?.() || data.depositDate;

        transactions.push({
          id: doc.id,
          ...data,
          createdAt,
          paymentDate,
          updatedAt,
          depositDate,
        } as FeeTransaction);
      });

      return transactions;
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  },

  async getTransactionByReceiptId(receiptId: string): Promise<FeeTransaction | null> {
    try {
      const transactionsRef = collections.contributions();
      const q = query(transactionsRef, where('receiptId', '==', receiptId), limit(1));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return null;
      }
      
      const doc = snapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        paymentDate: data.paymentDate?.toDate?.() || data.paymentDate,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
        depositDate: data.depositDate?.toDate?.() || data.depositDate,
      } as FeeTransaction;
    } catch (error) {
      console.error('Error getting transaction by receipt ID:', error);
      return null;
    }
  },

  async deleteTransaction(transactionId: string, memberId: string, amount: number): Promise<void> {
    try {
      const batch = writeBatch(db);
      const transactionRef = collections.contribution(transactionId);
      
      const snap = await getDoc(transactionRef);
      if (!snap.exists()) throw new Error('Transaction not found.');
      const data: any = snap.data();

      if (data.linkedBankTransactionId) {
        await bankTransactionService.reverseBankTransaction(data.linkedBankTransactionId, 'system', 'Contribution deleted');
        // so a retry never reverses twice
        await updateDoc(transactionRef, { linkedBankTransactionId: null });
      }

      batch.delete(transactionRef);
      (data.paidMonthsDetails || []).forEach((m: { month: string; year: number }) =>
        batch.delete(doc(db, 'fee_month_locks', `${memberId}_${m.year}_${m.month}`)));

      const memberRef = collections.member(memberId);
      batch.update(memberRef, {
        'financials.totalFeesPaid': increment(-amount),
        updatedAt: new Date(),
      });

      await batch.commit();
      console.log(`✅ Transaction ${transactionId} deleted`);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  async updateTransaction(
    transactionId: string,
    updates: {
      remarks?: string;
      referenceNo?: string;
      collectionStatus?: string;
      depositBankName?: string;
      depositReference?: string;
      depositorName?: string;
    }
  ): Promise<void> {
    try {
      const transactionRef = collections.contribution(transactionId);
      await updateDoc(transactionRef, {
        ...updates,
        updatedAt: new Date(),
      });
      console.log(`✅ Transaction ${transactionId} updated`);
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  },
};

export const feeTransactionService = {
  getAllTransactions: feesService.getAllTransactions,
  getTransactionByReceiptId: feesService.getTransactionByReceiptId,
  addTransaction: feesService.addFeePayment,
};

export default feesService;