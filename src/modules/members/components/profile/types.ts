// src/modules/members/components/profile/types.ts
// Shared types for member profile components

import type { ReactNode } from 'react';

export type SectionId =
  | 'overview'
  | 'personal'
  | 'savings'
  | 'fees'
  | 'financing'
  | 'investments'
  | 'ledger'
  | 'documents'
  | 'activity'
  | 'drawer';

export interface ProfileSection {
  id: SectionId;
  label: string;
  labelBn: string;
  icon: ReactNode;
  description: string;
  requiresModule: string | null;
}

export interface MemberProfilePageState {
  activeSection: SectionId;
  mobileDrawerOpen: boolean;
  refreshKey: number;
  isLoading: boolean;
  error: string | null;
}

export interface MemberProfilePageProps {
  mockDataOverride?: any;
}
