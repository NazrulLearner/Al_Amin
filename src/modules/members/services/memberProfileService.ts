// src/modules/members/services/memberProfileService.ts
//
// ✅ REAL — member profile এর সব data Firestore থেকে (doc ID = memberId, যেমন AM001)
//
// Source:
//   members/{memberId}      -> personal, membership, financials
//   contributions (memberId)-> fee/receipt history
//   feeClaims (memberId)    -> pending/rejected দাবি
//   fee snapshot            -> claimService.getFeeSnapshot (বকব্যা)
//
// ⚠️ loan কিস্তি তালিকা, investment, ledger, document, activity log — এগুলোর Firestore collection এখনো
//    এই service এ যুক্ত নাই, তাই খালি array ফেরত যায় (UI তে "নেই" দেখায়)। collection বানালে এখানতয.map করুন।

import { getDoc, getDocs, query, where } from 'firebase/firestore';
import { collections } from '../../../services/firebase/firebaseCollections';
import { claimService } from '../../contributions/services/claimService';
import type { FeeClaim } from '../../contributions/types/claims';
import type {
  FeePayment, FinancingItem, MemberProfileFullData, OverviewTransaction, PendingClaim, SavingsShareItem,
} from '../types/profile';

const GENDER_BN: Record<string, string> = { male: 'পুরুষ', female: 'মহিলা', other: 'অন্যান্য' };
const GENDER_LABEL: Record<string, string> = { male: '♂ পুরুষ', female: '♀ মহিলা', other: '⚥ অন্যান্য' };

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v?.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const iso = (v: any): string => toDate(v)?.toISOString().split('T')[0] ?? '';
const isodate = (v: any): string => {
  if (!v) return '';
  // Firestore timestamp or ISO string
  const d = toDate(v);
  return d ? d.toISOString() : String(v);
};

export class MemberNotFoundError extends Error {
  constructor(id: string) { super(`সদস্য পাওয়া যায়নি (${id})`); }
}

export const getMemberProfileData = async (memberId: string): Promise<MemberProfileFullData> => {
  const memberSnap = await getDoc(collections.member(memberId));
  if (!memberSnap.exists()) throw new MemberNotFoundError(memberId);
  const m: any = memberSnap.data();

  const [txSnap, claims, snapshot, loansSnap] = await Promise.all([
    getDocs(query(collections.contributions(), where('memberId', '==', memberId))),
    claimService.listMemberClaims(memberId),
    claimService.getFeeSnapshot(memberId),
    getDocs(query(collections.loans(), where('memberId', '==', memberId))).catch(() => null),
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
      type: `মাসিক ফি (দাবি) · ${c.months.map((x: any) => x.month).join(', ')}`,
      amount: c.totalAmount,
      date: c.paymentDate,
      status: 'pending',
      account: c.method,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const shareCount: number = m.membership?.shareCount || 0;
  const shareCapital: number = m.membership?.totalShareValue || 0;
  const totalFeesPaid: number = m.financials?.totalFeesPaid || 0;

  // loans collection → financing items (real data; collection না থাকলে empty)
  const financing: import('../types/profile').FinancingItem[] = (loansSnap?.docs || [])
    .map((d) => ({ docId: d.id, ...(d.data() as any) }))
    .filter((l) => l.status === 'active' || l.status === 'completed')
    .map((l) => {
      const schedule: any[] = l.installmentSchedule || [];
      const totalPaid = l.paidAmount || 0;
      return {
        loanId: l.loanId || l.docId,
        productType: l.loanType || 'murabaha',
        sanctionedAmount: l.amount || 0,
        disbursedAmount: l.amount || 0,
        totalPaid,
        remainingBalance: l.dueAmount || 0,
        monthlyInstallment: l.installmentAmount || l.monthlyInstallment || 0,
        totalInstallments: l.totalInstallments || schedule.length,
        paidInstallments: l.paidInstallments || 0,
        sanctionDate: iso(l.approvedAt || l.loanApplicationDate || l.createdAt),
        status: l.status === 'active' ? 'active' : 'completed',
        installments: schedule.map((s: any, i: number) => ({
          installmentNo: i + 1,
          dueDate: iso(s.dueDate),
          amount: s.amount || 0,
          status: i < (l.paidInstallments || 0) ? 'paid' : 'due',
        })),
      };
    });

  const activeLoans = financing.filter((l) => l.status === 'active');
  const loanBalanceReal = activeLoans.reduce((s, l) => s + l.remainingBalance, 0);

  return {
    memberId: m.memberId || memberId,
    lastUpdated: (toDate(m.updatedAt) ?? new Date()).toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' }),
    kpis: {
      dueAmount: snapshot.dueAmount,
      contributionBalance: totalFeesPaid + shareCapital,
      // loans collection-এ real balance পাওয়া গেলে সেটাই, নাহলে member doc-এর mirror value
      loanBalance: activeLoans.length > 0 ? loanBalanceReal : (m.financials?.currentLoanBalance || 0),
      investmentRoi: 0,
    },
    recentTransactions,
    personal: {
      /* A. Basic Personal Information */
      memberId: m.memberId || memberId,
      fullName: m.fullName || '',
      fullNameEn: m.fullNameEn || '',
      firstName: m.firstName || '',
      middleName: m.middleName || '',
      lastName: m.lastName || '',
      dob: iso(m.dateOfBirth),
      gender: GENDER_BN[m.gender] || m.gender || '',
      bloodGroup: m.bloodGroup || '',
      occupation: m.occupation || '',
      nidNumber: m.nidNumber || '',
      photoUrl: m.photoUrl || undefined,

      /* B. Contact Information */
      phone: m.phone || '',
      alternatePhone: m.alternatePhone || '',
      email: m.email || '',

      /* C. Family Information */
      fatherName: m.fatherName || '',
      motherName: m.motherName || '',
      spouseName: m.spouseName || '',

      /* D. Nominee Information */
      nomineeName: m.nominee?.name || '',
      nomineeRelation: m.nominee?.relation || '',
      nomineeNid: m.nominee?.nid || '',
      nomineePhone: m.nominee?.phone || '',
      nomineeAddress: m.nominee?.address || '',
      nomineeDob: iso(m.nominee?.dateOfBirth),
      nomineePhotoUrl: m.nominee?.photoUrl || undefined,
      nomineeShare: m.nominee?.share || undefined,

      /* E. Address Information */
      presentAddress: m.address?.presentAddress || '',
      permanentAddress: m.address?.permanentAddress || m.address?.presentAddress || '',
      addressCountry: m.address?.country || '',
      addressDivision: m.address?.division || '',
      addressDistrict: m.address?.district || '',
      addressUpazila: m.address?.upazila || '',
      addressUnion: m.address?.union || '',
      addressVillage: m.address?.village || '',
      addressSameAsPresent: m.address?.sameAsPresent || false,

      /* F. Membership Information */
      joinDate: iso(m.membership?.dateOfJoin),
      membershipType: m.membership?.membershipType || 'regular',
      position: m.membership?.position || '',
      role: m.membership?.role || m.role || 'member',
      status: m.membership?.status || 'active',
      referenceMemberId: m.referenceMemberId || '',
      shareCount: shareCount,
      perShareFee: m.membership?.perShareFee || undefined,
      monthlyFee: m.membership?.monthlyFee || snapshot.monthlyFee || 0,
      totalShareValue: shareCapital,

      /* G. Financial Information */
      totalSavings: m.financials?.totalSavings || undefined,
      activeLoanBalance: m.financials?.activeLoanBalance || undefined,
      currentLoanBalance: m.financials?.currentLoanBalance || undefined,
      dueAmount: m.financials?.dueAmount || undefined,
      monthlyDueAmount: m.financials?.monthlyDueAmount || undefined,
      totalFeesPaid: totalFeesPaid,
      totalLoanPaid: m.financials?.totalLoanPaid || undefined,
      totalPendingAmount: m.financials?.totalPendingAmount || undefined,
      totalPendingMonths: m.financials?.totalPendingMonths || undefined,
      isLoanActive: activeLoans.length > 0 ? true : (m.financials?.isLoanActive || false),
      lastLoanAmount: m.financials?.lastLoanAmount || undefined,
      lastLoanDate: iso(m.financials?.lastLoanDate),
      lastFeePaidMonth: m.financials?.lastFeePaidMonth || undefined,
      lastFeePaidYear: m.financials?.lastFeePaidYear || undefined,
      lastFeeReceiptId: m.financials?.lastFeeReceiptId || undefined,

      /* H. Verification Information */
      verificationStatus: m.verification?.status || 'unverified',
      verifiedAt: isodate(m.verification?.verifiedAt),
      verifiedBy: m.verification?.verifiedBy || '',

      /* I. System Information */
      uid: m.uid || undefined,
      createdAt: isodate(m.metadata?.createdAt || m.createdAt),
      createdBy: m.metadata?.createdBy || m.createdBy || '',
      updatedAt: isodate(m.metadata?.updatedAt || m.updatedAt),
      updatedBy: m.metadata?.updatedBy || '',
      deletedAt: isodate(m.metadata?.deletedAt),
      deletedBy: m.metadata?.deletedBy || '',
      isDeleted: m.metadata?.isDeleted || false,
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
    claims,
    fees,
    financing,
    investments: [],
    accountsLedger: { chartSummary: [], ledgerEntries: [] },
    documents: [],
    activities: [],
  };
};

export default getMemberProfileData;
