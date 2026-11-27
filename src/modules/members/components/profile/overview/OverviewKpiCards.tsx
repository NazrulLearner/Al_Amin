// src/modules/members/components/profile/overview/OverviewKpiCards.tsx
// KPI cards — premium design

import React from 'react';
import { AlertCircle, Wallet, Landmark, TrendingUp } from 'lucide-react';
import type { ProfileKPI } from '../../../data/mockMemberProfileData';
import { formatCurrency } from '../helpers';

interface KpiCardItem {
  id: string;
  label: string;
  labelEn: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  bgClass: string;
  iconBg: string;
  trend: string;
  isPercent?: boolean;
  trendUp?: boolean;
}

export interface OverviewKpiCardsProps {
  kpis: ProfileKPI;
}

const kpiDefinition: KpiCardItem[] = [
  {
    id: 'dueAmount',
    label: 'বকেয়া কুড়ি',
    labelEn: 'Due Amount',
    value: 0,
    icon: AlertCircle,
    color: 'text-orange-600',
    bgClass: 'bg-orange-50 border-orange-100',
    iconBg: 'bg-orange-100',
    trend: 'এই মাসের দাব',
    trendUp: false,
  },
  {
    id: 'contributionBalance',
    label: 'সাচ্চয় ব্যালেন্স',
    labelEn: 'Savings Balance',
    value: 0,
    icon: Wallet,
    color: 'text-green-600',
    bgClass: 'bg-green-50 border-green-100',
    iconBg: 'bg-green-100',
    trend: 'মোট জমা',
    trendUp: true,
  },
  {
    id: 'loanBalance',
    label: 'লোন বকেয়া',
    labelEn: 'Loan Balance',
    value: 0,
    icon: Landmark,
    color: 'text-blue-600',
    bgClass: 'bg-blue-50 border-blue-100',
    iconBg: 'bg-blue-100',
    trend: 'অবশিষ্ট পরিশোধ',
    trendUp: false,
  },
  {
    id: 'investmentRoi',
    label: 'বিনিয়োগ ROI',
    labelEn: 'Investment ROI',
    value: 0,
    icon: TrendingUp,
    color: 'text-purple-600',
    bgClass: 'bg-purple-50 border-purple-100',
    iconBg: 'bg-purple-100',
    trend: 'বার্ষিক রিটার্ন',
    isPercent: true,
    trendUp: true,
  },
];

const OverviewKpiCards: React.FC<OverviewKpiCardsProps> = ({ kpis }) => {
  const kpiCards = kpiDefinition.map((k) => ({
    ...k,
    value: ((kpis as unknown) as Record<string, number>)[k.id] ?? k.value,
  }));

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpiCards.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.id}
            className={`rounded-2xl border p-3.5 ${kpi.bgClass} hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className={`p-2 rounded-xl ${kpi.iconBg}`}>
                <Icon size={16} className={kpi.color} />
              </div>
              {kpi.trendUp !== undefined && (
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  kpi.trendUp ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-3.5 h-3.5 ${kpi.trendUp ? 'text-green-600' : 'text-red-500'}`}>
                    {kpi.trendUp
                      ? <path fillRule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clipRule="evenodd" />
                      : <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
                    }
                  </svg>
                </div>
              )}
            </div>
            <p className="text-lg font-bold text-gray-800 leading-tight">
              {kpi.isPercent ? `${kpi.value}%` : formatCurrency(kpi.value as number)}
            </p>
            <p className="text-xs text-gray-500 mt-1 font-medium truncate">{kpi.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{kpi.trend}</p>
          </div>
        );
      })}
    </div>
  );
};

export default OverviewKpiCards;
