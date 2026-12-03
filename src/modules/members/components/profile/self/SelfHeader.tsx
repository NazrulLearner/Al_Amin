// src/modules/members/components/profile/self/SelfHeader.tsx
import React from 'react';
import { HandCoins } from 'lucide-react';
import type { PersonalInformation } from '../../../types/profile';
import { formatDateBD, getInitials } from '../helpers';

interface Props {
  personal: PersonalInformation;
  lastUpdated: string;
  onClaim?: () => void;
}

const SelfHeader: React.FC<Props> = ({ personal: p, lastUpdated, onClaim }) => {
  const statusLabel = p.status === 'active' ? 'Active Member' : 'Inactive';
  const statusCls = p.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800';
  const avatar = (size: string, text: string) => (
    <div className={`flex ${size} flex-shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-green-100 shadow-md ring-1 ring-black/5 ${text} font-bold text-green-800`}>
      {p.photoUrl ? <img src={p.photoUrl} alt="" className="h-full w-full rounded-full object-cover" /> : getInitials(p.fullName)}
    </div>
  );

  return (
    <header className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="relative flex h-[62px] items-center justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-700 px-4 text-xs text-white/80 sm:h-[62px] sm:px-6">
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/5" />
        <span aria-hidden className="pointer-events-none absolute right-24 top-10 h-32 w-32 rounded-full bg-white/5" />
        <span className="relative ml-auto text-right">Last updated: {lastUpdated}</span>
      </div>
      <div className="relative z-10 px-4 pb-5 sm:px-6">
        <div className="-mt-12 flex flex-col items-center gap-3 text-center sm:-mt-10 sm:flex-row sm:items-end sm:gap-5 sm:text-left">
          {avatar('h-24 w-24', 'text-3xl')}
          <div className="min-w-0 flex-1 sm:pb-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-bold text-gray-900">{p.fullName}</h1>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusCls}`}>{statusLabel}</span>
            </div>
            <p className="mt-0.5 text-sm text-gray-500">
              Welcome, {p.fullName} · Member ID {p.memberId} · {p.position}
            </p>
          </div>
          {onClaim && (
            <button onClick={onClaim} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800 sm:pb-1">
              <HandCoins size={18} /> Claim Fees
            </button>
          )}
        </div>
        <dl className="mt-4 hidden grid-cols-3 gap-x-6 gap-y-3 border-t border-gray-100 px-6 py-4 sm:grid">
          <div><dt className="text-xs text-gray-500">Mobile</dt><dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{p.phone}</dd></div>
          <div><dt className="text-xs text-gray-500">Email</dt><dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{p.email || '—'}</dd></div>
          <div><dt className="text-xs text-gray-500">Joined</dt><dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{formatDateBD(p.joinDate)}</dd></div>
        </dl>
      </div>
    </header>
  );
};

export default SelfHeader;
