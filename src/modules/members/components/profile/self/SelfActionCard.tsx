// src/modules/members/components/profile/self/SelfActionCard.tsx
import React from 'react';
import { HandCoins } from 'lucide-react';
import type { FeeSnapshot } from '../../../../contributions/types/claims';
import { formatCurrency } from '../helpers';
import { EmptyNote, Pill, SelfCard } from './SelfUi';

interface Props {
  snapshot: FeeSnapshot;
  onClaim?: () => void;
}

const SelfActionCard: React.FC<Props> = ({ snapshot: s, onClaim }) => {
  if (s.dueAmount === 0 && s.reviewAmount === 0) {
    return (
      <SelfCard title="All Clear">
        <p className="text-sm text-gray-600">All your fees are paid. Thank you!</p>
      </SelfCard>
    );
  }

  return (
    <SelfCard
      title={
        <span className="flex items-center gap-2">
          Currently Due
          {s.dueMonths.length > 0 && <Pill cls="bg-red-100 text-red-700">{s.dueMonths.length}</Pill>}
        </span>
      }
      subtitle={
        s.dueMonths.length > 0
          ? `${s.dueMonths.join(', ')} month fee ${formatCurrency(s.dueAmount)} outstanding`
          : 'No outstanding amount'
      }
    >
      {s.reviewAmount > 0 && (
        <p className="mb-3 text-sm text-gray-600">
          {formatCurrency(s.reviewAmount)} claim submitted — admin verifying.
        </p>
      )}
      {onClaim && s.dueAmount > 0 && (
        <button
          onClick={onClaim}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
          aria-label={`${s.dueMonths.length} months due`}
        >
          <HandCoins size={16} /> Paid — Submit Claim
        </button>
      )}
    </SelfCard>
  );
};

export default SelfActionCard;
