// src/modules/members/components/profile/self/tabs/SelfPersonalTab.tsx
// Member এর নিজের তথ্য: দেখা + (policy অনুযায়ী) সম্পাদনা / সংশোধনের অনুরোধ
import React, { useState } from 'react';
import { Lock, Pencil, X } from 'lucide-react';
import { toast } from 'sonner';
import type { PersonalInformation } from '../../../../types/profile';
import { selfProfileService, type ProfilePatch } from '../../../../services/selfProfileService';
import { formatDateBD } from '../../helpers';
import { POLICY_TAG, SELF_PERSONAL_CARDS, type EditableKey, type SelfField } from '../selfProfile.constants';
import { SelfCard } from '../SelfUi';

interface Props {
  personal: PersonalInformation;
  memberId: string;
}

const DATE_KEYS = new Set<keyof PersonalInformation>(['dateOfBirth', 'joinDate']);

const SelfPersonalTab: React.FC<Props> = ({ personal, memberId }) => {
  const [values, setValues] = useState<PersonalInformation>(personal);
  const [draft, setDraft] = useState<Partial<Record<keyof PersonalInformation, string>>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [requestFor, setRequestFor] = useState<SelfField | null>(null);
  const [reqValue, setReqValue] = useState('');
  const [reqReason, setReqReason] = useState('');

  const display = (f: SelfField): string => {
    const raw = String(values[f.key] ?? '');
    if (!raw) return '—';
    return DATE_KEYS.has(f.key) ? formatDateBD(raw) : raw;
  };

  const startEdit = () => {
    const d: Partial<Record<keyof PersonalInformation, string>> = {};
    SELF_PERSONAL_CARDS.forEach((c) => c.fields.filter((f) => f.policy === 'edit').forEach((f) => { d[f.key] = String(values[f.key] ?? ''); }));
    setDraft(d); setErrors({}); setEditing(true);
  };

  const save = async () => {
    const errs: Record<string, string> = {};
    const patch: ProfilePatch = {};
    SELF_PERSONAL_CARDS.forEach((c) => c.fields.filter((f) => f.policy === 'edit').forEach((f) => {
      const v = (draft[f.key] ?? '').trim();
      const err = f.validate?.(v) ?? null;
      if (err) errs[f.key as string] = err;
      if (v !== String(values[f.key] ?? '')) patch[f.key as EditableKey] = v;
    }));
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('তথ্যে ভুল আছে');
    if (Object.keys(patch).length === 0) { setEditing(false); return; }

    setSaving(true);
    try {
      await selfProfileService.updateMyProfile(memberId, patch);
      setValues((v) => ({ ...v, ...patch }));
      setEditing(false);
      toast.success(patch.phone ? 'সংরক্ষিত। মোবাইল নম্বর বদলালে OTP দিয়ে নিশ্চিত করতে হবে।' : 'পরিবর্তন সংরক্ষিত হয়েছে');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'সংরক্ষণ করা যায়নি');
    } finally {
      setSaving(false);
    }
  };

  const sendRequest = async () => {
    if (!requestFor) return;
    try {
      await selfProfileService.requestChange(memberId, requestFor.label, reqValue, reqReason);
      toast.success('অনুরোধ পাঠানো হয়েছে। অ্যাডমিন যাচাই করে জানাবেন।');
      setRequestFor(null); setReqValue(''); setReqReason('');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'অনুরোধ পাঠানো যায়নি');
    }
  };

  const inputCls = (err?: string) =>
    `min-h-[40px] w-full max-w-[280px] rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${err ? 'border-red-400' : 'border-gray-400'}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
        <div className="min-w-0 flex-1 basis-72">
          <p className="font-bold text-gray-900">{editing ? 'সম্পাদনা মোড চালু' : 'আমার ব্যক্তিগত তথ্য'}</p>
          <p className="text-sm text-gray-500">সবুজ ট্যাগের তথ্য আপনি নিজে বদলাতে পারবেন। বাকি তথ্য অ্যাডমিন বদলান বা অনুরোধ পাঠাতে হবে।</p>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} disabled={saving} className="min-h-[44px] rounded-xl border border-gray-300 bg-white px-5 font-semibold">বাতিল</button>
            <button onClick={save} disabled={saving} className="min-h-[44px] rounded-xl bg-green-600 px-5 font-semibold text-white hover:bg-green-700 disabled:opacity-60">{saving ? 'সংরক্ষণ হচ্ছে…' : 'সংরক্ষণ করুন'}</button>
          </div>
        ) : (
          <button onClick={startEdit} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
            <Pencil size={16} /> তথ্য সম্পাদনা করুন
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {SELF_PERSONAL_CARDS.map((card) => (
          <SelfCard key={card.title} title={card.title}>
            <dl>
              {card.fields.filter((f) => f.key !== 'spouseName' || values.spouseName).map((f) => {
                const tag = POLICY_TAG[f.policy];
                const asInput = editing && f.policy === 'edit';
                return (
                  <div key={String(f.key)} className="flex items-center justify-between gap-3 border-b border-gray-100 py-2.5">
                    <dt className="w-[34%] flex-shrink-0 text-sm text-gray-500">{f.label}</dt>
                    <dd className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 text-right">
                      {asInput ? (
                        <div className="flex w-full flex-col items-end">
                          <input aria-label={f.label} className={inputCls(errors[f.key as string])} value={draft[f.key] ?? ''}
                            onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />
                          {errors[f.key as string] && <span className="text-xs text-red-600">{errors[f.key as string]}</span>}
                        </div>
                      ) : (
                        <span className="break-words text-sm font-semibold text-gray-900">{display(f)}</span>
                      )}
                      {!asInput && (
                        f.policy === 'request' ? (
                          <button onClick={() => { setRequestFor(f); setReqValue(''); }} className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-200">
                            {tag.label}
                          </button>
                        ) : (
                          <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tag.cls}`}>
                            {f.policy === 'lock' && <Lock size={10} />}{tag.label}
                          </span>
                        )
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </SelfCard>
        ))}
      </div>

      {requestFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="সংশোধনের অনুরোধ">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">সংশোধনের অনুরোধ</h2>
                <p className="text-sm text-gray-500">{requestFor.label} · বর্তমান: {display(requestFor)}</p>
              </div>
              <button aria-label="বন্ধ করুন" onClick={() => setRequestFor(null)} className="p-2 text-gray-500 hover:text-gray-800"><X size={18} /></button>
            </div>
            <label className="mt-4 block text-sm font-semibold">নতুন তথ্য</label>
            <input value={reqValue} onChange={(e) => setReqValue(e.target.value)} className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3 text-sm" />
            <label className="mt-3 block text-sm font-semibold">কারণ (ঐচ্ছিক)</label>
            <textarea value={reqReason} onChange={(e) => setReqReason(e.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm" />
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setRequestFor(null)} className="min-h-[44px] rounded-xl border border-gray-300 px-5 font-semibold">ফিরে যান</button>
              <button onClick={sendRequest} disabled={!reqValue.trim()} className="min-h-[44px] rounded-xl bg-green-600 px-5 font-semibold text-white disabled:bg-gray-300 disabled:text-gray-600">অনুরোধ পাঠান</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelfPersonalTab;
