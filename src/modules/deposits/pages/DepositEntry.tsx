// src/modules/deposits/pages/DepositEntry.tsx
// নতুন Deposit এন্ট্রি — UI form। Firebase save এখনো wired না (owner approval বাকি),
// তাই submit করলে UI-level success toast দেখায়, ডেটা local state-এ থাকে।
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, Building2, User, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const DepositEntry: React.FC = () => {
  const [form, setForm] = useState({
    source: 'cashier',
    collectorName: '',
    memberId: '',
    bankAccount: '',
    amount: '',
    reference: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('সঠিক পরিমাণ দিন');
      return;
    }
    setSubmitting(true);
    // UI-only submit — Firebase persist এখনো owner approval অপেক্ষায়
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
      toast.success('জমা রেকর্ড প্রস্তুত (ডেমো মোড — Firebase-এ save এখনো connected নয়)');
    }, 600);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9 text-green-600" />
        </motion.div>
        <h2 className="text-lg font-bold text-gray-800">জমা এন্ট্রি সফল হয়েছে (ডেমো)</h2>
        <p className="text-sm text-gray-500">নতুন এন্ট্রি দিলে ফর্ম আবার আসবে।</p>
        <button onClick={() => { setDone(false); setForm({ source: 'cashier', collectorName: '', memberId: '', bankAccount: '', amount: '', reference: '', notes: '' }); }} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700">
          আরেকটা এন্ট্রি করুন
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">নতুন জমা এন্ট্রি</h1>
        <p className="text-gray-500 mt-1">Cash / সংগ্রহ থেকে bank-এ জমার রেকর্ড করুন</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        {/* সোর্স */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">জমার সোর্স</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: 'cashier', l: 'ক্যাশিয়ার', i: <Banknote size={15} /> },
              { v: 'collector', l: 'কালেক্টর', i: <User size={15} /> },
              { v: 'member_direct', l: 'সদস্য (সরাসরি)', i: <User size={15} /> },
              { v: 'office', l: 'অফিস', i: <Building2 size={15} /> },
            ].map((s) => (
              <button
                key={s.v}
                type="button"
                onClick={() => update('source', s.v)}
                className={`flex items-center gap-2 p-3 rounded-lg border text-sm transition ${
                  form.source === s.v
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {s.i} {s.l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">পরিমাণ (৳)</label>
            <input
              type="number"
              min="0"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
              placeholder="যেমন: 25000"
              required
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">ব্যাংক অ্যাকাউন্ট</label>
            <input
              value={form.bankAccount}
              onChange={(e) => update('bankAccount', e.target.value)}
              placeholder="Somity Main Account"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              {form.source === 'collector' || form.source === 'cashier' ? 'কালেক্টর / ক্যাশিয়ারের নাম' : 'সদস্য ID'}
            </label>
            <input
              value={form.source === 'member_direct' ? form.memberId : form.collectorName}
              onChange={(e) => update(form.source === 'member_direct' ? 'memberId' : 'collectorName', e.target.value)}
              placeholder={form.source === 'member_direct' ? 'MBR_0001' : 'নাম লিখুন'}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">রেফারেন্স / Slip No</label>
            <input
              value={form.reference}
              onChange={(e) => update('reference', e.target.value)}
              placeholder="SLIP_0001"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">নোট</label>
          <textarea
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            rows={2}
            placeholder="অতিরিক্ত তথ্য (ঐচ্ছিক)"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <FileText size={14} />
          এই ফর্মটি এখন ডেমো মোডে — Firebase save owner approval এর পর wired হবে।
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting ? <Loader2 size={18} className="animate-spin" /> : <Banknote size={18} />}
          জমা রেকর্ড করুন
        </button>
      </form>
    </div>
  );
};

export default DepositEntry;
