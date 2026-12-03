// src/modules/members/components/profile/overview/RecentTransactions.tsx
// Recent transactions table — premium card design

import React from 'react';
import { Clock, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import type { OverviewTransaction } from '../../../data/mockMemberProfileData';
import { formatDateBD, getStatusBadge, formatCurrency } from '../helpers';

export interface RecentTransactionsProps {
  transactions: OverviewTransaction[];
}

const RecentTransactions: React.FC<RecentTransactionsProps> = ({ transactions }) => {
  const displayTxns = transactions.slice(0, 5);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-gray-50 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
            <Clock size={16} className="text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-800 text-sm">Last 5 Transactions</h3>
        </div>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          {transactions.length} total
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-50">
              <th className="text-left py-2.5 px-5 font-medium">Date</th>
              <th className="text-left py-2.5 px-5 font-medium">Type</th>
              <th className="text-right py-2.5 px-5 font-medium">Amount</th>
              <th className="text-left py-2.5 px-5 font-medium hidden sm:table-cell">Account</th>
              <th className="text-center py-2.5 px-5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {displayTxns.map((tx) => {
              const statusStyle = getStatusBadge(tx.status);
              // Data-matching logic: tx.type strings stored in Firestore may be in Bangla — do NOT translate these
              const isIncoming = tx.type.includes('জম') || tx.type.includes('ক্রেডিট');
              return (
                <tr key={tx.id} className="group hover:bg-green-50/30 transition-colors">
                  <td className="py-3 px-5 text-gray-500 whitespace-nowrap font-mono text-xs">
                    {formatDateBD(tx.date)}
                  </td>
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isIncoming ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {isIncoming
                          ? <ArrowDownLeft size={14} className="text-green-600" />
                          : <ArrowUpRight size={14} className="text-red-500" />
                        }
                      </div>
                      <span className="text-gray-700 font-medium text-xs truncate">{tx.type}</span>
                    </div>
                  </td>
                  <td className={`py-3 px-5 text-right font-bold text-sm whitespace-nowrap ${isIncoming ? 'text-green-600' : 'text-red-500'}`}>
                    {isIncoming ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                  <td className="py-3 px-5 text-xs text-gray-400 hidden sm:table-cell whitespace-nowrap">{tx.account}</td>
                  <td className="py-3 px-5 text-center whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-1 text-xs rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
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
  );
};

export default RecentTransactions;
