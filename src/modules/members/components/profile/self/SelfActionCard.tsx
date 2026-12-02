// src/modules/members/components/profile/self/SelfActionCard.tsx
// "এখন করণীয়" — সবচেয়ে জরুরি কাজ সবার উপরে
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { FeeSnapshot } from '../../../../contributions/types/claims';
import { money, toBn } from '../../../../contributions/utils/claimHelpers';

interface Props {
  snapshot: FeeSnapshot;
  onClaim: () => void;
}

const SelfActionCard: React.FC<Props> = ({ snapshot: s, onClaim }) => {
  if (s.dueAmount === 0 && s.reviewAmount === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4">
        <CheckCircle2 className="text-green-700" />
        <p className="font-semibold text-green-900">আপনার সব ফি পরিশোধিত আছে। ধন্যবাদ!</p>
      </div>
    );
  }

  const dueNames = s.dueMonths.map((m) => m.monthBn);

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4">
      <div className="min-w-0 flex-1 basis-80">
        <p className="text-sm font-semibold text-amber-900">এখন করণীয়</p>
        {s.dueAmount > 0 ? (
          <p className="text-lg font-bold text-amber-950">
            {dueNames.join(', ')} মাসের ফি {money(s.dueAmount)} বকেয়া আছে
          </p>
        ) : (
          <p className="text-lg font-bold text-amber-950">কোনো বকেয়া নেই</p>
        )}
        {s.reviewAmount > 0 && (
          <p className="text-sm text-amber-900">{money(s.reviewAmount)} এর দাবি জমা আছে — অ্যাডমিন যাচাই করছেন।</p>
        )}
      </div>
      {s.dueAmount > 0 && (
        <button onClick={onClaim}
          className="min-h-[44px] rounded-xl bg-gray-900 px-5 font-semibold text-white hover:bg-gray-800">
          পেমেন্ট করেছি — দাবি জমা দিন
        </button>
      )}
      <span className="sr-only">{toBn(s.dueMonths.length)} মাস বকেয়া</span>
    </section>
  );
};

export default SelfActionCard;
