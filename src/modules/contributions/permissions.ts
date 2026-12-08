// src/modules/contributions/permissions.ts
// admin/super_admin: সব (entry + claim approve) · manager/cashier/accountant: entry + দেখা
// president/collector: শুধু দেখা · member: নিজের দাবি
const VIEW = ["super_admin", "admin", "president", "manager", "cashier", "accountant", "collector"];
const ENTRY = ["super_admin", "admin", "manager", "cashier", "accountant"];

export const contributionPermissions = {
  canViewContributions: VIEW,
  canAddContribution: ENTRY,            // Contribution Entry (প্রোফাইল থেকে "ফি সংগ্রহ করুন" এখানে আসে)
  canEditContribution: ["super_admin", "admin"],
  canViewPending: VIEW,
  canApproveContribution: ["super_admin", "admin"],
  canViewReports: ["super_admin", "admin"],
  canViewReceipt: VIEW,

  // Member fee claim — সব role somity member, tai সবাই নিজের ফি claim করতে পারবে
  canClaimContribution: ["member", ...VIEW],
  canReviewClaims: VIEW,                              // দাবি দেখতে পারবে
  canApproveClaims: ["super_admin", "admin"],         // approve/reject শুধু admin
  canConfirmCashClaims: ENTRY,                        // cash claim collector confirm
  claimsOwnScopeOnly: ["collector"],                  // শুধু নিজের cash claim দেখবে
};
