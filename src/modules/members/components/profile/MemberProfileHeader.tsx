// src/modules/members/components/profile/MemberProfileHeader.tsx
// Header component — NO sticky positioning, scrolls naturally with page
// Mobile: compact header + menu trigger; Desktop: full header with actions

import React from 'react';
import { User, Mail, Phone, Calendar } from 'lucide-react';
import type { MemberProfileFullData } from '../../data/mockMemberProfileData';
import { getRoleBadge, getInitials, formatDateBD } from './helpers';

export interface MemberProfileHeaderProps {
  data: MemberProfileFullData;
  onMenuClick?: () => void;
}

const MemberProfileHeader: React.FC<MemberProfileHeaderProps> = ({
  data,
  onMenuClick,
}) => {
  const initials = getInitials(data.personal.fullName);
  const roleInfo = getRoleBadge(data.personal.role);

  return (
    <header className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white rounded-2xl shadow-md overflow-hidden">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white flex items-center justify-center text-2xl md:text-3xl font-bold shadow-lg">
              {initials}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white bg-green-500" title="Active" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold truncate">{data.personal.fullName}</h1>
              <span className={`inline-flex items-center px-2.5 py-0.5 md:px-3 md:py-1 text-xs font-medium rounded-full border ${roleInfo.class}`}>
                {roleInfo.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/90 text-sm">
              <div className="flex items-center gap-1">
                <User size={14} />
                <span className="font-mono">{data.memberId}</span>
              </div>
              {/* Hidden on mobile */}
              <div className="hidden sm:flex items-center gap-1">
                <Mail size={14} />
                <span className="truncate max-w-[180px]">{data.personal.email || 'ইমেইল নেই'}</span>
              </div>
              <div className="hidden sm:flex items-center gap-1">
                <Phone size={14} />
                <span>{data.personal.phone}</span>
              </div>
              <div className="hidden sm:flex items-center gap-1">
                <Calendar size={14} />
                <span>যোগদান: {formatDateBD(data.personal.joinDate)}</span>
              </div>
            </div>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={onMenuClick}
            className="lg:hidden flex-shrink-0 p-2.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            title="মেনু"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default MemberProfileHeader;
