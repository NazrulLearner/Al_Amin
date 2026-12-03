// src/modules/members/components/profile/self/SelfProfileView.tsx
// Own profile view for members — tabs for personal info, fees, loan/investment, documents
import React from 'react';
import { useNavigate } from 'react-router-dom';
import SelfHeader from './SelfHeader';
import SelfKpiCards from './SelfKpiCards';
import SelfOverviewTab from './tabs/SelfOverviewTab';
import SelfPersonalTab from './tabs/SelfPersonalTab';
import SelfFeesTab from './tabs/SelfFeesTab';
import SelfLoanInvestTab from './tabs/SelfLoanInvestTab';
import SelfDocumentsTab from './tabs/SelfDocumentsTab';
import type { MemberProfileFullData } from '../../../types/profile';
import type { FeeSnapshot, FeeClaim } from '../../../../contributions/types/claims';
import { claimService } from '../../../../contributions/services/claimService';

interface Props {
  data: MemberProfileFullData | null;
  loading: boolean;
  error: string | null;
  snapshot?: FeeSnapshot | null;
  onRetry: () => void;
}

type TabKey = 'overview' | 'personal' | 'fees' | 'loan-invest' | 'documents';
const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'personal', label: 'Personal' },
  { key: 'fees', label: 'Fees & Claims' },
  { key: 'loan-invest', label: 'Loan & Investment' },
  { key: 'documents', label: 'Documents' },
];

const SelfProfileView: React.FC<Props> = ({ data, loading, error, snapshot, onRetry }) => {
  const navigate = useNavigate();
  if (loading) return <div role="status" aria-label="Loading my profile" className="min-h-screen bg-gray-50 animate-pulse" />;
  if (error) return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 p-4">
      <div role="alert" className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-lg">
        <h2 className="text-xl font-bold text-gray-900">Something went wrong</h2>
        <p className="mt-2 text-gray-600">{error}</p>
        <button onClick={onRetry} className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-6 font-semibold text-white hover:bg-green-800">Try Again</button>
      </div>
    </div>
  );
  if (!data) return <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30"><p className="text-gray-600">No profile data</p></div>;

  const { personal, kpis, fees, financing, savings, nominations, investments, claims, idCardPhoto } = data;
  const [active, setActive] = React.useState<TabKey>('overview');

  const handleClaimFee = () => navigate('/contributions/claim');

  const tabContent = (key: TabKey) => {
    switch (key) {
      case 'personal': return <SelfPersonalTab personal={personal} memberId={personal.memberId} />;
      case 'fees': return <SelfFeesTab data={data} claims={claims} snapshot={snapshot} onSubmitClaim={handleClaimFee} />;
      case 'loan-invest': return <SelfLoanInvestTab financing={financing} investments={investments} kpis={kpis} />;
      case 'documents': return <SelfDocumentsTab nominations={nominations} phoneAlt={personal.phoneAlt} idCardPhoto={idCardPhoto} />;
      default: return <SelfOverviewTab data={data} snapshot={snapshot ?? null} claims={claims} onOpenTab={setActive} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30">
      <div className="mx-auto max-w-7xl space-y-5 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <SelfHeader personal={personal} lastUpdated="" onClaim={handleClaimFee} />
        <SelfKpiCards personal={personal} kpis={kpis} fees={fees} financing={financing} savings={savings} claims={claims} />
        <nav className="hidden overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm sm:block" aria-label="Profile sections">
          <div className="flex">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setActive(t.key)} aria-current={active === t.key ? 'page' : undefined}
                className={`flex-shrink-0 border-b-[3px] px-5 py-3 text-sm font-semibold transition-colors ${active === t.key ? 'border-green-700 text-green-700' : 'border-transparent text-gray-600 hover:text-gray-800'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </nav>
        <div className="sm:hidden">
          <select value={active} onChange={(e) => setActive(e.target.value as TabKey)} aria-label="Select tab"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            {TABS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </div>
        <main>{tabContent(active)}</main>
      </div>
    </div>
  );
};

export default SelfProfileView;
