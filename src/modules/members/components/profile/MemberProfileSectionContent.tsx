// src/modules/members/components/profile/MemberProfileSectionContent.tsx
import React from 'react';
import type { MemberProfileFullData } from '../../data/mockMemberProfileData';
import type { SectionId } from './types';
import PersonalInfoSection from './sections/PersonalInfoSection';
import SavingsSharesSection from './sections/SavingsSharesSection';
import FeesPaymentsSection from './sections/FeesPaymentsSection';
import FinancingSection from './sections/FinancingSection';
import InvestmentsSection from './sections/InvestmentsSection';
import AccountsLedgerSection from './sections/AccountsLedgerSection';
import DocumentsReportsSection from './sections/DocumentsReportsSection';
import ActivityHistorySection from './sections/ActivityHistorySection';

interface Props {
  data: MemberProfileFullData;
  sectionId: SectionId;
  isOwnProfile: boolean;
  refreshKey: number;
  onEdit?: () => void;
}

const MemberProfileSectionContent: React.FC<Props> = ({ data, sectionId, isOwnProfile, refreshKey, onEdit }) => {
  switch (sectionId) {
    case 'personal':
      return <PersonalInfoSection data={data} isOwnProfile={isOwnProfile} onEdit={onEdit} />;
    case 'savings':
      return <SavingsSharesSection data={data} refreshKey={refreshKey} />;
    case 'fees':
      return <FeesPaymentsSection data={data} />;
    case 'financing':
      return <FinancingSection data={data} />;
    case 'investments':
      return <InvestmentsSection data={data} />;
    case 'ledger':
      return <AccountsLedgerSection data={data} />;
    case 'documents':
      return <DocumentsReportsSection data={data} />;
    case 'activity':
      return <ActivityHistorySection data={data} />;
    default:
      return null;
  }
};

export default MemberProfileSectionContent;
