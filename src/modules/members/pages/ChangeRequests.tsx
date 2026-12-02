// src/modules/members/pages/ChangeRequests.tsx
// member এর সংশোধনের অনুরোধ (স্থায়ী ঠিকানা, নমিনি...)  route: /members/change-requests
//   admin / manager / super_admin → approve ও reject
//   president                     → শুধু দেখবে
import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../app/providers/AuthProvider';
import { memberPermissions } from '../permissions';
import { selfProfileService, type ChangeRequestStatus, type ProfileChangeRequest } from '../services/selfProfileService';

const FILTERS: { id: ChangeRequestStatus; label: string }[] = [
  { id: 'pending', label: 'যাচাই বাকি' },
  { id: 'approved', label: 'অনুমোদিত' },
  { id: 'rejected', label: 'বাতিল' },
];

const STATUS_UI: Record<ChangeRequestStatus, { label: string; cls: string }> = {
  pending: { label: 'যাচাই চলছে', cls: 'bg-blue-100 text-blue-700' },
  approved: { label: 'অনুমোদিত', cls: 'bg-green-100 text-green-700' },
  rejected: { label: 'বাতিল', cls: 'bg-red-100 text-red-700' },
};

const ChangeRequests: React.FC = () => {
  const { userData } = useAuth();
  const role: string = userData?.role ?? '';
  const myName: string = (userData as any)?.fullName ?? (userData as any)?.name ?? role;
  const canView = memberPermissions.canViewProfileRequests.includes(role);
  const canAct = memberPermissions.canReviewProfileRequests.includes(role);

  const [filter, setFilter] = useState<ChangeRequestStatus>('pending');
  const [items, setItems] = useState<ProfileChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<ProfileChangeRequest | null>(null);
  const [reason, setReason] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await selfProfileService.listChangeRequests(filter)); }
    catch { toast.error('তালিকা লোড করতে সমস্যা হয়েছে'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { if (canView) load(); }, [load, canView]);

  const act = async (id: string, fn: () => Promise<unknown>, ok: string) => {
    setBusyId(id);
    try { await fn(); toast.success(ok); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'কাজটি করা যায়নি'); }
    finally { setBusyId(null); }
  };

  if (!canView) return <div className="p-8 text-center text-gray-600">আপনার অনুমতি নেই।</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">তথ্য সংশোধনের অনুরোধ</h1>
            <p className="mt-1 mb-5 text-gray-500">
              {canAct ? 'সদস্য যে তথ্য নিজে বদলাতে পারেন না, তার অনুরোধ এখানে যাচাই করুন।' : 'আপনি শুধু দেখতে পারবেন।'}
            </p>
          </div>
          {!canAct && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200"><Eye size={13} /> শুধু দেখা</span>
          )}
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto" role="tablist">
          {FILTERS.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-5 text-sm font-semibold ${filter === f.id ? 'bg-green-600 text-white' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}>
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
        ) : items.length === 0 ? (
          <p className="rounded-2xl border bg-white py-16 text-center text-gray-500">কোনো অনুরোধ নেই।</p>
        ) : (
          <ul className="space-y-3">
            {items.map((r) => (
              <li key={r.requestId} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{r.memberName} <span className="text-xs font-normal text-gray-500">· {r.memberId}</span></p>
                    <p className="font-mono text-xs text-gray-500">{r.requestId} · {new Date(r.createdAt).toLocaleDateString('bn-BD')}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_UI[r.status].cls}`}>{STATUS_UI[r.status].label}</span>
                </div>
                <p className="mt-3 text-sm font-semibold text-gray-800">{r.fieldLabel}</p>
                <div className="mt-1 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl bg-gray-50 px-3 py-2"><p className="text-xs text-gray-500">বর্তমান</p><p className="text-sm break-words">{r.oldValue || '—'}</p></div>
                  <div className="rounded-xl bg-green-50 px-3 py-2"><p className="text-xs text-green-800">নতুন</p><p className="text-sm font-semibold break-words">{r.newValue}</p></div>
                </div>
                {r.reason && <p className="mt-2 text-sm text-gray-600">কারণ: {r.reason}</p>}
                {r.rejectReason && <p className="mt-2 text-sm text-red-700">বাতিলের কারণ: {r.rejectReason}</p>}
                {r.reviewedBy && <p className="mt-1 text-xs text-gray-400">{r.reviewedBy}</p>}

                {r.status === 'pending' && canAct && (
                  <div className="mt-4 flex gap-2">
                    <button disabled={busyId === r.requestId} onClick={() => act(r.requestId, () => selfProfileService.approveChangeRequest(r.requestId, myName), 'অনুরোধ অনুমোদিত')}
                      className="min-h-[44px] rounded-xl bg-green-600 px-5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">অনুমোদন</button>
                    <button disabled={busyId === r.requestId} onClick={() => setRejecting(r)}
                      className="min-h-[44px] rounded-xl border border-red-300 bg-white px-5 text-sm font-semibold text-red-700 hover:bg-red-50">বাতিল</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="অনুরোধ বাতিল">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div><h2 className="text-lg font-bold">অনুরোধ বাতিল করুন</h2><p className="text-sm text-gray-500">{rejecting.requestId} · {rejecting.fieldLabel}</p></div>
              <button aria-label="বন্ধ করুন" onClick={() => setRejecting(null)} className="p-2 text-gray-500"><X size={18} /></button>
            </div>
            <label className="mt-4 block text-sm font-semibold">কারণ (সদস্য দেখতে পাবেন)</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm" />
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setRejecting(null)} className="min-h-[44px] rounded-xl border border-gray-300 px-5 font-semibold">ফিরে যান</button>
              <button disabled={!reason.trim()} onClick={async () => { const t = rejecting; await act(t.requestId, () => selfProfileService.rejectChangeRequest(t.requestId, reason, myName), 'অনুরোধ বাতিল'); setRejecting(null); setReason(''); }}
                className="min-h-[44px] rounded-xl bg-red-600 px-5 font-semibold text-white disabled:bg-gray-300 disabled:text-gray-600">বাতিল নিশ্চিত করুন</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChangeRequests;
