// src/modules/members/components/profile/MemberProfileSections.tsx
// Desktop cards grid only — mobile nav moved to header menu trigger
// NO sticky positioning — scrolls naturally

import React from 'react';
import type { SectionId } from './types';
import type { MemberProfileFullData } from '../../data/mockMemberProfileData';
import { PROFILE_SECTIONS } from './SectionConfig';

export interface MemberProfileSectionsProps {
  data: MemberProfileFullData;
  activeSection: SectionId;
  onSectionClick: (id: SectionId) => void;
  isModuleEnabled: (moduleKey: string | null) => boolean;
}

const SectionCard: React.FC<{
  section: typeof PROFILE_SECTIONS[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ section, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`group relative p-4 rounded-xl border transition-all text-left ${
      isActive
        ? 'border-green-500 bg-green-50 shadow-md'
        : 'border-gray-100 bg-white hover:border-green-300 hover:bg-green-50 hover:shadow-lg'
    }`}
  >
    <div className="flex items-start gap-3">
      <div className={`p-3 rounded-xl flex-shrink-0 transition-colors ${
        isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600 group-hover:bg-green-50 group-hover:text-green-600'
      }`}>
        {section.icon}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={`font-semibold ${isActive ? 'text-green-700' : 'text-gray-800'}`}>
          {section.labelBn}
        </h4>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{section.description}</p>
        <p className="text-xs text-gray-400 mt-0.5">{section.label}</p>
      </div>
      {isActive && (
        <div className="absolute top-0 right-0 w-1 h-full bg-green-500 rounded-tr-xl rounded-br-xl" />
      )}
    </div>
    {isActive && (
      <div className="mt-2 text-xs text-green-600 font-medium">
        ক্লিক করুন পুনরায় লোড করতে
      </div>
    )}
  </button>
);

export const MemberProfileSections: React.FC<MemberProfileSectionsProps> = ({
  data,
  activeSection,
  onSectionClick,
  isModuleEnabled,
}) => {
  return (
    <>
      {/* Desktop: Section Cards Grid (hidden on mobile) */}
      <div className="hidden lg:grid grid-cols-3 gap-4 mb-6">
        {PROFILE_SECTIONS
          .filter((s) => isModuleEnabled(s.requiresModule))
          .map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              isActive={activeSection === section.id}
              onClick={() => onSectionClick(section.id as SectionId)}
            />
          ))}
      </div>
    </>
  );
};
