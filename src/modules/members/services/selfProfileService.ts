// src/modules/members/services/selfProfileService.ts
//
// ✅ REAL — member নিজের তথ্য আপডেট / সংশোধনের অনুরোধ।
//   updateMyProfile -> members/{memberId} এ শুধু EditableKey field
//   requestChange   -> memberChangeRequests collection (admin approve করলে apply করবেন)
// ⚠️ Firestore rules এ member কে শুধু নিচের field গুলো লিখতে দিন (firestore.rules.snippet.txt)।

import { addDoc, collection, doc, getDoc, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { db } from '../../../services/firebase/firebase';
import { collections } from '../../../services/firebase/firebaseCollections';
import type { EditableKey } from '../components/profile/self/selfProfile.constants';

export type ProfilePatch = Partial<Record<EditableKey, string>>;

export type ChangeRequestStatus = 'pending' | 'approved' | 'rejected';

export interface ProfileChangeRequest {
  requestId: string;
  memberId: string;
  memberName: string;
  fieldLabel: string;
  oldValue?: string;
  newValue: string;
  reason?: string;
  status: ChangeRequestStatus;
  createdAt: string;
  reviewedBy?: string;
  rejectReason?: string;
  reviewedAt?: string;
}

/** UI field -> Firestore field path */
const FIELD_PATH: Record<EditableKey, string> = {
  bloodGroup: 'bloodGroup',
  occupation: 'occupation',
  phone: 'phone',
  alternatePhone: 'alternatePhone',
  email: 'email',
  presentAddress: 'address.presentAddress',
};

export const selfProfileService = {
  async updateMyProfile(memberId: string, patch: ProfilePatch): Promise<ProfilePatch> {
    if (!memberId) throw new Error('memberId পাওয়া যায়নি');
    const update: Record<string, any> = { updatedAt: new Date() };
    (Object.keys(patch) as EditableKey[]).forEach((k) => {
      if (FIELD_PATH[k]) update[FIELD_PATH[k]] = (patch[k] ?? '').trim();
    });
    // TODO: phone বদলালে OTP verification (Firebase Auth phone) চালু করুন
    await updateDoc(collections.member(memberId), update);
    return patch;
  },

  async requestChange(memberId: string, fieldLabel: string, newValue: string, reason: string): Promise<void> {
    if (!newValue.trim()) throw new Error('নতুন তথ্য লিখুন');
    await addDoc(collection(db, 'memberChangeRequests'), {
      memberId,
      fieldLabel,
      newValue: newValue.trim(),
      reason: reason.trim(),
      status: 'pending' as ChangeRequestStatus,
      createdAt: new Date().toISOString(),
    });
  },

  async listChangeRequests(status?: ChangeRequestStatus): Promise<ProfileChangeRequest[]> {
    let q = query(collection(db, 'memberChangeRequests'));
    if (status) q = query(collection(db, 'memberChangeRequests'), where('status', '==', status));
    const snaps = await getDocs(q);
    return snaps.docs.map((s) => ({ requestId: s.id, ...s.data() } as ProfileChangeRequest));
  },

  async approveChangeRequest(requestId: string, reviewerName: string): Promise<ProfileChangeRequest> {
    const ref = doc(db, 'memberChangeRequests', requestId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('অনুরোধ পাওয়া যায়নি');
    const d = snap.data() as Omit<ProfileChangeRequest, 'requestId'> & { requestId?: string };
    if (d.status !== 'pending') throw new Error('এই অনুরোধ এখনো pending নয়');
    // Apply the change to member doc
    if (FIELD_PATH[d.fieldLabel as EditableKey]) {
      await updateDoc(collections.member(d.memberId), { [FIELD_PATH[d.fieldLabel as EditableKey]]: d.newValue.trim() });
    }
    await updateDoc(ref, {
      status: 'approved' as ChangeRequestStatus,
      reviewedBy: reviewerName,
      reviewedAt: new Date().toISOString(),
    });
    return { requestId, ...d, status: 'approved', reviewedBy: reviewerName, reviewedAt: new Date().toISOString() };
  },

  async rejectChangeRequest(requestId: string, reason: string, reviewerName: string): Promise<ProfileChangeRequest> {
    const ref = doc(db, 'memberChangeRequests', requestId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('অনুরোধ পাওয়া যায়নি');
    const d = snap.data() as Omit<ProfileChangeRequest, 'requestId'> & { requestId?: string };
    if (d.status !== 'pending') throw new Error('এই অনুরোধ এখনো pending নয়');
    await updateDoc(ref, {
      status: 'rejected' as ChangeRequestStatus,
      rejectReason: reason.trim(),
      reviewedBy: reviewerName,
      reviewedAt: new Date().toISOString(),
    });
    return { requestId, ...d, status: 'rejected', rejectReason: reason.trim(), reviewedBy: reviewerName, reviewedAt: new Date().toISOString() };
  },
};

export default selfProfileService;
