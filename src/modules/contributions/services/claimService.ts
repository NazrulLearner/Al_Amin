// src/modules/contributions/services/claimService.ts
//
// ✅ REAL (Firestore). Collection: `fee_claims` — doc ID = claimId (যেমন CL-2026-001)
//    counter: `counters/feeClaims-<year>` (runTransaction এ sequential claimId)
//
// • বকেয়া/পরিশোধিত মাস -> memberDueService.getMemberFeeStatus() (Contribution Entry এর হিসাবের সাথে হুবহু এক)
// • approve -> feesService.addFeePayment(toFeePaymentRequest(claim)) → receipt/bank-transaction/financials সব auto
// • proof ছবি এখনো Storage এ যায় না (proofName শুধু নাম) — পরে Storage যোগ করুন
// ⚠️ Firestore rules: firestore.rules.snippet.txt দেখুন (member নিজের claim 'pending' দিয়ে create; approve শুধু admin)

import {
  collection, doc, getDoc, getDocs, query, runTransaction, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { db } from '../../../services/firebase/firebase';
import { collections } from '../../../services/firebase/firebaseCollections';
import { MONTHS, MONTHS_BN, parseFiscalYearStart } from '../../../utils/calculations/contributionCalculator';
import type { FeePaymentRequest } from '../../../types';
import type {
  ClaimableMonth, ClaimListFilter, ClaimStats, FeeClaim, FeeSnapshot, FeeStripItem, NewFeeClaimInput,
} from '../types/claims';
import { monthKey, shiftMonth } from '../utils/claimHelpers';
import { memberDueService } from './memberDueService';
import { feesService } from './contributionService';

const claimsCol = () => collections.feeClaims();
const claimDoc = (claimId: string) => collections.feeClaim(claimId);

/** Firestore undefined সহ্য করে না */
const clean = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
const byNewest = (a: FeeClaim, b: FeeClaim) => b.createdAt.localeCompare(a.createdAt);

const readClaims = async (constraints: Parameters<typeof where>[0][] = [], values: unknown[] = []): Promise<FeeClaim[]> => {
  const q = constraints.length
    ? query(claimsCol(), ...constraints.map((f, i) => where(f, '==', values[i])))
    : query(claimsCol());
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as FeeClaim);
};

/** Somity র ফি শুরুর মাস (Contribution Entry এর মতো) */
const getSomityStart = async () => {
  try {
    const snap = await getDoc(collections.somitySettings());
    const data: any = snap.exists() ? snap.data() : null;
    return parseFiscalYearStart(data?.financial?.fiscalYearStart || 'July-2021');
  } catch {
    return parseFiscalYearStart('July-2021');
  }
};

const nextClaimId = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const ref = doc(db, 'counters', `feeClaims-${year}`);
  const n = await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const next = (snap.exists() ? (snap.data().value as number) : 0) + 1;
    tx.set(ref, { value: next });
    return next;
  });
  return `CL-${year}-${String(n).padStart(3, '0')}`;
};

type YM = { month: string; year: number };
/** MONTHS literal-union tuple; তাই string নিয়ে indexOf করতে widen করা হয় */
const monthIdx = (name: string): number => (MONTHS as readonly string[]).indexOf(name);
const keyOf = (m: YM) => monthKey(m.year, monthIdx(m.month));

export const claimService = {
  async getMemberFeeInfo(memberId: string): Promise<{ memberName: string; monthlyFee: number }> {
    const [snap, monthlyFee] = await Promise.all([
      getDoc(collections.member(memberId)),
      memberDueService.getMemberMonthlyFee(memberId),
    ]);
    const data: any = snap.exists() ? snap.data() : null;
    return { memberName: data?.fullName || '', monthlyFee };
  },

  async listMemberClaims(memberId: string): Promise<FeeClaim[]> {
    return (await readClaims(['memberId'], [memberId])).sort(byNewest);
  },

  /** Admin/staff view — সব member */
  async listClaims(filter: ClaimListFilter = {}): Promise<FeeClaim[]> {
    const constraints: Parameters<typeof where>[0][] = [];
    const values: unknown[] = [];
    if (filter.status) { constraints.push('status'); values.push(filter.status); }
    if (filter.collectorName) { constraints.push('collectorName'); values.push(filter.collectorName); }
    const list = constraints.length ? await readClaims(constraints, values) : await readClaims();
    return list.sort(byNewest);
  },

  /**
   * কোন মাসগুলোর জন্য claim করা যাবে:
   *  • বকেয়া মাস (somity শুরু থেকে এখন পর্যন্ত, যেগুলো পরিশোধিত নয়)
   *  • পরের ২ মাস অগ্রিম
   *  • pending claim থাকলে kind = 'claimed'
   */
  async getClaimableMonths(memberId: string, monthlyFee?: number): Promise<ClaimableMonth[]> {
    const { startMonth, startYear } = await getSomityStart();
    const [status, claims] = await Promise.all([
      memberDueService.getMemberFeeStatus(memberId, startMonth, startYear),
      readClaims(['memberId'], [memberId]),
    ]);
    const fee = monthlyFee ?? status.monthlyFee;

    const paid = new Set(status.paidMonths.map(keyOf));
    const pending = new Map<string, string>();
    claims.filter((c) => c.status === 'pending').forEach((c) => c.months.forEach((m) => pending.set(keyOf(m), c.claimId)));

    const make = (year: number, monthIndex: number, kind: 'due' | 'advance'): ClaimableMonth => {
      const key = monthKey(year, monthIndex);
      const claimId = pending.get(key);
      return { key, year, month: MONTHS[monthIndex], monthBn: MONTHS_BN[monthIndex], amount: fee, kind: claimId ? 'claimed' : kind, claimId };
    };

    const out: ClaimableMonth[] = status.dueMonths.map((m: YM) => make(m.year, monthIdx(m.month), 'due'));
    const now = new Date();
    for (const offset of [1, 2]) {
      const { year, monthIndex } = shiftMonth(now.getFullYear(), now.getMonth(), offset);
      if (!paid.has(monthKey(year, monthIndex))) out.push(make(year, monthIndex, 'advance'));
    }
    return out;
  },

  /** Profile এর ১২ মাসের strip + বকেয়ার হিসাব */
  async getFeeSnapshot(memberId: string, monthlyFee?: number): Promise<FeeSnapshot> {
    const { startMonth, startYear } = await getSomityStart();
    const [status, claims] = await Promise.all([
      memberDueService.getMemberFeeStatus(memberId, startMonth, startYear),
      readClaims(['memberId'], [memberId]),
    ]);
    const fee = monthlyFee ?? status.monthlyFee;

    const paid = new Set(status.paidMonths.map(keyOf));
    const due = new Set(status.dueMonths.map(keyOf));
    const review = new Set<string>();
    claims.filter((c) => c.status === 'pending').forEach((c) => c.months.forEach((m) => review.add(keyOf(m))));

    const now = new Date();
    const strip: FeeStripItem[] = [];
    for (let i = 11; i >= 0; i--) {
      const { year, monthIndex } = shiftMonth(now.getFullYear(), now.getMonth(), -i);
      const key = monthKey(year, monthIndex);
      const st = paid.has(key) ? 'paid' : review.has(key) ? 'review' : due.has(key) ? 'due' : 'none';
      strip.push({ key, label: MONTHS_BN[monthIndex], status: st });
    }

    const dueMonths: ClaimableMonth[] = status.dueMonths
      .filter((m: YM) => !review.has(keyOf(m)))
      .map((m: YM) => {
        const idx = monthIdx(m.month);
        return { key: keyOf(m), year: m.year, month: m.month, monthBn: MONTHS_BN[idx], amount: fee, kind: 'due' as const };
      });
    const reviewAmount = claims.filter((c) => c.status === 'pending').reduce((s, c) => s + c.totalAmount, 0);

    return { monthlyFee: fee, strip, dueMonths, dueAmount: dueMonths.reduce((s, c) => s + c.amount, 0), reviewAmount };
  },

  async submitClaim(input: NewFeeClaimInput): Promise<FeeClaim> {
    const existing = await readClaims(['memberId'], [input.memberId]);
    const clash = existing.some(
      (c) => c.status === 'pending' && c.months.some((m) => input.months.some((n) => n.month === m.month && n.year === m.year)),
    );
    if (clash) throw new Error('A claim for this month is already submitted.');

    const claimId = await nextClaimId();
    const claim: FeeClaim = { ...input, id: claimId, claimId, status: 'pending', createdAt: new Date().toISOString() };
    await setDoc(claimDoc(claimId), clean(claim));
    return claim;
  },

  /** শুধু pending থাকলে member নিজে প্রত্যাহার করতে পারবে */
  async cancelClaim(claimId: string, memberId: string): Promise<void> {
    const snap = await getDoc(claimDoc(claimId));
    const c = snap.exists() ? (snap.data() as FeeClaim) : null;
    if (!c || c.memberId !== memberId) throw new Error('Claim not found.');
    if (c.status !== 'pending') throw new Error('This claim is already reviewed and cannot be cancelled.');
    await updateDoc(claimDoc(claimId), { status: 'cancelled' });
  },

  /**
   * Approve → real fee payment তৈরি (receipt + bank transaction + member financials)।
   * addFeePayment নিজেই duplicate মাস আটকায়; ব্যর্থ হলে claim 'pending'ই থাকে।
   */
  async approveClaim(
    claimId: string,
    reviewerName: string,
    reviewer?: { id?: string; memberId?: string },
  ): Promise<FeeClaim> {
    const snap = await getDoc(claimDoc(claimId));
    const c = snap.exists() ? (snap.data() as FeeClaim) : null;
    if (!c || c.status !== 'pending') throw new Error('This claim is no longer pending.');

    // Self-approval প্রতিরোধ: reviewer নিজেই claim-er member হলে (কেউ না হোক) approve করা যাবে না
    if (reviewer?.memberId && reviewer.memberId === c.memberId) {
      throw new Error('You cannot approve your own claim. Another admin must approve it.');
    }

    // Same receipt/transaction ID format as Contribution Entry (from Settings → Collection)
    const settingsSnap = await getDoc(collections.somitySettings());
    const cfg: any = settingsSnap.exists() ? settingsSnap.data()?.collection : undefined;

    // Amount is typed by the client, so verify it against Settings
    const fee = await memberDueService.getMemberMonthlyFee(c.memberId);
    if (c.totalAmount !== fee * c.months.length || c.months.some((m) => m.amount !== fee)) {
      throw new Error(`Amount mismatch: expected ${fee * c.months.length}. Reject this claim.`);
    }
    if (c.method === 'cash' && !c.collectorConfirmed) {
      throw new Error('The collector has not confirmed this cash yet.');
    }
    const name = c.collectorName?.trim();
    const collector = cfg?.collectorSettings?.collectors?.find(
      (x: any) => x.memberName?.trim().toLowerCase() === name?.toLowerCase());

    const res = await feesService.addFeePayment({
      ...toFeePaymentRequest(c),
      receiptPrefix: cfg?.receiptPrefix || 'RCPT-',
      receiptFooter: cfg?.receiptFooter || '',
      collectorId: c.method === 'cash' ? collector?.id || name : undefined,
      collectorName: c.method === 'cash' ? collector?.memberName || name : undefined,
      collectorMemberId: c.method === 'cash' ? collector?.memberId : undefined,
      enteredById: reviewer?.id,
      enteredByMemberId: reviewer?.memberId,
      enteredByName: reviewerName,
    });

    const patch = { status: 'approved' as const, receiptId: res.receiptId, reviewedBy: reviewerName, reviewedAt: new Date().toISOString() };
    await updateDoc(claimDoc(claimId), patch);
    return { ...c, ...patch };
  },

  async rejectClaim(claimId: string, reason: string, reviewerName: string): Promise<FeeClaim> {
    if (!reason.trim()) throw new Error('Enter a rejection reason.');
    const snap = await getDoc(claimDoc(claimId));
    const c = snap.exists() ? (snap.data() as FeeClaim) : null;
    if (!c || c.status !== 'pending') throw new Error('This claim is no longer pending.');
    const patch = { status: 'rejected' as const, rejectReason: reason.trim(), reviewedBy: reviewerName, reviewedAt: new Date().toISOString() };
    await updateDoc(claimDoc(claimId), patch);
    return { ...c, ...patch };
  },

  async getStats(filter: Pick<ClaimListFilter, 'collectorName'> = {}): Promise<ClaimStats> {
    const all = await claimService.listClaims(filter as ClaimListFilter);
    const today = new Date().toISOString().split('T')[0];
    const month = today.slice(0, 7);
    const pending = all.filter((c) => c.status === 'pending');
    const approved = all.filter((c) => c.status === 'approved');
    const at = (c: FeeClaim) => c.reviewedAt ?? c.createdAt;
    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((a, c) => a + c.totalAmount, 0),
      approvedTodayCount: approved.filter((c) => at(c).startsWith(today)).length,
      approvedTodayAmount: approved.filter((c) => at(c).startsWith(today)).reduce((a, c) => a + c.totalAmount, 0),
      approvedMonthAmount: approved.filter((c) => at(c).startsWith(month)).reduce((a, c) => a + c.totalAmount, 0),
      cashAwaitingConfirmCount: pending.filter((c) => c.method === 'cash' && !c.collectorConfirmed).length,
    };
  },

  async confirmCashReceived(claimId: string, collectorName: string): Promise<FeeClaim> {
    const snap = await getDoc(claimDoc(claimId));
    const c = snap.exists() ? (snap.data() as FeeClaim) : null;
    if (!c || c.status !== 'pending') throw new Error('This claim is no longer pending.');
    if (c.method !== 'cash') throw new Error('Only cash claims can be confirmed.');
    const patch = { collectorConfirmed: true, collectorConfirmedBy: collectorName, collectorConfirmedAt: new Date().toISOString() };
    await updateDoc(claimDoc(claimId), patch);
    return { ...c, ...patch };
  },
};

/** Approve এর সময় existing feesService.addFeePayment() এর input বানায়। */
export const toFeePaymentRequest = (c: FeeClaim): FeePaymentRequest => ({
  memberId: c.memberId,
  memberName: c.memberName,
  months: c.months as FeePaymentRequest['months'], // month নাম literal union — claim এ string হিসেবে সংরক্ষিত
  totalAmount: c.totalAmount,
  paymentType: c.method as FeePaymentRequest['paymentType'],
  paymentDate: c.paymentDate,
  referenceNo: c.transactionRef,
  remarks: `Member claim ${c.claimId}${c.note ? ` — ${c.note}` : ''}`,
  depositorName: c.memberName,
  depositorId: c.memberId,
});

export default claimService;
