// src/modules/members/components/profile/self/SelfKpiCards.tsx
import React from 'react';
import { AlertCircle, Banknote, Landmark, Receipt, TrendingUp } from 'lucide-react';
import type { Kpis, SavingsSummary } from '../../../types/profile';
import { formatCurrency } from '../helpers';

interface Props {
  personal: { shares: number; fullName: string };
  kpis: Kpis;
  fees: Array<{ amount: number; status: string }>;
  financing: Array<{ status: string; nextDueDate?: string; remainingBalance?: number }>;
  savings: SavingsSummary;
  claims: Array<{ id: string; amount: number; status: string }>;
}

const Kpi: React.FC<{ label: string; value: string; sub: string; Icon: typeof Banknote; tone: string }> =
  ({ label, value, sub, Icon, tone }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md">
    <div className="flex items-center justify-between gap-2">
      <p className="truncate text-xs font-medium text-gray-500 sm:text-sm">{label}</p>
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}><Icon size={16} /></span>
    </div>
    <p className="mt-2 text-xl font-bold leading-tight tabular-nums text-gray-900 sm:text-2xl">{value}</p>
    <p className="mt-1 truncate text-xs text-gray-500">{sub}</p>
  </div>
);

const SelfKpiCards: React.FC<Props> = ({ personal, kpis, fees, financing, savings, claims }) => {
  const paidFees = fees.filter((f) => f.status === 'approved');
  const totalFees = paidFees.reduce((s, f) => s + f.amount, 0);
  const activeLoan = financing.find((l) => l.status === 'active');
  const pendingClaims = claims.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <Kpi Icon={Banknote} tone="bg-green-50 text-green-700" label="My Savings" value={formatCurrency(kpis.contributionBalance)} sub="Total deposits with shares" />
      <Kpi Icon={Receipt} tone="bg-blue-50 text-blue-700" label="My Shares" value={`${personal.shares} pcs`} sub={`Value ${formatCurrency(savings.totalShareCapital)}`} />
      <Kpi Icon={AlertCircle} tone="bg-red-50 text-red-700" label="Due Fee" value={formatCurrency(kpis.dueAmount)} sub={
        pendingClaims > 0
          ? `Another ${formatCurrency(pendingClaims)} under review`
          : 'Can claim'
      } />
      <Kpi Icon={Landmark} tone="bg-amber-50 text-amber-700" label="Loan Due" value={formatCurrency(kpis.loanBalance)} sub={
        activeLoan && activeLoan.nextDueDate
          ? `Next installment ${activeLoan.nextDueDate}`
          : 'No active loan'
      } />
      <Kpi Icon={TrendingUp} tone="bg-violet-50 text-violet-700" label="Investment ROI" value={`${kpis.investmentRoi}%`} sub="Annual return" />
    </section>
  );
};

export default SelfKpiCards;
