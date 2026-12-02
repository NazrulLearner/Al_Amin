// src/modules/members/components/profile/self/SelfHeader.tsx
import React from 'react';
import { HandCoins } from 'lucide-react';
import type { PersonalInformation } from '../../../types/profile';
import { formatDateBD, getInitials } from '../helpers';

interface Props {
  personal: PersonalInformation;
  onClaim: () => void;
}

const SelfHeader: React.FC<Props> = ({ personal: p, onClaim }) => (
  <header className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
    <div className="h-16 bg-emerald-900" />
    <div className="-mt-9 flex flex-wrap items-end gap-4 px-5 pb-5 sm:px-6">
      <div className="flex h-[88px] w-[88px] flex-shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-green-100 text-3xl font-bold text-green-800">
        {p.photoUrl ? <img src={p.photoUrl} alt="" className="h-full w-full rounded-full object-cover" /> : getInitials(p.fullName)}
      </div>
      <div className="min-w-0 flex-1 pt-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="truncate text-2xl font-extrabold tracking-tight text-gray-950">স্বাগতম, {p.fullName}</h1>
          <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
            {p.status === 'active' ? 'সক্রিয় সদস্য' : 'নিষ্ক্রিয়'}
          </span>
        </div>
        <p className="text-sm font-medium text-gray-700">
          সদস্য আইডি {p.memberId} · {formatDateBD(p.joinDate)}
        </p>
      </div>
      <button onClick={onClaim}
        className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-green-600 px-5 text-base font-semibold text-white hover:bg-green-700">
        <HandCoins size={18} /> ফি দাবি করুন
      </button>
    </div>
  </header>
);

export default SelfHeader;
