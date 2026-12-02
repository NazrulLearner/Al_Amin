// src/modules/members/components/profile/self/SelfKpiCards.tsx
import React from 'react';
import { formatCurrency } from '../helpers';
import { toBn } from '../../../../contributions/utils/claimHelpers';

interface Props {
  savings: number;
  shares: number;
  shareValue: number;
  dueAmount: number;
  reviewAmount: number;
  loanBalance: number;
  nextInstallmentDate?: string;
}

const Kpi: React.FC<{ label: string; value: string; sub: string; valueCls?: string }> = ({ label, value, sub, valueCls = 'text-gray-900' }) => (
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
    <p className="text-sm text-gray-500">{label}</p>
    <p className={`mt-0.5 text-2xl font-bold leading-tight ${valueCls}`}>{value}</p>
    <p className="mt-0.5 text-xs text-gray-500">{sub}</p>
  </div>
);

const SelfKpiCards: React.FC<Props> = (p) => (
  <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <Kpi label="আমার সঞ্চয়" value={formatCurrency(p.savings)} sub="শেয়ার সহ মোট জমা" />
    <Kpi label="আমার শেয়ার" value={`${toBn(p.shares)}টি`} sub={`মূল্য ${formatCurrency(p.shares * p.shareValue)}`} />
    <Kpi
      label="বকেয়া ফি"
      value={formatCurrency(p.dueAmount)}
      valueCls={p.dueAmount > 0 ? 'text-red-700' : 'text-green-700'}
      sub={p.reviewAmount > 0 ? `আরও ${formatCurrency(p.reviewAmount)} যাচাই চলছে` : p.dueAmount > 0 ? 'দাবি করতে পারেন' : 'কোনো বকেয়া নেই'}
    />
    <Kpi label="লোন বকেয়া" value={formatCurrency(p.loanBalance)} sub={p.nextInstallmentDate ? `পরবর্তী কিস্তি ${p.nextInstallmentDate}` : 'সক্রিয় লোন নেই'} />
  </section>
);

export default SelfKpiCards;
