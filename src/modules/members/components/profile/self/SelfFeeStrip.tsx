// src/modules/members/components/profile/self/SelfFeeStrip.tsx
import React from 'react';
import type { FeeStripItem } from '../../../../contributions/types/claims';
import { formatCurrency } from '../helpers';

interface Props {
  strip: FeeStripItem[];
  monthlyFee: number;
}

const SelfFeeStrip: React.FC<Props> = ({ strip, monthlyFee }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Monthly fee status">
    {strip.map((s) => {
      const dotCls =
        s.status === 'confirmed' ? 'bg-green-500' :
        s.status === 'under_review' ? 'bg-amber-500' :
        s.status === 'due' ? 'bg-red-400' :
        'bg-gray-300';
      const label =
        s.status === 'confirmed' ? 'Paid' :
        s.status === 'under_review' ? 'Under review' :
        s.status === 'due' ? 'Due' :
        '—';
      return (
        <div
          key={s.month}
          title={`My Monthly Fee`}
          className="flex flex-col items-center gap-1 rounded-lg border border-gray-100 bg-white px-2 py-1.5"
        >
          <span className={`h-2 w-2 rounded-full ${dotCls}`} />
          <span className="text-[10px] font-medium text-gray-500">{s.month.slice(0, 3)}</span>
          <span className="text-xs font-semibold text-gray-700">{label}</span>
        </div>
      );
    })}
    <div className="ml-auto flex flex-col items-end gap-0.5 text-xs text-gray-400">
      <span>Last 12 months · Monthly fee {formatCurrency(monthlyFee)}</span>
    </div>
  </div>
);

export default SelfFeeStrip;
