import React from 'react';
import { Plus, FolderOpen, Edit, Trash2, Search } from 'lucide-react';

const categories = [
  { name: 'Land', type: 'land', count: 2, icon: 'map-pin' },
  { name: 'Building', type: 'building', count: 1, icon: 'building' },
  { name: 'Vehicle', type: 'vehicle', count: 1, icon: 'car' },
  { name: 'Equipment', type: 'equipment', count: 3, icon: 'tool' },
];

const getIcon = (type: string) => {
  switch(type) {
    case 'land': return <span className="text-xl">📍</span>;
    case 'building': return <span className="text-xl">🏢</span>;
    case 'vehicle': return <span className="text-xl">🚌</span>;
    default: return <span className="text-xl">🔧</span>;
  }
};

const AssetCategories = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Asset Categories</h1>
          <p className="text-gray-500 mt-1">Manage physical asset categories and types</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl">
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assets Count</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((cat, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">{getIcon(cat.type)}</div>
                    <span className="font-medium">{cat.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 capitalize">{cat.type}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">{cat.count}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button className="text-blue-600 hover:text-blue-800 mr-2"><Edit size={16} /></button>
                  <button className="text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetCategories;
