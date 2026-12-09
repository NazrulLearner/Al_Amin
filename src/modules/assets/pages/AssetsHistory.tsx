import React from 'react';
import { History, Package, Clock, ArrowDown, ArrowUp, Download } from 'lucide-react';

const history = [
  { date: '2024-05-20', asset: 'Computer Set #3', action: 'Purchased', amount: 45000, type: 'in', user: 'Admin' },
  { date: '2024-05-15', asset: 'Microbus', action: 'Maintenance', amount: 15000, type: 'out', user: 'Cashier' },
  { date: '2024-05-10', asset: 'Office Chair x10', action: 'Added', amount: 25000, type: 'in', user: 'Admin' },
  { date: '2024-05-05', asset: 'Land Plot A', action: 'Revaluation', amount: 500000, type: 'up', user: 'Super Admin' },
];

const AssetsHistory = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assets History</h1>
          <p className="text-gray-500 mt-1">Complete history of asset movements and changes</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50">
          <Download size={18} />
          Export History
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {history.map((h, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-600">{h.date}</td>
                <td className="px-6 py-4 font-medium">{h.asset}</td>
                <td className="px-6 py-4 text-gray-600">{h.action}</td>
                <td className="px-6 py-4 text-right font-semibold">
                  {h.type === 'in' && <ArrowDown className="text-emerald-600 inline mr-1" size={14} />}
                  {h.type === 'out' && <ArrowUp className="text-red-600 inline mr-1" size={14} />}
                  {h.type === 'up' && <History className="text-blue-600 inline mr-1" size={14} />}
                  ৳ {h.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4">
                  {h.type === 'in' && <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">Added</span>}
                  {h.type === 'out' && <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">Expense</span>}
                  {h.type === 'up' && <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">Revaluation</span>}
                </td>
                <td className="px-6 py-4 text-gray-500">{h.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetsHistory;
