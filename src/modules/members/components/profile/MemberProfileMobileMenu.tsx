// src/modules/members/components/profile/MemberProfileMobileMenu.tsx
// Slide-in drawer for mobile — fixed overlay, proper z-index

import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import type { SectionId, ProfileSection } from './types';

export interface MemberProfileMobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: SectionId;
  onSectionSelect: (sectionId: SectionId) => void;
  isModuleEnabled: (moduleKey: string) => boolean;
  profileSections: ProfileSection[];
}

const MemberProfileMobileMenu: React.FC<MemberProfileMobileMenuProps> = ({
  isOpen,
  onClose,
  activeSection,
  onSectionSelect,
  isModuleEnabled,
  profileSections,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Drawer Panel */}
      <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col">
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes slide-in-right {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        ` }} />
        <div className="animate-slide-in-right flex flex-col h-full">
          {/* Drawer Header — sticky within drawer content area */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
            <h3 className="text-lg font-semibold text-gray-800">প্রোফাইল সেকশন</h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              aria-label="Close drawer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {profileSections.map((section) => {
              const enabled = isModuleEnabled(section.requiresModule || 'members.enabled');
              const isActive = activeSection === section.id;
              if (!enabled) return null;
              return (
                <button
                  key={section.id}
                  onClick={() => {
                    onSectionSelect(section.id);
                    onClose();
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3 ${
                    isActive
                      ? 'bg-green-50 border-green-300'
                      : 'bg-white border-gray-100 hover:bg-green-50 hover:border-green-200'
                  }`}
                >
                  <div className={`p-2 rounded-lg flex-shrink-0 ${isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                    {section.icon}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <p className={`font-medium ${isActive ? 'text-green-700' : 'text-gray-800'}`}>
                      {section.labelBn}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{section.description}</p>
                  </div>
                  {isActive && <CheckCircle2 size={18} className="text-green-500" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberProfileMobileMenu;
