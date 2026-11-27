// src/modules/members/data/mockMemberProfileData.ts
// Realistic Bengali Cooperative (Somity) Mock Data for Member Profile (§6.7 Architecture)
// Isolated mock data layer - no direct Firebase dependencies or live DB modifications.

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

// Generate Realistic Bengali Somity Profile Mock Data
export function getMockMemberProfileData(memberId: string = 'MEM-2024-001'): MemberProfileFullData {
  const nowStr = new Date().toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' });

  return {
    memberId: memberId,
    lastUpdated: nowStr,
    kpis: {
      dueAmount: 1000,              // cuota adeudada (৳১,০০০)
      contributionBalance: 150000,   // saldo contribuciones (৳১,৫০,০০০)
      loanBalance: 50000,            // saldo préstamos (৳৫০,০০০)
      investmentRoi: 12.5,           // ROI inversión (১২.৫%)
    },
    recentTransactions: [
      { id: 'RCPT-2024-089', type: 'মাসিক সঞ্চয় জমা', amount: 2000, date: '2024-11-15', status: 'paid', account: 'Somity Cash' },
      { id: 'RCPT-2024-072', type: 'শেয়ার মূলধন জমা', amount: 5000, date: '2024-11-01', status: 'paid', account: 'Somity Bank' },
      { id: 'LOAN-PMT-012', type: 'মুদারাবা লোন কিস্তি', amount: 4500, date: '2024-10-25', status: 'paid', account: 'Collector Cash' },
      { id: 'INV-DIV-004', type: 'বিনিয়োগ মুনাফা বণ্টন', amount: 3750, date: '2024-10-01', status: 'completed', account: 'Somity Bank' },
      { id: 'RCPT-2024-045', type: 'মাসিক সঞ্চয় জমা', amount: 2000, date: '2024-09-15', status: 'paid', account: 'Somity Cash' },
    ],
    personal: {
      memberId: memberId,
      fullName: 'আলহাজ্ব মো: আব্দুর রহমান',
      fullNameEn: 'Alhaj Md. Abdur Rahman',
      nidNumber: '19842691501234567',
      phone: '01711223344',
      alternatePhone: '01911998877',
      email: 'abdur.rahman@example.com',
      dateOfBirth: '1984-05-12',
      gender: 'পুরুষ',
      bloodGroup: 'B+',
      occupation: 'ব্যবসায়ী (প্রোপ্রাইটর, রহমান ট্রেডার্স)',
      fatherName: 'মরহুম হাজি আব্দুল জব্বার',
      motherName: 'মোসাম্মৎ আয়েশা খাতুন',
      spouseName: 'মোসাম্মৎ রোকসানা বেগম',
      presentAddress: 'বাসা #৪৫, রোড #০৮, ব্লক-সি, সেকশন-৬, মিরপুর, ঢাকা-১২১৬',
      permanentAddress: 'গ্রাম: চর কৃষ্ণপুর, ডাকঘর: সোনাপুর, উপজেলা: সুধারাম, জেলা: নোয়াখালী',
      joinDate: '2022-01-10',
      membershipType: 'regular',
      position: 'সাধারণ সদস্য (General Member)',
      status: 'active',
      role: 'member',
      nomineeName: 'মোসাম্মৎ রোকসানা বেগম',
      nomineeRelation: 'স্ত্রী',
      nomineeNid: '19882691509876543',
    },
    savings: {
      totalShares: 15,
      shareValue: 1000,
      totalShareCapital: 15000,
      totalSavingsBalance: 135000,
      monthsUpToDate: 12,
      history: [
        { id: 'SAV-101', date: '2024-11-15', receiptId: 'RCPT-2024-089', monthYear: 'নভেম্বর ২০২৪', shareAmount: 0, monthlySavings: 2000, totalPaid: 2000, paymentMethod: 'নগদ (Cashier)', collectorName: 'রফিকুল ইসলাম (ক্যাশিয়ার)', status: 'confirmed' },
        { id: 'SAV-100', date: '2024-10-15', receiptId: 'RCPT-2024-078', monthYear: 'অক্টোবর ২০২৪', shareAmount: 0, monthlySavings: 2000, totalPaid: 2000, paymentMethod: 'বিকাশ ডিরেক্ট', collectorName: 'সরাসরি জমা', status: 'confirmed' },
        { id: 'SAV-099', date: '2024-09-15', receiptId: 'RCPT-2024-065', monthYear: 'সেপ্টেম্বর ২০২৪', shareAmount: 1000, monthlySavings: 2000, totalPaid: 3000, paymentMethod: 'নগদ (Collector)', collectorName: 'মো: কামাল (কালেক্টর)', status: 'confirmed' },
        { id: 'SAV-098', date: '2024-08-14', receiptId: 'RCPT-2024-052', monthYear: 'আগস্ট ২০২৪', shareAmount: 0, monthlySavings: 2000, totalPaid: 2000, paymentMethod: 'ব্যাংক ট্র্যান্সফার', collectorName: 'সরাসরি জমা', status: 'confirmed' },
        { id: 'SAV-097', date: '2024-07-15', receiptId: 'RCPT-2024-041', monthYear: 'জুলাই ২০২৪', shareAmount: 0, monthlySavings: 2000, totalPaid: 2000, paymentMethod: 'নগদ (Cashier)', collectorName: 'রফিকুল ইসলাম (ক্যাশিয়ার)', status: 'confirmed' },
      ],
      pendingClaims: [
        { claimId: 'CLM-2024-004', date: '2024-11-20', amount: 2000, paymentMethod: 'বিকাশ (Direct Claim)', transactionRef: 'BK89234XLM', bankName: 'bKash Personal', note: 'নভেম্বর ২০২৪ সঞ্চয় দাবি', status: 'pending_review' },
      ],
    },
    fees: [
      { id: 'FEE-201', receiptNo: 'RCPT-2024-089', feeType: 'মাসিক ভর্তি ও কল্যাণ ফি', period: '২০২৪', amount: 500, paymentDate: '2024-11-15', method: 'নগদ', status: 'approved', verifiedBy: 'অ্যাকাউন্ট্যান্ট (হিসাবরক্ষক)' },
      { id: 'FEE-200', receiptNo: 'RCPT-2024-012', feeType: 'বার্ষিক ফরম ফি', period: '২০২৪', amount: 300, paymentDate: '2024-01-10', method: 'ব্যাংক', status: 'approved', verifiedBy: 'এডমিন' },
    ],
    financing: [
      {
        loanId: 'LOAN-2024-005',
        productType: 'মুদারাবা ক্ষুদ্র ব্যবসা বিনিয়োগ (Murabaha Micro Business)',
        sanctionedAmount: 100000,
        disbursedAmount: 100000,
        totalPaid: 50000,
        remainingBalance: 50000,
        monthlyInstallment: 5000,
        totalInstallments: 20,
        paidInstallments: 10,
        sanctionDate: '2024-01-01',
        status: 'active',
        installments: [
          { installmentNo: 1, dueDate: '2024-02-01', amount: 5000, paidDate: '2024-01-28', status: 'paid' },
          { installmentNo: 2, dueDate: '2024-03-01', amount: 5000, paidDate: '2024-02-27', status: 'paid' },
          { installmentNo: 3, dueDate: '2024-04-01', amount: 5000, paidDate: '2024-03-30', status: 'paid' },
          { installmentNo: 4, dueDate: '2024-05-01', amount: 5000, paidDate: '2024-04-29', status: 'paid' },
          { installmentNo: 5, dueDate: '2024-06-01', amount: 5000, paidDate: '2024-05-31', status: 'paid' },
          { installmentNo: 6, dueDate: '2024-07-01', amount: 5000, paidDate: '2024-06-29', status: 'paid' },
          { installmentNo: 7, dueDate: '2024-08-01', amount: 5000, paidDate: '2024-07-30', status: 'paid' },
          { installmentNo: 8, dueDate: '2024-09-01', amount: 5000, paidDate: '2024-08-28', status: 'paid' },
          { installmentNo: 9, dueDate: '2024-10-01', amount: 5000, paidDate: '2024-09-30', status: 'paid' },
          { installmentNo: 10, dueDate: '2024-11-01', amount: 5000, paidDate: '2024-10-29', status: 'paid' },
          { installmentNo: 11, dueDate: '2024-12-01', amount: 5000, status: 'due' },
          { installmentNo: 12, dueDate: '2025-01-01', amount: 5000, status: 'due' },
        ]
      }
    ],
    investments: [
      {
        investmentId: 'INV-2023-012',
        schemeName: 'মৌসুমী সার ও বীজ প্রকল্প বিনিয়োগ (Mudaraba Agriculture Fund)',
        investedAmount: 50000,
        shareCount: 5,
        shareValue: 10000,
        profitEarned: 6250,
        profitRate: 12.5,
        startDate: '2023-06-01',
        maturityDate: '2024-12-31',
        status: 'active',
        profitHistory: [
          { period: 'Q3 2024 (জুলাই-সেপ্টেম্বর)', profitAmount: 1562.50, distributionDate: '2024-10-01' },
          { period: 'Q2 2024 (এপ্রিল-জুন)', profitAmount: 1562.50, distributionDate: '2024-07-01' },
          { period: 'Q1 2024 (জানুয়ারি-মার্চ)', profitAmount: 1562.50, distributionDate: '2024-04-01' },
          { period: 'Q4 2023 (অক্টোবর-ডিসেম্বর)', profitAmount: 1562.50, distributionDate: '2024-01-01' },
        ]
      }
    ],
    accountsLedger: {
      chartSummary: [
        { accountCode: '1001-SAVINGS', accountName: 'সদস্য সাধারণ সঞ্চয় হিসাব (General Savings)', accountType: 'Liability', balance: 135000 },
        { accountCode: '3001-SHARE', accountName: 'সদস্য শেয়ার মূলধন হিসাব (Share Capital)', accountType: 'Equity', balance: 15000 },
        { accountCode: '1005-LOAN-REC', accountName: 'মুদারাহা বিনিয়োগ পাওনা (Financing Receivable)', accountType: 'Asset', balance: 50000 },
        { accountCode: '3005-INV-SCHEME', accountName: 'প্রকল্প বিনিয়োগ অংশগ্রহণ (Project Equity)', accountType: 'Equity', balance: 50000 },
      ],
      ledgerEntries: [
        { entryNo: 'LEDGER-2024-102', date: '2024-11-15', voucherNo: 'VCH-8921', description: 'নভেম্বর ২০২৪ সঞ্চয় জমা গ্রহণ', accountCode: '1001-SAVINGS', accountName: 'সদস্য সাধারণ সঞ্চয় হিসাব', debit: 0, credit: 2000, postedBy: 'রফিকুল ইসলাম (ক্যাশিয়ার)' },
        { entryNo: 'LEDGER-2024-098', date: '2024-11-01', voucherNo: 'VCH-8850', description: 'অতিরিক্ত ৫টি শেয়ার ক্রয় মূলধন', accountCode: '3001-SHARE', accountName: 'সদস্য শেয়ার মূলধন হিসাব', debit: 0, credit: 5000, postedBy: 'এডমিন' },
        { entryNo: 'LEDGER-2024-085', date: '2024-10-25', voucherNo: 'VCH-8799', description: 'লোন কিস্তি ১০ পরিশোধ', accountCode: '1005-LOAN-REC', accountName: 'মুদারাহা বিনিয়োগ পাওনা', debit: 5000, credit: 0, postedBy: 'মো: কামাল (কালেক্টর)' },
        { entryNo: 'LEDGER-2024-070', date: '2024-10-01', voucherNo: 'VCH-8710', description: 'প্রকল্প মুনাফা প্রদেয় ক্রেডিট', accountCode: '3005-INV-SCHEME', accountName: 'প্রকল্প বিনিয়োগ অংশগ্রহণ', debit: 0, credit: 1562.50, postedBy: 'অ্যাকাউন্ট্যান্ট' },
      ]
    },
    documents: [
      { id: 'DOC-001', title: 'স্বাক্ষরিত সদস্যপদ আবেদন ফরম (Membership Form)', category: 'form', fileType: 'pdf', fileSize: '1.8 MB', uploadDate: '2022-01-10', downloadUrl: '#' },
      { id: 'DOC-002', title: 'জাতীয় পরিচয়পত্র (NID Card Copy - Smart Card)', category: 'nid', fileType: 'png', fileSize: '650 KB', uploadDate: '2022-01-10', downloadUrl: '#' },
      { id: 'DOC-003', title: 'মুদারাবা বিনিয়োগ চুক্তিপত্র (Financing Agreement Deed)', category: 'contract', fileType: 'pdf', fileSize: '2.4 MB', uploadDate: '2024-01-01', downloadUrl: '#' },
      { id: 'DOC-004', title: 'বার্ষিক সঞ্চয় ও লাভ-ক্ষতি হিসাব বিবরণী (Annual Statement 2023)', category: 'statement', fileType: 'pdf', fileSize: '1.2 MB', uploadDate: '2024-01-15', downloadUrl: '#' },
    ],
    activities: [
      { id: 'ACT-501', timestamp: '2024-11-20 14:32', action: 'ডাইরেক্ট পেমেন্ট ক্লেম জমা', category: 'payment_claim', details: '৳২,০০০ বিকাশ ট্র্যান্সফার ট্রানজেকশন #BK89234XLM জমা দিয়েছেন', ipAddress: '103.145.72.12' },
      { id: 'ACT-500', timestamp: '2024-11-15 10:15', action: 'ক্যাশিয়ার কর্তৃক ফি রসিদ ইস্যু', category: 'profile_update', details: 'রসিদ #RCPT-2024-089 মাধ্যমে ৳২,৫০০ গ্রহণ নিশ্চিত করা হয়েছে', ipAddress: '192.168.1.10 (Internal System)' },
      { id: 'ACT-499', timestamp: '2024-11-01 09:00', action: 'সদস্য প্রোফাইল দর্শন', category: 'view', details: 'এডমিন ড্যাশবোর্ড থেকে সদস্য বিবরণ দেখা হয়েছে', ipAddress: '103.145.72.12' },
    ]
  };
}
