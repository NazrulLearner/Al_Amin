// src/modules/members/pages/MemberProfilePage.tsx
import { useEffect, useState, useCallback } from 'react';
import { getMemberProfileData } from '../services/memberProfileService';
import type { SomitySettings } from '../../../types/settings';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { SelfProfileView } from '../components/profile/self';
import { AdminProfileView } from '../components/profile/admin';
import { memberPermissions, hasPermission } from '../permissions';
import { ProfileMessage, ProfileSkeleton } from '../components/profile/ProfileStates';
import { claimService } from '../../contributions/services/claimService';
import type { FeeSnapshot } from '../../contributions/types/claims';

interface Props {
  settings?: SomitySettings | null;
}

const MemberProfilePage: React.FC<Props> = ({ settings }) => {
  const navigate = useNavigate();
  const { memberId } = useParams<{ memberId: string }>();
  const { userData } = useAuth();

  const [data, setData] = useState<any>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<FeeSnapshot | null>(null);

  // Owner checks
  const isOwnProfile = (() => {
    if (!userData || !memberId) return false;
    return userData.memberId === memberId;
  })();

  const role = userData?.role;
  const canViewAny = hasPermission(memberPermissions.canViewAnyProfile, role);

  const canView = useCallback(() => {
    if (isOwnProfile) return true;
    if (canViewAny) return true;
    return false;
  }, [isOwnProfile, canViewAny]);

  // Fetch fee snapshot (used by both member self-view and admin views)
  useEffect(() => {
    if (!memberId) return;
    claimService.getFeeSnapshot(memberId).then(setSnapshot).catch(() => setSnapshot(null));
  }, [memberId, reloadKey]);

  // Firestore থেকে real data (doc ID = memberId)
  useEffect(() => {
    async function load() {
      try {
        // অনুমতি না থাকলে Firestore এ query-ই পাঠানো হবে না
        if (!canView()) { setIsLoading(false); return; }
        setIsLoading(true);
        setError(null);
        if (!memberId) throw new Error('সদস্য আইডি পাওয়া যায়নি');
        setData(await getMemberProfileData(memberId));
      } catch (err) {
        console.error('Failed to load member profile:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [memberId, canView, reloadKey]);

  const isModuleEnabled = (moduleKey: string | null) => {
    if (!moduleKey) return true;
    const val = settings?.[moduleKey as keyof SomitySettings];
    if (val === undefined || val === null) return true;
    return typeof val === 'boolean' ? val : true;
  };

  if (!userData) return <ProfileSkeleton />; // auth লোড হওয়া পর্যন্ত
  if (!canView()) {
    return <ProfileMessage tone="locked" message="আপনি এই সদস্যের প্রোফাইল দেখতে পারবেন না।" onBack={() => navigate(-1)} />;
  }
  if (isLoading) return <ProfileSkeleton />;
  if (error || !data) {
    const missing = !!error && error.includes('পাওয়া যায়নি');
    return (
      <ProfileMessage
        tone={missing ? 'missing' : 'error'}
        message={error || 'প্রোফাইল ডেটা লোড করা যায়নি।'}
        onBack={() => navigate(-1)}
        onRetry={missing ? undefined : () => setReloadKey((k) => k + 1)}
      />
    );
  }
  // NEW: Member Self Profile View
  if (isOwnProfile && userData?.role === 'member') {
    return (
      <SelfProfileView
        data={data}
        loading={isLoading}
        error={error}
        snapshot={snapshot}
        onRetry={() => setReloadKey((k) => k + 1)}
      />
    );
  }

  return (
    <AdminProfileView
      data={data}
      memberId={memberId || ''}
      isOwnProfile={isOwnProfile}
      canEdit={hasPermission(memberPermissions.canEditMember, role)}
      canCollect={hasPermission(memberPermissions.canCollectFromProfile, role)}
      canViewActivity={hasPermission(memberPermissions.canViewActivityLog, role)}
      canViewLedger={hasPermission(memberPermissions.canViewLedger, role)}
      isModuleEnabled={isModuleEnabled}
    />
  );
};

export default MemberProfilePage;
