// src/modules/dashboards/pages/AccountantDashboard.tsx — হিসাবরক্ষক
import React from 'react';
import RoleDashboardShell from '../components/RoleDashboardShell';
import ClaimsSummaryCard from '../components/ClaimsSummaryCard';
import QuickLinks from '../components/QuickLinks';

const AccountantDashboard: React.FC = () => (
  <RoleDashboardShell title="হিসাবরক্ষক ড্যাশবোর্ড" subtitle="সদস্যের ফি দাবি যাচাই, অনুমোদন ও হিসাব মেলানো">
    <ClaimsSummaryCard />
    <QuickLinks
      links={[
        { to: '/contributions/claims', label: 'ফি দাবি', hint: 'অনুমোদন ও রসিদ তৈরি' },
        { to: '/contributions/history', label: 'ফি ইতিহাস', hint: 'সব লেনদেন' },
        { to: '/contributions/collection-status', label: 'কালেকশন স্ট্যাটাস', hint: 'কে দিয়েছে, কে বাকি' },
        { to: '/contributions/reports', label: 'রিপোর্ট', hint: 'মাসিক ও বার্ষিক' },
        // TODO: আপনার assets/treasury module এর সঠিক path বসান (ledger, bank reconcile)
      ]}
    />
  </RoleDashboardShell>
);

export default AccountantDashboard;
