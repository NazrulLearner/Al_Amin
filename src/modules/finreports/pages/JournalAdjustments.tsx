import React from 'react';
import { Settings2, Plus, ArrowRightLeft } from 'lucide-react';

const JournalAdjustments = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Journal & Adjustments</h1>
          <p className="text-gray-500 mt-1">হিসাব সমন্বয় এবং জার্নাল এন্ট্রি</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl">
          <Plus size={18} />
          New Entry
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <Settings2 className="text-amber-600 mt-1" size={20} />
        <div>
          <h4 className="font-semibold text-amber-900">অ্যাডজাস্টমেন্ট সতর্কবার্তা</h4>
          <p className="text-sm text-amber-800">
            যেকোনো অ্যাডজাস্টমেন্ট এন্ট্রি করার আগে অবশ্যই যথাযথ প্রমাণ এবং অনুমোদন নিশ্চিত করুন।
            ভুল এন্ট্রি রিপোর্ট এবং ব্যালেন্স নষ্ট করতে পারে।
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="font-medium">Recent Adjustments</h3>
          <button className="text-emerald-600 text-sm hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-center font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">2024-05-20</td>
                <td className="px-6 py-4 whitespace-nowrap font-medium">ADJ-102</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">Cash variance adjustment</td>
                <td className="px-6 py-4 whitespace-nowrap text-right font-semibold text-emerald-600">৳ 500</td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold">APPROVED</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default JournalAdjustments;
