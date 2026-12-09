// src/modules/contributions/utils/claimHelpers.ts
import type { ClaimFormValues, ClaimMethod, ClaimStatus } from '../types/claims';

export const toBn = (value: number | string): string =>
  String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const money = (amount: number): string => `৳${amount.toLocaleString('en-IN')}`;

export const monthKey = (year: number, monthIndex: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

/** Shift (year, monthIndex) by n months. */
export const shiftMonth = (year: number, monthIndex: number, n: number) => {
  const total = year * 12 + monthIndex + n;
  return { year: Math.floor(total / 12), monthIndex: ((total % 12) + 12) % 12 };
};

export const CLAIM_METHODS: { id: ClaimMethod; label: string }[] = [
  { id: 'bikash', label: 'bKash' },
  { id: 'nogod', label: 'Nagad' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'bank', label: 'Bank deposit' },
  { id: 'cash', label: 'Cash to collector' },
];

export const isMobileWallet = (m: ClaimMethod) => m === 'bikash' || m === 'nogod' || m === 'rocket';

export const methodLabel = (m: ClaimMethod) => CLAIM_METHODS.find((x) => x.id === m)?.label ?? m;

/**
 * TODO: move these to Settings → Somity bank / wallet accounts
 * (useBankAccounts / SomityBankSettings already exist).
 */
export const SOMITY_PAY_INFO: Record<ClaimMethod, string> = {
  bikash: '[Somity bKash number]',
  nogod: '[Somity Nagad number]',
  rocket: '[Somity Rocket number]',
  bank: '[Bank name and account number]',
  cash: '',
};

export const CLAIM_STATUS_UI: Record<ClaimStatus, { label: string; cls: string }> = {
  pending: { label: 'Under review', cls: 'bg-blue-100 text-blue-700' },
  approved: { label: 'Approved', cls: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', cls: 'bg-gray-100 text-gray-600' },
};

/** Returns { fieldName: errorMessage } — empty object means valid. */
export const validateClaimPayment = (v: ClaimFormValues): Record<string, string> => {
  const e: Record<string, string> = {};
  const today = new Date().toISOString().split('T')[0];

  if (!v.paymentDate) e.paymentDate = 'Enter the date';
  else if (v.paymentDate > today) e.paymentDate = 'Future date is not allowed';

  if (isMobileWallet(v.method)) {
    if (v.transactionRef.trim().length < 6) e.transactionRef = 'Enter a valid transaction ID';
    if (!/^01[3-9]\d{8}$/.test(v.senderNumber.replace(/\D/g, ''))) e.senderNumber = 'Enter a valid mobile number';
  } else if (v.method === 'bank') {
    if (!v.bankName.trim()) e.bankName = 'Enter the bank name';
    if (!v.transactionRef.trim()) e.transactionRef = 'Enter the slip/reference number';
  } else if (!v.collectorName.trim()) {
    e.collectorName = 'Enter the collector name';
  }
  return e;
};
