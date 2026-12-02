// src/modules/deposits/services/depositService.ts
// Deposits module — Firebase service layer
// Pattern: Firebase-এ data না পেলে (error / empty) dataUnavailable = true,
// UI-তে "Data Unavailable" state + sample data দেখায়। Mock data কখনো Firebase-এ write হয় না।

import { getDocs, query, orderBy, limit, collection } from 'firebase/firestore';
import { db } from '../../../services/firebase/firebase';
import { collections } from '../../../services/firebase/firebaseCollections';
import type { Deposit, DepositFetchResult, DepositSummary } from '../types/deposit.types';

// ============================================================
// SAMPLE DATA — শুধুমাত্র UI demo এর জন্য (UI-layer only)
// Firebase-এ কিছুই write করা হয় না
// ============================================================

export const sampleDeposits: Deposit[] = [
  {
    id: 'sample-1',
    depositNo: 'DEP_1001',
    date: new Date().toISOString(),
    source: 'cashier',
    collectorName: 'ক্যাশিয়ার অফিস',
    memberIds: ['MBR_0001', 'MBR_0002', 'MBR_0003'],
    amount: 55000,
    bankAccountName: 'Somity Main Account',
    reference: 'SLIP_88231',
    status: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date().toISOString(),
    notes: 'সাপ্তাহিক ক্যাশ জমা',
  },
  {
    id: 'sample-2',
    depositNo: 'DEP_1002',
    date: new Date().toISOString(),
    source: 'collector',
    collectorId: 'USR_0012',
    collectorName: 'রাহুল (Collector)',
    memberIds: ['MBR_0004'],
    amount: 25000,
    bankAccountName: 'Collector Account',
    reference: 'SLIP_88245',
    status: 'pending_verification',
    notes: 'সদস্য সংগ্রহ জমা',
  },
  {
    id: 'sample-3',
    depositNo: 'DEP_1003',
    date: new Date().toISOString(),
    source: 'member_direct',
    memberIds: ['MBR_0007'],
    amount: 10000,
    bankAccountName: 'Somity Main Account',
    reference: 'BKASH_552341',
    status: 'pending_verification',
    notes: 'সদস্য সরাসরি জমা (Flow C)',
  },
  {
    id: 'sample-4',
    depositNo: 'DEP_1004',
    date: new Date().toISOString(),
    source: 'office',
    amount: 150000,
    bankAccountName: 'Somity Main Account',
    reference: 'TRF_2024_0091',
    status: 'verified',
    verifiedBy: 'super_admin',
    verifiedAt: new Date().toISOString(),
    notes: 'সম্প্রদায় অনুষ্ঠান ভাড়া আয়',
  },
];

// ============================================================
// FETCH — Firebase-এর data না পেলে unavailable flag
// ============================================================

export async function fetchDeposits(page = 0, pageSize = 50): Promise<DepositFetchResult> {
  try {
    const q = query(
      collections.deposits(),
      orderBy('date', 'desc'),
      limit(pageSize)
    );
    const snap = await getDocs(q);

    if (snap.empty) {
      return { data: [], dataUnavailable: true };
    }

    const data: Deposit[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    } as Deposit));

    return { data, dataUnavailable: false };
  } catch (err) {
    console.error('[Deposits] Firebase fetch failed:', err);
    return {
      data: [],
      dataUnavailable: true,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

export async function fetchDepositSummary(): Promise<DepositSummary> {
  const { data, dataUnavailable } = await fetchDeposits(0, 100);

  if (dataUnavailable || data.length === 0) {
    // UI-তে "Data Unavailable" banner থাকে; এই summary শুধু sample গণনার জন্য
    return { totalDeposits: 0, totalAmount: 0, todayAmount: 0, pendingVerification: 0 };
  }

  const today = new Date().toISOString().slice(0, 10);
  return {
    totalDeposits: data.length,
    totalAmount: data.reduce((s, d) => s + (d.amount || 0), 0),
    todayAmount: data
      .filter((d) => (d.date || '').slice(0, 10) === today)
      .reduce((s, d) => s + (d.amount || 0), 0),
    pendingVerification: data.filter((d) => d.status === 'pending_verification').length,
  };
}

export default { fetchDeposits, fetchDepositSummary, sampleDeposits };
