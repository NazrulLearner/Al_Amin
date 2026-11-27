// src/modules/members/components/profile/MemberProfileOverview.tsx
// Overview panel — NO sticky positioning, scrolls naturally with page

import React from 'react';
import type { MemberProfileFullData } from '../../data/mockMemberProfileData';
import OverviewKpiCards from './overview/OverviewKpiCards';
import RecentTransactions from './overview/RecentTransactions';

export interface MemberProfileOverviewProps {
  data: MemberProfileFullData;
}

const MemberProfileOverview: React.FC<MemberProfileOverviewProps> = ({ data }) => {
  return (
    <section className="bg-transparent sm:bg-white sm:border-b sm:border-gray-100">
      <div className="max-w-full mx-auto px-2 sm:px-4 lg:px-8 py-3 sm:py-4">
        <OverviewKpiCards kpis={data.kpis} />
        <div className="mt-3 sm:mt-4">
          <RecentTransactions transactions={data.recentTransactions} />
        </div>
      </div>
    </section>
  );
};

export default MemberProfileOverview;
