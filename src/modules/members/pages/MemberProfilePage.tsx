// src/modules/members/pages/MemberProfilePage.tsx
import { useEffect, useState, useCallback } from 'react';
import type { SectionId } from '../components/profile/types';
import MemberProfileHeader from '../components/profile/MemberProfileHeader';
import MemberProfileOverview from '../components/profile/MemberProfileOverview';
import { MemberProfileSections } from '../components/profile/MemberProfileSections';
import MemberProfileMobileMenu from '../components/profile/MemberProfileMobileMenu';
import MemberProfileSectionContent from '../components/profile/MemberProfileSectionContent';
import { getMockMemberProfileData } from '../data/mockMemberProfileData';
import { PROFILE_SECTIONS } from '../components/profile/SectionConfig';
import type { SomitySettings } from '../../../types/settings';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';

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
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Owner checks
  const isOwnProfile = (() => {
    if (!userData || !memberId) return false;
    return userData.memberId === memberId;
  })();

  const canViewAny = userData?.role === 'super_admin' || userData?.role === 'admin';
  const canEditPersonal = isOwnProfile || userData?.role === 'admin' || userData?.role === 'manager';

  const canView = useCallback(() => {
    if (isOwnProfile) return true;
    if (canViewAny) return true;
    return false;
  }, [isOwnProfile, canViewAny]);

  // Fetch mock data
  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const mock = await getMockMemberProfileData(memberId || 'M-0001');
        setData(mock);
      } catch (err) {
        console.error('Failed to load member profile:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [memberId]);

  const handleLogout = () => navigate('/auth/login');
  const toggleDrawer = () => setMobileDrawerOpen(prev => !prev);

  const handleSectionClick = useCallback((id: SectionId) => {
    if (id === 'drawer') {
      setMobileDrawerOpen(prev => !prev);
    } else {
      setActiveSection(id);
    }
  }, []);

  const handleRefresh = () => setRefreshKey(k => k + 1);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <MemberProfileHeader
          data={data}
          onMenuClick={toggleDrawer}
        />

        {/* Overview */}
        <MemberProfileOverview data={data} />

        {/* Section Cards / Mobile Trigger */}
        <MemberProfileSections
          data={data}
          activeSection={activeSection}
          onSectionClick={handleSectionClick}
          isModuleEnabled={isModuleEnabled}
        />

        {/* Content Area — flows naturally below sections */}
        {activeSection !== 'overview' && activeSection !== 'drawer' && (
          <div key={refreshKey}>
            <div className="mb-4">
              <button
                onClick={() => setRefreshKey(k => k + 1)}
                className="hidden lg:inline-flex items-center gap-2 px-4 py-2 text-sm text-green-600 border border-green-300 rounded-lg hover:bg-green-50"
                title="একই সেকশনে আবার ক্লিক করলে রিফ্রেশ হবে"
              >
                🔄 রিফ্রেশ করুন (একই সেকশন)
              </button>
            </div>
            <MemberProfileSectionContent
              data={data}
              sectionId={activeSection}
              isOwnProfile={isOwnProfile}
              refreshKey={refreshKey}
              onEdit={canEditPersonal ? () => navigate('/members/edit') : undefined}
            />
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      <MemberProfileMobileMenu
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        activeSection={activeSection}
        onSectionSelect={(id) => {
          if (id !== 'drawer') setActiveSection(id);
        }}
        isModuleEnabled={isModuleEnabled}
        profileSections={PROFILE_SECTIONS}
      />
    </div>
  );
};

export default MemberProfilePage;
