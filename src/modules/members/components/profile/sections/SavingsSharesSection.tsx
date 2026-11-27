// src/modules/members/components/profile/sections/SavingsSharesSection.tsx
import React, { useState, useMemo } from 'react';
import { Search, Download, ChevronLeft, ChevronRight, AlertCircle, TrendingUp, PiggyBank, Coins } from 'lucide-react';
import type { MemberProfileFullData } from '../../../data/mockMemberProfileData';
import { formatCurrency, formatDateBD, getStatusBadge } from '../helpers';

interface Props {
  data: MemberProfileFullData;
  refreshKey: number;
}

const SummaryCard: React.FC<{
  label: string;
  value: string | number;
  unit: string;
  icon: React.ReactNode;
  iconBg: string;
  valueColor: string;
  subtext: string;
}> = ({ label, value, unit, icon, iconBg, valueColor, subtext }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">{unit}</span>
    </div>
    <p className={`text-xl font-bold ${valueColor}`}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
    <p className="text-xs text-gray-500 mt-1 font-medium">{label}</p>
    <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>
  </div>
);

const SavingsSharesSection: React.FC<Props> = ({ data, refreshKey }) => {
  const { savings } = data;
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 5;

  const filteredHistory = useMemo(() => {
    return savings.history.filter((item) => {
      const matchesSearch = !searchTerm ||
        item.receiptId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.monthYear.includes(searchTerm) ||
        item.collectorName.toLowerCase().includes(searchTerm.toLowerCase());
      const itemDate = new Date(item.date);
      const fromDate = dateFrom ? new Date(dateFrom) : null;
      const toDate = dateTo ? new Date(dateTo) : null;
      const matchesDate = (!fromDate || itemDate >= fromDate) && (!toDate || itemDate <= toDate);
      return matchesSearch && matchesDate;
    });
  }, [searchTerm, dateFrom, dateTo, savings.history]);

  const prevLengthRef = React.useRef(filteredHistory.length);
  if (prevLengthRef.current !== filteredHistory.length) {
    setCurrentPage(0);
    prevLengthRef.current = filteredHistory.length;
  }

  const totalPages = Math.ceil(filteredHistory.length / pageSize);
  const paginatedHistory = filteredHistory.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  const handleExport = () => {
    const csv = [
      ['রসিদ নং', 'মাস/বছর', 'শেয়ার পরিস্থিতি', 'মাসিক সাঞ্চয়', 'মোট জমা', 'পেমেন্ট পদ্ধতি', 'কালেক্টর', 'স্ট্যাটাস'],
      ...filteredHistory.map(item => [
        item.receiptId,
        item.monthYear,
        formatCurrency(item.shareAmount),
        formatCurrency(item.monthlySavings),
        formatCurrency(item.totalPaid),
        item.paymentMethod,
        item.collectorName,
        item.status === 'confirmed' ? 'নিশ্চিত' : 'অপেক্ষমাণ',
      ]),
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `savings-history-${data.memberId}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <SummaryCard
          label="মোট শেয়ার"
          value={savings.totalShares}
          unit="টি"
          icon={<PiggyBank size={18} className="text-blue-600" />}
          iconBg="bg-blue-100"
          valueColor="text-blue-700"
          subtext="সক্রিয় শেয়ার সংখ্যা"
        />
        <SummaryCard
          label="শেয়ার মূল্য"
          value={formatCurrency(savings.shareValue)}
          unit="৳"
          icon={<Coins size={18} className="text-purple-600" />}
          iconBg="bg-purple-100"
          valueColor="text-purple-700"
          subtext="প্রতি শেয়ার মূল্য"
        />
        <SummaryCard
          label="মোট শেয়ার মূলধন"
          value={formatCurrency(savings.totalShareCapital)}
          unit="৳"
          icon={<TrendingUp size={18} className="text-indigo-600" />}
          iconBg="bg-indigo-100"
          valueColor="text-indigo-700"
          subtext="মোট বিনিয়োগিত"
        />
        <SummaryCard
          label="সাচ্চয়া ব্যালেন্স"
          value={formatCurrency(savings.totalSavingsBalance)}
          unit="৳"
          icon={<PiggyBank size={18} className="text-green-600" />}
          iconBg="bg-green-100"
          valueColor="text-green-700"
          subtext="মোট জমা ব্যালেন্স"
        />
        <SummaryCard
          label="আপ-টু-ডেট মাস"
          value={savings.monthsUpToDate}
          unit="মাস"
          icon={<Checkmark size={18} className="text-orange-600" />}
          iconBg="bg-orange-100"
          valueColor="text-orange-700"
          subtext="নিয়মিত শেয়ার পরিশোধ"
        />
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="🔍 খুঁজুন — রসিদ নং, মাস, কালেক্টর..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(0); }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(0); }}
              className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
            />
            <span className="text-gray-400 text-sm">থেকে</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setCurrentPage(0); }}
              className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
            />
            <span className="text-gray-400 text-sm">পর্যন্ত</span>
            <button
              onClick={handleExport}
              className="ml-auto px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 flex items-center gap-2 text-sm font-medium shadow-sm transition-all"
            >
              <Download size={16} /> এক্সপোর্ট CSV
            </button>
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="text-left py-3 px-4 font-semibold">তারিখ</th>
                <th className="text-left py-3 px-4 font-semibold">রসিদ নং</th>
                <th className="text-left py-3 px-4 font-semibold">মাস/বছর</th>
                <th className="text-right py-3 px-4 font-semibold">শেয়ার</th>
                <th className="text-right py-3 px-4 font-semibold">মাসিক সাচ্চয়া</th>
                <th className="text-right py-3 px-4 font-semibold">মোট জমা</th>
                <th className="text-left py-3 px-4 font-semibold hidden md:table-cell">পেমেন্ট পদ্ধতি</th>
                <th className="text-left py-3 px-4 font-semibold hidden md:table-cell">কালেক্টর</th>
                <th className="text-center py-3 px-4 font-semibold">স্ট্যাসস</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedHistory.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">
                    <p>কোনো রেকর্ড পাওয়া যায়নি</p>
                    <p className="text-xs mt-1">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন</p>
                  </td>
                </tr>
              ) : (
                paginatedHistory.map((item) => {
                  const statusStyle = getStatusBadge(item.status);
                  return (
                    <tr key={item.id} className="hover:bg-green-50/30 transition-colors">
                      <td className="py-3 px-4 text-gray-500 whitespace-nowrap font-mono text-xs">{formatDateBD(item.date)}</td>
                      <td className="py-3 px-4 font-mono text-gray-600 text-xs whitespace-nowrap">{item.receiptId}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-xs font-medium whitespace-nowrap">
                          {item.monthYear}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-gray-600 whitespace-nowrap">{formatCurrency(item.shareAmount)}</td>
                      <td className="py-3 px-4 text-right text-gray-600 whitespace-nowrap">{formatCurrency(item.monthlySavings)}</td>
                      <td className="py-3 px-4 text-right font-bold text-green-600 whitespace-nowrap">{formatCurrency(item.totalPaid)}</td>
                      <td className="py-3 px-4 text-xs text-gray-500 hidden md:table-cell whitespace-nowrap">{item.paymentMethod}</td>
                      <td className="py-3 px-4 text-xs text-gray-500 hidden md:table-cell whitespace-nowrap">{item.collectorName}</td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-1 text-xs rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                          {statusStyle.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              পৃষ্ঠা {currentPage + 1} / {totalPages} — মোট <span className="font-semibold text-gray-700">{filteredHistory.length}</span> রেকর্ড
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pending Claims */}
      {savings.pendingClaims.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl border border-amber-200 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-amber-800 mb-4 flex items-center gap-2">
            <AlertCircle size={18} className="text-amber-500" />
            বকেয়া দাবি — অনুমোদনের জন্য অপেক্ষমাণ
            <span className="ml-auto text-xs bg-amber-200 text-amber-800 px-2.5 py-0.5 rounded-full font-semibold">
              {savings.pendingClaims.length} টি
            </span>
          </h3>
          <div className="overflow-x-auto rounded-xl border border-amber-200 bg-white/70">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 text-amber-700 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-4 font-semibold">দাবি আইডি</th>
                  <th className="text-left py-3 px-4 font-semibold">তারিখ</th>
                  <th className="text-right py-3 px-4 font-semibold">পরিমাণ</th>
                  <th className="text-left py-3 px-4 font-semibold hidden sm:table-cell">পদ্ধতি</th>
                  <th className="text-left py-3 px-4 font-semibold hidden sm:table-cell">রেফারেন্স</th>
                  <th className="text-left py-3 px-4 font-semibold hidden md:table-cell">ব্যাংক</th>
                  <th className="text-center py-3 px-4 font-semibold">স্ট্যাসস</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {savings.pendingClaims.map((claim) => {
                  const statusStyle = getStatusBadge(claim.status);
                  return (
                    <tr key={claim.claimId} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-amber-700 whitespace-nowrap">{claim.claimId}</td>
                      <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{formatDateBD(claim.date)}</td>
                      <td className="py-3 px-4 text-right font-bold text-amber-700 whitespace-nowrap">{formatCurrency(claim.amount)}</td>
                      <td className="py-3 px-4 text-xs text-gray-600 hidden sm:table-cell whitespace-nowrap">{claim.paymentMethod}</td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500 hidden sm:table-cell whitespace-nowrap">{claim.transactionRef}</td>
                      <td className="py-3 px-4 text-xs text-gray-500 hidden md:table-cell whitespace-nowrap">{claim.bankName}</td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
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
      )}
    </div>
  );
};

// Simple checkmark component
const Checkmark: React.FC<{ size?: number; className?: string }> = ({ size = 18, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default SavingsSharesSection;
