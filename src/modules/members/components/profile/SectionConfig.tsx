// src/modules/members/components/profile/SectionConfig.ts
import { LayoutDashboard, User, Wallet, Receipt, Landmark, TrendingUp, BookOpen, FolderOpen, History } from 'lucide-react';
import type { ProfileSection } from './types';

export const PROFILE_SECTIONS: ProfileSection[] = [
  {
    id: 'overview',
    label: 'Overview',
    labelBn: 'সারসংক্ষেপ',
    icon: <LayoutDashboard size={20} />,
    description: 'KPIs + ৫টি সর্বশেষ লেনদেন',
    requiresModule: 'members.enabled',
  },
  {
    id: 'personal',
    label: 'Personal Info',
    labelBn: 'ব্যক্তিগত তথ্য',
    icon: <User size={20} />,
    description: 'নাম, NID, ঠিকানা, যোগদানের তারিখ',
    requiresModule: 'members.enabled',
  },
  {
    id: 'savings',
    label: 'Savings & Shares',
    labelBn: 'সাঞ্চয় ও শেয়ার',
    icon: <Wallet size={20} />,
    description: 'অবদান ইতিহাস, বকেয়া, দাবি',
    requiresModule: 'contributions.enabled',
  },
  {
    id: 'fees',
    label: 'Fees & Payments',
    labelBn: 'ফি ও পেমেন্ট',
    icon: <Receipt size={20} />,
    description: 'প্রত্যেক পেমেন্ট, দাবির অবস্থা',
    requiresModule: 'contributions.enabled',
  },
  {
    id: 'financing',
    label: 'Financing',
    labelBn: 'ফিন্যান্সিং',
    icon: <Landmark size={20} />,
    description: 'লোন আবেদন, সক্রিয় লোন',
    requiresModule: 'financing.enabled',
  },
  {
    id: 'investments',
    label: 'Investments',
    labelBn: 'বিনিয়োগ',
    icon: <TrendingUp size={20} />,
    description: 'অংশগ্রহণ, ফান্ড, রিটার্ন',
    requiresModule: 'investments.enabled',
  },
  {
    id: 'ledger',
    label: 'Accounts & Ledger',
    labelBn: 'হিসাব ও লেজার',
    icon: <BookOpen size={20} />,
    description: 'চার্ট অফ অ্যাকাউন্টস, লেজার এন্ট্রি',
    requiresModule: null,
  },
  {
    id: 'documents',
    label: 'Documents & Reports',
    labelBn: 'ডকুমেন্ট ও রিপোর্ট',
    icon: <FolderOpen size={20} />,
    description: 'চুক্তি, এক্সট্র্যাক্ট, রসিদ',
    requiresModule: null,
  },
  {
    id: 'activity',
    label: 'Activity History',
    labelBn: 'গতিবিধির ইতিহাস',
    icon: <History size={20} />,
    description: 'লগইন, পরিবর্তন, ক্লেম, ভিউ লগ',
    requiresModule: null,
  },
];
