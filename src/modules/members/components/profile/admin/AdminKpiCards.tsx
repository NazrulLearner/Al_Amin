// src/modules/members/components/profile/admin/AdminKpiCards.tsx
// ৬টি KPI — মোবাইলে ২ কলাম, ডেস্কটপে ৬ কলাম
import React from 'react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatCurrency } from '../helpers';
import { toBn } from '../../../../contributions/utils/claimHelpers';

interface Props {
  data: MemberProfileFullData;
  dueAmount: number;
  dueMonthCount: number;
}

const Kpi: React.FC<{ label: string; value: string; sub: string; cls?: string }> = ({ label, value, sub, cls = 'text-gray-900' }) => (
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
    <p className="truncate text-xs text-gray-500 sm:text-sm">{label}</p>
    <p className={`mt-1 text-xl font-bold leading-tight sm:text-2xl ${cls}`}>{value}</p>
    <p className="mt-1 text-xs text-gray-500">{sub}</p>
  </div>
);

const AdminKpiCards: React.FC<Props> = ({ data, dueAmount, dueMonthCount }) => {
  const paidFees = data.fees.filter((f) => f.status === 'approved');
  const totalFees = paidFees.reduce((s, f) => s + f.amount, 0);
  const loan = data.financing.find((l) => l.status === 'active');
  const left = loan ? loan.totalInstallments - loan.paidInstallments : 0;

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      <Kpi label="সঞ্চয় ব্যালেন্স" value={formatCurrency(data.kpis.contributionBalance)} sub="ফি + শেয়ার" />
      <Kpi label="শেয়ার" value={`${toBn(data.savings.totalShares)}টি`} sub={`মূল্য ${formatCurrency(data.savings.totalShareCapital)}`} />
      <Kpi label="বকেয়া" value={formatCurrency(dueAmount)} cls={dueAmount > 0 ? 'text-red-700' : 'text-green-700'}
        sub={dueAmount > 0 ? `${toBn(dueMonthCount)} মাস অপরিশোধিত` : 'কোনো বকেয়া নেই'} />
      <Kpi label="লোন বকেয়া" value={formatCurrency(data.kpis.loanBalance)} sub={loan ? `${toBn(left)}টি কিস্তি বাকি` : 'সক্রিয় লোন নেই'} />
      <Kpi label="বিনিয়োগ ROI" value={`${toBn(data.kpis.investmentRoi)}%`} cls="text-green-700" sub="বার্ষিক রিটার্ন" />
      <Kpi label="মোট ফি পরিশোধ" value={formatCurrency(totalFees)} sub={`${toBn(paidFees.length)}টি পেমেন্ট`} />
    </section>
  );
};

export default AdminKpiCards;
