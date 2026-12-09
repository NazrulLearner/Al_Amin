// src/modules/treasury/pages/BankAccounts.tsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useSomitySettings } from '../../../app/context/SomitySettingsProvider';
import { useBankAccounts, BankAccount } from '../../settings/hooks/useBankAccounts';
import BankAccountCard from '../../settings/components/bank/BankAccountCard';
import { OWNER_TYPES } from '../../settings/constants/bank.constants';
import {
  Plus, Building2, Landmark, Wallet,
  Loader2, Search, X, CheckCircle, AlertCircle,
  FileText, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import FinanceStatsCard from '../components/common/FinanceStatsCard';

const BankAccounts: React.FC = () => {
  const { user, currentMember } = useAuth();
  const { formatAmount } = useSomitySettings();
  const { accounts, loading, loadAccounts, addAccount, updateAccount, toggleAccountStatus, permanentDeleteAccount } =
    useBankAccounts(OWNER_TYPES.SOMITY);

  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [formData, setFormData] = useState({
    accountName: '', accountNumber: '', bankName: '', branchName: '',
    accountType: 'savings', openingBalance: 0, routingNumber: '', swiftCode: '', notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredAccounts, setFilteredAccounts] = useState<BankAccount[]>([]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = accounts.filter(acc =>
        acc.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.bankName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredAccounts(filtered);
    } else {
      setFilteredAccounts(accounts);
    }
  }, [searchTerm, accounts]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.accountName.trim()) newErrors.accountName = 'অ্যাকাউন্টের নাম দিন';
    if (!formData.accountNumber.trim()) newErrors.accountNumber = 'অ্যাকাউন্ট নম্বর দিন';
    if (!formData.bankName.trim()) newErrors.bankName = 'ব্যাংকের নাম দিন';
    if (formData.openingBalance < 0) newErrors.openingBalance = 'প্রাথমিক ব্যালেন্স ০ বা তার বেশি হতে হবে';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.accountId, {
          accountName: formData.accountName,
          accountNumber: formData.accountNumber,
          bankName: formData.bankName,
          branchName: formData.branchName,
          accountType: formData.accountType,
          routingNumber: formData.routingNumber,
          swiftCode: formData.swiftCode,
          notes: formData.notes
        });
        toast.success('অ্যাকাউন্ট আপডেট করা হয়েছে!');
      } else {
        await addAccount({
          accountName: formData.accountName,
          accountNumber: formData.accountNumber,
          bankName: formData.bankName,
          branchName: formData.branchName,
          accountType: formData.accountType,
          isActive: true,
          balance: formData.openingBalance,
          routingNumber: formData.routingNumber,
          swiftCode: formData.swiftCode,
          notes: formData.notes,
          ownerType: OWNER_TYPES.SOMITY,
          ownerId: 'somity_main'
        });
        toast.success('নতুন ব্যাংক অ্যাকাউন্ট যোগ করা হয়েছে!');
      }
      setShowModal(false);
      setEditingAccount(null);
      setFormData({
        accountName: '', accountNumber: '', bankName: '', branchName: '',
        accountType: 'savings', openingBalance: 0, routingNumber: '', swiftCode: '', notes: ''
      });
      setErrors({});
    } catch (error) {
      console.error('Error saving bank account:', error);
      toast.error('অ্যাকাউন্ট সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      accountName: '', accountNumber: '', bankName: '', branchName: '',
      accountType: 'savings', openingBalance: 0, routingNumber: '', swiftCode: '', notes: ''
    });
    setErrors({});
    setEditingAccount(null);
  };

  const handleEdit = (account: BankAccount) => {
    setEditingAccount(account);
    setFormData({
      accountName: account.accountName,
      accountNumber: account.accountNumber,
      bankName: account.bankName,
      branchName: account.branchName || '',
      accountType: account.accountType,
      openingBalance: account.balance || 0,
      routingNumber: account.routingNumber || '',
      swiftCode: account.swiftCode || '',
      notes: account.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (account: BankAccount) => {
    if (account.balance > 0) {
      toast.warning(`অ্যাকাউন্টের ব্যালেন্স রয়েছে: ৳ ${account.balance.toLocaleString()}`, {
        description: 'মুছে ফেলার আগে সকল টাকা বিনিয়োগ বা ট্রান্সফার করুন।',
        duration: 5000
      });
      return;
    }
    await permanentDeleteAccount(account.accountId);
  };

  const activeAccounts = accounts.filter(a => a.isActive);
  const inactiveAccounts = accounts.filter(a => !a.isActive);
  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.isActive ? acc.balance : 0), 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header with Add Button */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">ব্যাংক অ্যাকাউন্ট সমূহ</h1>
            <p className="text-gray-500 mt-1">সোমিটির ব্যাংক অ্যাকাউন্ট পরিচালনা করুন</p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
          >
            <Plus className="h-5 w-5" />
            নতুন ব্যাংক অ্যাকাউন্ট
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <FinanceStatsCard
            title="মোট ব্যালেন্স"
            value={totalBalance}
            icon={<Landmark className="h-6 w-6 text-green-600" />}
            color="hover:shadow-md"
          />
          <FinanceStatsCard
            title="মোট অ্যাকাউন্ট"
            value={accounts.length}
            icon={<Building2 className="h-6 w-6 text-blue-600" />}
            color="hover:shadow-md"
            subtitle={`${activeAccounts.length} টি সক্রিয়`}
          />
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-100">গড় ব্যালেন্স</p>
                <p className="text-2xl font-bold">
                  {formatAmount(accounts.length ? totalBalance / accounts.length : 0)}
                </p>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Wallet className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="অ্যাকাউন্ট নাম, ব্যাংক বা অ্যাকাউন্ট নম্বর দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Warning Banner for Inactive Accounts */}
        {inactiveAccounts.length > 0 && (
          <div className="mx-auto max-w-7xl mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-yellow-700">
              <AlertCircle className="h-4 w-4" />
              <span>{inactiveAccounts.length} টি অ্যাকাউন্ট বর্তমানে নিষ্ক্রিয়। সক্রিয় করতে পাওয়ার বাটনে ক্লিক করুন।</span>
            </div>
          </div>
        )}

        {/* Accounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAccounts.map((account) => (
            <div key={account.accountId}>
              <BankAccountCard
                account={account}
                onEdit={() => handleEdit(account)}
                onDelete={() => handleDelete(account)}
                onToggleStatus={() => toggleAccountStatus(account.accountId)}
                showCollectorInfo={false}
                showDeleteButton={true}
              />
            </div>
          ))}
        </div>

        {filteredAccounts.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border">
            <Building2 className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">কোনো ব্যাংক অ্যাকাউন্ট পাওয়া যায়নি</p>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="mt-4 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              <Plus className="h-4 w-4 inline mr-2" />
               অ্যাকাউন্ট যোগ করুন
            </button>
          </div>
        )}

        {/* Add/Edit Bank Account Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingAccount ? 'ব্যাংক অ্যাকাউন্ট সম্পাদনা' : 'নতুন ব্যাংক অ্যাকাউন্ট'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {editingAccount ? 'ব্যাংক অ্যাকাউন্ট তথ্য আপডেট করুন' : 'সোমিটির ব্যাংক অ্যাকাউন্ট তথ্য দিন'}
                  </p>
                </div>
                <button
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {editingAccount && (
                  <div className="bg-blue-50 rounded-lg p-3 mb-2 border border-blue-200">
                    <p className="text-xs text-blue-600 mb-0.5">অ্যাকাউন্ট আইডি (ট্র্যাকিং용)</p>
                    <p className="text-sm font-mono font-semibold text-blue-700">{editingAccount.accountId}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ব্যাংকের নাম <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        value={formData.bankName}
                        onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
                        className={`w-full pl-10 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${
                          errors.bankName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="যেমন: ইসলামী ব্যাংক"
                      />
                    </div>
                    {errors.bankName && <p className="text-red-500 text-xs mt-1">{errors.bankName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      অ্যাকাউন্টের নাম <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Landmark className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        value={formData.accountName}
                        onChange={(e) => setFormData(prev => ({ ...prev, accountName: e.target.value }))}
                        className={`w-full pl-10 pr-3 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${
                          errors.accountName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="যেমন: আল-আমিন সোমিটি - চালান অ্যাকাউন্ট"
                      />
                    </div>
                    {errors.accountName && <p className="text-red-500 text-xs mt-1">{errors.accountName}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    অ্যাকাউন্ট নম্বর <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.accountNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
                    className={`w-full px-3 py-2.5 border rounded-xl font-mono ${
                      errors.accountNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="অ্যাকাউন্ট নম্বর"
                  />
                  {errors.accountNumber && <p className="text-red-500 text-xs mt-1">{errors.accountNumber}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      শাখার নাম
                    </label>
                    <input
                      type="text"
                      value={formData.branchName}
                      onChange={(e) => setFormData(prev => ({ ...prev, branchName: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                      placeholder="শাখার নাম"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      অ্যাকাউন্ট টাইপ
                    </label>
                    <select
                      value={formData.accountType}
                      onChange={(e) => setFormData(prev => ({ ...prev, accountType: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                    >
                      <option value="savings">সেভিংস অ্যাকাউন্ট</option>
                      <option value="current">কারেন্ট অ্যাকাউন্ট</option>
                      <option value="fixed">ফিক্সড ডিপোজিট</option>
                    </select>
                  </div>
                </div>

                {!editingAccount && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      প্রাথমিক ব্যালেন্স
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">৳</span>
                      <input
                        type="number"
                        value={formData.openingBalance || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, openingBalance: parseFloat(e.target.value) || 0 }))}
                        className={`w-full pl-8 pr-3 py-2.5 border rounded-xl ${
                          errors.openingBalance ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="0"
                      />
                    </div>
                    {errors.openingBalance && <p className="text-red-500 text-xs mt-1">{errors.openingBalance}</p>}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    রাউটিং নম্বর (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={formData.routingNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, routingNumber: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl font-mono"
                    placeholder="রাউটিং নম্বর"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    সুইফট কোড (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={formData.swiftCode}
                    onChange={(e) => setFormData(prev => ({ ...prev, swiftCode: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl font-mono"
                    placeholder="SWIFT/BIC কোড"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    নোট (ঐচ্ছিক)
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={2}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl"
                      placeholder="অতিরিক্ত তথ্য"
                    />
                  </div>
                </div>

                {/* Warning Box */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-amber-800">গুরুত্বপূর্ণ তথ্য</h4>
                    <p className="text-sm text-amber-700">
                      {editingAccount
                        ? 'পরিবর্তনগুলো সেভ করার পর আপডেট হবে। সঠিক তথ্য প্রদান করুন।'
                        : 'প্রাথমিক ব্যালেন্স দিলে তা সোমিটির সম্পত্তি হিসেবে গণ্য হবে। সঠিক তথ্য প্রদান করুন।'
                      }
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle className="h-5 w-5" />}
                    {submitting ? 'সংরক্ষণ হচ্ছে...' : (editingAccount ? 'আপডেট করুন' : 'অ্যাকাউন্ট যোগ করুন')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BankAccounts;