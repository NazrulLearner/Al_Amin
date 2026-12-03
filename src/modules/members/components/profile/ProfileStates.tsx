// src/modules/members/components/profile/ProfileStates.tsx
// Profile page skeleton + error / no-permission / not-found cards
import React from 'react';
import { ArrowLeft, Lock, RefreshCw, SearchX, TriangleAlert } from 'lucide-react';

const Bar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse rounded-lg bg-gray-200/80 ${className}`} />
);

export const ProfileSkeleton: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30" aria-busy="true" aria-label="Loading profile">
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="h-24 animate-pulse bg-emerald-800/70" />
        <div className="flex items-end gap-5 px-6 pb-6">
          <div className="-mt-10 h-24 w-24 animate-pulse rounded-full border-[5px] border-white bg-gray-200" />
          <div className="flex-1 space-y-2 pb-1"><Bar className="h-6 w-64" /><Bar className="h-4 w-80 max-w-full" /></div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4"><Bar className="h-3 w-20" /><Bar className="h-7 w-28" /><Bar className="h-3 w-24" /></div>
        ))}
      </div>
      <Bar className="h-14 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Bar className="h-72 rounded-2xl lg:col-span-2" /><Bar className="h-72 rounded-2xl" />
      </div>
    </div>
  </div>
);

type Tone = 'error' | 'locked' | 'missing';
const TONE = {
  error: { Icon: TriangleAlert, ring: 'bg-red-50 text-red-600', title: 'Something went wrong' },
  locked: { Icon: Lock, ring: 'bg-amber-50 text-amber-600', title: 'No permission' },
  missing: { Icon: SearchX, ring: 'bg-gray-100 text-gray-500', title: 'Member not found' },
};

export const ProfileMessage: React.FC<{
  tone: Tone; message: string; onBack: () => void; onRetry?: () => void;
}> = ({ tone, message, onBack, onRetry }) => {
  const { Icon, ring, title } = TONE[tone];
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 p-4">
      <div role="alert" className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-lg">
        <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${ring}`}><Icon size={30} /></div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <p className="mt-2 text-gray-600">{message}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button onClick={onBack} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 font-semibold text-gray-800 hover:bg-gray-50">
            <ArrowLeft size={16} /> Go Back
          </button>
          {onRetry && (
            <button onClick={onRetry} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-green-700 px-6 font-semibold text-white hover:bg-green-800">
              <RefreshCw size={16} /> Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
