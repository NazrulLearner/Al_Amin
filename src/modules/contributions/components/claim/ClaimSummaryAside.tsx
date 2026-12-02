// src/modules/contributions/components/claim/ClaimSummaryAside.tsx
import React from 'react';
import { money } from '../../utils/claimHelpers';

interface Props {
  memberName: string;
  memberId: string;
  monthsText: string;
  total: number;
}

const ClaimSummaryAside: React.FC<Props> = ({ memberName, memberId, monthsText, total }) => (
  <aside className="flex flex-col gap-4">
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-base font-bold text-gray-900">আপনার দাবি</h2>
      <div className="flex justify-between gap-3 border-b border-gray-100 py-2 text-sm">
        <span className="text-gray-500">সদস্য</span>
        <span className="text-right font-semibold">{memberName} · {memberId}</span>
      </div>
      <div className="flex justify-between gap-3 border-b border-gray-100 py-2 text-sm">
        <span className="text-gray-500">মাস</span>
        <span className="text-right font-semibold">{monthsText}</span>
      </div>
      <div className="flex items-baseline justify-between pt-3">
        <span className="text-sm font-semibold">মোট</span>
        <span className="text-2xl font-bold text-gray-900">{money(total)}</span>
      </div>
    </section>
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-base font-bold text-gray-900">জেনে রাখুন</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-700">
        <li>দাবি জমা দিলেই ফি পরিশোধিত হয় না। অনুমোদনের পর রসিদ তৈরি হয়।</li>
        <li>একই মাসের জন্য দুইবার দাবি করা যায় না।</li>
        <li>বাতিল হলে কারণ দেখে আবার জমা দিতে পারবেন।</li>
      </ul>
    </section>
  </aside>
);

export default ClaimSummaryAside;
