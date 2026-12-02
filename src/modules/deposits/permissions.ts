export const depositsPermissions = {
  // View permissions
  canViewDeposits: ["admin", "cashier", "super_admin"],
  canViewDepositHistory: ["admin", "cashier", "super_admin"],

  // Create permissions
  canAddDeposit: ["admin", "cashier", "super_admin"],

  // Edit permissions (verification)
  canVerifyDeposit: ["admin", "super_admin"],
  canRejectDeposit: ["admin", "super_admin"],
};

export default depositsPermissions;
