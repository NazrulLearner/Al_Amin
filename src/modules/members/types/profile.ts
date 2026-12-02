// src/modules/members/types/profile.ts
// Member profile page এর data shape (Firestore থেকে memberProfileService এখানে map করে)

export interface ProfileKPI {
  dueAmount: number;            // cuota adeudada
  contributionBalance: number;  // saldo contribuciones
  loanBalance: number;          // saldo préstamos
  investmentRoi: number;        // ROI inversión (%)
}

export interface OverviewTransaction {
  id: string;
  type: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'completed';
  account: string;
}

export interface PersonalInformation {
  memberId: string;
  fullName: string;
  fullNameEn: string;
  nidNumber: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  occupation: string;
  fatherName: string;
  motherName: string;
  spouseName?: string;
  presentAddress: string;
  permanentAddress: string;
  joinDate: string;
  membershipType: string;
  position: string;
  status: 'active' | 'inactive' | 'pending';
  role: string;
  nomineeName: string;
  nomineeRelation: string;
  nomineeNid?: string;
  photoUrl?: string;
}

export interface SavingsShareItem {
  id: string;
  date: string;
  receiptId: string;
  monthYear: string;
  shareAmount: number;
  monthlySavings: number;
  totalPaid: number;
  paymentMethod: string;
  collectorName: string;
  status: 'confirmed' | 'pending';
}

export interface PendingClaim {
  claimId: string;
  date: string;
  amount: number;
  paymentMethod: string;
  transactionRef: string;
  bankName: string;
  note: string;
  status: 'pending_review' | 'rejected';
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  feeType: string;
  period: string;
  amount: number;
  paymentDate: string;
  method: string;
  status: 'approved' | 'pending' | 'rejected';
  verifiedBy?: string;
}

export interface FinancingItem {
  loanId: string;
  productType: string; // e.g. Murabaha Equipment, Bai Muajjal
  sanctionedAmount: number;
  disbursedAmount: number;
  totalPaid: number;
  remainingBalance: number;
  monthlyInstallment: number;
  totalInstallments: number;
  paidInstallments: number;
  sanctionDate: string;
  status: 'active' | 'completed' | 'pending';
  installments: Array<{
    installmentNo: number;
    dueDate: string;
    amount: number;
    paidDate?: string;
    status: 'paid' | 'due' | 'overdue';
  }>;
}

export interface InvestmentItem {
  investmentId: string;
  schemeName: string;
  investedAmount: number;
  shareCount: number;
  shareValue: number;
  profitEarned: number;
  profitRate: number;
  startDate: string;
  maturityDate: string;
  status: 'active' | 'matured';
  profitHistory: Array<{
    period: string;
    profitAmount: number;
    distributionDate: string;
  }>;
}

export interface LedgerAccountSummary {
  accountCode: string;
  accountName: string;
  accountType: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  balance: number;
}

export interface LedgerEntryItem {
  entryNo: string;
  date: string;
  voucherNo: string;
  description: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  postedBy: string;
}

export interface ProfileDocument {
  id: string;
  title: string;
  category: 'contract' | 'statement' | 'receipt' | 'nid' | 'form';
  fileType: 'pdf' | 'png' | 'doc';
  fileSize: string;
  uploadDate: string;
  downloadUrl: string;
}

export interface ProfileActivityLog {
  id: string;
  timestamp: string;
  action: string;
  category: 'auth' | 'profile_update' | 'payment_claim' | 'view';
  details: string;
  ipAddress: string;
}

export interface MemberProfileFullData {
  memberId: string;
  lastUpdated: string;
  kpis: ProfileKPI;
  recentTransactions: OverviewTransaction[];
  personal: PersonalInformation;
  savings: {
    totalShares: number;
    shareValue: number;
    totalShareCapital: number;
    totalSavingsBalance: number;
    monthsUpToDate: number;
    history: SavingsShareItem[];
    pendingClaims: PendingClaim[];
  };
  fees: FeePayment[];
  financing: FinancingItem[];
  investments: InvestmentItem[];
  accountsLedger: {
    chartSummary: LedgerAccountSummary[];
    ledgerEntries: LedgerEntryItem[];
  };
  documents: ProfileDocument[];
  activities: ProfileActivityLog[];
}
