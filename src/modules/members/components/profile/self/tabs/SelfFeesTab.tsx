// src/modules/members/components/profile/self/tabs/SelfFeesTab.tsx
// ফি ও দাবি: দাবির তালিকা (status + কারণ) + ফি পরিশোধের ইতিহাস
import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import type { MemberProfileFullData } from '../../../../types/profile';
import type { FeeClaim } from '../../../../../contributions/types/claims';
import { claimService } from '../../../../../contributions/services/claimService';
import { CLAIM_STATUS_UI, methodLabel, money } from '../../../../../contributions/utils/claimHelpers';
import { formatCurrency, formatDateBD } from '../../helpers';
import { EmptyNote, Pill, SelfCard, TableWrap, Td, Th } from '../SelfUi';

interface Props {
  data: MemberProfileFullData;
  memberId: string;
  claims: FeeClaim[];
  onClaim: () => void;
  onChanged: () => void; // claim বদলালে parent এ reload
}

const SelfFeesTab: React.FC<Props> = ({ data, memberId, claims, onClaim, onChanged }) => {
  const [busy, setBusy] = useState<string | null>(null);

  const cancel = async (claimId: string) => {
    setBusy(claimId);
    try {
      await claimService.cancelClaim(claimId, memberId);
      toast.success('দাবি প্রত্যাহার করা হয়েছে');
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'প্রত্যাহার করা যায়নি');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
        <div className="min-w-0 flex-1 basis-72">
          <p className="font-bold text-gray-900">পেমেন্ট করেছেন কিন্তু রসিদ পাননি?</p>
          <p className="text-sm text-gray-500">বিকাশ/নগদ/ব্যাংক বা কালেক্টরকে দেওয়া টাকার জন্য দাবি জমা দিন। যাচাই শেষে রসিদ এখানে আসবে।</p>
        </div>
        <button onClick={onClaim} className="min-h-[44px] rounded-xl bg-green-600 px-5 font-semibold text-white hover:bg-green-700">নতুন দাবি জমা দিন</button>
      </section>

      <SelfCard title="আমার ফি দাবির তালিকা">
        {claims.length === 0 ? (
          <EmptyNote>কোনো দাবি জমা দেননি।</EmptyNote>
        ) : (
          <TableWrap minWidth={820}>
            <thead>
              <tr><Th>দাবি আইডি</Th><Th>মাস</Th><Th right>পরিমাণ</Th><Th>পদ্ধতি ও রেফারেন্স</Th><Th>অবস্থা</Th><Th>মন্তব্য</Th><Th /></tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.claimId}>
                  <Td mono muted>{c.claimId}</Td>
                  <Td>{c.months.map((m) => `${m.month.slice(0, 3)} ${m.year}`).join(', ')}</Td>
                  <Td right bold>{money(c.totalAmount)}</Td>
                  <Td>{methodLabel(c.method)}<br /><span className="font-mono text-xs text-gray-500">{c.transactionRef ?? c.collectorName ?? ''}</span></Td>
                  <Td><Pill cls={CLAIM_STATUS_UI[c.status].cls}>{CLAIM_STATUS_UI[c.status].label}</Pill></Td>
                  <Td muted>
                    {c.status === 'approved' && c.receiptId ? `রসিদ ${c.receiptId}` : null}
                    {c.status === 'rejected' ? c.rejectReason : null}
                    {c.status === 'pending' ? 'সাধারণত ২৪ ঘণ্টায় যাচাই হয়।' : null}
                  </Td>
                  <Td right>
                    {c.status === 'pending' && (
                      <button disabled={busy === c.claimId} onClick={() => cancel(c.claimId)} className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50">প্রত্যাহার</button>
                    )}
                    {c.status === 'rejected' && (
                      <button onClick={onClaim} className="text-xs font-semibold text-green-700 hover:underline">আবার জমা দিন</button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SelfCard>

      <SelfCard title="ফি পরিশোধের ইতিহাস">
        {data.savings.history.length === 0 ? (
          <EmptyNote>এখনো কোনো পরিশোধ নেই।</EmptyNote>
        ) : (
          <TableWrap minWidth={720}>
            <thead>
              <tr><Th>তারিখ</Th><Th>মাস</Th><Th>রসিদ</Th><Th>পদ্ধতি</Th><Th right>পরিমাণ</Th><Th /></tr>
            </thead>
            <tbody>
              {data.savings.history.map((h) => (
                <tr key={h.id}>
                  <Td muted>{formatDateBD(h.date)}</Td>
                  <Td>{h.monthYear}</Td>
                  <Td mono muted>{h.receiptId}</Td>
                  <Td>{h.paymentMethod}</Td>
                  <Td right bold>{formatCurrency(h.totalPaid)}</Td>
                  <Td right>
                    <button aria-label={`${h.receiptId} রসিদ ডাউনলোড`} className="rounded-lg p-2 text-green-700 hover:bg-green-50"><Download size={16} /></button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SelfCard>
    </div>
  );
};

export default SelfFeesTab;
