// src/modules/members/components/profile/self/tabs/SelfPersonalTab.tsx
import React, { useState } from 'react';
import { Pencil, AlertCircle, CheckCircle, X } from 'lucide-react';
import type { MemberProfileFullData } from '../../../../types/profile';
import { formatDateBD, fmtNumber } from '../../helpers';
import { EmptyNote, Pill, SelfCard } from '../SelfUi';

interface Props {
  data: MemberProfileFullData;
}

const SelfPersonalTab: React.FC<Props> = ({ data }) => {
  const { personal } = data;
  const [editMode, setEditMode] = useState(false);
  const [phone, setPhone] = useState(personal.phone);
  const [email, setEmail] = useState(personal.email || '');
  const [saving, setSaving] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [corrNewValue, setCorrNewValue] = useState('');
  const [corrReason, setCorrReason] = useState('');
  const [corrField, setCorrField] = useState<string>('');
  const [sending, setSending] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      // TODO: implement save via memberService.updateMember()
      if (!/^[0-9+\-\s]{8,15}$/.test(phone)) {
        alert('Enter valid mobile number');
        return;
      }
      alert(email ? 'Changes saved' : 'Saved. Mobile number change requires OTP verification.');
    } catch {
      alert('Could not save');
    } finally {
      setSaving(false);
      setEditMode(false);
    }
  };

  const handleSubmitCorrection = async () => {
    try {
      setSending(true);
      // TODO: submit correction request
      alert('Request sent. Admin will verify and inform.');
      setShowCorrection(false);
    } catch {
      alert('Could not send request');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <SelfCard
        title={editMode ? 'Edit mode on' : 'My Personal Information'}
        subtitle={
          editMode
            ? 'Update your mobile number and email below. Changes require admin verification.'
            : 'Your name, NID, and shares cannot be edited here — submit a correction request if needed.'
        }
        right={
          !editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold hover:bg-gray-50"
            >
              <Pencil size={16} /> Edit Information
            </button>
          )
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ['Full Name', personal.fullName],
            ['Member ID', personal.memberId],
            ['Mobile', personal.phone],
            ['Email', personal.email || '—'],
            ['NID', personal.nid],
            ['Date of Birth', personal.dob ? formatDateBD(personal.dob) : '—'],
            ['Gender', personal.gender === 'male' ? '♂ Male' : personal.gender === 'female' ? '♀ Female' : '—'],
            ['Position', personal.position],
            ['Membership Type', personal.membershipType],
            ['Joined', formatDateBD(personal.joinDate)],
          ].map(([label, value]) => (
            <div key={label as string} className="rounded-xl border border-gray-100 p-3">
              <p className="text-xs font-medium text-gray-500">{label}</p>
              {editMode && label === 'Mobile' ? (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                />
              ) : editMode && label === 'Email' ? (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                />
              ) : (
                <p className="mt-1 truncate font-semibold text-gray-900">{String(value)}</p>
              )}
            </div>
          ))}
        </div>
        {editMode && (
          <div className="mt-4 flex justify-end gap-3">
            <button
              onClick={() => setEditMode(false)}
              className="min-h-[44px] rounded-xl border border-gray-300 px-5 text-sm font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        )}
      </SelfCard>

      {/* Correction Request Card */}
      <SelfCard
        title={<span className="flex items-center gap-2"><AlertCircle size={16} className="text-amber-500" /> Correction Request</span>}
        subtitle="Name, NID, or share details are incorrect? Submit a correction request."
        right={
          !showCorrection && (
            <button
              onClick={() => setShowCorrection(true)}
              className="min-h-[44px] rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold hover:bg-gray-50"
            >
              Request Correction
            </button>
          )
        }
      >
        {!showCorrection ? (
          <EmptyNote>No correction requests submitted yet.</EmptyNote>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitCorrection(); }} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Field to correct</label>
              <select
                value={corrField}
                onChange={(e) => setCorrField(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select field...</option>
                <option value="name">Full Name</option>
                <option value="nid">NID Number</option>
                <option value="shares">Share Count</option>
                <option value="dob">Date of Birth</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Current: {corrField && (personal as Record<string, unknown>)[corrField]}</label>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setShowCorrection(false)}
                aria-label="Close"
                className="text-sm text-gray-400 hover:text-gray-600"
              >
                ← Go Back
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">New Information</label>
              <input
                type="text"
                value={corrNewValue}
                onChange={(e) => setCorrNewValue(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Enter corrected value"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Reason (optional)</label>
              <textarea
                value={corrReason}
                onChange={(e) => setCorrReason(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Why is this being corrected?"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCorrection(false)}
                className="min-h-[44px] rounded-xl border border-gray-300 px-5 text-sm font-semibold hover:bg-gray-50"
              >
                Go Back
              </button>
              <button
                type="submit"
                disabled={sending || !corrField || !corrNewValue}
                className="min-h-[44px] rounded-xl bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
              >
                {sending ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </SelfCard>
    </div>
  );
};

export default SelfPersonalTab;
