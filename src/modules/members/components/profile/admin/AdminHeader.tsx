// src/modules/members/components/profile/admin/AdminHeader.tsx
import React from 'react';
import { HandCoins, Phone } from 'lucide-react';
import type { PersonalInformation } from '../../../types/profile';
import { formatDateBD, getInitials } from '../helpers';

interface Props {
  personal: PersonalInformation;
  lastUpdated: string;
  onCollect?: () => void;
  /** Show "Claim Fee" instead of "Collect Fee" when user views their own profile */
  onClaim?: () => void;
  /** If true, render Claim Fee button (takes precedence over onCollect) */
  showClaimButton?: boolean;
  onEdit?: () => void;
}

/** Tenure since joining: "2 years 5 months" */
const tenure = (joinDate: string): string => {
  const j = new Date(joinDate);
  if (Number.isNaN(j.getTime())) return '';
  const now = new Date();
  let months = (now.getFullYear() - j.getFullYear()) * 12 + (now.getMonth() - j.getMonth());
  if (now.getDate() < j.getDate()) months -= 1;
  if (months < 0) return '';
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} year${y > 1 ? 's' : ''}` : '', m ? `${m} month${m > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ') || 'New';
};

const Info: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{children}</dd>
  </div>
);

const AdminHeader: React.FC<Props> = ({ personal: p, lastUpdated, onCollect, onClaim, showClaimButton = false, onEdit }) => {
  const statusLabel = p.status === 'active' ? 'Active Member' : p.status === 'pending' ? 'Pending' : 'Inactive';
  const statusCls = p.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800';
  const typeLabel = p.membershipType === 'regular' ? 'Regular' : 'Special';
  const avatar = (size: string, text: string) => (
    <div className={`flex ${size} flex-shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-green-100 shadow-md ring-1 ring-black/5 ${text} font-bold text-green-800`}>
      {p.photoUrl ? <img src={p.photoUrl} alt="" className="h-full w-full rounded-full object-cover" /> : getInitials(p.fullName)}
    </div>
  );

  return (
    <header className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Banner */}
      <div className="relative flex h-[62px] items-center justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-700 px-4 text-xs text-white/80 sm:h-[62px] sm:px-6">
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/5" />
        <span aria-hidden className="pointer-events-none absolute right-24 top-10 h-32 w-32 rounded-full bg-white/5" />
        <span className="relative ml-auto text-right">Last updated: {lastUpdated}</span>
      </div>

      {/* Identity */}
      <div className="relative z-10 px-4 pb-5 sm:px-6">
        <div className="-mt-12 flex flex-col items-center gap-3 text-center sm:-mt-10 sm:flex-row sm:items-end sm:gap-5 sm:text-left">
          {avatar('h-24 w-24', 'text-3xl')}
          <div className="min-w-0 flex-1 sm:pb-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-bold text-gray-900">{p.fullName}</h1>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusCls}`}>{statusLabel}</span>
            </div>
            <p className="mt-0.5 text-sm text-gray-500">
              {p.fullNameEn && <span className="mr-2">{p.fullNameEn}</span>}
              <span className="font-mono">{p.memberId}</span> · {typeLabel} · {p.position}
            </p>
          </div>

          {/* Desktop actions */}
          <div className="hidden flex-wrap gap-2 sm:flex sm:pb-1">
            <a href={`tel:${p.phone}`} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-800 hover:bg-gray-50">
              <Phone size={16} /> Call
            </a>
            {showClaimButton && onClaim && (
              <button onClick={onClaim} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800">
                <HandCoins size={16} /> Claim Fee
              </button>
            )}
            {!showClaimButton && onCollect && (
              <button onClick={onCollect} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800">
                <HandCoins size={16} /> Collect Fee
              </button>
            )}
          </div>
        </div>

        {/* Mobile actions */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
          <a href={`tel:${p.phone}`} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-green-700 font-semibold text-white">
            <Phone size={16} /> Call
          </a>
          {showClaimButton && onClaim && (
            <button onClick={onClaim} className="min-h-[48px] rounded-xl border border-gray-300 bg-white font-semibold text-gray-800">
              Claim Fee
            </button>
          )}
          {!showClaimButton && onCollect && (
            <button onClick={onCollect} className="min-h-[48px] rounded-xl border border-gray-300 bg-white font-semibold text-gray-800">
              Collect Fee
            </button>
          )}
        </div>
      </div>

      {/* Contact strip — desktop only */}
      <dl className="hidden grid-cols-2 gap-x-6 gap-y-3 border-t border-gray-100 px-6 py-4 sm:grid lg:grid-cols-4">
        <Info label="Mobile"><a href={`tel:${p.phone}`} className="text-green-800 hover:underline">{p.phone}</a></Info>
        <Info label="Email">{p.email || '—'}</Info>
        <Info label="Joined">{formatDateBD(p.joinDate)}{tenure(p.joinDate) && ` (${tenure(p.joinDate)})`}</Info>
      </dl>
    </header>
  );
};

export default AdminHeader;
