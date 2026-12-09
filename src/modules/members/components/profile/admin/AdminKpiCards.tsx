// src/modules/members/components/profile/admin/AdminKpiCards.tsx
// 6 KPIs — 2-col mobile, 6-col desktop
import React from 'react';
import { AlertCircle, Banknote, Landmark, Layers, Receipt, type LucideIcon } from 'lucide-react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatCurrency } from '../helpers';

interface Props {
  data: MemberProfileFullData;
  dueAmount: number;
  dueMonthCount: number;
}

type Tone = 'green' | 'blue' | 'red' | 'amber' | 'violet' | 'gray';
const TONES: Record<Tone, string> = {
  green: 'bg-green-50 text-green-700', blue: 'bg-blue-50 text-blue-700', red: 'bg-red-50 text-red-700',
  amber: 'bg-amber-50 text-amber-700', violet: 'bg-violet-50 text-violet-700', gray: 'bg-gray-100 text-gray-600',
};

const Kpi: React.FC<{ label: string; value: string; sub: string; cls?: string; Icon: LucideIcon; tone: Tone; alert?: boolean }> =
  ({ label, value, sub, cls = 'text-gray-900', Icon, tone, alert }) => (
  <div className={`min-w-0 rounded-2xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${alert ? 'border-red-200 ring-1 ring-red-100' : 'border-gray-100'}`}>
    <div className="flex items-center justify-between gap-2">
      <p className="truncate text-xs font-medium text-gray-500 sm:text-sm">{label}</p>
      <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${TONES[tone]}`}><Icon size={16} /></span>
    </div>
    <p className={`mt-2 text-xl font-bold leading-tight tabular-nums sm:text-2xl ${cls}`}>{value}</p>
    <p className="mt-1 truncate text-xs text-gray-500">{sub}</p>
  </div>
);

const AdminKpiCards: React.FC<Props> = ({ data, dueAmount, dueMonthCount }) => {
  const paidFees = data.fees.filter((f) => f.status === 'approved');
  const totalFees = paidFees.reduce((s, f) => s + f.amount, 0);
  const activeLoans = data.financing.filter((l) => l.status === 'active');
  const left = activeLoans.reduce((s, l) => s + Math.max(0, l.totalInstallments - l.paidInstallments), 0);

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
      <Kpi Icon={Banknote} tone="green" label="Savings Balance" value={formatCurrency(data.kpis.contributionBalance)} sub="Fee + Shares" />
      <Kpi Icon={Layers} tone="blue" label="Shares" value={`${data.savings.totalShares} pcs`} sub={`Value ${formatCurrency(data.savings.totalShareCapital)}`} />
      <Kpi Icon={AlertCircle} tone={dueAmount > 0 ? 'red' : 'green'} alert={dueAmount > 0} label="Due" value={formatCurrency(dueAmount)} cls={dueAmount > 0 ? 'text-red-700' : 'text-green-700'}
        sub={dueAmount > 0 ? `${dueMonthCount} month${dueMonthCount > 1 ? 's' : ''} unpaid` : 'No dues'} />
      <Kpi Icon={Landmark} tone={activeLoans.length > 0 ? 'amber' : 'gray'} label="Loan Due" value={formatCurrency(data.kpis.loanBalance)}
        sub={activeLoans.length > 0
          ? `${activeLoans.length} active loan${activeLoans.length > 1 ? 's' : ''} · ${left} installment${left !== 1 ? 's' : ''} left`
          : 'No active loan'} />
      <Kpi Icon={Receipt} tone="gray" label="Total Fees Paid" value={formatCurrency(totalFees)} sub={`${paidFees.length} payment${paidFees.length !== 1 ? 's' : ''}`} />
    </section>
  );
};

export default AdminKpiCards;
