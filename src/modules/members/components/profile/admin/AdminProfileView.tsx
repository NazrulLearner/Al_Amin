// src/modules/members/components/profile/admin/AdminProfileView.tsx
// Admin / manager / cashier / collector যখন অন্য সদস্যের প্রোফাইল দেখেন।
// ৯টি section card এর বদলে ৫টি tab; ভেতরের section গুলো আগের মতোই।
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
  /** ফি সংগ্রহের বাটন দেখাবে কিনা (cashier/collector/admin) */
  canCollect?: boolean;
  /** লগইন/IP কার্যকলাপ লগ দেখাবে কিনা */
  canViewActivity?: boolean;
  /** হিসাব ও লেজার দেখাবে কিনা */
  canViewLedger?: boolean;
  isModuleEnabled: (moduleKey: string | null) => boolean;
}

const AdminProfileView: React.FC<Props> = ({ data, memberId, isOwnProfile, canEdit, canCollect = false, canViewActivity = false, canViewLedger = false, isModuleEnabled }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTabId>('overview');
  const refreshKey = 0; // TODO: real data এলে refetch trigger হিসেবে state করুন
  const [snapshot, setSnapshot] = useState<FeeSnapshot | null>(null);

  useEffect(() => {
    let alive = true;
    claimService.getFeeSnapshot(memberId).then((s) => alive && setSnapshot(s)).catch(() => alive && setSnapshot(null));
    return () => { alive = false; };
  }, [memberId, refreshKey]);

  const goEdit = canEdit ? () => navigate(`/members?edit=${memberId}`) : undefined;
  const goCollect = canCollect ? () => navigate(`/contributions/entry?memberId=${memberId}`) : undefined;
  // TODO: আইডি কার্ড প্রিন্ট — template তৈরি হলে এখানে যুক্ত করুন
  const printId = undefined as (() => void) | undefined;

  const showSavings = isModuleEnabled('contributions.enabled');
  const showFinancing = isModuleEnabled('financing.enabled');
  const showInvest = isModuleEnabled('investments.enabled');
  const tabs = ADMIN_TABS.filter((t) => (t.id === 'savings' ? showSavings : t.id === 'finance' ? showFinancing || showInvest : true));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <AdminHeader personal={data.personal} lastUpdated={data.lastUpdated}
          onCollect={goCollect} onEdit={goEdit} onPrintId={printId} />

        <AdminKpiCards data={data} dueAmount={snapshot?.dueAmount ?? data.kpis.dueAmount} dueMonthCount={snapshot?.dueMonths.length ?? 0} />

        <nav aria-label="প্রোফাইল সেকশন" className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`min-h-[44px] flex-shrink-0 whitespace-nowrap rounded-xl px-4 text-[15px] font-semibold transition-colors sm:px-5 ${
                tab === t.id ? 'bg-green-700 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}>
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </nav>

        {tab === 'overview' && <AdminOverviewTab data={data} snapshot={snapshot} />}
        {tab === 'personal' && <PersonalInfoSection data={data} isOwnProfile={isOwnProfile} onEdit={goEdit} />}
        {tab === 'savings' && (
          <div className="space-y-5">
            <SavingsSharesSection data={data} refreshKey={refreshKey} />
            <FeesPaymentsSection data={data} />
          </div>
        )}
        {tab === 'finance' && (
          <div className="space-y-5">
            {showFinancing && <FinancingSection data={data} />}
            {showInvest && <InvestmentsSection data={data} />}
          </div>
        )}
        {tab === 'records' && (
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
