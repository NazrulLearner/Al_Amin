// src/modules/members/components/profile/self/tabs/SelfLoanInvestTab.tsx
import React from 'react';
import type { MemberProfileFullData } from '../../../../types/profile';
import { formatCurrency, formatDateBD, getStatusBadge } from '../../helpers';
import { EmptyNote, Pill, SelfCard, TableWrap, Td, Th } from '../SelfUi';

const SelfLoanInvestTab: React.FC<{ data: MemberProfileFullData }> = ({ data }) => (
  <div className="space-y-5">
    {data.financing.length === 0 ? (
      <SelfCard title="আমার লোন"><EmptyNote>কোনো লোন নেই।</EmptyNote></SelfCard>
    ) : (
      data.financing.map((l) => {
        const st = getStatusBadge(l.status);
        return (
          <SelfCard key={l.loanId} title={`লোন · ${l.loanId}`} right={<Pill cls={`${st.bg} ${st.text}`}>{st.label}</Pill>}>
            <p className="mb-3 text-sm text-gray-500">{l.productType}</p>
            <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ['অনুমোদিত', formatCurrency(l.sanctionedAmount)],
                ['পরিশোধিত', formatCurrency(l.totalPaid)],
                ['বাকি', formatCurrency(l.remainingBalance)],
                ['মাসিক কিস্তি', formatCurrency(l.monthlyInstallment)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-gray-50 px-4 py-3">
                  <p className="text-xs text-gray-500">{k}</p>
                  <p className="text-lg font-bold">{v}</p>
                </div>
              ))}
            </div>
            <div className="mb-1 h-2.5 overflow-hidden rounded-full bg-gray-200">
              <div className="h-full bg-green-600" style={{ width: `${(l.paidInstallments / l.totalInstallments) * 100}%` }} />
            </div>
            <p className="mb-4 text-xs text-gray-500">{l.paidInstallments} / {l.totalInstallments} কিস্তি পরিশোধিত</p>

            <TableWrap minWidth={560}>
              <thead><tr><Th>কিস্তি</Th><Th>নির্ধারিত তারিখ</Th><Th right>পরিমাণ</Th><Th>পরিশোধের তারিখ</Th><Th>অবস্থা</Th></tr></thead>
              <tbody>
                {l.installments.map((i) => {
                  const s = getStatusBadge(i.status);
                  return (
                    <tr key={i.installmentNo}>
                      <Td bold>#{i.installmentNo}</Td>
                      <Td>{formatDateBD(i.dueDate)}</Td>
                      <Td right bold>{formatCurrency(i.amount)}</Td>
                      <Td muted>{i.paidDate ? formatDateBD(i.paidDate) : '—'}</Td>
                      <Td><Pill cls={`${s.bg} ${s.text}`}>{s.label}</Pill></Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
          </SelfCard>
        );
      })
    )}

    <SelfCard title="আমার বিনিয়োগ">
      {data.investments.length === 0 ? (
        <EmptyNote>কোনো বিনিয়োগ নেই।</EmptyNote>
      ) : (
        <TableWrap minWidth={600}>
          <thead><tr><Th>স্কিম</Th><Th right>বিনিয়োগ</Th><Th right>মুনাফা</Th><Th right>হার</Th><Th>অবস্থা</Th></tr></thead>
          <tbody>
            {data.investments.map((v) => {
              const s = getStatusBadge(v.status);
              return (
                <tr key={v.investmentId}>
                  <Td>{v.schemeName}</Td>
                  <Td right bold>{formatCurrency(v.investedAmount)}</Td>
                  <Td right bold>{formatCurrency(v.profitEarned)}</Td>
                  <Td right>{v.profitRate}%</Td>
                  <Td><Pill cls={`${s.bg} ${s.text}`}>{s.label}</Pill></Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </SelfCard>
  </div>
);

export default SelfLoanInvestTab;
