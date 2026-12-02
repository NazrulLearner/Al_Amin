// src/modules/members/services/memberProfileService.ts
//
// ✅ REAL — member profile এর সব data Firestore থেকে (doc ID = memberId, যেমন AM001)
//
// Source:
//   members/{memberId}      -> personal, membership, financials
//   contributions (memberId)-> fee/receipt history
//   feeClaims (memberId)    -> pending/rejected দাবি
//   fee snapshot            -> claimService.getFeeSnapshot (বকেয়া)
//
// ⚠️ loan কিস্তি তালিকা, investment, ledger, document, activity log — এগুলোর Firestore collection এখনো
//    এই service এ যুক্ত নেই, তাই খালি array ফেরত যায় (UI তে "নেই" দেখায়)। collection বানালে এখানে map করুন।

import { getDoc, getDocs, query, where } from 'firebase/firestore';
import { collections } from '../../../services/firebase/firebaseCollections';
import { claimService } from '../../contributions/services/claimService';
import type {
  FeePayment, MemberProfileFullData, OverviewTransaction, PendingClaim, SavingsShareItem,
} from '../types/profile';

const GENDER_BN: Record<string, string> = { male: 'পুরুষ', female: 'মহিলা', other: 'অন্যান্য' };

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v?.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const iso = (v: any): string => toDate(v)?.toISOString().split('T')[0] ?? '';

export class MemberNotFoundError extends Error {
  constructor(id: string) { super(`সদস্য পাওয়া যায়নি (${id})`); }
}

export const getMemberProfileData = async (memberId: string): Promise<MemberProfileFullData> => {
  const memberSnap = await getDoc(collections.member(memberId));
  if (!memberSnap.exists()) throw new MemberNotFoundError(memberId);
  const m: any = memberSnap.data();

  const [txSnap, claims, snapshot] = await Promise.all([
    // শুধু একটি where → composite index লাগে না; sort নিচে client এ
    getDocs(query(collections.contributions(), where('memberId', '==', memberId))),
    claimService.listMemberClaims(memberId),
    claimService.getFeeSnapshot(memberId),
  ]);

  const txs = txSnap.docs
    .map((d) => ({ docId: d.id, ...(d.data() as any) }))
    .filter((t) => t.status === 'paid')
    .sort((a, b) => (toDate(b.paymentDate)?.getTime() ?? 0) - (toDate(a.paymentDate)?.getTime() ?? 0));

  const history: SavingsShareItem[] = txs.map((t) => ({
    id: t.docId,
    date: iso(t.paymentDate),
    receiptId: t.receiptId || '',
    monthYear: t.paymentPeriod || t.month || '',
    shareAmount: 0,
    monthlySavings: t.amount || 0,
    totalPaid: t.amount || 0,
    paymentMethod: t.payType || t.paymentMethod || '',
    collectorName: t.collectorName || t.enteredByName || '',
    status: 'confirmed',
  }));

  const fees: FeePayment[] = txs.map((t) => ({
    id: t.docId,
    receiptNo: t.receiptId || '',
    feeType: t.feeType === 'multiple' ? 'একাধিক মাসের ফি' : 'মাসিক ফি',
    period: t.paymentPeriod || '',
    amount: t.amount || 0,
    paymentDate: iso(t.paymentDate),
    method: t.payType || '',
    status: 'approved',
    verifiedBy: t.enteredByName || undefined,
  }));

  const pendingClaims: PendingClaim[] = claims
    .filter((c) => c.status === 'pending' || c.status === 'rejected')
    .map((c) => ({
      claimId: c.claimId,
      date: c.paymentDate,
      amount: c.totalAmount,
      paymentMethod: c.method,
      transactionRef: c.transactionRef || '',
      bankName: c.bankName || '',
      note: c.note || c.rejectReason || '',
      status: c.status === 'pending' ? 'pending_review' : 'rejected',
    }));

  const recentTransactions: OverviewTransaction[] = [
    ...txs.map((t): OverviewTransaction => ({
      id: t.receiptId || t.docId,
      type: `মাসিক ফি · ${t.paymentPeriod || ''}`,
      amount: t.amount || 0,
      date: iso(t.paymentDate),
      status: 'paid',
      account: t.payType || '',
    })),
    ...claims.filter((c) => c.status === 'pending').map((c): OverviewTransaction => ({
      id: c.claimId,
      type: `মাসিক ফি (দাবি) · ${c.months.map((x) => x.month).join(', ')}`,
      amount: c.totalAmount,
      date: c.paymentDate,
      status: 'pending',
      account: c.method,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const shareCount: number = m.membership?.shareCount || 0;
  const shareCapital: number = m.membership?.totalShareValue || 0;
  const totalFeesPaid: number = m.financials?.totalFeesPaid || 0;

  return {
    memberId: m.memberId || memberId,
    lastUpdated: (toDate(m.updatedAt) ?? new Date()).toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' }),
    kpis: {
      dueAmount: snapshot.dueAmount,
      contributionBalance: totalFeesPaid + shareCapital, // ফি + শেয়ার মূলধন
      loanBalance: m.financials?.currentLoanBalance || 0,
      investmentRoi: 0,
    },
    recentTransactions,
    personal: {
      memberId: m.memberId || memberId,
      fullName: m.fullName || '',
      fullNameEn: '',
      nidNumber: m.nidNumber || '',
      phone: m.phone || '',
      alternatePhone: m.alternatePhone || '',
      email: m.email || '',
      dateOfBirth: m.dateOfBirth || '',
      gender: GENDER_BN[m.gender] || m.gender || '',
      bloodGroup: m.bloodGroup || '',
      occupation: m.occupation || '',
      fatherName: m.fatherName || '',
      motherName: m.motherName || '',
      spouseName: m.spouseName || '',
      presentAddress: m.address?.presentAddress || '',
      permanentAddress: m.address?.permanentAddress || '',
      joinDate: m.membership?.dateOfJoin || '',
      membershipType: m.membership?.membershipType || 'regular',
      position: m.membership?.position || '',
      status: m.membership?.status || 'active',
      role: m.membership?.role || m.role || 'member',
      nomineeName: m.nominee?.name || '',
      nomineeRelation: m.nominee?.relation || '',
      nomineeNid: m.nominee?.nid || '',
      photoUrl: m.photoUrl || undefined,
    },
    savings: {
      totalShares: shareCount,
      shareValue: shareCount ? Math.round(shareCapital / shareCount) : 0,
      totalShareCapital: shareCapital,
      totalSavingsBalance: totalFeesPaid,
      monthsUpToDate: txs.reduce((s, t) => s + (t.monthsPaid || 0), 0),
      history,
      pendingClaims,
    },
    fees,
    financing: [],
    investments: [],
    accountsLedger: { chartSummary: [], ledgerEntries: [] },
    documents: [],
    activities: [],
  };
};

export default getMemberProfileData;
