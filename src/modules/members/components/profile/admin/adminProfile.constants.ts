// src/modules/members/components/profile/admin/adminProfile.constants.ts
// Admin/cashier/collector দের জন্য ৫-tab প্রোফাইল (আগের ৯-section card grid এর বদলে)
export type AdminTabId = 'overview' | 'personal' | 'savings' | 'finance' | 'records';

export const ADMIN_TABS: { id: AdminTabId; label: string; short: string }[] = [
  { id: 'overview', label: 'সারসংক্ষেপ', short: 'সারসংক্ষেপ' },
  { id: 'personal', label: 'ব্যক্তিগত তথ্য', short: 'ব্যক্তিগত' },
  { id: 'savings', label: 'সঞ্চয় ও ফি', short: 'সঞ্চয় ও ফি' },
  { id: 'finance', label: 'লোন ও বিনিয়োগ', short: 'লোন' },
  { id: 'records', label: 'ডকুমেন্ট ও কার্যকলাপ', short: 'ডকুমেন্ট' },
];
