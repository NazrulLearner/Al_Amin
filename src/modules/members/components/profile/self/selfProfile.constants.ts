// src/modules/members/components/profile/self/selfProfile.constants.ts
import type { PersonalInformation } from '../../../types/profile';

export type SelfTabId = 'overview' | 'personal' | 'fees' | 'finance' | 'documents';

/** Member এর ৫টি tab (admin এর ৯টি section এর বদলে) */
export const SELF_TABS: { id: SelfTabId; label: string }[] = [
  { id: 'overview', label: 'আমার সারসংক্ষেপ' },
  { id: 'personal', label: 'আমার তথ্য' },
  { id: 'fees', label: 'ফি ও দাবি' },
  { id: 'finance', label: 'লোন ও বিনিয়োগ' },
  { id: 'documents', label: 'ডকুমেন্ট' },
];

/**
 * Field policy — কে কোন তথ্য বদলাতে পারবে:
 *  edit → member নিজে (Firestore rules এও শুধু এই field গুলো allow করুন)
 *  lock → শুধু admin
 *  request → member অনুরোধ পাঠাবে, admin approve করলে বদলাবে
 */
export type FieldPolicy = 'edit' | 'lock' | 'request';

export type EditableKey = 'bloodGroup' | 'occupation' | 'phone' | 'alternatePhone' | 'email' | 'presentAddress';

export interface SelfField {
  key: keyof PersonalInformation;
  label: string;
  policy: FieldPolicy;
  /** input validation — error message ফেরত দিলে সেভ হবে না */
  validate?: (value: string) => string | null;
}

const phoneOk = (v: string) => (/^01[3-9]\d{8}$/.test(v.replace(/\D/g, '')) ? null : 'সঠিক মোবাইল নম্বর দিন');

export const SELF_PERSONAL_CARDS: { title: string; fields: SelfField[] }[] = [
  {
    title: 'পরিচয়',
    fields: [
      { key: 'fullName', label: 'নাম', policy: 'lock' },
      { key: 'nidNumber', label: 'জাতীয় পরিচয়পত্র', policy: 'lock' },
      { key: 'dateOfBirth', label: 'জন্ম তারিখ', policy: 'lock' },
      { key: 'bloodGroup', label: 'রক্তের গ্রুপ', policy: 'edit' },
      { key: 'occupation', label: 'পেশা', policy: 'edit' },
    ],
  },
  {
    title: 'যোগাযোগ',
    fields: [
      { key: 'phone', label: 'মোবাইল', policy: 'edit', validate: phoneOk },
      { key: 'alternatePhone', label: 'বিকল্প নম্বর', policy: 'edit', validate: (v) => (v ? phoneOk(v) : null) },
      { key: 'email', label: 'ইমেইল', policy: 'edit', validate: (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? null : 'সঠিক ইমেইল দিন') },
    ],
  },
  {
    title: 'ঠিকানা',
    fields: [
      { key: 'presentAddress', label: 'বর্তমান ঠিকানা', policy: 'edit', validate: (v) => (v.trim() ? null : 'ঠিকানা দিন') },
      { key: 'permanentAddress', label: 'স্থায়ী ঠিকানা', policy: 'request' },
    ],
  },
  {
    title: 'পরিবার ও নমিনি',
    fields: [
      { key: 'fatherName', label: 'পিতার নাম', policy: 'lock' },
      { key: 'motherName', label: 'মাতার নাম', policy: 'lock' },
      { key: 'spouseName', label: 'স্বামী/স্ত্রীর নাম', policy: 'lock' },
      { key: 'nomineeName', label: 'নমিনি', policy: 'request' },
    ],
  },
  {
    title: 'সদস্যপদ',
    fields: [
      { key: 'memberId', label: 'সদস্য আইডি', policy: 'lock' },
      { key: 'joinDate', label: 'যোগদান', policy: 'lock' },
      { key: 'position', label: 'পদবী', policy: 'lock' },
    ],
  },
];

export const POLICY_TAG: Record<FieldPolicy, { label: string; cls: string }> = {
  edit: { label: 'নিজে বদলাতে পারবেন', cls: 'bg-green-100 text-green-800' },
  lock: { label: 'অ্যাডমিন বদলান', cls: 'bg-gray-100 text-gray-700' },
  request: { label: 'অনুরোধ করুন', cls: 'bg-blue-100 text-blue-700' },
};
