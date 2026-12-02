// src/modules/contributions/utils/claimHelpers.ts
import type { ClaimFormValues, ClaimMethod, ClaimStatus } from '../types/claims';

export const toBn = (value: number | string): string =>
  String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const money = (amount: number): string => `৳${toBn(amount.toLocaleString('en-IN'))}`;

export const monthKey = (year: number, monthIndex: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

/** Shift (year, monthIndex) by n months. */
export const shiftMonth = (year: number, monthIndex: number, n: number) => {
  const total = year * 12 + monthIndex + n;
  return { year: Math.floor(total / 12), monthIndex: ((total % 12) + 12) % 12 };
};

export const CLAIM_METHODS: { id: ClaimMethod; label: string }[] = [
  { id: 'bikash', label: 'বিকাশ' },
  { id: 'nogod', label: 'নগদ' },
  { id: 'rocket', label: 'রকেট' },
  { id: 'bank', label: 'ব্যাংক জমা' },
  { id: 'cash', label: 'কালেক্টরকে নগদ' },
];

export const isMobileWallet = (m: ClaimMethod) => m === 'bikash' || m === 'nogod' || m === 'rocket';

export const methodLabel = (m: ClaimMethod) => CLAIM_METHODS.find((x) => x.id === m)?.label ?? m;

/**
 * TODO: move these to Settings → Somity bank / wallet accounts
 * (useBankAccounts / SomityBankSettings already exist).
 */
export const SOMITY_PAY_INFO: Record<ClaimMethod, string> = {
  bikash: '[সমিতির বিকাশ নম্বর]',
  nogod: '[সমিতির নগদ নম্বর]',
  rocket: '[সমিতির রকেট নম্বর]',
  bank: '[ব্যাংকের নাম ও অ্যাকাউন্ট নম্বর]',
  cash: '',
};

export const CLAIM_STATUS_UI: Record<ClaimStatus, { label: string; cls: string }> = {
  pending: { label: 'যাচাই চলছে', cls: 'bg-blue-100 text-blue-700' },
  approved: { label: 'অনুমোদিত', cls: 'bg-green-100 text-green-700' },
  rejected: { label: 'বাতিল', cls: 'bg-red-100 text-red-700' },
  cancelled: { label: 'প্রত্যাহার', cls: 'bg-gray-100 text-gray-600' },
};

/** Returns { fieldName: errorMessage } — empty object means valid. */
export const validateClaimPayment = (v: ClaimFormValues): Record<string, string> => {
  const e: Record<string, string> = {};
  const today = new Date().toISOString().split('T')[0];

  if (!v.paymentDate) e.paymentDate = 'তারিখ দিন';
  else if (v.paymentDate > today) e.paymentDate = 'ভবিষ্যতের তারিখ দেওয়া যাবে না';

  if (isMobileWallet(v.method)) {
    if (v.transactionRef.trim().length < 6) e.transactionRef = 'সঠিক ট্রানজেকশন আইডি দিন';
    if (!/^01[3-9]\d{8}$/.test(v.senderNumber.replace(/\D/g, ''))) e.senderNumber = 'সঠিক মোবাইল নম্বর দিন';
  } else if (v.method === 'bank') {
    if (!v.bankName.trim()) e.bankName = 'ব্যাংকের নাম দিন';
    if (!v.transactionRef.trim()) e.transactionRef = 'স্লিপ/রেফারেন্স নম্বর দিন';
  } else if (!v.collectorName.trim()) {
    e.collectorName = 'কালেক্টরের নাম দিন';
  }
  return e;
};
