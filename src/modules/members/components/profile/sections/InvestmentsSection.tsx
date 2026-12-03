// src/modules/members/components/profile/sections/InvestmentsSection.tsx
import React from 'react';
import { TrendingUp, Percent } from 'lucide-react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatCurrency, formatDateBD } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

const investmentGradient: Record<string, string> = {
  active: 'from-purple-500 to-violet-600',
  matured: 'from-emerald-500 to-green-600',
};

const InvestmentCard: React.FC<{ inv: NonNullable<MemberProfileFullData['investments']>[number] }> = ({ inv }) => {
  const totalValue = inv.investedAmount + inv.profitEarned;
  const profitPct = inv.investedAmount > 0
    ? ((inv.profitEarned / inv.investedAmount) * 100).toFixed(1)
    : '0';
  const grad = inv.status === 'active' ? investmentGradient.active : investmentGradient.matured;
  const totalPaidPct = inv.investedAmount > 0
    ? Math.round((totalValue / (inv.investedAmount + inv.investedAmount)) * 100) // placeholder visual
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Gradient header */}
      <div className={`bg-gradient-to-r ${grad} text-white p-5`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-white/70 text-sm">{inv.schemeName}</p>
            <h3 className="text-xl font-bold mt-0.5">{formatCurrency(totalValue)}</h3>
            <p className="text-white/60 text-xs mt-0.5">Total Value</p>
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/20 rounded-full backdrop-blur-sm">
              <Percent size={14} />
              <span className="font-bold text-sm">{inv.profitRate}% ROI</span>
            </div>
            <p className="text-xs text-white/60 mt-2">
              {inv.status === 'active' ? 'Active Investment' : 'Matured'}
            </p>
          </div>
        </div>

        {/* Profit highlight */}
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 bg-white/15 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-white/80 rounded-full"
              style={{ width: `${Math.min(100, Math.max(5, parseFloat(profitPct)))}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-yellow-300 whitespace-nowrap">+{formatCurrency(inv.profitEarned)}</span>
        </div>
      </div>

      {/* Details grid */}
      <div className="p-5 grid grid-cols-3 gap-4">
        {[
          { label: 'Invested Amount', value: formatCurrency(inv.investedAmount), color: 'text-purple-600' },
          { label: 'Profit Earned', value: formatCurrency(inv.profitEarned), color: 'text-green-600' },
          { label: 'Share Count', value: `${inv.shareCount} pcs`, color: 'text-blue-600' },
        ].map((item, i) => (
          <div key={i} className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">{item.label}</p>
            <p className={`font-bold text-sm ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Meta info */}
      <div className="px-5 pb-4 flex items-center gap-4 text-xs text-gray-400 flex-wrap">
        <span>৳{inv.shareValue.toLocaleString()} per share</span>
        <span className="w-px h-3 bg-gray-200" />
        <span>Start: {formatDateBD(inv.startDate)}</span>
        <span className="w-px h-3 bg-gray-200" />
        <span>Maturity: {formatDateBD(inv.maturityDate)}</span>
      </div>

      {/* Profit history table */}
      {inv.profitHistory.length > 0 && (
        <div className="border-t border-gray-50 px-5 py-4">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <TrendingUp size={12} className="text-purple-500" />
            Profit Distribution History
          </h4>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="text-left py-2 px-4 font-medium">Period</th>
                  <th className="text-right py-2 px-4 font-medium">Profit</th>
                  <th className="text-left py-2 px-4 font-medium">Distribution Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {inv.profitHistory.map((ph, idx) => (
                  <tr key={idx} className="hover:bg-purple-50/40 transition-colors">
                    <td className="py-2.5 px-4 text-gray-600 whitespace-nowrap">{ph.period}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-green-600 whitespace-nowrap">{formatCurrency(ph.profitAmount)}</td>
                    <td className="py-2.5 px-4 text-gray-500 text-xs whitespace-nowrap">{formatDateBD(ph.distributionDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const InvestmentsSection: React.FC<Props> = ({ data }) => (
  <div className="space-y-5">
    {data.investments.map((inv) => (
      <InvestmentCard key={inv.investmentId} inv={inv} />
    ))}
    {data.investments.length === 0 && (
      <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <TrendingUp size={32} className="text-gray-300" />
        </div>
        <p className="text-gray-400 font-medium">No investment records</p>
        <p className="text-gray-300 text-sm mt-1">This member has no investments</p>
      </div>
    )}
  </div>
);

export default InvestmentsSection;
