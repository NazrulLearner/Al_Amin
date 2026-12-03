// src/modules/members/components/profile/self/tabs/SelfLoanInvestTab.tsx
import React from 'react';
import type { MemberProfileFullData } from '../../../../types/profile';
import { formatCurrency, formatDateBD, getStatusBadge } from '../../helpers';
import { EmptyNote, Pill, SelfCard, TableWrap, Td, Th } from '../SelfUi';

const SelfLoanInvestTab: React.FC<{ data: MemberProfileFullData }> = ({ data }) => (
  <div className="space-y-5">
    {data.financing.length === 0 ? (
      <SelfCard title="My Loan"><EmptyNote>No active loan.</EmptyNote></SelfCard>
    ) : (
      data.financing.map((l) => {
        const st = getStatusBadge(l.status);
        return (
          <SelfCard key={l.loanId} title={`Loan · ${l.loanId}`} right={<Pill cls={`${st.bg} ${st.text}`}>{st.label}</Pill>}>
            <p className="mb-3 text-sm text-gray-500">{l.productType}</p>
            <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ['Sanctioned Amount', formatCurrency(l.sanctionedAmount)],
                ['Paid', formatCurrency(l.totalPaid)],
                ['Outstanding', formatCurrency(l.remainingBalance)],
                ['Monthly Installment', formatCurrency(l.monthlyInstallment)],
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
            <p className="mb-4 text-xs text-gray-500">{l.paidInstallments} / {l.totalInstallments} installments paid</p>

            <TableWrap minWidth={560}>
              <thead><tr><Th>No.</Th><Th>Due Date</Th><Th right>Amount</Th><Th>Payment Date</Th><Th>Status</Th></tr></thead>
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

    <SelfCard title="My Investment">
      {data.investments.length === 0 ? (
        <EmptyNote>No investments yet.</EmptyNote>
      ) : (
        <TableWrap minWidth={600}>
          <thead><tr><Th>Scheme</Th><Th right>Invested</Th><Th right>Profit</Th><Th right>Rate</Th><Th>Status</Th></tr></thead>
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
