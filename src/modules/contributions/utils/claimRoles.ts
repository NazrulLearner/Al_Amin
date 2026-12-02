// src/modules/contributions/utils/claimRoles.ts
// Role থেকে claim এর কোন কাজ কে করতে পারবে — একটাই জায়গা, UI তে সরাসরি role string মিলাবেন না।
import { contributionPermissions as P } from '../permissions';

export interface ClaimCapabilities {
  canView: boolean;
  /** 'own' হলে শুধু নিজের (cash) claim দেখাবে */
  scope: 'all' | 'own';
  canApprove: boolean;
  canConfirmCash: boolean;
  /** শুধু দেখতে পারে (president, manager) */
  viewOnly: boolean;
}

export const getClaimCapabilities = (role?: string): ClaimCapabilities => {
  const r = role ?? '';
  const canView = P.canReviewClaims.includes(r);
  const canApprove = P.canApproveClaims.includes(r);
  const canConfirmCash = P.canConfirmCashClaims.includes(r);
  return {
    canView,
    scope: P.claimsOwnScopeOnly.includes(r) ? 'own' : 'all',
    canApprove,
    canConfirmCash,
    viewOnly: canView && !canApprove && !canConfirmCash,
  };
};

export const ROLE_LABEL_BN: Record<string, string> = {
  super_admin: 'সুপার অ্যাডমিন',
  admin: 'অ্যাডমিন',
  president: 'প্রেসিডেন্ট',
  manager: 'ম্যানেজার',
  accountant: 'হিসাবরক্ষক',
  cashier: 'ক্যাশিয়ার',
  collector: 'কালেক্টর',
  member: 'সদস্য',
};
