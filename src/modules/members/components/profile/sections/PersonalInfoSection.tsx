// src/modules/members/components/profile/sections/PersonalInfoSection.tsx
import React from 'react';
import { User, Phone, Users, Building2, Star, Pencil } from 'lucide-react';
import type { MemberProfileFullData } from '../../../data/mockMemberProfileData';
import { formatDateBD, getInitials } from '../helpers';

interface Props {
  data: MemberProfileFullData;
  isOwnProfile: boolean;
  onEdit?: () => void;
}

const FieldRow: React.FC<{
  label: string;
  value: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  accent?: boolean;
}> = ({ label, value, icon, badge, accent }) => (
  <div className={`flex items-start gap-3 py-3 ${accent ? 'border-b border-gray-100 last:border-0' : 'border-b border-gray-50 last:border-0'}`}>
    {icon && <div className="flex-shrink-0 mt-0.5 text-gray-300">{icon}</div>}
    <div className="flex-1 min-w-0">
      <span className="text-xs text-gray-400 uppercase tracking-wide">{label}</span>
      <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{value}</p>
    </div>
    {badge && <div className="flex-shrink-0">{badge}</div>}
  </div>
);

const InfoCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
    <div className="px-5 py-3.5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600 flex-shrink-0">
        {icon}
      </div>
      <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
    </div>
    <div className="px-5 py-2">{children}</div>
  </div>
);

const PersonalInfoSection: React.FC<Props> = ({ data, isOwnProfile, onEdit }) => {
  const p = data.personal;
  const initials = getInitials(p.fullName);

  return (
    <div className="space-y-5">
      {/* Name banner */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm relative group">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-lg">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-gray-900 truncate">{p.fullName}</h2>
          <p className="text-sm text-gray-400 mt-0.5">{p.fullNameEn}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
              <Star size={12} /> {p.membershipType === 'regular' ? 'নিয়মিত সদস্য' : 'বিশেষ সদস্য'}
            </span>
            {isOwnProfile && (
              <span className="text-xs text-gray-400">— আপনার প্রোফাইল</span>
            )}
          </div>
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="absolute top-4 right-4 p-2.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-medium shadow-sm"
            title="প্রোফাইল সম্পাদনা করুন"
          >
            <Pencil size={15} />
            <span className="hidden sm:inline">সম্পাদনা</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Identity */}
        <InfoCard title="পরিচয়" icon={<User size={16} />}>
          <FieldRow
            label="সদস্য আইডি"
            value={p.memberId}
            badge={<span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500 font-mono">ID</span>}
          />
          <FieldRow label="জাতীয় পরিচয়পত্র" value={p.nidNumber || '—'} icon={<Building2 size={14} />} />
          <FieldRow label="জন্ম তারিখ" value={formatDateBD(p.dateOfBirth)} icon={<Users size={14} />} />
          <FieldRow label="রক্তের গ্রুপ" value={p.bloodGroup || '—'} />
        </InfoCard>

        {/* Contact */}
        <InfoCard title="যোগাযোগ" icon={<Phone size={16} />}>
          <FieldRow label="মোবাইল নম্বর" value={p.phone} badge={<span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">মূল</span>} />
          {p.alternatePhone && <FieldRow label="বিকল্প নম্বর" value={p.alternatePhone} />}
          <FieldRow label="ইমেইল" value={p.email || 'প্রদত্ত নেই'} icon={<Users size={14} />} />
        </InfoCard>

        {/* Family */}
        <InfoCard title="পারিবারিক তথ্য" icon={<Users size={16} />}>
          <FieldRow label="পিতার নাম" value={p.fatherName} />
          <FieldRow label="মাতার নাম" value={p.motherName} />
          {p.spouseName && <FieldRow label="স্বামী/স্ত্রীর নাম" value={p.spouseName} />}
          <FieldRow label="উত্তরাধিকারী" value={p.nomineeName || '—'} badge={p.nomineeRelation ? <span className="text-xs text-gray-400">{p.nomineeRelation}</span> : undefined} />
        </InfoCard>

        {/* Membership + Address */}
        <>
          <InfoCard title="সদস্যতাসহ ঠিকানা" icon={<Building2 size={16} />}>
            <FieldRow
              label="যোগদানের তারিখ"
              value={formatDateBD(p.joinDate)}
              accent
            />
            <FieldRow label="পদবী" value={p.position || '—'} />
            <FieldRow label="ভূমিকা" value={p.role} badge={
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                p.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                p.role === 'manager' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-600'
              }`}>{p.role}</span>
            } />
          </InfoCard>

          <InfoCard title="ঠিকানা" icon={<Users size={16} />}>
            <FieldRow label="বর্তমান ঠিকানা" value={p.presentAddress} accent />
            <FieldRow label="স্থায়ী ঠিকানা" value={p.permanentAddress} />
          </InfoCard>
        </>
      </div>
    </div>
  );
};

export default PersonalInfoSection;
