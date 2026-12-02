// src/modules/members/pages/MemberProfilePage.tsx
import { useEffect, useState, useCallback } from 'react';
import { getMemberProfileData } from '../services/memberProfileService';
import type { SomitySettings } from '../../../types/settings';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { SelfProfileView } from '../components/profile/self';
import { AdminProfileView } from '../components/profile/admin';
import { memberPermissions, hasPermission } from '../permissions';

interface Props {
  settings?: SomitySettings | null;
}

const MemberProfilePage: React.FC<Props> = ({ settings }) => {
  const navigate = useNavigate();
  const { memberId } = useParams<{ memberId: string }>();
  const { userData } = useAuth();

  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // Firestore থেকে real data (doc ID = memberId)
  useEffect(() => {
    async function load() {
      try {
        // অনুমতি না থাকলে Firestore এ query-ই পাঠানো হবে না
        if (!canView()) { setIsLoading(false); return; }
        setIsLoading(true);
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
  }, [memberId, canView]);

  const isModuleEnabled = (moduleKey: string | null) => {
    if (!moduleKey) return true;
    const val = settings?.[moduleKey as keyof SomitySettings];
    if (val === undefined || val === null) return true;
    return typeof val === 'boolean' ? val : true;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium text-lg">প্রোফাইল লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">ত্রুটি দেখা দিচ্ছে</h2>
          <p className="text-gray-600 mb-6">{error || 'প্রোফাইল ডেটা পাওয়া যাচ্ছে না।'}</p>
          <button onClick={() => navigate(-1)} className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold">
            পেছনে যান
          </button>
        </div>
      </div>
    );
  }

  if (!canView()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔒</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">অনুমতি নেই</h2>
          <p className="text-gray-600 mb-6">আপনি এই সদস্যের প্রোফাইল দেখতে পারবেন না।</p>
          <button onClick={() => navigate(-1)} className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold">
            পেছনে যান
          </button>
        </div>
      </div>
    );
  }
   // NEW: Member Self Profile View
  if (isOwnProfile && userData?.role === 'member') {
    return (
      <SelfProfileView
        data={data}
        memberId={memberId || ''}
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
