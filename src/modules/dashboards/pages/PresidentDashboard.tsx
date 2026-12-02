// src/modules/dashboards/pages/PresidentDashboard.tsx — প্রেসিডেন্ট (তদারকি + বড় সিদ্ধান্ত)
import React from 'react';
import RoleDashboardShell from '../components/RoleDashboardShell';
import ClaimsSummaryCard from '../components/ClaimsSummaryCard';
import ChangeRequestsCard from '../components/ChangeRequestsCard';
import QuickLinks from '../components/QuickLinks';

const PresidentDashboard: React.FC = () => (
  <RoleDashboardShell title="প্রেসিডেন্ট ড্যাশবোর্ড" subtitle="সমিতির সার্বিক অবস্থা ও বড় সিদ্ধান্ত">
    <ClaimsSummaryCard />
    <ChangeRequestsCard />
    <QuickLinks
      title="তদারকি ও অনুমোদন"
      links={[
        { to: '/contributions/reports', label: 'আর্থিক রিপোর্ট', hint: 'সঞ্চয়, ফি, কালেকশন' },
        { to: '/contributions/collection-status', label: 'কালেকশন স্ট্যাটাস', hint: 'বকেয়ার অবস্থা' },
        { to: '/members', label: 'সদস্য তালিকা', hint: 'শুধু দেখা' },
        // TODO: financing module এর "Pending Applications" path বসান — লোন অনুমোদন প্রেসিডেন্টের কাজ
        // { to: '/financing/pending-applications', label: 'লোন আবেদন', hint: 'চূড়ান্ত অনুমোদন' },
      ]}
    />
  </RoleDashboardShell>
);

export default PresidentDashboard;
