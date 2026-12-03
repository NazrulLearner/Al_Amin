// src/modules/members/components/profile/sections/PersonalInfoSection.tsx
import React from 'react';
import {
  User,
  Phone,
  Mail,
  Building2,
  Users,
  Star,
  Pencil,
  CreditCard,
  Heart,
  Briefcase,
  MapPin,
  Calendar,
  ShieldCheck,
  IdCard,
  Home,
  Banknote,
  Shield,
  CheckCircle,
  Clock,
  FileText,
  Trash2,
} from 'lucide-react';
import type { MemberProfileFullData } from '../../../types/profile';
import { formatDateBD, getInitials, getRoleBadge, formatCurrency } from '../helpers';

interface Props {
  data: MemberProfileFullData;
  isOwnProfile: boolean;
  onEdit?: () => void;
}

const NILL = <span className="text-gray-300">—</span>;

/* ─── Card wrapper ───────────────────────────────────────────────── */
const SectionCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  accentColor: string;
  children: React.ReactNode;
}> = ({ title, icon, accentColor, children }) => (
  <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
    <div className={`px-4 py-2 bg-gradient-to-r ${accentColor} flex items-center gap-2`}>
      <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-white flex-shrink-0 backdrop-blur-sm">
        {icon}
      </div>
      <h3 className="font-semibold text-white text-[12px] tracking-wide">{title}</h3>
    </div>
    <div className="px-4 py-1">{children}</div>
  </div>
);

/* ─── Field row — HORIZONTAL: Label (left) : Value (right) ────────── */
const FieldRow: React.FC<{
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  wide?: boolean;
  muted?: boolean;
}> = ({ label, value, icon, badge, wide, muted }) => (
  <div className={`flex items-center gap-2 py-1.5 ${wide ? '' : 'border-b border-gray-50'} last:border-0`}>
    {icon && (
      <div className="flex-shrink-0 w-5 text-gray-300 flex items-center justify-center">
        {icon}
      </div>
    )}
    <div className="flex-shrink-0 w-full sm:w-40 lg:w-44">
      <span className="text-[10px] uppercase tracking-[.12em] text-gray-400 font-semibold leading-none block sm:hidden">
        {label}
      </span>
      <span className="hidden sm:block text-[11px] text-gray-500 font-medium leading-snug">
        {label}
      </span>
    </div>
    <div className="flex-1 min-w-0">
      <p className={`text-[12px] leading-snug break-words ${muted ? 'text-gray-400' : 'text-gray-800 font-medium'}`}>
        {value}
      </p>
    </div>
    {badge && <div className="flex-shrink-0 ml-auto">{badge}</div>}
  </div>
);

/* ─── Badge helpers ────────────────────────────────────────────────── */
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { cls: string; label: string }> = {
    active:   { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Active' },
    pending:  { cls: 'bg-amber-50 text-amber-700 border-amber-200',       label: 'Pending' },
    inactive: { cls: 'bg-gray-50 text-gray-500 border-gray-200',          label: 'Inactive' },
  };
  const s = map[status] || map.inactive;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${s.cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
};

const BloodGroupBadge: React.FC<{ group: string }> = ({ group }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-xs font-bold border border-red-100">
    <Heart size={11} className="-ml-0.5" />
    {group}
  </span>
);

const MembershipPill: React.FC<{ type: string }> = ({ type }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-100">
    <Star size={10} />
    {type === 'regular' ? 'Regular Member' : 'Special Member'}
  </span>
);

const VerificationBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { cls: string; label: string; icon: React.ReactNode }> = {
    verified:   { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Verified', icon: <CheckCircle size={10} /> },
    pending:    { cls: 'bg-amber-50 text-amber-700 border-amber-200',       label: 'Pending', icon: <Clock size={10} /> },
    unverified: { cls: 'bg-gray-50 text-gray-500 border-gray-200',          label: 'Unverified', icon: <Shield size={10} /> },
  };
  const s = map[status] || map.unverified;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${s.cls}`}>
      {s.icon}
      {s.label}
    </span>
  );
};

const BooleanBadge: React.FC<{ value: boolean | undefined }> = ({ value }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${value ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current" />
    {value ? 'Yes' : 'No'}
  </span>
);

/* ─── Format helpers ───────────────────────────────────────────────── */
const fmtDate = (dateStr?: string) => (dateStr ? formatDateBD(dateStr) : NILL);
const fmtCurrency = (amount?: number) => (amount !== undefined && amount !== null ? formatCurrency(amount) : NILL);
const fmtNumber = (num?: number) => (num !== undefined && num !== null ? num.toLocaleString('en-US') : NILL);
const fmtText = (text?: string | number | null) => (text !== undefined && text !== null && String(text).trim() ? String(text) : NILL);

/* ─── Main component ───────────────────────────────────────────────── */
const PersonalInfoSection: React.FC<Props> = ({ data, isOwnProfile, onEdit }) => {
  const p = data.personal;
  const initials = getInitials(p.fullName);
  const roleBadge = getRoleBadge(p.role || 'member');

  return (
    <div className="space-y-3">

      {/* ════════════════════════════════════════════════════════════════
          NAME BANNER
          ═════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm relative overflow-hidden">
        {/* decorative bg blobs */}
        <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-emerald-50/60 blur-2xl" />
        <div className="pointer-events-none absolute right-20 bottom-0 h-24 w-24 rounded-full bg-blue-50/60 blur-xl" />

        <div className="relative flex items-center gap-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {p.photoUrl ? (
              <img
                src={p.photoUrl}
                alt={p.fullName}
                className="w-14 h-14 rounded-xl object-cover ring-4 ring-emerald-50 shadow-md"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-base font-bold shadow-md ring-4 ring-emerald-50">
                {initials}
              </div>
            )}
          </div>

          {/* Name block */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-gray-900 truncate">{p.fullName}</h2>
              {isOwnProfile && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                  Your Profile
                </span>
              )}
            </div>
            {p.fullNameEn && (
              <p className="text-sm text-gray-400 mt-0.5 font-light">{p.fullNameEn}</p>
            )}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <MembershipPill type={p.membershipType} />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border"
                style={{ background: roleBadge.class.split(' ')[0], color: roleBadge.class.split(' ')[1], borderColor: roleBadge.class.split(' ')[2] }}>
                {roleBadge.label}
              </span>
              {p.gender && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-100">
                  {p.gender === 'male' ? '♂ Male' : p.gender === 'female' ? '♀ Female' : p.gender}
                </span>
              )}
              {p.bloodGroup && <BloodGroupBadge group={p.bloodGroup} />}
            </div>
          </div>

          {/* Edit button — ONLY here */}
          {onEdit && (
            <button
              onClick={onEdit}
              className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors text-xs font-semibold border border-emerald-100 shadow-sm"
              title="Edit Profile"
            >
              <Pencil size={14} />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          GRID LAYOUT
          Desktop: left column ~1fr + right column ~1.4fr
          Mobile: single column
          ═════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-3">

        {/* ───── LEFT COLUMN ───── */}
        <div className="space-y-3">

          {/* A. Basic Personal Info */}
          <SectionCard
            title="Personal Information"
            icon={<User size={15} />}
            accentColor="from-emerald-600 to-teal-700"
          >
            <FieldRow
              label="Member ID"
              value={
                <span className="font-mono text-xs bg-gray-50 px-2 py-0.5 rounded text-gray-600 border border-gray-100">
                  {p.memberId}
                </span>
              }
              icon={<IdCard size={14} />}
            />
            <FieldRow
              label="Full Name"
              value={fmtText(p.fullName)}
              icon={<User size={14} />}
            />
            <FieldRow
              label="First Name"
              value={fmtText(p.firstName)}
              icon={<User size={14} />}
            />
            <FieldRow
              label="Middle Name"
              value={fmtText(p.middleName)}
              icon={<User size={14} />}
            />
            <FieldRow
              label="Last Name"
              value={fmtText(p.lastName)}
              icon={<User size={14} />}
            />
            <FieldRow
              label="National ID (NID)"
              value={p.nidNumber ? <span className="font-mono">{p.nidNumber}</span> : NILL}
              icon={<CreditCard size={14} />}
            />
            <FieldRow
              label="Date of Birth"
              value={fmtDate(p.dob)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Gender"
              value={
                p.gender ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-base leading-none">
                      {p.gender === 'male' ? '♂' : p.gender === 'female' ? '♀' : '⚥'}
                    </span>
                    {p.gender === 'male' ? 'Male' : p.gender === 'female' ? 'Female' : p.gender}
                  </span>
                ) : NILL
              }
              icon={<User size={14} />}
            />
            <FieldRow
              label="Blood Group"
              value={p.bloodGroup ? <BloodGroupBadge group={p.bloodGroup} /> : NILL}
              icon={<Heart size={14} className="text-red-400" />}
            />
            <FieldRow
              label="Occupation"
              value={fmtText(p.occupation)}
              icon={<Briefcase size={14} />}
            />
          </SectionCard>

          {/* F. Membership Details */}
          <SectionCard
            title="Membership Details"
            icon={<ShieldCheck size={15} />}
            accentColor="from-indigo-600 to-blue-700"
          >
            <FieldRow
              label="Date of Joining"
              value={fmtDate(p.joinDate)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Reference Member ID"
              value={fmtText(p.referenceMemberId)}
              icon={<IdCard size={14} />}
            />
            <FieldRow
              label="Position"
              value={fmtText(p.position)}
              icon={<Building2 size={14} />}
            />
            <FieldRow
              label="Role"
              value={
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${roleBadge.class}`}>
                  {roleBadge.label}
                </span>
              }
              icon={<ShieldCheck size={14} />}
            />
            <FieldRow
              label="Membership Status"
              value={<StatusBadge status={p.status} />}
              icon={<Shield size={14} />}
            />
            <FieldRow
              label="Share Count"
              value={fmtNumber(p.shareCount)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Fee Per Share"
              value={fmtCurrency(p.perShareFee)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Monthly Fee"
              value={fmtCurrency(p.monthlyFee)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Total Share Value"
              value={fmtCurrency(p.totalShareValue)}
              icon={<Banknote size={14} />}
            />
          </SectionCard>

          {/* G. Financial Details */}
          <SectionCard
            title="Financial Details"
            icon={<Banknote size={15} />}
            accentColor="from-amber-600 to-orange-700"
          >
            <FieldRow
              label="Total Savings"
              value={fmtCurrency(p.totalSavings)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Total Fees Paid"
              value={fmtCurrency(p.totalFeesPaid)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Pending Months"
              value={fmtNumber(p.totalPendingMonths)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Monthly Due"
              value={fmtCurrency(p.monthlyDueAmount)}
              icon={<Banknote size={14} />}
            />
             <FieldRow
              label="Total Pending Amount"
              value={fmtCurrency(p.totalPendingAmount)}
              icon={<Banknote size={14} />}
            />
            <FieldRow
              label="Has Active Loan?"
              value={<BooleanBadge value={p.isLoanActive} />}
              icon={<CheckCircle size={14} />}
            />
            {p.isLoanActive && (
              <>
                <FieldRow
                  label="Active Loan Balance"
                  value={fmtCurrency(p.activeLoanBalance)}
                  icon={<Banknote size={14} />}
                />
                <FieldRow
                  label="Current Loan Balance"
                  value={fmtCurrency(p.currentLoanBalance)}
                  icon={<Banknote size={14} />}
                />
                <FieldRow
                  label="Due Amount"
                  value={fmtCurrency(p.dueAmount)}
                  icon={<Banknote size={14} />}
                />
                <FieldRow
                  label="Total Loan Paid"
                  value={fmtCurrency(p.totalLoanPaid)}
                  icon={<Banknote size={14} />}
                />
                <FieldRow
                  label="Last Loan Amount"
                  value={fmtCurrency(p.lastLoanAmount)}
                  icon={<Banknote size={14} />}
                />
                <FieldRow
                  label="Last Loan Date"
                  value={fmtDate(p.lastLoanDate)}
                  icon={<Calendar size={14} />}
                />
              </>
            )}
            <FieldRow
              label="Last Fee Paid Month"
              value={fmtText(p.lastFeePaidMonth)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Last Fee Paid Year"
              value={fmtText(p.lastFeePaidYear)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Last Fee Receipt ID"
              value={fmtText(p.lastFeeReceiptId)}
              icon={<FileText size={14} />}
            />
          </SectionCard>

          {/* I. System Metadata */}
          <SectionCard
            title="System Metadata"
            icon={<FileText size={15} />}
            accentColor="from-gray-600 to-slate-700"
          >
            <FieldRow
              label="Firebase UID"
              value={fmtText(p.uid)}
              icon={<IdCard size={14} />}
            />
            <FieldRow
              label="Created At"
              value={fmtDate(p.createdAt)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Created By"
              value={fmtText(p.createdBy)}
              icon={<User size={14} />}
            />
            <FieldRow
              label="Last Updated"
              value={fmtDate(p.updatedAt)}
              icon={<Clock size={14} />}
            />
            <FieldRow
              label="Deleted At"
              value={fmtDate(p.deletedAt)}
              muted
              icon={<Trash2 size={14} />}
            />
            <FieldRow
              label="Deleted By"
              value={fmtText(p.deletedBy)}
              muted
              icon={<User size={14} />}
            />
            <FieldRow
              label="Is Deleted?"
              value={<BooleanBadge value={p.isDeleted} />}
              muted
              icon={<Trash2 size={14} />}
            />
          </SectionCard>

        </div>

        {/* ───── RIGHT COLUMN ───── */}
        <div className="space-y-3">

          {/* B. Contact Info */}
          <SectionCard
            title="Contact Information"
            icon={<Phone size={15} />}
            accentColor="from-sky-600 to-blue-700"
          >
            <FieldRow
              label="Primary Mobile"
              value={
                <a href={`tel:${p.phone}`} className="text-sky-700 hover:text-sky-800 hover:underline font-semibold">
                  {p.phone}
                </a>
              }
              icon={<Phone size={14} />}
              badge={<span className="text-[10px] text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full font-semibold border border-sky-100">Primary</span>}
            />
            {p.alternatePhone && (
              <FieldRow
                label="Alternate Mobile"
                value={
                  <a href={`tel:${p.alternatePhone}`} className="text-gray-700 hover:text-sky-700 hover:underline">
                    {p.alternatePhone}
                  </a>
                }
                icon={<Phone size={14} />}
                badge={<span className="text-[10px] text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full font-semibold border border-gray-100">Alt</span>}
              />
            )}
            <FieldRow
              label="Email"
              value={p.email ? (
                <a href={`mailto:${p.email}`} className="text-sky-700 hover:text-sky-800 hover:underline break-all">
                  {p.email}
                </a>
              ) : NILL}
              icon={<Mail size={14} />}
            />
          </SectionCard>

          {/* C. Family & Nominee */}
          <SectionCard
            title="Family & Nominee"
            icon={<Users size={15} />}
            accentColor="from-purple-600 to-violet-700"
          >
            <FieldRow label="Father's Name" value={fmtText(p.fatherName)} icon={<Users size={14} />} />
            <FieldRow label="Mother's Name" value={fmtText(p.motherName)} icon={<Users size={14} />} />
            {p.spouseName && (
              <FieldRow label="Spouse's Name" value={fmtText(p.spouseName)} icon={<Heart size={14} className="text-pink-400" />} />
            )}

            <div className="my-2 border-t border-dashed border-lime-200" />
            Nominee Information:

            <FieldRow
              label="Nominee Name"
              value={fmtText(p.nomineeName)}
              badge={p.nomineeRelation ? (
                <span className="text-[11px] text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full font-medium border border-purple-100">
                  {p.nomineeRelation}
                </span>
              ) : undefined}
              icon={<Users size={14} />}
            />
            <FieldRow
              label="Nominee NID"
              value={fmtText(p.nomineeNid)}
              icon={<CreditCard size={14} />}
            />
            <FieldRow
              label="Nominee Phone"
              value={fmtText(p.nomineePhone)}
              icon={<Phone size={14} />}
            />
            <FieldRow
              label="Nominee Address"
              value={fmtText(p.nomineeAddress)}
              wide
              icon={<MapPin size={14} />}
            />
            <FieldRow
              label="Nominee DOB"
              value={fmtDate(p.nomineeDob)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Nominee Share %"
              value={p.nomineeShare !== undefined && p.nomineeShare !== null ? `${p.nomineeShare}%` : NILL}
              icon={<Star size={14} />}
            />
          </SectionCard>

          {/* E. Address Information */}
          <SectionCard
            title="Address"
            icon={<MapPin size={15} />}
            accentColor="from-rose-500 to-pink-600"
          >
            <FieldRow
              label="Present Address"
              value={fmtText(p.presentAddress)}
              icon={<Home size={14} />}
              wide
            />
            <FieldRow
              label="Permanent Address"
              value={fmtText(p.permanentAddress)}
              icon={<Home size={14} />}
              wide
            />
            <div className="my-1 border-t border-gray-50" />
            <FieldRow label="Country" value={fmtText(p.addressCountry)} icon={<Home size={14} />} />
            <FieldRow label="Division" value={fmtText(p.addressDivision)} icon={<Home size={14} />} />
            <FieldRow label="District" value={fmtText(p.addressDistrict)} icon={<Home size={14} />} />
            <FieldRow label="Upazila" value={fmtText(p.addressUpazila)} icon={<Home size={14} />} />
            <FieldRow label="Union / Ward" value={fmtText(p.addressUnion)} icon={<Home size={14} />} />
            <FieldRow label="Village" value={fmtText(p.addressVillage)} icon={<Home size={14} />} />
            <FieldRow
              label="Same as Present?"
              value={<BooleanBadge value={p.addressSameAsPresent} />}
              icon={<CheckCircle size={14} />}
            />
          </SectionCard>
          
          {/* H. Verification */}
          <SectionCard
            title="Verification"
            icon={<ShieldCheck size={15} />}
            accentColor="from-green-600 to-emerald-700"
          >
            <FieldRow
              label="Verification Status"
              value={p.verificationStatus ? <VerificationBadge status={p.verificationStatus} /> : NILL}
              icon={<ShieldCheck size={14} />}
            />
            <FieldRow
              label="Verified At"
              value={fmtDate(p.verifiedAt)}
              icon={<Calendar size={14} />}
            />
            <FieldRow
              label="Verified By"
              value={fmtText(p.verifiedBy)}
              icon={<User size={14} />}
            />
          </SectionCard>

        </div>
      </div>
    </div>
  );
};

export default PersonalInfoSection;
