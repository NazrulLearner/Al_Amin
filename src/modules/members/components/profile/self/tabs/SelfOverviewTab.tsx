// src/modules/members/components/profile/self/tabs/SelfOverviewTab.tsx
import React from 'react';
import { Download } from 'lucide-react';
import type { MemberProfileFullData } from '../../../../types/profile';
import type { FeeClaim, FeeSnapshot } from '../../../../../contributions/types/claims';
import { CLAIM_STATUS_UI } from '../../../../../contributions/utils/claimHelpers';
import { formatCurrency, formatDateBD, getStatusBadge } from '../../helpers';
import SelfFeeStrip from '../SelfFeeStrip';
import { EmptyNote, Pill, SelfCard } from '../SelfUi';

interface Props {
  data: MemberProfileFullData;
  snapshot: FeeSnapshot | null;
  claims: FeeClaim[];
  onOpenTab: (tab: 'fees' | 'personal') => void;
}

const SelfOverviewTab: React.FC<Props> = ({ data, snapshot, claims, onOpenTab }) => {
  const loan = data.financing.find((l) => l.status === 'active');
  const nextInstallment = loan?.installments.find((i) => i.status !== 'paid');
  const strip = snapshot?.strip ?? [];
  const monthlyFee = snapshot?.monthlyFee ?? 0;

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
        <SelfFeeStrip strip={strip} monthlyFee={monthlyFee} />

        <SelfCard title="My Latest Receipt">
          {data.recentTransactions.length === 0 ? (
            <EmptyNote>No transactions yet.</EmptyNote>
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.recentTransactions.map((t) => {
                const st = getStatusBadge(t.status);
                return (
                  <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{t.type}</p>
                      <p className="text-xs text-gray-500"><span className="font-mono">{t.id}</span> · {formatDateBD(t.date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Pill cls={`${st.bg} ${st.text}`}>{st.label}</Pill>
                      <span className="font-bold">{formatCurrency(t.amount)}</span>
                      <button aria-label={`Download receipt ${t.id}`} className="p-2 text-green-700 hover:bg-green-50 rounded-lg">
                        <Download size={16} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </SelfCard>
      </div>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
        <SelfCard title="My Recent Claims" right={<button onClick={() => onOpenTab('fees')} className="text-sm font-semibold text-green-700 hover:underline">See all</button>}>
          {claims.length === 0 ? (
            <EmptyNote>No claims submitted yet.</EmptyNote>
          ) : (
            <ul className="divide-y divide-gray-100">
              {claims.slice(0, 3).map((c) => (
                <li key={c.claimId} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{c.months.map((m) => `${m.month.slice(0, 3)} ${m.year}`).join(', ')} · {formatCurrency(c.totalAmount)}</p>
                    <p className="font-mono text-xs text-gray-500">{c.claimId}</p>
                  </div>
                  <Pill cls={CLAIM_STATUS_UI[c.status].cls}>{CLAIM_STATUS_UI[c.status].label}</Pill>
                </li>
              ))}
            </ul>
          )}
        </SelfCard>

        <SelfCard title="Next Loan Installment">
          {loan && nextInstallment ? (
            <>
              <p className="text-3xl font-bold">{formatCurrency(nextInstallment.amount)}</p>
              <p className="text-sm text-gray-500">{formatDateBD(nextInstallment.dueDate)} · installment #{nextInstallment.installmentNo} / {loan.totalInstallments}</p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full bg-green-600" style={{ width: `${(loan.paidInstallments / loan.totalInstallments) * 100}%` }} />
              </div>
            </>
          ) : (
            <EmptyNote>No active loan.</EmptyNote>
          )}
        </SelfCard>

        <SelfCard title="Found an error?">
          <p className="mb-3 text-sm text-gray-600">Name, NID and shares cannot be changed here. Submit a request to admin for corrections.</p>
          <button onClick={() => onOpenTab('personal')} className="min-h-[44px] rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold hover:bg-gray-50">
            View my details
          </button>
        </SelfCard>
      </aside>
    </div>
  );
};

export default SelfOverviewTab;
