// src/modules/dashboards/components/ClaimsSummaryCard.tsx
// যেকোনো staff dashboard এ বসানো যায়: <ClaimsSummaryCard />
// role অনুযায়ী নিজেই বদলে যায় (collector নিজের cash claim, বাকিরা সব)।
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { claimService } from '../../contributions/services/claimService';
import { getClaimCapabilities } from '../../contributions/utils/claimRoles';
import type { ClaimStats } from '../../contributions/types/claims';
import { money, toBn } from '../../contributions/utils/claimHelpers';

const ClaimsSummaryCard: React.FC = () => {
  const { userData } = useAuth();
  const role: string = userData?.role ?? '';
  const myName: string = (userData as any)?.fullName ?? (userData as any)?.name ?? '';
  const caps = getClaimCapabilities(role);
  const [s, setS] = useState<ClaimStats | null>(null);

  useEffect(() => {
    if (!caps.canView) return;
    claimService.getStats(caps.scope === 'own' ? { collectorName: myName || '__none__' } : {}).then(setS).catch(() => setS(null));
  }, [caps.canView, caps.scope, myName]);

  if (!caps.canView) return null;

  const cta = caps.canApprove ? 'যাচাই করুন' : caps.canConfirmCash ? 'টাকা confirm করুন' : 'দেখুন';
  const urgent = caps.canConfirmCash ? s?.cashAwaitingConfirmCount ?? 0 : s?.pendingCount ?? 0;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{caps.scope === 'own' ? 'আমার নগদ টাকার দাবি' : 'সদস্যদের ফি দাবি'}</h2>
          <p className="text-sm text-gray-500">
            {urgent > 0 ? `${toBn(urgent)}টি দাবি আপনার অপেক্ষায়` : 'এখন কোনো দাবি বাকি নেই'}
          </p>
        </div>
        <Link to="/contributions/claims" className="inline-flex min-h-[44px] items-center rounded-xl bg-green-600 px-5 text-sm font-semibold text-white hover:bg-green-700">{cta}</Link>
      </div>
      {s && (
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['যাচাই বাকি', `${toBn(s.pendingCount)}টি`],
            ['বাকি টাকা', money(s.pendingAmount)],
            ['আজ অনুমোদিত', money(s.approvedTodayAmount)],
            ['এই মাসে', money(s.approvedMonthAmount)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-gray-50 px-4 py-3">
              <dt className="text-xs text-gray-500">{k}</dt>
              <dd className="text-lg font-bold text-gray-900">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
};

export default ClaimsSummaryCard;
