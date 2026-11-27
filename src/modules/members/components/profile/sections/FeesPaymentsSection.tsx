// src/modules/members/components/profile/sections/FeesPaymentsSection.tsx
import React from 'react';
import { Receipt, CreditCard, Landmark } from 'lucide-react';
import type { MemberProfileFullData } from '../../../data/mockMemberProfileData';
import { formatCurrency, formatDateBD, getStatusBadge } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

const methodIcon: Record<string, React.ReactNode> = {
  cash: <Receipt size={14} className="text-green-600" />,
  bank_transfer: <Landmark size={14} className="text-blue-600" />,
  mobile_banking: <CreditCard size={14} className="text-purple-600" />,
};

const FeesPaymentsSection: React.FC<Props> = ({ data }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    {/* Card Header */}
    <div className="px-5 py-3.5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
        <Receipt size={18} className="text-green-600" />
      </div>
      <h3 className="font-semibold text-gray-800 text-sm">ফি ও পেমেন্ট ইতিহাস</h3>
      <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full font-medium">
        {data.fees.length} টি রেকর্ড
      </span>
    </div>

    {/* Table */}
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50">
            <th className="text-left py-3 px-5 font-medium">রসিদ নং</th>
            <th className="text-left py-3 px-5 font-medium">ফি ধরন</th>
            <th className="text-left py-3 px-5 font-medium">সময়কাল</th>
            <th className="text-right py-3 px-5 font-medium">পরিমাণ</th>
            <th className="text-left py-3 px-5 font-medium">জমার তারিখ</th>
            <th className="text-left py-3 px-5 font-medium hidden sm:table-cell">পদ্ধতি</th>
            <th className="text-center py-3 px-5 font-medium">স্ট্যাটাস</th>
            <th className="text-left py-3 px-5 font-medium hidden md:table-cell">যাচাইকারী</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.fees.map((fee) => {
            const statusStyle = getStatusBadge(fee.status);
            return (
              <tr key={fee.id} className="hover:bg-green-50/20 transition-colors group">
                <td className="py-3 px-5 font-mono text-xs text-gray-500 whitespace-nowrap">{fee.receiptNo}</td>
                <td className="py-3 px-5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      fee.feeType.includes('যোগ') ? 'bg-blue-500' :
                      fee.feeType.includes('বার্ষিক') ? 'bg-purple-500' :
                      fee.feeType.includes('জমা') ? 'bg-green-500' :
                      'bg-gray-400'
                    }`} />
                    <span className="font-medium text-gray-700 text-xs truncate">{fee.feeType}</span>
                  </div>
                </td>
                <td className="py-3 px-5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-xs whitespace-nowrap">
                    {fee.period}
                  </span>
                </td>
                <td className="py-3 px-5 text-right font-bold text-gray-800 whitespace-nowrap">{formatCurrency(fee.amount)}</td>
                <td className="py-3 px-5 text-gray-500 whitespace-nowrap text-xs">{formatDateBD(fee.paymentDate)}</td>
                <td className="py-3 px-5 hidden sm:table-cell">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 whitespace-nowrap">
                    {methodIcon[fee.method?.toLowerCase()] || <Receipt size={14} className="text-gray-400" />}
                    {fee.method || '-'}
                  </div>
                </td>
                <td className="py-3 px-5 text-center whitespace-nowrap">
                  <span className={`inline-flex px-2.5 py-1 text-xs rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                    {statusStyle.label}
                  </span>
                </td>
                <td className="py-3 px-5 text-xs text-gray-400 hidden md:table-cell whitespace-nowrap">
                  {fee.verifiedBy ? (
                    <span className="flex items-center gap-1 text-green-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {fee.verifiedBy}
                    </span>
                  ) : <span className="text-gray-300">—</span>}
                </td>
              </tr>
            );
          })}
          {data.fees.length === 0 && (
            <tr>
              <td colSpan={8} className="text-center py-10 text-gray-400">
                <Receipt size={32} className="mx-auto mb-2 opacity-30" />
                <p>কোনো ফি রেকর্ড নেই</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default FeesPaymentsSection;
