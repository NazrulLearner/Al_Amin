import React from 'react';
import { FileText, Search, Download } from 'lucide-react';

const GeneralLedger = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">General Ledger</h1>
          <p className="text-gray-500 mt-1">সব হিসাবের বিস্তারিত বিবরন (খতিয়ান)</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl">
          <Download size={18} />
          Export Ledger
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 border flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search transactions..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <select className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
          <option>All Accounts</option>
          <option>Cash</option>
          <option>Bank</option>
        </select>
        <input type="date" className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden min-h-[400px] flex flex-col items-center justify-center text-gray-400">
        <FileText size={48} className="mb-4 opacity-20" />
        <p>লেজার ডাটা লোড করার জন্য অ্যাকাউন্ট সিলেক্ট করুন</p>
      </div>
    </div>
  );
};

export default GeneralLedger;
