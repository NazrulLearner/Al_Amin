// src/modules/members/components/profile/admin/AdminProfileView.tsx
// Admin / manager / cashier / collector profile dekhte ashen onno shomukhyer jonno.
// 5 tabs with sections inside; same structure as before.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { MemberProfileFullData } from '../../../types/profile';
import { claimService } from '../../../../contributions/services/claimService';
import type { FeeSnapshot } from '../../../../contributions/types/claims';
import { ADMIN_TABS, type AdminTabId } from './adminProfile.constants';
import AdminHeader from './AdminHeader';
import AdminKpiCards from './AdminKpiCards';
import AdminOverviewTab from './tabs/AdminOverviewTab';
import PersonalInfoSection from '../sections/PersonalInfoSection';
import SavingsSharesSection from '../sections/SavingsSharesSection';
import FeesPaymentsSection from '../sections/FeesPaymentsSection';
import FinancingSection from '../sections/FinancingSection';
import InvestmentsSection from '../sections/InvestmentsSection';
import AccountsLedgerSection from '../sections/AccountsLedgerSection';
import DocumentsReportsSection from '../sections/DocumentsReportsSection';
import ActivityHistorySection from '../sections/ActivityHistorySection';

interface Props {
  data: MemberProfileFullData;
  memberId: string;
  isOwnProfile: boolean;
  canEdit: boolean;
  /** Whether to show fee collection button (cashier/collector/admin viewing others) */
  canCollect?: boolean;
  /** Whether to show login/IP activity log */
  canViewActivity?: boolean;
  /** Whether to show accounts & ledger */
  canViewLedger?: boolean;
  isModuleEnabled: (moduleKey: string | null) => boolean;
  /** Personal Info tab-এর in-place save-এর পর page-level refetch trigger */
  onSaved?: () => void;
}

const AdminProfileView: React.FC<Props> = ({ data, memberId, isOwnProfile, canEdit, canCollect = false, canViewActivity = false, canViewLedger = false, isModuleEnabled, onSaved }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTabId>('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [snapshot, setSnapshot] = useState<FeeSnapshot | null>(null);

  useEffect(() => {
    let alive = true;
    claimService.getFeeSnapshot(memberId).then((s) => alive && setSnapshot(s)).catch(() => alive && setSnapshot(null));
    return () => { alive = false; };
  }, [memberId, refreshKey]);

  const goCollect = canCollect && !isOwnProfile ? () => navigate(`/contributions/entry?memberId=${memberId}`) : undefined;
  // When collecting their own fees, admins/collectors see "Claim Fee" which navigates to /contributions/claim
  const goClaim = isOwnProfile && canCollect ? () => navigate('/contributions/claim') : undefined;
  // ID card print — only admin/super_admin
  const printId = canEdit ? () => alert('ID card print template coming soon') : undefined;

  const showSavings = isModuleEnabled('contributions.enabled');
  const showFinancing = isModuleEnabled('financing.enabled');
  const showInvest = isModuleEnabled('investments.enabled');
  const tabs = ADMIN_TABS.filter((t) => (t.id === 'savings-fees' ? showSavings : t.id === 'loan-invest' ? showFinancing || showInvest : true));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <AdminHeader personal={data.personal} lastUpdated={data.lastUpdated}
          onCollect={goCollect}
          onClaim={goClaim}
          showClaimButton={isOwnProfile && canCollect} />

        <AdminKpiCards data={data} dueAmount={snapshot?.dueAmount ?? data.kpis.dueAmount} dueMonthCount={snapshot?.dueMonths.length ?? 0} />

        <nav aria-label="Profile sections" className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`min-h-[44px] flex-shrink-0 whitespace-nowrap rounded-xl px-4 text-[15px] font-semibold transition-colors sm:px-5 ${
                tab === t.id ? 'bg-green-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}>
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </nav>

        {tab === 'overview' && <AdminOverviewTab data={data} snapshot={snapshot} onPrintId={printId} canPrintId={canEdit} />}
        {tab === 'personal' && (
          <PersonalInfoSection
            data={data}
            isOwnProfile={isOwnProfile}
            canEdit={canEdit}
            onSaved={() => {
              setRefreshKey((k) => k + 1);
              onSaved?.();
            }}
          />
        )}
        {tab === 'savings-fees' && (
          <div className="space-y-5">
            <SavingsSharesSection data={data} refreshKey={refreshKey} />
            <FeesPaymentsSection data={data} />
          </div>
        )}
        {tab === 'loan-invest' && (
          <div className="space-y-5">
            {showFinancing && <FinancingSection data={data} />}
            {showInvest && <InvestmentsSection data={data} />}
          </div>
        )}
        {tab === 'documents' && (
          <div className="space-y-5">
            <DocumentsReportsSection data={data} />
            {canViewActivity && <ActivityHistorySection data={data} />}
            {canViewLedger && <AccountsLedgerSection data={data} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProfileView;
