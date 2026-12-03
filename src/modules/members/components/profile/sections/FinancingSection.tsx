// src/modules/members/components/profile/sections/FinancingSection.tsx
import React from 'react';
import { Landmark, CheckCircle2, AlertCircle } from 'lucide-react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatCurrency, formatDateBD, getStatusBadge } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

const ProgressBar: React.FC<{ pct: number; color: string }> = ({ pct, color }) => (
  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
    <div
      className={`h-full rounded-full transition-all duration-700 ${color}`}
      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
    />
  </div>
);

const LoanCard: React.FC<{ loan: NonNullable<MemberProfileFullData['financing']>[number] }> = ({ loan }) => {
  const totalPaid = loan.installments
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const pctPaid = loan.sanctionedAmount > 0
    ? Math.round((totalPaid / loan.sanctionedAmount) * 100)
    : 0;

  const statusColors: Record<string, string> = {
    active: 'from-blue-500 to-cyan-500',
    completed: 'from-emerald-500 to-green-500',
    pending: 'from-amber-400 to-yellow-500',
  };
  const gradient = statusColors[loan.status] ?? 'from-gray-400 to-gray-500';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Gradient header */}
      <div className={`bg-gradient-to-r ${gradient} text-white p-5`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-white/70 text-sm">{loan.productType}</p>
            <h3 className="text-xl font-bold mt-0.5">Loan ID: {loan.loanId}</h3>
          </div>
          <span className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            loan.status === 'active' ? 'bg-white/20 text-white' :
            loan.status === 'completed' ? 'bg-emerald-300/30 text-white' :
            'bg-amber-300/30 text-white'
          }`}>
            {loan.status === 'active' ? <CheckCircle2 size={12} /> :
             loan.status === 'completed' ? <CheckCircle2 size={12} /> :
             <AlertCircle size={12} />}
            {loan.status === 'active' ? 'Active' : loan.status === 'completed' ? 'Completed' : 'Pending'}
          </span>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-4 mt-5">
          {[
            { label: 'Sanctioned Amount', value: formatCurrency(loan.sanctionedAmount) },
            { label: 'Outstanding', value: formatCurrency(loan.remainingBalance), highlight: true },
            { label: 'Monthly Installment', value: formatCurrency(loan.monthlyInstallment) },
          ].map((s, i) => (
            <div key={i} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-white/60 text-xs">{s.label}</p>
              <p className={`font-bold text-base mt-0.5 ${s.highlight ? 'text-yellow-300' : 'text-white'}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="px-5 py-4 border-b border-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>Payment Status</span>
          <span className="font-semibold text-green-600">{pctPaid}% Complete — ৳{formatCurrency(totalPaid).replace('৳ ', '')}</span>
        </div>
        <ProgressBar pct={pctPaid} color={pctPaid >= 100 ? 'bg-emerald-500' : 'bg-blue-500'} />
      </div>

      {/* Installment table */}
      <div className="p-5">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Landmark size={14} className="text-blue-500" />
          Installment Plan
        </h4>
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500">
                <th className="text-left py-2.5 px-4 font-medium">No.</th>
                <th className="text-left py-2.5 px-4 font-medium">Due Date</th>
                <th className="text-right py-2.5 px-4 font-medium">Amount</th>
                <th className="text-left py-2.5 px-4 font-medium">Payment Date</th>
                <th className="text-center py-2.5 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loan.installments.map((inst) => {
                const statusStyle = getStatusBadge(inst.status);
                return (
                  <tr key={inst.installmentNo} className="hover:bg-green-50/40 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-gray-500 whitespace-nowrap">{inst.installmentNo}</td>
                    <td className="py-2.5 px-4 text-gray-600 whitespace-nowrap">{formatDateBD(inst.dueDate)}</td>
                    <td className="py-2.5 px-4 text-right font-medium text-gray-700 whitespace-nowrap">{formatCurrency(inst.amount)}</td>
                    <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">
                      {inst.paidDate ? (
                        <span className="text-green-600">{formatDateBD(inst.paidDate)}</span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="py-2.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex px-2 py-0.5 text-xs rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusStyle.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const FinancingSection: React.FC<Props> = ({ data }) => (
  <div className="space-y-5">
    {data.financing.map((loan) => (
      <LoanCard key={loan.loanId} loan={loan} />
    ))}
    {data.financing.length === 0 && (
      <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Landmark size={32} className="text-gray-300" />
        </div>
        <p className="text-gray-400 font-medium">No financing records</p>
        <p className="text-gray-300 text-sm mt-1">This member has no active loans</p>
      </div>
    )}
  </div>
);

export default FinancingSection;
