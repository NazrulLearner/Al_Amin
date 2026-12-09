// src/modules/contributions/pages/ClaimReview.tsx
// Admin / Cashier / Collector: member দের fee claim যাচাই  (route: /contributions/claims)
import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { claimService } from '../services/claimService';
import { contributionPermissions } from '../permissions';
import type { ClaimStatus, FeeClaim } from '../types/claims';
import { CLAIM_STATUS_UI, methodLabel, money } from '../utils/claimHelpers';

const FILTERS: { id: ClaimStatus; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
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
  const [viewing, setViewing] = useState<FeeClaim | null>(null);
  const navigate = useNavigate();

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
      toast.error('Could not load claims');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const approve = async (c: FeeClaim) => {
    setBusyId(c.claimId);
    try {
      const done = await claimService.approveClaim(c.claimId, reviewerName, { id: user?.uid, memberId: (userData as any)?.memberId });
      toast.success(`Approved. Receipt ${done.receiptId}`);
      setViewing(null);
      navigate(`/contributions/receipt/${done.receiptId}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not approve');
    } finally {
      setBusyId(null);
    }
  };

  const confirmCash = async (c: FeeClaim) => {
    try {
      setViewing(await claimService.confirmCashReceived(c.claimId, reviewerName));
      toast.success('Cash confirmed');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not confirm');
    }
  };

  const reject = async () => {
    if (!rejecting) return;
    setBusyId(rejecting.claimId);
    try {
      await claimService.rejectClaim(rejecting.claimId, reason, reviewerName);
      toast.success('Claim rejected');
      setRejecting(null); setReason('');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not reject');
    } finally {
      setBusyId(null);
    }
  };

  if (!canView) return <div className="p-8 text-center text-gray-600">You do not have permission.</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">Member Fee Claims</h1>
        <p className="mt-1 mb-6 text-gray-500">Verify the payments reported by members, then approve.</p>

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
            <p className="py-16 text-center text-gray-500">No claims.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Claim</th><th className="px-5 py-3">Member</th><th className="px-5 py-3">Months</th>
                    <th className="px-5 py-3">Amount</th><th className="px-5 py-3">Method / Reference</th>
                    <th className="px-5 py-3">Status</th><th className="px-5 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {claims.map((c) => (
                    <tr key={c.claimId} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-mono text-xs text-gray-600">{c.claimId}<br />{new Date(c.createdAt).toLocaleDateString('en-GB')}</td>
                      <td className="px-5 py-4"><p className="font-semibold">{c.memberName}</p><p className="text-xs text-gray-500">{c.memberId}</p></td>
                      <td className="px-5 py-4">{c.months.map((m) => `${m.month.slice(0, 3)} ${m.year}`).join(', ')}</td>
                      <td className="px-5 py-4 font-bold">{money(c.totalAmount)}</td>
                      <td className="px-5 py-4">{methodLabel(c.method)}<br /><span className="font-mono text-xs text-gray-500">{c.transactionRef ?? c.collectorName ?? '—'}</span></td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${CLAIM_STATUS_UI[c.status].cls}`}>{CLAIM_STATUS_UI[c.status].label}</span>
                        {c.rejectReason && <p className="mt-1 max-w-[220px] text-xs text-gray-500">{c.rejectReason}</p>}
                        {c.receiptId && <p className="mt-1 font-mono text-xs text-gray-500">{c.receiptId}</p>}
                        <button onClick={() => setViewing(c)} className="mt-1 block text-xs font-semibold text-blue-700 underline">View details</button>
                        {c.receiptId && <button onClick={() => navigate(`/contributions/receipt/${c.receiptId}`)} className="mt-1 block text-xs font-semibold text-green-700 underline">Open receipt</button>}
                      </td>
                      <td className="px-5 py-4">
                        {c.status === 'pending' && canAct ? (
                          <div className="flex justify-center gap-2">
                            <button disabled={busyId === c.claimId || !canApproveClaim(c)} onClick={() => approve(c)}
                              className="min-h-[40px] rounded-lg bg-green-600 px-4 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
                              {canApproveClaim(c) ? 'Approve' : '—'}
                            </button>
                            <button disabled={busyId === c.claimId} onClick={() => setRejecting(c)}
                              className="min-h-[40px] rounded-lg border border-red-300 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50">Reject</button>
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

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Claim details">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-3 text-lg font-bold">Claim {viewing.claimId}</h2>
            <dl className="divide-y text-sm">
              {([
                ['Member', `${viewing.memberName} (${viewing.memberId})`],
                ['Months', viewing.months.map((m) => `${m.month} ${m.year}: ${money(m.amount)}`).join(', ')],
                ['Total', money(viewing.totalAmount)],
                ['Method', methodLabel(viewing.method)],
                ['Payment date', viewing.paymentDate],
                ['Transaction / slip no', viewing.transactionRef],
                ['Sender number', viewing.senderNumber],
                ['Bank', viewing.bankName],
                ['Collector', viewing.collectorName],
                ['Cash confirmed by', viewing.collectorConfirmedBy],
                ['Attachment name', viewing.proofName],
                ['Note', viewing.note],
                ['Submitted', new Date(viewing.createdAt).toLocaleString('en-GB')],
                ['Reviewed by', viewing.reviewedBy],
                ['Reject reason', viewing.rejectReason],
              ] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-gray-500">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setViewing(null)} className="min-h-[44px] rounded-xl border border-gray-300 px-5 font-semibold">Close</button>
              {viewing.status === 'pending' && viewing.method === 'cash' && !viewing.collectorConfirmed && contributionPermissions.canConfirmCashClaims.includes(role) && (
                <button onClick={() => confirmCash(viewing)} className="min-h-[44px] rounded-xl bg-blue-600 px-5 font-semibold text-white">Confirm cash received</button>
              )}
              {viewing.status === 'pending' && canApproveClaim(viewing) && (
                <button disabled={busyId === viewing.claimId} onClick={() => approve(viewing)} className="min-h-[44px] rounded-xl bg-green-600 px-5 font-semibold text-white disabled:opacity-50">Approve</button>
              )}
            </div>
          </div>
        </div>
      )}

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Reject claim">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">Reject claim</h2>
                <p className="text-sm text-gray-500">{rejecting.claimId} · {rejecting.memberName}</p>
              </div>
              <button aria-label="Close" onClick={() => setRejecting(null)} className="p-2 text-gray-500 hover:text-gray-800"><X size={18} /></button>
            </div>
            <label className="mt-4 block text-sm font-semibold">Reason (visible to member)</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
              className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              placeholder="e.g. Transaction ID did not match" />
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setRejecting(null)} className="min-h-[44px] rounded-xl border border-gray-300 px-5 font-semibold">Back</button>
              <button onClick={reject} disabled={!reason.trim() || busyId === rejecting.claimId}
                className="min-h-[44px] rounded-xl bg-red-600 px-5 font-semibold text-white hover:bg-red-700 disabled:bg-gray-300 disabled:text-gray-600">Confirm rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimReview;
