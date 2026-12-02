// src/modules/contributions/services/claimService.ts
//
// ⚠️ MOCK IMPLEMENTATION (localStorage) — project এখনো development এ, real data নেই।
// Public API (function names + return types) ঠিক রেখে শুধু ভিতরের storage বদলালেই হবে।
//
// Real version এ কী করতে হবে:
//   • claims  -> Firestore collection `feeClaims` (collections.feeClaims() যোগ করুন)
//   • proof   -> Firebase Storage (feeClaims/{memberId}/{claimId}.jpg)
//   • due/paid months -> memberDueService.getMemberDue(...) থেকে (নিচের getClaimableMonths দেখুন)
//   • approveClaim -> feesService.addFeePayment(toFeePaymentRequest(claim), {...}) call করে receiptId নিন
//   • Firestore rules: member শুধু নিজের claim create/read করবে (status = 'pending' দিয়ে শুরু),
//     status বদলাতে পারবে admin/cashier/collector

import { MONTHS, MONTHS_BN, getMonthIndex } from '../../../utils/calculations/contributionCalculator';
import type { FeePaymentRequest } from '../../../types';
import type {
  ClaimableMonth,
  ClaimListFilter,
  ClaimMonth,
  ClaimStats,
  FeeClaim,
  FeeSnapshot,
  FeeStripItem,
  NewFeeClaimInput,
} from '../types/claims';
import { monthKey, shiftMonth } from '../utils/claimHelpers';

const STORAGE_KEY = 'somity_mock_fee_claims_v1';
export const DEMO_MEMBER_ID = 'MEM-2024-001'; // getMockMemberProfileData এর default id
const DEMO_MONTHLY_FEE = 1000;

interface Store {
  claims: FeeClaim[];
  seeded: string[];
}

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const read = (): Store => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Store;
  } catch {
    /* ignore */
  }
  return { claims: [], seeded: [] };
};

const write = (s: Store) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
};

const nextClaimId = (claims: FeeClaim[]): string => {
  const year = new Date().getFullYear();
  const max = claims.reduce((m, c) => Math.max(m, Number(c.claimId.split('-')[2]) || 0), 0);
  return `CL-${year}-${String(max + 1).padStart(3, '0')}`;
};

const monthOf = (offset: number, amount = DEMO_MONTHLY_FEE): ClaimMonth => {
  const now = new Date();
  const { year, monthIndex } = shiftMonth(now.getFullYear(), now.getMonth(), offset);
  return { month: MONTHS[monthIndex], year, amount };
};

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

/** Demo data যাতে UI তে সব status দেখা যায় */
const ensureSeed = (store: Store, memberId: string, memberName: string): Store => {
  if (store.seeded.includes(memberId)) return store;
  const seed = (partial: Partial<FeeClaim> & Pick<FeeClaim, 'months' | 'method' | 'status'>): FeeClaim => ({
    id: crypto.randomUUID(),
    claimId: nextClaimId(store.claims),
    memberId,
    memberName,
    totalAmount: partial.months.reduce((s, m) => s + m.amount, 0),
    paymentDate: daysAgo(3).split('T')[0],
    createdAt: daysAgo(2),
    ...partial,
  });
  store.claims.push(
    seed({ months: [monthOf(-3)], method: 'bikash', transactionRef: 'BK3A8T5LD3', senderNumber: '01711223344', status: 'rejected', rejectReason: 'ট্রানজেকশন আইডি মেলেনি — সঠিক আইডি দিয়ে আবার জমা দিন।', createdAt: daysAgo(70), reviewedBy: 'অ্যাডমিন', reviewedAt: daysAgo(69) }),
    seed({ months: [monthOf(-3)], method: 'bikash', transactionRef: 'BK3A8T5LD2', senderNumber: '01711223344', status: 'approved', receiptId: 'RCPT-DEMO-0001', createdAt: daysAgo(67), reviewedBy: 'অ্যাডমিন', reviewedAt: daysAgo(66) }),
    seed({ months: [monthOf(-1)], method: 'bikash', transactionRef: 'BK7H2M9QX1', senderNumber: '01711223344', status: 'pending' }),
  );
  store.seeded.push(memberId);
  return store;
};

const load = (memberId: string, memberName = 'সদস্য'): Store => {
  const s = ensureSeed(read(), memberId, memberName);
  write(s);
  return s;
};

export const claimService = {
  /** Demo member info. TODO: memberService থেকে নিন (monthlyFee, fullName). */
  async getMemberFeeInfo(memberId: string): Promise<{ memberName: string; monthlyFee: number }> {
    await delay(100);
    return { memberName: memberId === DEMO_MEMBER_ID ? 'আব্দুর রহমান' : 'সদস্য', monthlyFee: DEMO_MONTHLY_FEE };
  },

  async listMemberClaims(memberId: string): Promise<FeeClaim[]> {
    await delay();
    return load(memberId)
      .claims.filter((c) => c.memberId === memberId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /**
   * Staff view। filter.collectorName দিলে শুধু ওই collector এর cash claim (collector scope)।
   * Real version এ collectorId দিয়ে query করুন (এখন নাম দিয়ে মেলানো হচ্ছে)।
   */
  async listClaims(filter: ClaimListFilter = {}): Promise<FeeClaim[]> {
    await delay();
    const s = load(DEMO_MEMBER_ID, 'আব্দুর রহমান');
    let changed = false;
    if (!s.claims.some((c) => c.memberId === 'MEM-2024-002')) {
      s.claims.push({
        id: crypto.randomUUID(), claimId: nextClaimId(s.claims), memberId: 'MEM-2024-002', memberName: 'মো: কামাল হোসেন',
        months: [monthOf(-1)], totalAmount: DEMO_MONTHLY_FEE, method: 'nogod', transactionRef: 'NG55K2LP90', senderNumber: '01822334455',
        paymentDate: daysAgo(1).split('T')[0], status: 'pending', createdAt: daysAgo(1),
      });
      changed = true;
    }
    if (!s.claims.some((c) => c.memberId === 'MEM-2024-003')) {
      s.claims.push({
        id: crypto.randomUUID(), claimId: nextClaimId(s.claims), memberId: 'MEM-2024-003', memberName: 'ফাতেমা বেগম',
        months: [monthOf(-1)], totalAmount: DEMO_MONTHLY_FEE, method: 'cash', collectorName: 'সুমন',
        paymentDate: daysAgo(1).split('T')[0], status: 'pending', createdAt: daysAgo(1),
      });
      changed = true;
    }
    if (changed) write(s);

    const who = filter.collectorName?.trim().toLowerCase();
    return s.claims
      .filter((c) => !filter.status || c.status === filter.status)
      .filter((c) => !who || (c.method === 'cash' && (c.collectorName ?? '').toLowerCase().includes(who)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /** Dashboard card এর সংখ্যা */
  async getStats(filter: Pick<ClaimListFilter, 'collectorName'> = {}): Promise<ClaimStats> {
    const all = await claimService.listClaims(filter);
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

  /** Collector: "আমি এই cash টা পেয়েছি" — approve নয়, শুধু approver এর জন্য signal */
  async confirmCashReceived(claimId: string, collectorName: string): Promise<FeeClaim> {
    await delay(300);
    const s = read();
    const c = s.claims.find((x) => x.claimId === claimId);
    if (!c || c.status !== 'pending') throw new Error('দাবিটি আর pending নেই।');
    if (c.method !== 'cash') throw new Error('শুধু নগদ টাকার দাবি confirm করা যায়।');
    c.collectorConfirmed = true;
    c.collectorConfirmedBy = collectorName;
    c.collectorConfirmedAt = new Date().toISOString();
    write(s);
    return c;
  },

  /**
   * কোন মাসগুলোর জন্য claim করা যাবে।
   * MOCK: গত মাস + এই মাস বকেয়া, পরের ২ মাস অগ্রিম।
   * TODO: memberDueService.getMemberDue() এর dueMonths ব্যবহার করুন।
   */
  async getClaimableMonths(memberId: string, monthlyFee = DEMO_MONTHLY_FEE): Promise<ClaimableMonth[]> {
    await delay(150);
    const claims = load(memberId).claims.filter((c) => c.memberId === memberId);
    const pendingByKey = new Map<string, string>();
    const paidKeys = new Set<string>();
    claims.forEach((c) =>
      c.months.forEach((m) => {
        const key = monthKey(m.year, getMonthIndex(m.month));
        if (c.status === 'pending') pendingByKey.set(key, c.claimId);
        if (c.status === 'approved') paidKeys.add(key);
      }),
    );

    const now = new Date();
    const out: ClaimableMonth[] = [];
    for (const offset of [-1, 0, 1, 2]) {
      const { year, monthIndex } = shiftMonth(now.getFullYear(), now.getMonth(), offset);
      const key = monthKey(year, monthIndex);
      if (paidKeys.has(key)) continue;
      const claimId = pendingByKey.get(key);
      out.push({
        key, year, month: MONTHS[monthIndex], monthBn: MONTHS_BN[monthIndex], amount: monthlyFee,
        kind: claimId ? 'claimed' : offset > 0 ? 'advance' : 'due', claimId,
      });
    }
    return out;
  },

  /** Profile এর ১২ মাসের strip + বকেয়ার হিসাব */
  async getFeeSnapshot(memberId: string, monthlyFee = DEMO_MONTHLY_FEE): Promise<FeeSnapshot> {
    const claimable = await claimService.getClaimableMonths(memberId, monthlyFee);
    const now = new Date();
    const strip: FeeStripItem[] = [];
    for (let i = 11; i >= 0; i--) {
      const { year, monthIndex } = shiftMonth(now.getFullYear(), now.getMonth(), -i);
      const key = monthKey(year, monthIndex);
      const c = claimable.find((x) => x.key === key);
      strip.push({
        key, label: MONTHS_BN[monthIndex],
        status: c ? (c.kind === 'claimed' ? 'review' : c.kind === 'due' ? 'due' : 'paid') : 'paid',
      });
    }
    const dueMonths = claimable.filter((c) => c.kind === 'due');
    const reviewAmount = claimable.filter((c) => c.kind === 'claimed').reduce((s, c) => s + c.amount, 0);
    return { monthlyFee, strip, dueMonths, dueAmount: dueMonths.reduce((s, c) => s + c.amount, 0), reviewAmount };
  },

  async submitClaim(input: NewFeeClaimInput): Promise<FeeClaim> {
    await delay(400);
    const s = load(input.memberId, input.memberName);
    // একই মাসে দুইবার pending claim নয়
    const clash = s.claims.some(
      (c) =>
        c.memberId === input.memberId && c.status === 'pending' &&
        c.months.some((m) => input.months.some((n) => n.month === m.month && n.year === m.year)),
    );
    if (clash) throw new Error('এই মাসের জন্য আগেই একটি দাবি জমা আছে।');

    const claim: FeeClaim = {
      ...input, id: crypto.randomUUID(), claimId: nextClaimId(s.claims), status: 'pending', createdAt: new Date().toISOString(),
    };
    s.claims.push(claim);
    write(s);
    return claim;
  },

  /** শুধু pending থাকলে member নিজে প্রত্যাহার করতে পারবে */
  async cancelClaim(claimId: string, memberId: string): Promise<void> {
    await delay();
    const s = read();
    const c = s.claims.find((x) => x.claimId === claimId && x.memberId === memberId);
    if (!c) throw new Error('দাবি পাওয়া যায়নি।');
    if (c.status !== 'pending') throw new Error('যাচাই শুরু হয়ে গেছে, এখন প্রত্যাহার করা যাবে না।');
    c.status = 'cancelled';
    write(s);
  },

  async approveClaim(claimId: string, reviewerName: string, reviewerMemberId?: string): Promise<FeeClaim> {
    await delay(400);
    const s = read();
    const c = s.claims.find((x) => x.claimId === claimId);
    if (!c || c.status !== 'pending') throw new Error('দাবিটি আর pending নেই।');
    // Maker-checker: নিজের দাবি নিজে approve করা যাবে না (accountant/cashier ও একজন member হতে পারেন)
    if (reviewerMemberId && reviewerMemberId === c.memberId) throw new Error('নিজের দাবি নিজে অনুমোদন করা যাবে না।');
    // TODO (real): const res = await feesService.addFeePayment({ ...toFeePaymentRequest(c), enteredByName: reviewerName });
    //              c.receiptId = res.receiptId;
    c.receiptId = `RCPT-MOCK-${Date.now().toString().slice(-6)}`;
    c.status = 'approved';
    c.reviewedBy = reviewerName;
    c.reviewedAt = new Date().toISOString();
    write(s);
    return c;
  },

  async rejectClaim(claimId: string, reason: string, reviewerName: string, reviewerMemberId?: string): Promise<FeeClaim> {
    await delay(300);
    if (!reason.trim()) throw new Error('বাতিলের কারণ লিখুন।');
    const s = read();
    const c = s.claims.find((x) => x.claimId === claimId);
    if (!c || c.status !== 'pending') throw new Error('দাবিটি আর pending নেই।');
    if (reviewerMemberId && reviewerMemberId === c.memberId) throw new Error('নিজের দাবি নিজে বাতিল করা যাবে না।');
    c.status = 'rejected';
    c.rejectReason = reason.trim();
    c.reviewedBy = reviewerName;
    c.reviewedAt = new Date().toISOString();
    write(s);
    return c;
  },
};

/** Approve এর সময় existing feesService.addFeePayment() এর input বানায়। */
export const toFeePaymentRequest = (c: FeeClaim): FeePaymentRequest => ({
  memberId: c.memberId,
  memberName: c.memberName,
  months: c.months,
  totalAmount: c.totalAmount,
  paymentType: c.method as FeePaymentRequest['paymentType'],
  paymentDate: c.paymentDate,
  referenceNo: c.transactionRef,
  remarks: `Member claim ${c.claimId}${c.note ? ` — ${c.note}` : ''}`,
  depositorName: c.memberName,
  depositorId: c.memberId,
});

export default claimService;
