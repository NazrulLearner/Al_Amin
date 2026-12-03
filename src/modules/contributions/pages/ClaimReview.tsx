// src/modules/contributions/pages/ClaimReview.tsx
// Admin / Cashier / Collector: member দের fee claim যাচাই  (route: /contributions/claims)
import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../app/providers/AuthProvider';
import { claimService } from '../services/claimService';
import { contributionPermissions } from '../permissions';
import type { ClaimStatus, FeeClaim } from '../types/claims';
import { CLAIM_STATUS_UI, methodLabel, money } from '../utils/claimHelpers';

const FILTERS: { id: ClaimStatus; label: string }[] = [
  { id: 'pending', label: 'যাচাই বাকি' },
  { id: 'approved', label: 'অনুমোদিত' },
  { id: 'rejected', label: 'বাতিল' },
];

const ClaimReview: React.FC = () => {
  const { user, userData } = useAuth();
  const role: string = userData?.role ?? '';
  const reviewerName: string = (userData as any)?.fullName ?? (userData as any)?.name ?? role;

  const canView = contributionPermissions.canReviewClaims.includes(role);
  const canAct = contributionPermissions.canApproveClaims.includes(role);

  const [filter, setFilter] = useState<ClaimStatus>('pending');
  const [claims, setClaims] = useState<FeeClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<FeeClaim | null>(null);
  const [reason, setReason] = useState('');

  // Prevent self-approval: member cannot approve their own claim
  const canApproveClaim = useCallback((c: FeeClaim) => {
    const myMemberId = (userData as any)?.memberId;
    return canAct && c.memberId !== myMemberId;
  }, [canAct, userData]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setClaims(await claimService.listClaims({ status: filter }));
    } catch {
      toast.error('দাবির তালিকা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const approve = async (c: FeeClaim) => {
    setBusyId(c.claimId);
    try {
      const done = await claimService.approveClaim(c.claimId, reviewerName, { id: user?.uid, memberId: (userData as any)?.memberId });
      toast.success(`অনুমোদিত — রসিদ ${done.receiptId}`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'অনুমোদন করা যায়নি');
    } finally {
      setBusyId(null);
    }
  };

  const reject = async () => {
    if (!rejecting) return;
    setBusyId(rejecting.claimId);
    try {
      await claimService.rejectClaim(rejecting.claimId, reason, reviewerName);
      toast.success('দাবি বাতিল করা হয়েছে');
      setRejecting(null); setReason('');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'বাতিল করা যায়নি');
    } finally {
      setBusyId(null);
    }
  };

  if (!canView) return <div className="p-8 text-center text-gray-600">আপনার অনুমতি নেই।</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">সদস্যদের ফি দাবি</h1>
        <p className="mt-1 mb-6 text-gray-500">সদস্যরা যে ফি পাঠিয়েছেন বলে জানিয়েছেন, এখানে যাচাই করে অনুমোদন করুন।</p>

        <div className="mb-4 flex gap-2 overflow-x-auto" role="tablist">
          {FILTERS.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-5 text-sm font-semibold ${
                filter === f.id ? 'bg-green-600 text-white' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : claims.length === 0 ? (
            <p className="py-16 text-center text-gray-500">কোনো দাবি নেই।</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">দাবি</th><th className="px-5 py-3">সদস্য</th><th className="px-5 py-3">মাস</th>
                    <th className="px-5 py-3">পরিমাণ</th><th className="px-5 py-3">পদ্ধতি / রেফারেন্স</th>
                    <th className="px-5 py-3">অবস্থা</th><th className="px-5 py-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {claims.map((c) => (
                    <tr key={c.claimId} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-mono text-xs text-gray-600">{c.claimId}<br />{new Date(c.createdAt).toLocaleDateString('bn-BD')}</td>
                      <td className="px-5 py-4"><p className="font-semibold">{c.memberName}</p><p className="text-xs text-gray-500">{c.memberId}</p></td>
                      <td className="px-5 py-4">{c.months.map((m) => `${m.month.slice(0, 3)} ${m.year}`).join(', ')}</td>
                      <td className="px-5 py-4 font-bold">{money(c.totalAmount)}</td>
                      <td className="px-5 py-4">{methodLabel(c.method)}<br /><span className="font-mono text-xs text-gray-500">{c.transactionRef ?? c.collectorName ?? '—'}</span></td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${CLAIM_STATUS_UI[c.status].cls}`}>{CLAIM_STATUS_UI[c.status].label}</span>
                        {c.rejectReason && <p className="mt-1 max-w-[220px] text-xs text-gray-500">{c.rejectReason}</p>}
                        {c.receiptId && <p className="mt-1 font-mono text-xs text-gray-500">{c.receiptId}</p>}
                      </td>
                      <td className="px-5 py-4">
                        {c.status === 'pending' && canAct ? (
                          <div className="flex justify-center gap-2">
                            <button disabled={busyId === c.claimId || !canApproveClaim(c)} onClick={() => approve(c)}
                              className="min-h-[40px] rounded-lg bg-green-600 px-4 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
                              {canApproveClaim(c) ? 'অনুমোদন' : '—'}
                            </button>
                            <button disabled={busyId === c.claimId} onClick={() => setRejecting(c)}
                              className="min-h-[40px] rounded-lg border border-red-300 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50">বাতিল</button>
                          </div>
                        ) : <span className="block text-center text-gray-400">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="দাবি বাতিল">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">দাবি বাতিল করুন</h2>
                <p className="text-sm text-gray-500">{rejecting.claimId} · {rejecting.memberName}</p>
              </div>
              <button aria-label="বন্ধ করুন" onClick={() => setRejecting(null)} className="p-2 text-gray-500 hover:text-gray-800"><X size={18} /></button>
            </div>
            <label className="mt-4 block text-sm font-semibold">কারণ (সদস্য দেখতে পাবেন)</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
              className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              placeholder="যেমন: ট্রানজেকশন আইডি মেলেনি" />
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setRejecting(null)} className="min-h-[44px] rounded-xl border border-gray-300 px-5 font-semibold">ফিরে যান</button>
              <button onClick={reject} disabled={!reason.trim() || busyId === rejecting.claimId}
                className="min-h-[44px] rounded-xl bg-red-600 px-5 font-semibold text-white hover:bg-red-700 disabled:bg-gray-300 disabled:text-gray-600">বাতিল নিশ্চিত করুন</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimReview;
