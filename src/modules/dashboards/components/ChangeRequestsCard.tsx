// src/modules/dashboards/components/ChangeRequestsCard.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { memberPermissions } from '../../members/permissions';
import { selfProfileService, type ProfileChangeRequest } from '../../members/services/selfProfileService';
import { toBn } from '../../contributions/utils/claimHelpers';

const ChangeRequestsCard: React.FC = () => {
  const { userData } = useAuth();
  const role: string = userData?.role ?? '';
  const canView = memberPermissions.canViewProfileRequests.includes(role);
  const canAct = memberPermissions.canReviewProfileRequests.includes(role);
  const [items, setItems] = useState<ProfileChangeRequest[]>([]);

  useEffect(() => {
    if (canView) selfProfileService.listChangeRequests('pending').then(setItems).catch(() => setItems([]));
  }, [canView]);

  if (!canView) return null;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">তথ্য সংশোধনের অনুরোধ</h2>
          <p className="text-sm text-gray-500">{items.length > 0 ? `${toBn(items.length)}টি অনুরোধ যাচাই বাকি` : 'কোনো অনুরোধ বাকি নেই'}</p>
        </div>
        <Link to="/members/change-requests" className="inline-flex min-h-[44px] items-center rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-900 hover:bg-gray-50">
          {canAct ? 'যাচাই করুন' : 'দেখুন'}
        </Link>
      </div>
      {items.length > 0 && (
        <ul className="mt-3 divide-y divide-gray-100">
          {items.slice(0, 3).map((r) => (
            <li key={r.requestId} className="py-2.5 text-sm">
              <span className="font-semibold">{r.memberName}</span> · {r.fieldLabel}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ChangeRequestsCard;
