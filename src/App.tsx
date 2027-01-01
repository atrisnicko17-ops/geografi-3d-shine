import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Home,
  Lock,
  Menu,
  ShieldCheck,
  Unlock,
  User,
} from 'lucide-react';
import type { GeosferSubLayer, SphereId } from './types/geosfer';
import {
  ATMOSFER_MODULE,
  HIDROSFER_MODULE,
  LITOSFER_MODULE,
  SPHERE_MODULES,
} from './data';
import {
  ObservatorySidebar,
  type AppViewId,
} from './components/layout/ObservatorySidebar';
import { GeosferCanvasStage } from './components/three/GeosferCanvasStage';
import { LayerInspectorDrawer } from './components/ui/LayerInspectorDrawer';
import { HistoryFactsView, type HistorySubMode } from './components/views/HistoryFactsView';
import { ReferencesView, type CategoryFilter } from './components/views/ReferencesView';
import {
  InstitutionsView,
  type InstitutionSubTab,
} from './components/views/InstitutionsView';
import { SphereStudyView } from './components/views/SphereStudyView';
import { VideoLearningView } from './components/views/VideoLearningView';
import { InteractiveQuizView } from './components/views/InteractiveQuizView';
import { StudentTaskSection } from './components/tasks/StudentTaskSection';
import { TeacherDashboardView } from './components/views/TeacherDashboardView';
import { PortalHomeView } from './components/views/PortalHomeView';
import { StudentProfileView } from './components/views/StudentProfileView';
import { SubjectExplorerView } from './components/views/SubjectExplorerView';
import {
  getCurrentAdminSession,
  watchAdminAuthState,
  type AdminSessionInfo,
} from './services/taskService';
import {
  createStudentCalendarEvent,
  deleteStudentCalendarEvent,
  fetchPortalOverview,
  fetchStudentMe,
  getCachedStudentProfile,
} from './services/portalService';
import type { SphereQuizCategory } from './data/quizGamesData';
import type { VideoId } from './data/videosData';
import {
  SUBJECT_META,
  type CalendarCategory,
  type CalendarEventItem,
  type LearningProgressItem,
  type StudentAccountProfile,
  type SubjectId,
} from './types/portal';

const VIEW_META: Record<AppViewId, { title: string; subtitle: string }> = {
  beranda: { title: 'Beranda & Ringkasan', subtitle: 'Progres belajar & agenda Kelas X SMA Shine High School' },
  jadwal: { title: 'Jadwal & Agenda', subtitle: 'Daftar tenggat tugas, blok tes, dan ujian resmi' },
  kalender: { title: 'Kalender Akademik', subtitle: 'Agenda resmi guru & catatan pribadi siswa' },
  profil: { title: 'Profil & Rekap Nilai', subtitle: 'Akun NISN, riwayat kuis, dan hasil Blok Tes' },
  overview: { title: 'Bumi Utuh 3D', subtitle: 'Geografi X · Atlas 3D sistem geosfer' },
  litosfer: { title: 'Bab 4 · Litosfer', subtitle: 'Geografi X · Struktur batuan, tektonik & vulkanisme' },
  atmosfer: { title: 'Bab 5 · Atmosfer', subtitle: 'Geografi X · Lapisan udara, cuaca, iklim & garis Kármán' },
  hidrosfer: { title: 'Bab 6 · Hidrosfer', subtitle: 'Geografi X · Siklus air, DAS, akuifer & laut' },
  video: { title: 'Video Pembelajaran', subtitle: 'Video HD 720p tersinkronisasi per konsep' },
  sejarah: { title: 'Sejarah & Fakta', subtitle: 'Geografi X · Citra evolusi Bumi, Pangea & 24 fakta ilmiah' },
  regulasi: { title: 'Regulasi & Lembaga RI', subtitle: 'Geografi X · Struktur kementerian, UU & tautan resmi' },
  referensi: { title: 'Referensi Web', subtitle: 'Geografi X · 36 tautan belajar resmi (tanpa PDF)' },
  kuis: { title: 'Kuis Interaktif', subtitle: 'Latihan game edukasi dengan timer 40 detik & rekap nilai' },
  tugas: { title: 'Blok Tes & Misi', subtitle: 'Portal evaluasi resmi dengan token & pengawasan guru' },
  'ant-eksplorasi': { title: 'Eksplorasi & Materi', subtitle: 'Antropologi X · Bab 2 Diferensiasi & Bab 3 Stratifikasi' },
  'ant-sejarah': { title: 'Sejarah & Fakta', subtitle: 'Antropologi X · Timeline kajian & fakta sosial Nusantara' },
  'ant-regulasi': { title: 'Regulasi & Lembaga RI', subtitle: 'Antropologi X · Dasar hukum kesetaraan & lembaga terkait' },
  'ant-referensi': { title: 'Referensi Web', subtitle: 'Antropologi X · Tautan kajian resmi Bab 2 & Bab 3' },
  'pkn-eksplorasi': { title: 'Eksplorasi & Materi', subtitle: 'Pendidikan Pancasila X · Bab 3 Bhinneka & Bab 4 NKRI' },
  'pkn-sejarah': { title: 'Sejarah & Fakta', subtitle: 'Pendidikan Pancasila X · Timeline semboyan & UUD 1945' },
  'pkn-regulasi': { title: 'Regulasi & Lembaga RI', subtitle: 'Pendidikan Pancasila X · UU Lambang Negara & lembaga negara' },
  'pkn-referensi': { title: 'Referensi Web', subtitle: 'Pendidikan Pancasila X · Tautan resmi Bab 3 & Bab 4' },
};

const DEFAULT_QUIZ_SPHERE: Record<SubjectId, SphereQuizCategory> = {
  geografi: 'litosfer',
  antropologi: 'ant-bab2',
  pkn: 'pkn-bab3',
};

const DEFAULT_VIDEO_ID: Record<SubjectId, VideoId> = {
  geografi: 'litosfer',
  antropologi: 'ant-bab2',
  pkn: 'pkn-bab3',
};

export default function App() {
  const [activeView, setActiveView] = useState<AppViewId>('beranda');
  const [activeSubId, setActiveSubId] = useState<string>('nyata');
  const [activeSubject, setActiveSubject] = useState<SubjectId>('geografi');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [selectedLayerBySphere, setSelectedLayerBySphere] = useState<
    Record<Exclude<SphereId, 'overview'>, string>
  >({
    litosfer: LITOSFER_MODULE.layers[0]?.id ?? '',
    atmosfer: ATMOSFER_MODULE.layers[0]?.id ?? '',
    hidrosfer: HIDROSFER_MODULE.layers[0]?.id ?? '',
  });

  // Teacher / Admin state
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [adminSession, setAdminSession] = useState<AdminSessionInfo>({
    isAdmin: false,
    userId: null,
    email: null,
  });

  // Student auth & portal overview state (Cloudflare D1)
  const [studentProfile, setStudentProfile] = useState<StudentAccountProfile | null>(() =>
    getCachedStudentProfile()
  );
  const [portalProgress, setPortalProgress] = useState<LearningProgressItem[]>([]);
  const [officialEvents, setOfficialEvents] = useState<CalendarEventItem[]>([]);
  const [personalEvents, setPersonalEvents] = useState<CalendarEventItem[]>([]);

  const [portalRefreshTrigger, setPortalRefreshTrigger] = useState<number>(0);
  const [portalLiveBadge, setPortalLiveBadge] = useState<{
    globalPortalOpen: boolean;
    openAssignmentsCount: number;
    hasAccessibleTask: boolean;
  }>({
    globalPortalOpen: false,
    openAssignmentsCount: 0,
    hasAccessibleTask: false,
  });

  const refreshPortalOverview = useCallback(async () => {
    const data = await fetchPortalOverview();
    setPortalProgress(data.progress);
    setOfficialEvents(data.officialEvents);
    setPersonalEvents(data.personalEvents);
  }, []);

  useEffect(() => {
    void getCurrentAdminSession().then(setAdminSession);
    return watchAdminAuthState(setAdminSession);
  }, []);

  useEffect(() => {
    void refreshPortalOverview();
  }, [refreshPortalOverview, portalRefreshTrigger, studentProfile?.nisn]);

  useEffect(() => {
    if (!getCachedStudentProfile()) return;
    void fetchStudentMe().then((res) => {
      if (!res) {
        setStudentProfile(null);
      } else {
        setStudentProfile(res.profile);
      }
    });
  }, []);

  const is3DView =
    activeView === 'overview' ||
    activeView === 'litosfer' ||
    activeView === 'atmosfer' ||
    activeView === 'hidrosfer';

  const activeSphere: SphereId = is3DView ? activeView : 'overview';

  const activeModule = useMemo(() => {
    if (activeSphere === 'overview') return null;
    return SPHERE_MODULES[activeSphere];
  }, [activeSphere]);

  const activeLayers = useMemo<GeosferSubLayer[]>(
    () => (activeModule ? activeModule.layers : []),
    [activeModule]
  );

  const selectedLayer = useMemo<GeosferSubLayer | null>(() => {
    if (activeSphere === 'overview' || !activeModule) return null;
    const id = selectedLayerBySphere[activeSphere];
    return activeModule.layers.find((l) => l.id === id) ?? activeModule.layers[0] ?? null;
  }, [activeModule, activeSphere, selectedLayerBySphere]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectRoute = useCallback(
    (view: AppViewId, subId?: string, subject?: SubjectId) => {
      setActiveView(view);

      if (subject) {
        setActiveSubject(subject);
      } else if (view.startsWith('ant-')) {
        setActiveSubject('antropologi');
      } else if (view.startsWith('pkn-')) {
        setActiveSubject('pkn');
      } else if (
        view === 'overview' ||
        view === 'litosfer' ||
        view === 'atmosfer' ||
        view === 'hidrosfer' ||
        view === 'sejarah' ||
        view === 'regulasi' ||
        view === 'referensi'
      ) {
        setActiveSubject('geografi');
      }

      const resolvedSubject: SubjectId =
        subject ??
        (view.startsWith('ant-')
          ? 'antropologi'
          : view.startsWith('pkn-')
            ? 'pkn'
            : activeSubject);

      if (subId) {
        setActiveSubId(subId);
        return;
      }
      if (view === 'litosfer' || view === 'atmosfer' || view === 'hidrosfer') {
        setActiveSubId('nyata');
      } else if (view === 'video') {
        setActiveSubId(DEFAULT_VIDEO_ID[resolvedSubject]);
      } else if (view === 'sejarah') {
        setActiveSubId('timeline');
      } else if (view === 'regulasi') {
        setActiveSubId('struktur');
      } else if (view === 'referensi') {
        setActiveSubId('terpadu');
      } else if (view === 'kuis') {
        setActiveSubId(DEFAULT_QUIZ_SPHERE[resolvedSubject]);
      }
    },
    [activeSubject]
  );

  const handleOpenSubjectFromHome = useCallback((subjectId: SubjectId) => {
    setActiveSubject(subjectId);
    if (subjectId === 'geografi') {
      setActiveView('overview');
      setActiveSubId('nyata');
    } else if (subjectId === 'antropologi') {
      setActiveView('ant-eksplorasi');
    } else {
      setActiveView('pkn-eksplorasi');
    }
  }, []);

  const handleSelectLayer = useCallback((layer: GeosferSubLayer) => {
    setActiveSubject('geografi');
    setActiveView(layer.sphere);
    setSelectedLayerBySphere((prev) => ({
      ...prev,
      [layer.sphere]: layer.id,
    }));
  }, []);

  const handleSelectSphere = useCallback((sphere: Exclude<SphereId, 'overview'>) => {
    setActiveSubject('geografi');
    setActiveView(sphere);
    setActiveSubId('nyata');
  }, []);

  const handleAddPersonalEvent = useCallback(
    async (payload: {
      subjectId: 'all' | SubjectId;
      title: string;
      category: CalendarCategory;
      eventDate: string;
      eventTime?: string;
      description?: string;
    }) => {
      const res = await createStudentCalendarEvent(payload);
      if (res.ok) {
        await refreshPortalOverview();
      }
    },
    [refreshPortalOverview]
  );

  const handleDeletePersonalEvent = useCallback(
    async (id: string) => {
      const ok = await deleteStudentCalendarEvent(id);
      if (ok) {
        await refreshPortalOverview();
      }
    },
    [refreshPortalOverview]
  );

  const headerMeta = VIEW_META[activeView];
  const dynamicSubtitle =
    activeView === 'video' || activeView === 'kuis' || activeView === 'tugas'
      ? `${SUBJECT_META[activeSubject].name} · ${headerMeta.subtitle}`
      : headerMeta.subtitle;

  const inspectorTab =
    activeSubId === 'teori' || activeSubId === 'data' || activeSubId === 'topik'
      ? activeSubId
      : 'nyata';

  if (isAdminModalOpen) {
    return (
      <TeacherDashboardView
        adminSession={adminSession}
        onSessionChanged={setAdminSession}
        onBackToAtlas={() => {
          setIsAdminModalOpen(false);
          setPortalRefreshTrigger((prev) => prev + 1);
        }}
        onPortalUpdated={() => setPortalRefreshTrigger((prev) => prev + 1)}
      />
    );
  }

  return (
    <div className="min-h-screen lg:h-screen w-full text-[#1F1B16] flex bg-[#F6F7F2]">
      {/* Collapsible Left 3-Subject Sidebar */}
      <ObservatorySidebar
        activeView={activeView}
        activeSubId={activeSubId}
        activeSubject={activeSubject}
        onSelectRoute={handleSelectRoute}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isTaskPortalOpen={portalLiveBadge.hasAccessibleTask}
        openTaskCount={portalLiveBadge.openAssignmentsCount}
        studentProfile={studentProfile}
        onOpenAdminPanel={() => setIsAdminModalOpen(true)}
      />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        {/* Quiet Teacher Session Banner (only visible when teacher is signed in) */}
        {adminSession.isAdmin && (
          <div className="flex items-center justify-between gap-2 bg-[#1F1B16] px-4 py-1.5 text-[11.5px] text-[#F6F7F2]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
              <span className="truncate">
                Mode Guru aktif · {adminSession.email ?? 'Admin'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="shrink-0 rounded px-2 py-0.5 text-[11px] font-medium bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/25 transition-colors cursor-pointer"
            >
              Buka Panel Guru
            </button>
          </div>
        )}

        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#1F1B16]/10 bg-[#F6F7F2]/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu mata pelajaran"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#ECEEE8] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-[15px] sm:text-base font-semibold leading-tight text-[#1F1B16]">
                {headerMeta.title}
              </h1>
              <p className="hidden sm:block truncate text-[12px] leading-tight text-[#6E655A]">
                {dynamicSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectRoute('tugas', activeSubject, activeSubject)}
              className={`hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                portalLiveBadge.hasAccessibleTask
                  ? 'border-[#0D7A6F]/30 bg-[#E9F7F5] text-[#0D7A6F]'
                  : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]'
              }`}
            >
              {portalLiveBadge.hasAccessibleTask ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>
                {portalLiveBadge.hasAccessibleTask
                  ? `Blok Tes dibuka (${portalLiveBadge.openAssignmentsCount})`
                  : 'Blok Tes terkunci'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectRoute('profil')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#ECEEE8] transition-colors cursor-pointer"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline max-w-[130px] truncate">
                {studentProfile ? studentProfile.fullName : 'Akun Siswa'}
              </span>
            </button>
          </div>
        </header>

        {/* Active View Area (with bottom padding on mobile for 5-tab bar) */}
        <main className="flex-1 min-h-0 lg:overflow-hidden pb-20 md:pb-0">
          {(activeView === 'beranda' ||
            activeView === 'jadwal' ||
            activeView === 'kalender') && (
            <PortalHomeView
              mode={activeView}
              progress={portalProgress}
              officialEvents={officialEvents}
              personalEvents={personalEvents}
              studentProfile={studentProfile}
              onOpenSubject={handleOpenSubjectFromHome}
              onOpenProfile={() => handleSelectRoute('profil')}
              onAddPersonalEvent={handleAddPersonalEvent}
              onDeletePersonalEvent={handleDeletePersonalEvent}
            />
          )}

          {activeView === 'profil' && (
            <StudentProfileView
              studentProfile={studentProfile}
              onAuthChange={(profile) => {
                setStudentProfile(profile);
                setPortalRefreshTrigger((prev) => prev + 1);
              }}
            />
          )}

          {is3DView && (activeSphere === 'overview' || inspectorTab === 'nyata') && (
            <div className="flex h-full flex-col lg:grid lg:grid-cols-12 gap-4 p-3 sm:p-4 lg:p-5 lg:overflow-hidden">
              <div
                className={`min-h-[380px] sm:min-h-[450px] lg:min-h-0 lg:h-full ${
                  activeSphere === 'overview'
                    ? 'lg:col-span-8 xl:col-span-9'
                    : 'lg:col-span-7 xl:col-span-8'
                }`}
              >
                <GeosferCanvasStage
                  activeSphere={activeSphere}
                  layers={activeLayers}
                  selectedLayerId={selectedLayer?.id ?? null}
                  onSelectLayer={handleSelectLayer}
                  onSelectSphereFromOverview={handleSelectSphere}
                />
              </div>

              <div
                className={`lg:min-h-0 lg:h-full ${
                  activeSphere === 'overview'
                    ? 'lg:col-span-4 xl:col-span-3'
                    : 'lg:col-span-5 xl:col-span-4'
                }`}
              >
                <LayerInspectorDrawer
                  layers={activeLayers}
                  selectedLayer={selectedLayer}
                  onSelectLayer={handleSelectLayer}
                  activeSphere={activeSphere}
                  module={activeModule}
                  externalTab={inspectorTab}
                  onTabChange={(t) => setActiveSubId(t)}
                  onSelectSphere={handleSelectSphere}
                />
              </div>
            </div>
          )}

          {is3DView && activeModule && inspectorTab !== 'nyata' && (
            <SphereStudyView module={activeModule} mode={inspectorTab} />
          )}

          {activeView === 'ant-eksplorasi' && (
            <SubjectExplorerView subjectId="antropologi" section="eksplorasi" />
          )}
          {activeView === 'ant-sejarah' && (
            <SubjectExplorerView subjectId="antropologi" section="sejarah" />
          )}
          {activeView === 'ant-regulasi' && (
            <SubjectExplorerView subjectId="antropologi" section="regulasi" />
          )}
          {activeView === 'ant-referensi' && (
            <SubjectExplorerView subjectId="antropologi" section="referensi" />
          )}

          {activeView === 'pkn-eksplorasi' && (
            <SubjectExplorerView subjectId="pkn" section="eksplorasi" />
          )}
          {activeView === 'pkn-sejarah' && (
            <SubjectExplorerView subjectId="pkn" section="sejarah" />
          )}
          {activeView === 'pkn-regulasi' && (
            <SubjectExplorerView subjectId="pkn" section="regulasi" />
          )}
          {activeView === 'pkn-referensi' && (
            <SubjectExplorerView subjectId="pkn" section="referensi" />
          )}

          {activeView === 'video' && (
            <VideoLearningView
              subjectId={activeSubject}
              initialVideoId={activeSubId as VideoId}
            />
          )}

          {activeView === 'sejarah' && (
            <HistoryFactsView subMode={(activeSubId as HistorySubMode) || 'timeline'} />
          )}

          {activeView === 'regulasi' && (
            <InstitutionsView initialTab={(activeSubId as InstitutionSubTab) || 'struktur'} />
          )}

          {activeView === 'referensi' && (
            <ReferencesView initialCategory={(activeSubId as CategoryFilter) || 'semua'} />
          )}

          {activeView === 'kuis' && (
            <InteractiveQuizView
              subjectId={activeSubject}
              initialSphere={
                activeSubId === 'litosfer' ||
                activeSubId === 'atmosfer' ||
                activeSubId === 'hidrosfer' ||
                activeSubId === 'ant-bab2' ||
                activeSubId === 'ant-bab3' ||
                activeSubId === 'pkn-bab3' ||
                activeSubId === 'pkn-bab4'
                  ? (activeSubId as SphereQuizCategory)
                  : DEFAULT_QUIZ_SPHERE[activeSubject]
              }
              onSphereChange={(sphere: SphereQuizCategory) => setActiveSubId(sphere)}
            />
          )}

          {activeView === 'tugas' && (
            <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="mx-auto max-w-[1160px] rounded-2xl border border-[#1F1B16]/12 bg-[#161513] p-4 sm:p-6 text-[#EFE9DE]">
                <StudentTaskSection
                  activeSphere={activeSphere}
                  subjectId={activeSubject}
                  studentProfile={studentProfile}
                  refreshTrigger={portalRefreshTrigger}
                  onJumpToSphere={handleSelectSphere}
                  onPortalStatusChange={setPortalLiveBadge}
                  onOpenAdminPanel={() => setIsAdminModalOpen(true)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Exact 5-Tab Mobile Bottom Navigation: Beranda · Mapel · Jadwal · Kalender · Profil */}
      <nav
        aria-label="Navigasi bawah siswa"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[#1F1B16]/12 bg-[#FFFFFF]/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
      >
        {(
          [
            {
              key: 'beranda',
              label: 'Beranda',
              Icon: Home,
              active: activeView === 'beranda',
              onClick: () => handleSelectRoute('beranda'),
            },
            {
              key: 'mapel',
              label: 'Mapel',
              Icon: BookOpen,
              active:
                mobileMenuOpen ||
                (activeView !== 'beranda' &&
                  activeView !== 'jadwal' &&
                  activeView !== 'kalender' &&
                  activeView !== 'profil'),
              onClick: () => setMobileMenuOpen(true),
            },
            {
              key: 'jadwal',
              label: 'Jadwal',
              Icon: Clock,
              active: activeView === 'jadwal',
              onClick: () => handleSelectRoute('jadwal'),
            },
            {
              key: 'kalender',
              label: 'Kalender',
              Icon: Calendar,
              active: activeView === 'kalender',
              onClick: () => handleSelectRoute('kalender'),
            },
            {
              key: 'profil',
              label: 'Profil',
              Icon: User,
              active: activeView === 'profil',
              onClick: () => handleSelectRoute('profil'),
            },
          ] as const
        ).map((tab) => {
          const TabIcon = tab.Icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              aria-current={tab.active ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors cursor-pointer ${
                tab.active ? 'text-[#1F1B16]' : 'text-[#6E655A] hover:text-[#1F1B16]'
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  tab.active ? 'bg-[#1F1B16]/10' : ''
                }`}
              >
                <TabIcon className="h-[18px] w-[18px]" strokeWidth={tab.active ? 2 : 1.7} />
              </span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
