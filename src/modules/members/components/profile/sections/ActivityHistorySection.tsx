// src/modules/members/components/profile/sections/ActivityHistorySection.tsx
import React from 'react';
import { Clock, MoreHorizontal, Lock, Edit2, DollarSign, Eye } from 'lucide-react';
import type { MemberProfileFullData } from '../../../data/mockMemberProfileData';
import { formatDateTimeBD } from '../helpers';

interface Props {
  data: MemberProfileFullData;
}

const categoryMeta: Record<string, { icon: React.ReactNode; color: string; bg: string; dotColor: string }> = {
  auth:         { icon: <Lock size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50',       dotColor: 'bg-emerald-500' },
  profile_update: { icon: <Edit2 size={14} />, color: 'text-blue-600',   bg: 'bg-blue-50',        dotColor: 'bg-blue-500' },
  payment_claim: { icon: <DollarSign size={14} />, color: 'text-amber-600', bg: 'bg-amber-50',     dotColor: 'bg-amber-500' },
  view:         { icon: <Eye size={14} />, color: 'text-gray-500',       bg: 'bg-gray-50',        dotColor: 'bg-gray-400' },
};

const ActivityRow: React.FC<{ act: NonNullable<MemberProfileFullData['activities']>[number]; isLast: boolean }> = ({ act, isLast }) => {
  const meta = categoryMeta[act.category] ?? categoryMeta.view;
  return (
    <div className="relative flex gap-4 pb-5 last:pb-0 group">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-[19px] top-10 bottom-0 w-px bg-gray-100 group-hover:bg-green-100 transition-colors" />
      )}
      {/* Dot */}
      <div className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full ${meta.bg} flex items-center justify-center ${meta.color}`}>
        {meta.icon}
      </div>
      {/* Content */}
      <div className="flex-1 min-w-0 pt-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-gray-800 text-sm">{act.action}</p>
          <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${meta.bg} ${meta.color}`}>
            {act.category}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{act.details}</p>
        <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 flex-wrap">
          <span className="flex items-center gap-1"><Clock size={12} />{formatDateTimeBD(act.timestamp)}</span>
          <span className="flex items-center gap-1"><MoreHorizontal size={12} />IP: {act.ipAddress}</span>
        </div>
      </div>
    </div>
  );
};

const ActivityHistorySection: React.FC<Props> = ({ data }) => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
        <Clock size={16} className="text-green-600" />
      </div>
      <h3 className="font-semibold text-gray-800">গতিবিধি লগ</h3>
      <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
        {data.activities.length}টি ঘটনা
      </span>
    </div>
    <div className="px-6 py-5">
      {data.activities.length > 0 ? (
        <div className="space-y-0">
          {data.activities.map((act, idx) => (
            <ActivityRow key={act.id} act={act} isLast={idx === data.activities.length - 1} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <Clock size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">কোনো গতিবিধি লগ নেই</p>
        </div>
      )}
    </div>
  </div>
);

export default ActivityHistorySection;
