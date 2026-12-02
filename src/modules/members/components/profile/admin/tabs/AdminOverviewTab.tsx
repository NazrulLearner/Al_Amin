// src/modules/members/components/profile/admin/tabs/AdminOverviewTab.tsx
import React from 'react';
import type { MemberProfileFullData } from '../../../../types/profile';
import type { FeeSnapshot, FeeStripStatus } from '../../../../../contributions/types/claims';
import { money, toBn } from '../../../../../contributions/utils/claimHelpers';
import { formatCurrency, formatDateBD, getStatusBadge } from '../../helpers';
import { EmptyNote, Pill, SelfCard } from '../../self/SelfUi';

interface Props {
  data: MemberProfileFullData;
  snapshot: FeeSnapshot | null;
}

const STRIP_UI: Record<FeeStripStatus, { label: string; cls: string }> = {
  paid: { label: 'পরিশোধিত', cls: 'border-green-200 bg-green-50 text-green-800' },
  review: { label: 'যাচাই চলছে', cls: 'border-blue-200 bg-blue-50 text-blue-800' },
  due: { label: 'বকেয়া', cls: 'border-amber-300 bg-amber-50 text-amber-900' },
  none: { label: '—', cls: 'border-gray-200 bg-gray-50 text-gray-400' },
};

const Row: React.FC<{ k: string; v: React.ReactNode; valueCls?: string }> = ({ k, v, valueCls = '' }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-2.5 last:border-0">
    <dt className="text-sm text-gray-500">{k}</dt>
    <dd className={`text-right text-sm font-semibold text-gray-900 ${valueCls}`}>{v}</dd>
  </div>
);

const AdminOverviewTab: React.FC<Props> = ({ data, snapshot }) => {
  const p = data.personal;
  const loan = data.financing.find((l) => l.status === 'active');
  const nextInst = loan?.installments.find((i) => i.status !== 'paid');
  const invested = data.investments.reduce((s, v) => s + v.investedAmount, 0);
  const profit = data.investments.reduce((s, v) => s + v.profitEarned, 0);
  const dueNames = snapshot?.dueMonths.map((m) => m.monthBn).join(', ');

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
        {/* মাসিক ফির অবস্থা */}
        <SelfCard title="মাসিক ফি-এর অবস্থা"
          right={snapshot && <span className="text-sm text-gray-500">গত ১২ মাস · মাসিক ফি {money(snapshot.monthlyFee)}</span>}>
          {snapshot ? (
            <>
              <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {snapshot.strip.map((m) => (
                  <li key={m.key} className={`flex flex-col items-center rounded-xl border px-1 py-2 ${STRIP_UI[m.status].cls}`}>
                    <span className="text-sm font-semibold">{m.label}</span>
                    <span className="hidden text-[11px] sm:block">{STRIP_UI[m.status].label}</span>
                  </li>
                ))}
              </ul>
              {snapshot.dueAmount > 0 && (
                <p className="mt-3 rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-950">
                  {toBn(snapshot.dueMonths.length)} মাসের বকেয়া · মোট {money(snapshot.dueAmount)} ({dueNames})
                </p>
              )}
              {snapshot.reviewAmount > 0 && (
                <p className="mt-2 text-sm text-blue-800">{money(snapshot.reviewAmount)} এর দাবি যাচাইয়ের অপেক্ষায়।</p>
              )}
            </>
          ) : (
            <EmptyNote>লোড হচ্ছে...</EmptyNote>
          )}
        </SelfCard>

        {/* সর্বশেষ লেনদেন */}
        <SelfCard title="সর্বশেষ লেনদেন">
          {data.recentTransactions.length === 0 ? (
            <EmptyNote>কোনো লেনদেন নেই।</EmptyNote>
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.recentTransactions.slice(0, 5).map((t) => {
                const st = getStatusBadge(t.status);
                return (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">{t.type}</p>
                      <p className="text-xs text-gray-500">{formatDateBD(t.date)} · <span className="font-mono">{t.id}</span></p>
                    </div>
                    <div className="flex flex-shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                      <span className="font-bold">{formatCurrency(t.amount)}</span>
                      <Pill cls={`${st.bg} ${st.text}`}>{st.label}</Pill>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </SelfCard>
      </div>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
        <SelfCard title="সক্রিয় লোন" right={loan && <Pill cls="bg-blue-100 text-blue-800">চলমান</Pill>}>
          {loan ? (
            <>
              <p className="text-xs text-gray-500"><span className="font-mono">{loan.loanId}</span> · {loan.productType}</p>
              <p className="mt-2 text-3xl font-bold">{formatCurrency(loan.remainingBalance)} <span className="text-sm font-normal text-gray-500">বাকি</span></p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full bg-green-700" style={{ width: `${(loan.paidInstallments / loan.totalInstallments) * 100}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-gray-500">
                <span>{toBn(loan.paidInstallments)} / {toBn(loan.totalInstallments)} কিস্তি</span>
                {nextInst && <span>পরবর্তী: {formatDateBD(nextInst.dueDate)} · {formatCurrency(nextInst.amount)}</span>}
              </div>
            </>
          ) : (
            <EmptyNote>সক্রিয় লোন নেই।</EmptyNote>
          )}
        </SelfCard>

        <SelfCard title="নমিনি ও জরুরি যোগাযোগ">
          <dl>
            <Row k="নমিনি" v={`${p.nomineeName} (${p.nomineeRelation})`} />
            {p.nomineeNid && <Row k="নমিনির এনআইডি" v={<span className="font-mono">{p.nomineeNid}</span>} />}
            <Row k="বিকল্প নম্বর" v={p.alternatePhone || '—'} />
          </dl>
        </SelfCard>

        <SelfCard title="বিনিয়োগ">
          <dl>
            <Row k="বিনিয়োগকৃত" v={formatCurrency(invested)} />
            <Row k="অর্জিত মুনাফা" v={formatCurrency(profit)} valueCls="!text-green-700" />
          </dl>
        </SelfCard>
      </aside>
    </div>
  );
};

export default AdminOverviewTab;
