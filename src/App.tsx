import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Globe2,
  Home,
  Lock,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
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
import { PortalLoginGate } from './components/auth/PortalLoginGate';
import { PortalHomeView } from './components/views/PortalHomeView';
import type { HistorySubMode } from './components/views/HistoryFactsView';
import type { CategoryFilter } from './components/views/ReferencesView';
import type { InstitutionSubTab } from './components/views/InstitutionsView';
import {
  getCurrentAdminSession,
  signOutAdmin,
  watchAdminAuthState,
  type AdminSessionInfo,
} from './services/taskService';
import {
  clearStudentSession,
  createStudentCalendarEvent,
  deleteStudentCalendarEvent,
  fetchPortalOverview,
  fetchStudentMe,
  getCachedStudentProfile,
  getStudentToken,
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

// Code-split heavy views and 3D canvas for fast mobile initial load
const GeosferCanvasStage = lazy(() =>
  import('./components/three/GeosferCanvasStage').then((m) => ({ default: m.GeosferCanvasStage }))
);
const LayerInspectorDrawer = lazy(() =>
  import('./components/ui/LayerInspectorDrawer').then((m) => ({ default: m.LayerInspectorDrawer }))
);
const SphereStudyView = lazy(() =>
  import('./components/views/SphereStudyView').then((m) => ({ default: m.SphereStudyView }))
);
const HistoryFactsView = lazy(() =>
  import('./components/views/HistoryFactsView').then((m) => ({ default: m.HistoryFactsView }))
);
const ReferencesView = lazy(() =>
  import('./components/views/ReferencesView').then((m) => ({ default: m.ReferencesView }))
);
const InstitutionsView = lazy(() =>
  import('./components/views/InstitutionsView').then((m) => ({ default: m.InstitutionsView }))
);
const VideoLearningView = lazy(() =>
  import('./components/views/VideoLearningView').then((m) => ({ default: m.VideoLearningView }))
);
const InteractiveQuizView = lazy(() =>
  import('./components/views/InteractiveQuizView').then((m) => ({ default: m.InteractiveQuizView }))
);
const StudentTaskSection = lazy(() =>
  import('./components/tasks/StudentTaskSection').then((m) => ({ default: m.StudentTaskSection }))
);
const TeacherDashboardView = lazy(() =>
  import('./components/views/TeacherDashboardView').then((m) => ({ default: m.TeacherDashboardView }))
);
const StudentProfileView = lazy(() =>
  import('./components/views/StudentProfileView').then((m) => ({ default: m.StudentProfileView }))
);
const SubjectExplorerView = lazy(() =>
  import('./components/views/SubjectExplorerView').then((m) => ({ default: m.SubjectExplorerView }))
);

const DEPRECATED_HOSTS = new Set(['geografi-3d-shine.vercel.app', 'antro-geo-pkn10.vercel.app']);
const OFFICIAL_URL = 'https://antrogeopkn10.vercel.app';

const VIEW_META: Record<AppViewId, { title: string; subtitle: string }> = {
  beranda: { title: 'Beranda & Ringkasan', subtitle: 'Progres belajar & agenda Kelas X SMA Shine High School' },
  jadwal: { title: 'Jadwal & Agenda', subtitle: 'Daftar tenggat tugas, blok tes, dan ujian resmi' },
  kalender: { title: 'Kalender Akademik', subtitle: 'Agenda resmi guru & catatan pribadi siswa' },
  profil: { title: 'Profil & Rekap Nilai', subtitle: 'Username NISN terkunci, ubah PIN & riwayat nilai' },
  pengaturan: { title: 'Pengaturan Portal', subtitle: 'Kelola progres, kalender, akun siswa, kuis, Blok Tes & keamanan' },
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

const ViewLoadingFallback: React.FC = () => (
  <div className="flex h-full min-h-[280px] items-center justify-center p-6">
    <div className="flex items-center gap-2.5 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] px-4 py-3 text-xs font-medium text-[#5A5248]">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#1F1B16]/40" />
      <span>Memuat tampilan...</span>
    </div>
  </div>
);

export default function App() {
  const isDeprecatedHost =
    typeof window !== 'undefined' && DEPRECATED_HOSTS.has(window.location.hostname);

  const [authChecked, setAuthChecked] = useState<boolean>(false);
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

  const isTeacher = adminSession.isAdmin;

  // Hydrate both teacher & student sessions before unlocking portal
  useEffect(() => {
    if (isDeprecatedHost) return;
    let active = true;
    const unsubscribe = watchAdminAuthState((next) => {
      if (active) setAdminSession(next);
    });
    const hydrate = async () => {
      const [adm, stu] = await Promise.all([
        getCurrentAdminSession(),
        getStudentToken() ? fetchStudentMe() : Promise.resolve(null),
      ]);
      if (!active) return;
      setAdminSession(adm);
      if (stu?.profile) {
        setStudentProfile(stu.profile);
      } else if (!getStudentToken()) {
        setStudentProfile(null);
      } else {
        setStudentProfile(null);
      }
      setAuthChecked(true);
    };
    void hydrate();
    return () => {
      active = false;
      unsubscribe();
    };
  }, [isDeprecatedHost]);

  const refreshPortalOverview = useCallback(async () => {
    const data = await fetchPortalOverview();
    setPortalProgress(data.progress);
    setOfficialEvents(data.officialEvents);
    setPersonalEvents(data.personalEvents);
  }, []);

  useEffect(() => {
    if (!authChecked || isDeprecatedHost) return;
    if (!isTeacher && !studentProfile) return;
    void refreshPortalOverview();
  }, [authChecked, isDeprecatedHost, isTeacher, studentProfile, refreshPortalOverview, portalRefreshTrigger]);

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
      if (view === 'pengaturan' && !isTeacher) return;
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
    [activeSubject, isTeacher]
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

  const handleLogout = useCallback(async () => {
    if (isTeacher) {
      await signOutAdmin();
      setAdminSession({ isAdmin: false, userId: null, email: null });
    }
    clearStudentSession();
    setStudentProfile(null);
    setActiveView('beranda');
  }, [isTeacher]);

  // ── 1. Block deprecated legacy hosts ────────────────────────────────────────
  if (isDeprecatedHost) {
    return (
      <div className="min-h-screen w-full bg-[#F6F7F2] text-[#1F1B16] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#1F1B16]/12 bg-[#FFFFFF] p-7 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F1B16] text-[#F6F7F2]">
            <Globe2 className="h-6 w-6" strokeWidth={1.7} />
          </div>
          <h1 className="text-xl font-semibold">Alamat Lama Dinonaktifkan</h1>
          <p className="text-sm text-[#5A5248] leading-relaxed">
            Portal belajar <strong>AntroGeoPKN10</strong> kini hanya dapat diakses melalui satu alamat resmi baru.
          </p>
          <a
            href={OFFICIAL_URL}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F1B16] px-4 text-sm font-semibold text-[#F6F7F2] hover:bg-[#332D26] transition-colors"
          >
            <span>Buka AntroGeoPKN10 Resmi</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <p className="text-xs text-[#6E655A] break-all">{OFFICIAL_URL}</p>
        </div>
      </div>
    );
  }

  // ── 2. Auth hydration splash ────────────────────────────────────────────────
  if (!authChecked) {
    return (
      <div className="min-h-screen w-full bg-[#F6F7F2] text-[#1F1B16] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] px-5 py-3.5 text-sm text-[#5A5248]">
          <Globe2 className="h-4 w-4 animate-pulse text-[#1F1B16]" />
          <span>Memeriksa sesi AntroGeoPKN10...</span>
        </div>
      </div>
    );
  }

  // ── 3. Mandatory Login Gate (neither Teacher nor Student signed in) ─────────
  if (!isTeacher && !studentProfile) {
    return (
      <PortalLoginGate
        onStudentLoggedIn={(profile) => {
          setStudentProfile(profile);
          setActiveView('beranda');
          setPortalRefreshTrigger((p) => p + 1);
        }}
        onTeacherLoggedIn={(session) => {
          setAdminSession(session);
          setActiveView('beranda');
          setPortalRefreshTrigger((p) => p + 1);
        }}
      />
    );
  }

  const headerMeta = VIEW_META[activeView];
  const dynamicSubtitle =
    activeView === 'video' || activeView === 'kuis' || activeView === 'tugas'
      ? `${SUBJECT_META[activeSubject].name} · ${headerMeta.subtitle}`
      : headerMeta.subtitle;

  const inspectorTab =
    activeSubId === 'teori' || activeSubId === 'data' || activeSubId === 'topik'
      ? activeSubId
      : 'nyata';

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
        isTeacher={isTeacher}
        teacherEmail={adminSession.email}
        onLogout={() => void handleLogout()}
      />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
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

            {isTeacher ? (
              <button
                type="button"
                onClick={() => handleSelectRoute('pengaturan')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  activeView === 'pengaturan'
                    ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F6F7F2]'
                    : 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#ECEEE8]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pengaturan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectRoute('profil')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#ECEEE8] transition-colors cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline max-w-[130px] truncate">
                  {studentProfile?.fullName ?? 'Profil'}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Active View Area with Lazy-Load Suspense */}
        <main className="flex-1 min-h-0 lg:overflow-hidden pb-20 md:pb-0">
          <Suspense fallback={<ViewLoadingFallback />}>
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
                onOpenProfile={() => handleSelectRoute(isTeacher ? 'pengaturan' : 'profil')}
                onAddPersonalEvent={handleAddPersonalEvent}
                onDeletePersonalEvent={handleDeletePersonalEvent}
              />
            )}

            {activeView === 'profil' && !isTeacher && (
              <StudentProfileView
                studentProfile={studentProfile}
                onAuthChange={(profile) => {
                  setStudentProfile(profile);
                  setPortalRefreshTrigger((prev) => prev + 1);
                }}
              />
            )}

            {activeView === 'pengaturan' && isTeacher && (
              <TeacherDashboardView
                embedded
                adminSession={adminSession}
                onSessionChanged={(next) => {
                  setAdminSession(next);
                  if (!next.isAdmin) setActiveView('beranda');
                }}
                onBackToAtlas={() => {
                  setActiveView('beranda');
                  setPortalRefreshTrigger((prev) => prev + 1);
                }}
                onPortalUpdated={() => setPortalRefreshTrigger((prev) => prev + 1)}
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
                    onOpenAdminPanel={isTeacher ? () => handleSelectRoute('pengaturan') : undefined}
                  />
                </div>
              </div>
            )}
          </Suspense>
        </main>
      </div>

      {/* Exact 5-Tab Mobile Bottom Navigation */}
      <nav
        aria-label={isTeacher ? 'Navigasi bawah guru' : 'Navigasi bawah siswa'}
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
                  activeView !== 'profil' &&
                  activeView !== 'pengaturan'),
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
            isTeacher
              ? {
                  key: 'pengaturan',
                  label: 'Pengaturan',
                  Icon: SlidersHorizontal,
                  active: activeView === 'pengaturan',
                  onClick: () => handleSelectRoute('pengaturan'),
                }
              : {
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
