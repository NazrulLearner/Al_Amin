# Al Amin Somity — Complete App File Structure Directory

> **Generated on:** 2026-12-09  
> **Scope:** Full codebase file, folder, components, context, services, and configuration tree.

---

## 1. Project Root & Configuration

```text
├── .claude/
│   └── settings.local.json
├── .env
├── .firebaserc
├── .gitignore
├── .vscode/
│   └── settings.json
├── CLAUDE.md
├── COLLECTOR_CHANGES_SUMMARY.md
├── COLLECTOR_ROLE_DOCUMENTATION.md
├── COLLECTOR_USAGE_GUIDE.md
├── README.md
├── build-check.txt
├── dist/                  # build output (gitignored)
├── eslint.config.js
├── firebase.json
├── functions/             # dormant — see §3
├── index.html
├── node_modules/          # installed deps (gitignored)
├── package-lock.json
├── package.json
├── postcss.config.js
├── public/
│   └── vite.svg
├── screenshots/           # manual responsive-test captures
│   ├── 320px.png
│   ├── 375px.png
│   ├── 375px-debug.png
│   ├── 390px.png
│   ├── 430px.png
│   ├── 768px.png
│   ├── 1024px.png
│   └── 1280px.png
├── scripts/
│   └── test-responsive.js
├── stats.html             # build-size analysis report
├── tailwind.config.js
├── test-navigation-links.cjs
├── test-public-routes.cjs
├── tsconfig.app.tsbuildinfo
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 2. Documentation (`docs/`)

```text
docs/
├── ADD_MEMBER_AUDIT_FINDINGS.md
├── APP_FILE_STRUCTURE.md
├── BUSINESS_RULES.md
├── COLLECTION_INVENTORY.md
├── DATA_MODEL.md
├── DECISIONS.md
├── FINANCIAL_LEDGER_DESIGN.md
├── FINDINGS.md
├── MASTER_PLAN.md
├── MIGRATION_PLAN.md
├── MODULE_AUDIT.md
├── MODULE_SIDEBAR_AUDIT_REPORT.md
├── MPDESIGN_EXTRACT_ANALYSIS.md
├── PLAN_RECONCILIATION.md
├── PROGRESS.md
├── ROLE_PERMISSION_MATRIX.md
├── SECURITY_AUDIT.md
├── SECURITY_RULES_PLAN.md
└── SETTINGS_MATRIX.md
```

---

## 3. Firebase Cloud Functions (`functions/`)

```text
functions/
├── .eslintrc.js
├── lib/
│   ├── index.js
│   └── index.js.map
├── package.json
├── package-lock.json
├── src/
│   └── index.ts
├── tsconfig.dev.json
└── tsconfig.json
```

---

## 4. Source Core (`src/`)

```text
src/
├── App.css
├── App.tsx
├── main.tsx
├── index.css
├── assets/
│   └── react.svg
├── lib/
│   └── utils.ts
├── app/
│   ├── context/
│   │   └── SomitySettingsProvider.tsx
│   ├── layouts/
│   │   ├── DashboardLayout.tsx
│   │   ├── DashboardRedirect.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   ├── providers/
│   │   └── AuthProvider.tsx
│   └── routes/
│       ├── AppRoutes.tsx
│       └── RouteRegistry.tsx
├── navigation/
│   ├── menuBuilder.ts
│   ├── menuConfig.ts
│   └── menuFilter.ts
├── services/
│   └── firebase/
│       ├── firebase.ts
│       └── firebaseCollections.ts
├── shared/
│   ├── components/
│   │   ├── Common/
│   │   │   ├── AmountDisplay.tsx
│   │   │   ├── BankInfoCard.tsx
│   │   │   ├── BankInfoFields.tsx
│   │   │   └── Pagination.tsx
│   │   └── ui/
│       │   ├── button.tsx
│       │   ├── card.tsx
│       │   ├── checkbox.tsx
│       │   ├── Input.tsx
│       │   ├── label.tsx
│       │   ├── select.tsx
│       │   ├── switch.tsx
│       │   └── tabs.tsx
│   ├── data/
│   │   ├── bangladesh.json
│   │   ├── divisions.json
│   │   └── districts.json
│   └── export/
│       ├── ExcelExport.tsx
│       ├── ExportMenu.tsx
│       ├── PDFExport.tsx
│       ├── PrintLayout.tsx
│       └── xlsxWriter.ts
├── types/
│   ├── address.ts
│   ├── bankTransactions.ts
│   ├── collector.ts
│   ├── common.ts
│   ├── financing.ts
│   ├── index.ts
│   ├── settings.ts
│   ├── superAdmin.ts
│   └── user.ts
└── utils/
    ├── calculations/
    │   ├── contributionCalculator.ts
    │   ├── financingCalculations.ts
    │   └── profitCalculations.ts
    ├── constants/
    │   ├── appConstants.ts
    │   └── firebaseConstants.ts
    ├── convert/
    │   └── bengaliNumberToWords.ts
    ├── financingStatus/
    │   └── financingFlow.ts
    ├── formatters/
    │   ├── amountFormatter.ts
    │   ├── currencyFormatter.ts
    │   └── dateFormatter.ts
    ├── generators/
    │   ├── FinancingID.ts
    │   ├── index.ts
    │   └── systemCounter.ts
    ├── helpers/
    │   ├── permissions.ts
    │   ├── roleChecker.ts
    │   └── routeHelpers.ts
    └── validators/
        └── contributionValidator.ts
```

---

## 5. Feature Modules (`src/modules/`)

### 5.1 Assets Module (`src/modules/assets/`)
```text
src/modules/assets/
├── constants/
│   ├── accountTypes.ts
│   └── assetCategories.ts
├── menu.ts
├── pages/
│   ├── AssetsRegister.tsx
│   ├── BankAccounts.tsx
│   ├── CapitalFlowPage.tsx
│   ├── CashManagement.tsx
│   ├── ExpensePage.tsx
│   ├── FinancialReports.tsx
│   ├── IncomePage.tsx
│   ├── index.tsx
│   ├── ProfitLossPage.tsx
│   └── WealthSummary.tsx
├── permissions.ts
├── routes.tsx
└── types/
    └── assets.types.ts
```

### 5.2 Auth Module (`src/modules/auth/`)
```text
src/modules/auth/
├── hooks/
│   └── useAuth.ts
├── pages/
│   ├── ForgotPassword.tsx
│   └── Login.tsx
├── permissions.ts
├── routes.tsx
└── services/
    └── authService.ts
```

### 5.3 Bank Transactions Module (`src/modules/bank-transactions/`)
```text
src/modules/bank-transactions/
├── hooks/
│   └── useBankTransactions.ts
├── index.ts
└── services/
    └── bankTransactionService.ts
```

### 5.4 Business Module (`src/modules/business/`)
```text
src/modules/business/
├── components/
│   ├── AddTransactionModal.tsx
│   ├── BusinessCard.tsx
│   ├── BusinessForm.tsx
│   ├── BusinessOwnerList.tsx
│   └── BusinessTransactionList.tsx
├── menu.ts
├── pages/
│   ├── BusinessCreatePage.tsx
│   ├── BusinessDetailPage.tsx
│   ├── BusinessListPage.tsx
│   └── BusinessUpdatePage.tsx
├── permissions.ts
├── routes.tsx
├── services/
│   └── businessService.ts
├── types/
│   └── business.types.ts
└── utils/
    └── businessHelpers.ts
```

### 5.5 Cashier Module (`src/modules/cashier/`)
```text
src/modules/cashier/
├── menu.ts
├── pages/
│   ├── cashierOverview.tsx
│   ├── cashIn.tsx
│   ├── cashOut.tsx
│   ├── ledger.tsx
│   ├── report.tsx
│   └── transfer.tsx
├── permissions.ts
└── routes.tsx
```

### 5.6 Communication Module (`src/modules/communication/`)
```text
src/modules/communication/
├── menu.ts
├── pages/
│   ├── chat.tsx
│   ├── committee-messages.tsx
│   ├── index.tsx
│   └── notices.tsx
├── permissions.ts
└── routes.tsx
```

### 5.7 Contributions Module (`src/modules/contributions/`)
```text
src/modules/contributions/
├── components/
│   ├── BankAccountSelector.tsx
│   ├── claim/
│   │   ├── ClaimMonthStep.tsx
│   │   ├── ClaimPaymentStep.tsx
│   │   ├── ClaimReviewStep.tsx
│   │   ├── ClaimStepper.tsx
│   │   ├── ClaimSuccess.tsx
│   │   ├── ClaimSummaryAside.tsx
│   │   └── index.ts
│   ├── CollectionStatusSection.tsx
│   ├── CollectorSelect.tsx
│   ├── ContributionStatusCard.tsx
│   ├── ContributionSummary.tsx
│   ├── index.ts
│   ├── MemberSearchCard.tsx
│   ├── MonthSelector.tsx
│   └── PaymentMethodSelector.tsx
├── menu.ts
├── pages/
│   ├── ClaimFee.tsx
│   ├── ClaimReview.tsx
│   ├── CollectionStatusReport.tsx
│   ├── ContributionEntry.tsx
│   ├── ContributionHistory.tsx
│   ├── ContributionReports.tsx
│   ├── index.tsx
│   ├── PendingContribution.tsx
│   └── Receipt.tsx
├── permissions.ts
├── routes.tsx
├── services/
│   ├── claimService.ts
│   ├── contributionService.ts
│   ├── index.ts
│   ├── memberDueService.ts
│   └── summaryService.ts
├── types/
│   ├── claims.ts
│   └── contributions.ts
└── utils/
    ├── claimHelpers.ts
    └── claimRoles.ts
```

### 5.8 Deposits Module (`src/modules/deposits/`)
```text
src/modules/deposits/
├── components/
│   └── DataUnavailableBanner.tsx
├── menu.ts
├── pages/
│   ├── DepositEntry.tsx
│   ├── DepositHistory.tsx
│   └── index.tsx
├── permissions.ts
├── routes.tsx
├── services/
│   └── depositService.ts
└── types/
    └── deposit.types.ts
```

### 5.9 Dashboards Module (`src/modules/dashboards/`)
```text
src/modules/dashboards/
├── components/
│   ├── ChangeRequestsCard.tsx
│   ├── ClaimsSummaryCard.tsx
│   ├── QuickLinks.tsx
│   └── RoleDashboardShell.tsx
├── pages/
│   ├── AccountantDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── CashierDashboard.tsx
│   ├── CollectorDashboard.tsx
│   ├── ManagerDashboard.tsx
│   ├── MemberDashboard.tsx
│   └── PresidentDashboard.tsx
└── routes.tsx
```

### 5.10 Financing Module (`src/modules/financing/`)
```text
src/modules/financing/
├── components/
│   ├── Application/
│   │   ├── ApplicantForm.tsx
│   │   ├── ApplicationSuccess.tsx
│   │   ├── DocumentUpload.tsx
│   │   ├── FinancingDetailsForm.tsx
│   │   ├── FinancingTypeSelection.tsx
│   │   └── FinancingTypeSelector.tsx
│   ├── CreateFinance/
│   │   ├── step1.tsx
│   │   ├── step2.tsx
│   │   └── step3.tsx
│   ├── DisbursementModal.tsx
│   ├── FinancingDetails/
│   │   ├── IjarahForm.tsx
│   │   ├── IstisnaForm.tsx
│   │   ├── KafalahForm.tsx
│   │   ├── MudarabaForm.tsx
│   │   ├── MurabahaForm.tsx
│   │   ├── MusharakaForm.tsx
│   │   ├── QardHasanahForm.tsx
│   │   ├── SalamForm.tsx
│   │   └── TawarruqForm.tsx
│   ├── InstallmentScheduleModal.tsx
│   ├── RepaymentModal.tsx
│   └── TermsModal.tsx
├── constants.ts
├── hooks/
│   └── useFinancingApplication.ts
├── menu.ts
├── pages/
│   ├── ActiveFinancingPage.tsx
│   ├── CompletedFinancingPage.tsx
│   ├── CreateFinancingPage.tsx
│   ├── FinancingApplicationDetailsPage.tsx
│   ├── FinancingDashboardPage.tsx
│   ├── FinancingDetailsPage.tsx
│   ├── FinancingHistoryPage.tsx
│   ├── FinancingListPage.tsx
│   ├── FinancingReportPage.tsx
│   ├── PendingFinancingApplicationsPage.tsx
│   └── PendingFinancingPage.tsx
├── permissions.ts
├── routes.tsx
├── schemas/
│   ├── base.json
│   ├── ijarah.json
│   ├── istisna.json
│   ├── kafalah.json
│   ├── mudaraba.json
│   ├── murabaha.json
│   ├── musharaka.json
│   ├── qardHasanah.json
│   ├── salam.json
│   └── tawarruq.json
├── services/
│   ├── FinancingService.ts
│   └── loanCollectionService.ts
└── utils/
    ├── installmentCalculator.ts
    └── schemaValidator.ts
```

### 5.11 Investments Module (`src/modules/Investments/`)
```text
src/modules/Investments/
├── INVESTMENT_MODULE_NOTES.md
├── investments.css
├── firestore.rules.template
├── tailwind-tokens.optional.md
├── menu.ts
├── permissions.ts
├── routes.tsx
├── components/
│   └── investment/
│       ├── Badges.tsx
│       ├── Card.tsx
│       ├── Charts.tsx
│       ├── DeleteInvestmentDialog.tsx
│       ├── ExportButton.tsx
│       ├── InfoTip.tsx
│       ├── InvestmentTable.tsx
│       ├── ListFilters.tsx
│       ├── NumberInput.tsx
│       ├── ParticipantManager.tsx
│       └── tabs/
│           ├── ApprovalTab.tsx
│           ├── DocumentsTab.tsx
│           ├── FundingTab.tsx
│           ├── InvestorsTab.tsx
│           ├── OverviewTab.tsx
│           ├── ReturnsTab.tsx
│           ├── TimelineTab.tsx
│           └── TransactionsTab.tsx
├── constants/
│   ├── investmentConstants.ts
│   └── investmentFieldHelp.ts
├── hooks/
│   └── useInvestmentData.ts
├── pages/
│   ├── InvestmentCreatePage.tsx
│   ├── InvestmentDetailPage.tsx
│   └── InvestmentListPage.tsx
├── services/
│   ├── documentService.ts
│   ├── fundingService.ts
│   ├── historyService.ts
│   ├── index.ts
│   ├── investmentOps.ts
│   ├── investmentService.ts
│   ├── participantService.ts
│   ├── returnService.ts
│   └── transactionService.ts
├── types/
│   ├── index.ts
│   └── investment.types.ts
└── utils/
    ├── actor.ts
    ├── cn.ts
    ├── investmentExport.ts
    ├── investmentListFilters.ts
    ├── investmentUtils.ts
    └── investmentValidation.ts
```

### 5.12 Members Module (`src/modules/members/`)
```text
src/modules/members/
├── components/
│   ├── addMember/
│   │   └── AddressSelect.tsx
│   ├── memberList/
│   │   ├── EditMember.tsx
│   │   ├── MemberTable.tsx
│   │   ├── SearchFilter.tsx
│   │   └── StatisticsCards.tsx
│   └── profile/
│       ├── ProfileStates.tsx
│       ├── admin/
│       │   ├── index.ts
│       │   ├── AdminHeader.tsx
│       │   ├── AdminKpiCards.tsx
│       │   ├── AdminProfileView.tsx
│       │   ├── adminProfile.constants.ts
│       │   └── tabs/
│       │       └── AdminOverviewTab.tsx
│       ├── helpers.ts
│       ├── self/
│       │   ├── index.ts
│       │   ├── SelfFeeStrip.tsx
│       │   ├── SelfHeader.tsx
│       │   ├── SelfKpiCards.tsx
│       │   ├── SelfProfileView.tsx
│       │   ├── SelfUi.tsx
│       │   ├── selfProfile.constants.ts
│       │   └── tabs/
│       │       ├── SelfDocumentsTab.tsx
│       │       ├── SelfFeesTab.tsx
│       │       ├── SelfLoanInvestTab.tsx
│       │       ├── SelfOverviewTab.tsx
│       │       └── SelfPersonalTab.tsx
│       └── sections/
│           ├── AccountsLedgerSection.tsx
│           ├── ActivityHistorySection.tsx
│           ├── DocumentsReportsSection.tsx
│           ├── FeesPaymentsSection.tsx
│           ├── FinancingSection.tsx
│           ├── InvestmentsSection.tsx
│           ├── PersonalInfoSection.tsx
│           └── SavingsSharesSection.tsx
├── menu.ts
├── pages/
│   ├── AddMember.tsx
│   ├── ChangeRequests.tsx
│   ├── MemberProfilePage.tsx
│   ├── MembersPage.tsx
│   └── my-profile.tsx
├── permissions.ts
├── routes.tsx
├── services/
│   ├── memberProfileService.ts
│   ├── memberQueryService.ts
│   ├── memberService.ts
│   ├── memberValidation.ts
│   └── selfProfileService.ts
├── types/
│   ├── member.ts
│   └── profile.ts
└── utils/
    ├── imageCompression.ts
    └── memberExport.ts
```

### 5.13 Public Module (`src/modules/public/`)
```text
src/modules/public/
├── components/
│   ├── home/
│   │   ├── AboutPreview.tsx
│   │   ├── ActivitiesPreview.tsx
│   │   ├── ContactCTA.tsx
│   │   └── HeroSection.tsx
│   └── layout/
│       ├── PublicFooter.tsx
│       ├── PublicHeader.tsx
│       └── PublicLayout.tsx
├── constants/
│   └── nav.ts
├── pages/
│   ├── AboutUs.tsx
│   ├── Activities.tsx
│   ├── Contact.tsx
│   ├── FAQ.tsx
│   ├── Home.tsx
│   └── PrivacyTerms.tsx
├── routes.tsx
└── types/
    └── index.ts
```

### 5.14 Reports Module (`src/modules/reports/`)
```text
src/modules/reports/
├── menu.ts
├── pages/
│   ├── exportData.tsx
│   ├── financeReport.tsx
│   ├── index.tsx
│   ├── loanReports.tsx
│   └── memberReport.tsx
├── permissions.ts
└── routes.tsx
```

### 5.15 Settings Module (`src/modules/settings/`)
```text
src/modules/settings/
├── components/
│   ├── CollectionSettings.tsx
│   ├── CollectorSettings.tsx
│   ├── FeeSettings.tsx
│   ├── FinancialSettings.tsx
│   ├── FinancingSettings.tsx
│   ├── GeneralSettings.tsx
│   ├── InvestmentSettings.tsx
│   ├── IslamicFinanceSettings.tsx
│   ├── MemberSettings.tsx
│   ├── ReportSettings.tsx
│   ├── SecuritySettings.tsx
│   ├── ShareSettings.tsx
│   └── bank/
│       ├── BankAccountCard.tsx
│       ├── CollectorBankSettings.tsx
│       └── SomityBankSettings.tsx
├── constants/
│   └── bank.constants.ts
├── hooks/
│   ├── index.ts
│   ├── useBankAccounts.ts
│   ├── useBankAccountsForSettings.ts
│   └── useSettingsValidation.ts
├── menu.ts
├── pages/
│   ├── account.tsx
│   ├── index.tsx
│   ├── notifications.tsx
│   ├── roles.tsx
│   └── system.tsx
├── permissions.ts
└── routes.tsx
```

### 5.16 Super Admin Module (`src/modules/super-admin/`)
```text
src/modules/super-admin/
├── menu.ts
├── pages/
│   ├── Dashboard.tsx
│   ├── FirestoreInspector.tsx
│   ├── Logs.tsx
│   ├── settings.tsx
│   ├── UsageTracking.tsx
│   └── Users.tsx
├── permissions.ts
└── routes.tsx
```

### 5.17 Support Module (`src/modules/support/`)
```text
src/modules/support/
├── menu.ts
├── pages/
│   ├── about.tsx
│   ├── faq.tsx
│   └── index.tsx
├── permissions.ts
└── routes.tsx
```

### 5.18 Teams Module (`src/modules/teams/`)
```text
src/modules/teams/
├── menu.ts
├── pages/
│   ├── create.tsx
│   ├── index.tsx
│   ├── performance.tsx
│   └── teamHistory.tsx
├── permissions.ts
├── routes.tsx
└── types/
    └── team.ts
```

### 5.19 Treasury Module (`src/modules/treasury/`)
```text
src/modules/treasury/
├── components/
│   ├── bank/
│   │   ├── BankAccountCard.tsx
│   │   └── BankAccountForm.tsx
│   └── common/
│       ├── AccountSelector.tsx
│       ├── AmountInput.tsx
│       └── FinanceStatsCard.tsx
├── constants/
│   └── finance.constants.ts
├── menu.ts
├── pages/
│   ├── FundTransfer.tsx
│   ├── TransactionHistory.tsx
│   ├── bankAccounts.tsx
│   ├── bankLedger.tsx
│   ├── cashManagement.tsx
│   └── index.tsx
├── permissions.ts
├── routes.tsx
├── services/
│   ├── bank.service.ts
│   ├── cash.service.ts
│   ├── financeService.ts
│   └── index.ts
└── types/
    ├── bank.types.ts
    ├── cash.types.ts
    ├── index.ts
    ├── transaction.types.ts
    └── transfer.types.ts
```

### 5.20 Users Module (`src/modules/users/`)
```text
src/modules/users/
├── menu.ts
├── pages/
│   ├── AddUser.tsx
│   ├── CreateMemberAccount.tsx
│   ├── index.tsx
│   └── UserProfile.tsx
├── permissions.ts
└── routes.tsx
```
