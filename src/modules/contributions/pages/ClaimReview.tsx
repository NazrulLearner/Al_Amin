// src/modules/contributions/pages/ClaimReview.tsx
// Staff: member দের fee claim  (route: /contributions/claims)
//
//  admin / accountant / cashier / super_admin → approve ও reject (receipt তৈরি)
//  collector                                  → শুধু নিজের cash claim দেখবে + "টাকা পেয়েছি" confirm
//  president / manager                        → শুধু দেখবে (কোনো বাটন নেই)
import React, { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, Eye, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../app/providers/AuthProvider';
import { claimService } from '../services/claimService';
import { getClaimCapabilities, ROLE_LABEL_BN } from '../utils/claimRoles';
import type { ClaimStats, ClaimStatus, FeeClaim } from '../types/claims';
import { CLAIM_STATUS_UI, methodLabel, money, toBn } from '../utils/claimHelpers';

const FILTERS: { id: ClaimStatus; label: string }[] = [
  { id: 'pending', label: 'যাচাই বাকি' },
  { id: 'approved', label: 'অনুমোদিত' },
  { id: 'rejected', label: 'বাতিল' },
];

const ClaimReview: React.FC = () => {
  const { userData } = useAuth();
  const role: string = userData?.role ?? '';
  const myName: string = (userData as any)?.fullName ?? (userData as any)?.name ?? '';
  const myMemberId: string | undefined = (userData as any)?.memberId;
  const caps = getClaimCapabilities(role);

  const [filter, setFilter] = useState<ClaimStatus>('pending');
  const [claims, setClaims] = useState<FeeClaim[]>([]);
  const [stats, setStats] = useState<ClaimStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<FeeClaim | null>(null);
  const [reason, setReason] = useState('');

  const scope = caps.scope === 'own' ? { collectorName: myName || '__none__' } : {};

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, st] = await Promise.all([
        claimService.listClaims({ status: filter, ...scope }),
        claimService.getStats(scope),
      ]);
      setClaims(list);
      setStats(st);
    } catch {
      toast.error('দাবির তালিকা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, caps.scope, myName]);

  useEffect(() => { if (caps.canView) load(); }, [load, caps.canView]);

  const run = async (claimId: string, fn: () => Promise<unknown>, okMsg: string, failMsg: string) => {
    setBusyId(claimId);
    try {
      await fn();
      toast.success(okMsg);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : failMsg);
    } finally {
      setBusyId(null);
    }
  };

  const approve = (c: FeeClaim) =>
    run(c.claimId, async () => {
      const done = await claimService.approveClaim(c.claimId, myName || role, myMemberId);
      toast.info(`রসিদ ${done.receiptId}`);
    }, 'দাবি অনুমোদিত হয়েছে', 'অনুমোদন করা যায়নি');

  const confirmCash = (c: FeeClaim) =>
    run(c.claimId, () => claimService.confirmCashReceived(c.claimId, myName || role), 'টাকা পাওয়ার কথা নিশ্চিত করা হয়েছে', 'নিশ্চিত করা যায়নি');

  const reject = async () => {
    if (!rejecting) return;
    const target = rejecting;
    await run(target.claimId, () => claimService.rejectClaim(target.claimId, reason, myName || role, myMemberId), 'দাবি বাতিল করা হয়েছে', 'বাতিল করা যায়নি');
    setRejecting(null);
    setReason('');
  };

  if (!caps.canView) return <div className="p-8 text-center text-gray-600">আপনার অনুমতি নেই।</div>;

  const title = caps.scope === 'own' ? 'আমার কাছে দেওয়া নগদ টাকার দাবি' : 'সদস্যদের ফি দাবি';
  const subtitle = caps.canApprove
    ? 'সদস্যরা যে ফি পাঠিয়েছেন বলে জানিয়েছেন, যাচাই করে অনুমোদন করুন।'
    : caps.canConfirmCash
    ? 'সদস্য আপনাকে যে নগদ টাকা দিয়েছেন, পেয়ে থাকলে "টাকা পেয়েছি" চাপুন। চূড়ান্ত অনুমোদন ক্যাশিয়ার/হিসাবরক্ষক করবেন।'
    : 'আপনি শুধু দেখতে পারবেন।';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            <p className="mt-1 mb-5 max-w-3xl text-gray-500">{subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200">
            {caps.viewOnly ? <Eye size={13} /> : <BadgeCheck size={13} />}
            {ROLE_LABEL_BN[role] ?? role}
          </span>
        </div>

        {stats && (
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['যাচাই বাকি', `${toBn(stats.pendingCount)}টি`, money(stats.pendingAmount)],
              ['আজ অনুমোদিত', `${toBn(stats.approvedTodayCount)}টি`, money(stats.approvedTodayAmount)],
              ['এই মাসে অনুমোদিত', money(stats.approvedMonthAmount), ''],
              ['নগদ — কালেক্টর confirm বাকি', `${toBn(stats.cashAwaitingConfirmCount)}টি`, ''],
            ].map(([k, v, sub]) => (
              <div key={k} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <p className="text-xs text-gray-500">{k}</p>
                <p className="text-2xl font-bold text-gray-900">{v}</p>
                {sub && <p className="text-xs text-gray-500">{sub}</p>}
              </div>
            ))}
          </div>
        )}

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
              <table className="w-full min-w-[900px] text-sm">
                <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">দাবি</th><th className="px-5 py-3">সদস্য</th><th className="px-5 py-3">মাস</th>
                    <th className="px-5 py-3">পরিমাণ</th><th className="px-5 py-3">পদ্ধতি / রেফারেন্স</th>
                    <th className="px-5 py-3">অবস্থা</th>
                    {(caps.canApprove || caps.canConfirmCash) && <th className="px-5 py-3 text-center">অ্যাকশন</th>}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {claims.map((c) => {
                    const busy = busyId === c.claimId;
                    return (
                      <tr key={c.claimId} className="hover:bg-gray-50">
                        <td className="px-5 py-4 font-mono text-xs text-gray-600">{c.claimId}<br />{new Date(c.createdAt).toLocaleDateString('bn-BD')}</td>
                        <td className="px-5 py-4"><p className="font-semibold">{c.memberName}</p><p className="text-xs text-gray-500">{c.memberId}</p></td>
                        <td className="px-5 py-4">{c.months.map((m) => `${m.month.slice(0, 3)} ${m.year}`).join(', ')}</td>
                        <td className="px-5 py-4 font-bold">{money(c.totalAmount)}</td>
                        <td className="px-5 py-4">
                          {methodLabel(c.method)}
                          <br /><span className="font-mono text-xs text-gray-500">{c.transactionRef ?? c.collectorName ?? '—'}</span>
                          {c.method === 'cash' && (
                            <p className={`mt-1 text-xs font-semibold ${c.collectorConfirmed ? 'text-green-700' : 'text-amber-700'}`}>
                              {c.collectorConfirmed ? `কালেক্টর নিশ্চিত করেছেন (${c.collectorConfirmedBy})` : 'কালেক্টর এখনো নিশ্চিত করেননি'}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${CLAIM_STATUS_UI[c.status].cls}`}>{CLAIM_STATUS_UI[c.status].label}</span>
                          {c.rejectReason && <p className="mt-1 max-w-[220px] text-xs text-gray-500">{c.rejectReason}</p>}
                          {c.receiptId && <p className="mt-1 font-mono text-xs text-gray-500">{c.receiptId}</p>}
                          {c.reviewedBy && <p className="mt-0.5 text-xs text-gray-400">{c.reviewedBy}</p>}
                        </td>
                        {(caps.canApprove || caps.canConfirmCash) && (
                          <td className="px-5 py-4">
                            {c.status === 'pending' && caps.canApprove && (
                              <div className="flex justify-center gap-2">
                                <button disabled={busy} onClick={() => approve(c)}
                                  className="min-h-[40px] rounded-lg bg-green-600 px-4 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50">অনুমোদন</button>
                                <button disabled={busy} onClick={() => setRejecting(c)}
                                  className="min-h-[40px] rounded-lg border border-red-300 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50">বাতিল</button>
                              </div>
                            )}
                            {c.status === 'pending' && caps.canConfirmCash && !c.collectorConfirmed && (
                              <div className="flex justify-center">
                                <button disabled={busy} onClick={() => confirmCash(c)}
                                  className="min-h-[40px] rounded-lg bg-green-600 px-4 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50">টাকা পেয়েছি</button>
                              </div>
                            )}
                            {!(c.status === 'pending' && (caps.canApprove || (caps.canConfirmCash && !c.collectorConfirmed))) && (
                              <span className="block text-center text-gray-400">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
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
