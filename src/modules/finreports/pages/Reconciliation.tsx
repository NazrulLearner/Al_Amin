import React from 'react';
import { RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

const Reconciliation = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reconciliation</h1>
          <p className="text-gray-500 mt-1">ব্যাংক এবং ক্যাশ হিসাবের মিলকরণ</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl">
          <RefreshCw size={18} />
          Start Reconciliation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="text-green-500" />
            <h3 className="font-semibold text-lg">Bank Reconciled</h3>
          </div>
          <p className="text-gray-500 text-sm mb-4">সর্বশেষ মিলকরণ করা হয়েছে: ২ ঘণ্টা আগে</p>
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-gray-600">Status</span>
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">Matched</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-amber-500" />
            <h3 className="font-semibold text-lg">Cash Reconciliation</h3>
          </div>
          <p className="text-gray-500 text-sm mb-4">৩টি ট্রানজেকশন এখনো চেক করা হয়নি</p>
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-gray-600">Status</span>
            <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">Pending</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="font-medium">Unreconciled Transactions</h3>
        </div>
        <div className="p-12 text-center text-gray-400">
          <p>সব ট্রানজেকশন মিলকরণ সম্পন্ন হয়েছে</p>
        </div>
      </div>
    </div>
  );
};

export default Reconciliation;
