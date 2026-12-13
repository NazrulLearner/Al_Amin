// src/modules/settings/components/CashierHoldingSettings.tsx
// Owner decisions (2026-12-13):
// - Cashier may hold collected cash for at most 2 months and at most ৳100,000.
// - Both limits are configurable here in Admin Settings (future-proofing).
// - Monthly closing (month-end reconciliation) is mandatory; daily closing is optional.
import React from 'react';
import { Wallet, AlertTriangle, CalendarCheck } from 'lucide-react';
import type { SomitySettings } from '../../../types';

interface Props {
  settings: SomitySettings;
  updateSettings: (updates: Partial<SomitySettings>) => void;
}

export const DEFAULT_CASHIER_HOLDING = {
  maxHoldingMonths: 2,
  maxHoldingAmount: 100000,
  warningThresholdPercent: 80,
  monthlyClosingMandatory: true,
};

const CashierHoldingSettings: React.FC<Props> = ({ settings, updateSettings }) => {
  const holding = settings?.collection?.cashierHolding ?? DEFAULT_CASHIER_HOLDING;

  const update = (patch: Partial<typeof DEFAULT_CASHIER_HOLDING>) => {
    updateSettings({
      collection: {
        ...settings.collection,
        cashierHolding: { ...holding, ...patch },
      },
    });
  };

  const warningAmount = Math.round(
    (holding.maxHoldingAmount * holding.warningThresholdPercent) / 100,
  );

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-amber-600" />
          ক্যাশিয়ারের হাতে টাকা রাখার সীমা
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          মাসিক আদায়ের টাকা ক্যাশিয়ারের হাতে কতদিন ও কত টাকা পর্যন্ত থাকতে পারবে।
          সীমা পার হলে টাকা সমিতির মূল ব্যাংক অ্যাকাউন্টে জমা দিতে হবে।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block">
          <span className="text-sm font-medium text-gray-700">সর্বোচ্চ সময় (মাস)</span>
          <input
            type="number"
            min={1}
            max={12}
            value={holding.maxHoldingMonths}
            onChange={(e) =>
              update({ maxHoldingMonths: Math.max(1, Number(e.target.value) || 1) })
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">সর্বোচ্চ টাকা (৳)</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={holding.maxHoldingAmount}
            onChange={(e) =>
              update({ maxHoldingAmount: Math.max(0, Number(e.target.value) || 0) })
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">সতর্কবার্তা (% পৌঁছালে)</span>
          <input
            type="number"
            min={10}
            max={100}
            value={holding.warningThresholdPercent}
            onChange={(e) =>
              update({
                warningThresholdPercent: Math.min(
                  100,
                  Math.max(10, Number(e.target.value) || 80),
                ),
              })
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </label>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-white/70 border border-amber-200 p-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
        <p className="text-sm text-gray-700">
          ক্যাশিয়ারের হাতে <strong>৳{warningAmount.toLocaleString('en-IN')}</strong> বা তার
          বেশি জমলেই সতর্কবার্তা দেখাবে। বর্তমানে ২০ জন সদস্য × ৳১,৫০০ = মাসে প্রায়
          ৳৩০,০০০ ওঠে, তাই এখন সময়ের সীমা ({holding.maxHoldingMonths} মাস) টাকার
          সীমার আগেই আসবে।
        </p>
      </div>

      <label className="flex items-center justify-between rounded-lg bg-white/70 border border-amber-200 p-3 cursor-pointer">
        <span className="flex items-center gap-2 text-sm font-medium text-gray-800">
          <CalendarCheck className="h-4 w-4 text-green-600" />
          মাসিক ক্লোজিং বাধ্যতামূলক (মাস শেষে হিসাব মেলানো)
        </span>
        <button
          type="button"
          onClick={() =>
            update({ monthlyClosingMandatory: !holding.monthlyClosingMandatory })
          }
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            holding.monthlyClosingMandatory ? 'bg-green-600' : 'bg-gray-300'
          }`}
          aria-pressed={holding.monthlyClosingMandatory}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              holding.monthlyClosingMandatory ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </label>
    </div>
  );
};

export default CashierHoldingSettings;
