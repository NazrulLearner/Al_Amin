// src/modules/members/components/profile/sections/AccountsLedgerSection.tsx
import React from 'react';
import { BookOpen, FileText } from 'lucide-react';
import type { MemberProfileFullData } from '../../../data/mockMemberProfileData';
import { formatCurrency, formatDateBD } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

const typeColors: Record<string, string> = {
  Asset: 'bg-blue-100 text-blue-700',
  Liability: 'bg-orange-100 text-orange-700',
  Equity: 'bg-green-100 text-green-700',
  Revenue: 'bg-purple-100 text-purple-700',
  Expense: 'bg-red-100 text-red-700',
};

const CardHeader: React.FC<{ icon: React.ReactNode; title: string; count?: number; color: string }> = ({ icon, title, count, color }) => (
  <div className={`px-5 py-3.5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center gap-3 rounded-t-2xl`}>
    <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
      {icon}
    </div>
    <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
    {count !== undefined && (
      <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full font-medium">
        {count} টি এন্ট্রি
      </span>
    )}
  </div>
);

const AccountsLedgerSection: React.FC<Props> = ({ data }) => (
  <div className="space-y-6">
    {/* Chart of Accounts */}
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <CardHeader
        icon={<BookOpen size={18} className="text-green-600" />}
        title="চার্ট অফ অ্যাকাউন্টস — সদস্যের হিসাব সারসংক্ষেপ"
        count={data.accountsLedger.chartSummary.length}
        color="bg-green-100"
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50">
              <th className="text-left py-3 px-5 font-medium">হিসাব কোড</th>
              <th className="text-left py-3 px-5 font-medium">হিসাবের নাম</th>
              <th className="text-left py-3 px-5 font-medium">ধরন</th>
              <th className="text-right py-3 px-5 font-medium">ব্যালেন্স</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.accountsLedger.chartSummary.map((acc) => (
              <tr key={acc.accountCode} className="hover:bg-green-50/20 transition-colors">
                <td className="py-3 px-5 font-mono text-xs text-gray-500 whitespace-nowrap">{acc.accountCode}</td>
                <td className="py-3 px-5 font-medium text-gray-700">{acc.accountName}</td>
                <td className="py-3 px-5 whitespace-nowrap">
                  <span className={`inline-flex px-2.5 py-1 text-xs rounded-full font-medium ${typeColors[acc.accountType] ?? 'bg-gray-100 text-gray-600'}`}>
                    {acc.accountType}
                  </span>
                </td>
                <td className={`py-3 px-5 text-right font-bold whitespace-nowrap ${acc.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(Math.abs(acc.balance))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Ledger Entries */}
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <CardHeader
        icon={<FileText size={18} className="text-blue-600" />}
        title="লেজার এন্ট্রি (সর্বশেষ)"
        count={data.accountsLedger.ledgerEntries.length}
        color="bg-blue-100"
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50">
              <th className="text-left py-3 px-5 font-medium">এন্ট্রি নং</th>
              <th className="text-left py-3 px-5 font-medium">তারিখ</th>
              <th className="text-left py-3 px-5 font-medium">ভাউচার নং</th>
              <th className="text-left py-3 px-5 font-medium">বিবরণ</th>
              <th className="text-left py-3 px-5 font-medium hidden md:table-cell">হিসাব</th>
              <th className="text-right py-3 px-5 font-medium">ডিবিট</th>
              <th className="text-right py-3 px-5 font-medium">ক্রೆডিট</th>
              <th className="text-left py-3 px-5 font-medium hidden lg:table-cell">পোস্ট করেছে</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.accountsLedger.ledgerEntries.map((entry) => (
              <tr key={entry.entryNo} className="hover:bg-blue-50/20 transition-colors">
                <td className="py-3 px-5 font-mono text-xs text-gray-500 whitespace-nowrap">{entry.entryNo}</td>
                <td className="py-3 px-5 text-gray-600 whitespace-nowrap">{formatDateBD(entry.date)}</td>
                <td className="py-3 px-5 font-mono text-xs text-gray-500 whitespace-nowrap">{entry.voucherNo}</td>
                <td className="py-3 px-5 text-gray-700 max-w-[200px] truncate">{entry.description}</td>
                <td className="py-3 px-5 text-xs text-gray-500 hidden md:table-cell whitespace-nowrap">{entry.accountName}</td>
                <td className="py-3 px-5 text-right text-red-600 font-semibold whitespace-nowrap">
                  {entry.debit > 0 ? formatCurrency(entry.debit) : <span className="text-gray-300">—</span>}
                </td>
                <td className="py-3 px-5 text-right text-green-600 font-semibold whitespace-nowrap">
                  {entry.credit > 0 ? formatCurrency(entry.credit) : <span className="text-gray-300">—</span>}
                </td>
                <td className="py-3 px-5 text-xs text-gray-400 hidden lg:table-cell whitespace-nowrap">{entry.postedBy}</td>
              </tr>
            ))}
            {data.accountsLedger.ledgerEntries.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-10 text-gray-400">
                  <p>কোনো লেজার এন্ট্রি নেই</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default AccountsLedgerSection;
