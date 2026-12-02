// src/modules/members/components/profile/self/SelfProfileView.tsx
// Member নিজের প্রোফাইল দেখলে এই view (admin/cashier/collector দেখলে আগের ৯-section view থাকবে)
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { MemberProfileFullData } from '../../../types/profile';
import { claimService } from '../../../../contributions/services/claimService';
import type { FeeClaim, FeeSnapshot } from '../../../../contributions/types/claims';
import { formatDateBD } from '../helpers';
import { SELF_TABS, type SelfTabId } from './selfProfile.constants';
import SelfHeader from './SelfHeader';
import SelfActionCard from './SelfActionCard';
import SelfKpiCards from './SelfKpiCards';
import SelfOverviewTab from './tabs/SelfOverviewTab';
import SelfPersonalTab from './tabs/SelfPersonalTab';
import SelfFeesTab from './tabs/SelfFeesTab';
import SelfLoanInvestTab from './tabs/SelfLoanInvestTab';
import SelfDocumentsTab from './tabs/SelfDocumentsTab';

interface Props {
  data: MemberProfileFullData;
  memberId: string;
}

const SelfProfileView: React.FC<Props> = ({ data, memberId }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<SelfTabId>('overview');
  const [snapshot, setSnapshot] = useState<FeeSnapshot | null>(null);
  const [claims, setClaims] = useState<FeeClaim[]>([]);

  const reload = useCallback(async () => {
    const [snap, list] = await Promise.all([
      claimService.getFeeSnapshot(memberId),
      claimService.listMemberClaims(memberId),
    ]);
    setSnapshot(snap);
    setClaims(list);
  }, [memberId]);

  useEffect(() => { reload(); }, [reload]);

  const goClaim = () => navigate('/contributions/claim');

  const loan = data.financing.find((l) => l.status === 'active');
  const nextInstallment = loan?.installments.find((i) => i.status !== 'paid');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <SelfHeader personal={data.personal} onClaim={goClaim} />

        {snapshot && <SelfActionCard snapshot={snapshot} onClaim={goClaim} />}

        <SelfKpiCards
          savings={data.kpis.contributionBalance}
          shares={data.savings.totalShares}
          shareValue={data.savings.shareValue}
          dueAmount={snapshot?.dueAmount ?? 0}
          reviewAmount={snapshot?.reviewAmount ?? 0}
          loanBalance={data.kpis.loanBalance}
          nextInstallmentDate={nextInstallment ? formatDateBD(nextInstallment.dueDate) : undefined}
        />

        <nav aria-label="আমার প্রোফাইল সেকশন" className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm">
          {SELF_TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`min-h-[44px] flex-shrink-0 whitespace-nowrap rounded-xl px-5 text-[15px] font-semibold transition-colors ${
                tab === t.id ? 'bg-green-600 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}>
              {t.label}
              {t.id === 'fees' && claims.some((c) => c.status === 'pending') && (
                <span className="ml-2 inline-block h-2 w-2 rounded-full bg-blue-500 align-middle" aria-label="যাচাই চলছে" />
              )}
            </button>
          ))}
        </nav>

        {tab === 'overview' && snapshot && (
          <SelfOverviewTab data={data} snapshot={snapshot} claims={claims} onOpenTab={setTab} />
        )}
        {tab === 'personal' && <SelfPersonalTab personal={data.personal} memberId={memberId} />}
        {tab === 'fees' && <SelfFeesTab data={data} memberId={memberId} claims={claims} onClaim={goClaim} onChanged={reload} />}
        {tab === 'finance' && <SelfLoanInvestTab data={data} />}
        {tab === 'documents' && <SelfDocumentsTab data={data} />}
      </div>
    </div>
  );
};

export default SelfProfileView;
