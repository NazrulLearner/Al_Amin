// src/modules/members/components/profile/admin/adminProfile.constants.ts
export type AdminTabId = 'overview' | 'personal' | 'savings-fees' | 'loan-invest' | 'documents';

export interface TabConfig {
  id: AdminTabId;
  label: string;
  shortLabel: string;
}

export const ADMIN_TABS: TabConfig[] = [
  { id: 'overview',        label: 'Overview',         shortLabel: 'Summary' },
  { id: 'personal',       label: 'Personal Info',    shortLabel: 'Info' },
  { id: 'savings-fees',   label: 'Savings & Fees',   shortLabel: 'S&F' },
  { id: 'loan-invest',    label: 'Loan & Investment', shortLabel: 'L&I' },
  { id: 'documents',      label: 'Documents & Activity', shortLabel: 'Docs' },
];
