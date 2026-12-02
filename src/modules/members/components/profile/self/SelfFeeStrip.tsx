// src/modules/members/components/profile/self/SelfFeeStrip.tsx
// গত ১২ মাসের ফি — শুধু রং নয়, টেক্সটেও অবস্থা লেখা (accessibility)
import React from 'react';
import type { FeeStripItem, FeeStripStatus } from '../../../../contributions/types/claims';
import { money } from '../../../../contributions/utils/claimHelpers';
import { SelfCard } from './SelfUi';

const UI: Record<FeeStripStatus, { label: string; cls: string }> = {
  paid: { label: 'পরিশোধিত', cls: 'border-green-200 bg-green-50 text-green-800' },
  review: { label: 'যাচাই চলছে', cls: 'border-blue-200 bg-blue-50 text-blue-800' },
  due: { label: 'বকেয়া', cls: 'border-amber-300 bg-amber-50 text-amber-900' },
  none: { label: '—', cls: 'border-gray-200 bg-gray-50 text-gray-400' },
};

const SelfFeeStrip: React.FC<{ strip: FeeStripItem[]; monthlyFee: number }> = ({ strip, monthlyFee }) => (
  <SelfCard title="আমার মাসিক ফি" right={<span className="text-sm text-gray-500">গত ১২ মাস · মাসিক ফি {money(monthlyFee)}</span>}>
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
      {strip.map((m) => (
        <li key={m.key} className={`flex flex-col items-center gap-0.5 rounded-xl border px-1 py-2.5 ${UI[m.status].cls}`}>
          <span className="text-sm font-semibold">{m.label}</span>
          <span className="text-[11px]">{UI[m.status].label}</span>
        </li>
      ))}
    </ul>
  </SelfCard>
);

export default SelfFeeStrip;
