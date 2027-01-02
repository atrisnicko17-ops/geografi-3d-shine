import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Globe2,
  Home,
  Lock,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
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
import { ForceChangePinModal } from './components/auth/ForceChangePinModal';
import { PortalHomeView } from './components/views/PortalHomeView';
import { HornbillCursorFollower } from './components/ui/HornbillCursorFollower';
import { OfflineBanner } from './components/ui/OfflineBanner';
import { GlobalSearchModal } from './components/ui/GlobalSearchModal';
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
  createStudentCalendarEvent,
  deleteStudentCalendarEvent,
  fetchPortalOverview,
  fetchStudentMe,
  logoutStudent,
  reportStudentActivity,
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
const SocialInstitutionsView = lazy(() =>
  import('./components/views/SocialInstitutionsView').then((m) => ({
    default: m.SocialInstitutionsView,
  }))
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

const VIEW_TITLES: Record<AppViewId, string> = {
  beranda: 'Beranda',
  jadwal: 'Jadwal',
  kalender: 'Kalender',
  profil: 'Profil',
  pengaturan: 'Pengaturan Portal',
  overview: 'Bumi Utuh 3D',
  litosfer: 'Bab 4 · Litosfer',
  atmosfer: 'Bab 5 · Atmosfer',
  hidrosfer: 'Bab 6 · Hidrosfer',
  video: 'Video Pembelajaran',
  sejarah: 'Sejarah & Fakta',
  regulasi: 'Lembaga RI',
  referensi: 'Referensi',
  kuis: 'Kuis',
  tugas: 'Blok Tes',
  'ant-eksplorasi': 'Materi Antropologi',
  'ant-sejarah': 'Sejarah & Fakta',
  'ant-regulasi': 'Lembaga RI',
  'ant-referensi': 'Referensi',
  'pkn-eksplorasi': 'Materi Pendidikan Pancasila',
  'pkn-sejarah': 'Sejarah & Fakta',
  'pkn-regulasi': 'Lembaga RI',
  'pkn-referensi': 'Referensi',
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

const TRACKABLE_MATERIAL_META: Partial<Record<AppViewId, { subjectId: SubjectId; title: string }>> = {
  litosfer: { subjectId: 'geografi', title: 'Geografi · Bab 4 Litosfer' },
  atmosfer: { subjectId: 'geografi', title: 'Geografi · Bab 5 Atmosfer' },
  hidrosfer: { subjectId: 'geografi', title: 'Geografi · Bab 6 Hidrosfer' },
  sejarah: { subjectId: 'geografi', title: 'Geografi · Sejarah & Fakta' },
  'ant-eksplorasi': { subjectId: 'antropologi', title: 'Antropologi · Bab 2 & 3' },
  'ant-sejarah': { subjectId: 'antropologi', title: 'Antropologi · Sejarah & Fakta' },
  'pkn-eksplorasi': { subjectId: 'pkn', title: 'PKN · Bab 3 & 4' },
  'pkn-sejarah': { subjectId: 'pkn', title: 'PKN · Sejarah & Fakta' },
};

const GLOBAL_VIEWS = new Set<AppViewId>([
  'beranda',
  'jadwal',
  'kalender',
  'profil',
  'pengaturan',
]);

const VALID_VIEWS = new Set<AppViewId>(Object.keys(VIEW_TITLES) as AppViewId[]);
const VALID_SUBJECTS = new Set<SubjectId>(['geografi', 'antropologi', 'pkn']);

function getDefaultSubId(view: AppViewId, subject: SubjectId): string {
  if (view === 'litosfer' || view === 'atmosfer' || view === 'hidrosfer') return 'nyata';
  if (view === 'video') return DEFAULT_VIDEO_ID[subject];
  if (view === 'sejarah') return 'timeline';
  if (view === 'regulasi') return 'struktur';
  if (view === 'referensi') return 'terpadu';
  if (view === 'kuis') return DEFAULT_QUIZ_SPHERE[subject];
  if (view === 'tugas') return subject;
  return 'nyata';
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function inferSubjectForView(view: AppViewId, fallback: SubjectId): SubjectId {
  if (view.startsWith('ant-')) return 'antropologi';
  if (view.startsWith('pkn-')) return 'pkn';
  if (
    view === 'overview' ||
    view === 'litosfer' ||
    view === 'atmosfer' ||
    view === 'hidrosfer' ||
    view === 'sejarah' ||
    view === 'regulasi' ||
    view === 'referensi'
  ) {
    return 'geografi';
  }
  return fallback;
}

function parseHashRoute(
  rawHash: string,
  fallbackSubject: SubjectId = 'geografi'
): { view: AppViewId; subject: SubjectId; subId: string } | null {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;
  const parts = cleaned.split('/').map(safeDecodeSegment);

  if (parts.length === 1 && VALID_VIEWS.has(parts[0] as AppViewId)) {
    const view = parts[0] as AppViewId;
    const subject = inferSubjectForView(view, fallbackSubject);
    return { view, subject, subId: getDefaultSubId(view, subject) };
  }

  if (
    parts.length >= 2 &&
    VALID_SUBJECTS.has(parts[0] as SubjectId) &&
    VALID_VIEWS.has(parts[1] as AppViewId)
  ) {
    const view = parts[1] as AppViewId;
    const subject = inferSubjectForView(view, parts[0] as SubjectId);
    const subId = parts[2] || getDefaultSubId(view, subject);
    return { view, subject, subId };
  }

  return null;
}

function buildHashRoute(view: AppViewId, subject: SubjectId, subId: string): string {
  if (GLOBAL_VIEWS.has(view)) {
    return `#${view}`;
  }
  const defaultSub = getDefaultSubId(view, subject);
  if (subId && subId !== defaultSub) {
    return `#${subject}/${view}/${encodeURIComponent(subId)}`;
  }
  return `#${subject}/${view}`;
}

const ViewLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Memuat konten halaman"
    className="h-full w-full p-4 sm:p-6 space-y-4 animate-pulse"
  >
    <div className="h-7 w-48 rounded-lg bg-[var(--ui-surface-muted)]" />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="h-32 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)]" />
      <div className="h-32 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)]" />
      <div className="h-32 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)]" />
    </div>
    <div className="h-56 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)]" />
    <span className="sr-only">Memuat...</span>
  </div>
);

export default function App() {
  const isDeprecatedHost =
    typeof window !== 'undefined' && DEPRECATED_HOSTS.has(window.location.hostname);

  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return parseHashRoute(window.location.hash);
  }, []);

  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<AppViewId>(initialRoute?.view ?? 'beranda');
  const [activeSubId, setActiveSubId] = useState<string>(initialRoute?.subId ?? 'nyata');
  const [activeSubject, setActiveSubject] = useState<SubjectId>(initialRoute?.subject ?? 'geografi');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('antrogeopkn10_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    try {
      window.localStorage.setItem('antrogeopkn10_theme', themeMode);
    } catch {
      // ignore storage quota errors
    }
  }, [themeMode]);

  const [selectedLayerBySphere, setSelectedLayerBySphere] = useState<
    Record<Exclude<SphereId, 'overview'>, string>
  >({
    litosfer: LITOSFER_MODULE.layers[0]?.id ?? '',
    atmosfer: ATMOSFER_MODULE.layers[0]?.id ?? '',
    hidrosfer: HIDROSFER_MODULE.layers[0]?.id ?? '',
  });

  const [adminSession, setAdminSession] = useState<AdminSessionInfo>({
    isAdmin: false,
    userId: null,
    email: null,
  });

  const [studentProfile, setStudentProfile] = useState<StudentAccountProfile | null>(null);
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

  const materialSentPctRef = useRef<Record<string, number>>({});
  const lastSyncedHashRef = useRef<string>('');
  const activeSubjectRef = useRef<SubjectId>(activeSubject);
  activeSubjectRef.current = activeSubject;
  const isTeacher = adminSession.isAdmin;

  // Hydrate both teacher & student sessions from HttpOnly cookie / API
  useEffect(() => {
    if (isDeprecatedHost) return;
    let active = true;
    const unsubscribe = watchAdminAuthState((next) => {
      if (active) setAdminSession(next);
    });
    const hydrate = async () => {
      const [adm, stu] = await Promise.all([getCurrentAdminSession(), fetchStudentMe()]);
      if (!active) return;
      setAdminSession(adm);
      setStudentProfile(stu?.profile ?? null);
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

  // Report material open progress (30%) for students
  useEffect(() => {
    if (!studentProfile || isTeacher || studentProfile.mustChangePin) return;
    const info = TRACKABLE_MATERIAL_META[activeView];
    if (!info) return;
    const prev = materialSentPctRef.current[activeView] ?? 0;
    if (prev >= 30) return;
    materialSentPctRef.current[activeView] = 30;
    void reportStudentActivity({
      subjectId: info.subjectId,
      activityType: 'material',
      itemId: activeView,
      itemTitle: info.title,
      progressPct: 30,
      readSections: 1,
      totalSections: 3,
    });
  }, [activeView, isTeacher, studentProfile]);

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
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Guard restricted routes when auth resolves
  useEffect(() => {
    if (!authChecked) return;
    if (activeView === 'pengaturan' && !isTeacher) {
      setActiveView('beranda');
    } else if (activeView === 'profil' && isTeacher) {
      setActiveView('pengaturan');
    }
  }, [activeView, authChecked, isTeacher]);

  // Sync active route to URL hash for clean browser/mobile Back navigation
  useEffect(() => {
    if (!authChecked || isDeprecatedHost) return;
    if (!isTeacher && !studentProfile) return;
    if (!isTeacher && studentProfile?.mustChangePin) return;
    const nextHash = buildHashRoute(activeView, activeSubject, activeSubId);
    if (window.location.hash !== nextHash) {
      lastSyncedHashRef.current = nextHash;
      window.location.hash = nextHash;
    }
  }, [activeView, activeSubject, activeSubId, authChecked, isDeprecatedHost, isTeacher, studentProfile]);

  // Listen to browser/mobile Back & Forward hash changes
  useEffect(() => {
    const handleHashChange = () => {
      if (!authChecked || isDeprecatedHost) return;
      if (!isTeacher && (!studentProfile || studentProfile.mustChangePin)) return;
      const rawHash = window.location.hash;
      if (rawHash && rawHash === lastSyncedHashRef.current) {
        lastSyncedHashRef.current = '';
        return;
      }
      const parsed = parseHashRoute(rawHash, activeSubjectRef.current);
      if (!parsed) {
        setActiveView('beranda');
        if (window.location.hash !== '#beranda') {
          lastSyncedHashRef.current = '#beranda';
          window.history.replaceState(null, '', '#beranda');
        }
        return;
      }
      if (parsed.view === 'pengaturan' && !isTeacher) {
        setActiveView('beranda');
        if (window.location.hash !== '#beranda') {
          lastSyncedHashRef.current = '#beranda';
          window.history.replaceState(null, '', '#beranda');
        }
        return;
      }
      if (parsed.view === 'profil' && isTeacher) {
        setActiveView('pengaturan');
        if (window.location.hash !== '#pengaturan') {
          lastSyncedHashRef.current = '#pengaturan';
          window.history.replaceState(null, '', '#pengaturan');
        }
        return;
      }
      if (!GLOBAL_VIEWS.has(parsed.view)) {
        setActiveSubject(parsed.subject);
      }
      setActiveView(parsed.view);
      setActiveSubId(parsed.subId);
      setMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [authChecked, isDeprecatedHost, isTeacher, studentProfile]);

  const handleSelectRoute = useCallback(
    (view: AppViewId, subId?: string, subject?: SubjectId) => {
      if (view === 'pengaturan' && !isTeacher) return;
      if (view === 'profil' && isTeacher) {
        setActiveView('pengaturan');
        return;
      }
      const resolvedSubject: SubjectId = inferSubjectForView(view, subject ?? activeSubject);
      setActiveView(view);
      if (!GLOBAL_VIEWS.has(view) || subject) {
        setActiveSubject(resolvedSubject);
      }

      if (subId) {
        setActiveSubId(subId);
        return;
      }
      setActiveSubId(getDefaultSubId(view, resolvedSubject));
    },
    [activeSubject, isTeacher]
  );

  const handleOpenSubjectMaterial = useCallback((subjectId: SubjectId) => {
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
    } else {
      await logoutStudent();
    }
    materialSentPctRef.current = {};
    setStudentProfile(null);
    setActiveView('beranda');
  }, [isTeacher]);

  const handleMainScrollCapture = useCallback(
    (e: React.UIEvent<HTMLElement>) => {
      if (!studentProfile || isTeacher || studentProfile.mustChangePin) return;
      const info = TRACKABLE_MATERIAL_META[activeView];
      if (!info) return;
      const el = e.target as HTMLElement | null;
      if (!el || el.scrollHeight <= el.clientHeight + 40) return;
      const ratio = (el.scrollTop + el.clientHeight) / el.scrollHeight;
      const nextPct = ratio >= 0.85 ? 100 : ratio >= 0.5 ? 70 : 30;
      const prev = materialSentPctRef.current[activeView] ?? 0;
      if (nextPct <= prev) return;
      materialSentPctRef.current[activeView] = nextPct;
      void reportStudentActivity({
        subjectId: info.subjectId,
        activityType: 'material',
        itemId: activeView,
        itemTitle: info.title,
        progressPct: nextPct,
        readSections: nextPct === 100 ? 3 : 2,
        totalSections: 3,
      });
    },
    [activeView, isTeacher, studentProfile]
  );

  // ── 1. Deprecated Legacy Host Block ─────────────────────────────────────────
  if (isDeprecatedHost) {
    return (
      <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center space-y-4">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white">
            <Globe2 className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h1 className="text-lg font-semibold">Alamat lama dinonaktifkan</h1>
          <a
            href={OFFICIAL_URL}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#111827] px-4 text-sm font-medium text-white hover:bg-[#1F2937]"
          >
            <span>Buka AntroGeoPKN10</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <p className="text-xs text-[#6B7280] break-all">{OFFICIAL_URL}</p>
        </div>
      </div>
    );
  }

  // ── 2. Auth Hydration Splash ────────────────────────────────────────────────
  if (!authChecked) {
    return (
      <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex items-center justify-center p-6">
        <div className="rounded-xl border border-[#E4E7EC] bg-white px-4 py-3 text-xs font-medium text-[#6B7280]">
          Memuat AntroGeoPKN10...
        </div>
      </div>
    );
  }

  // ── 3. Mandatory Login Gate ─────────────────────────────────────────────────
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

  // ── 4. Mandatory First-Login PIN Change ─────────────────────────────────────
  if (!isTeacher && studentProfile?.mustChangePin) {
    return (
      <ForceChangePinModal
        studentProfile={studentProfile}
        onPinUpdated={() => setStudentProfile({ ...studentProfile, mustChangePin: false })}
        onLogout={() => void handleLogout()}
      />
    );
  }

  const isSubjectView =
    activeView !== 'beranda' &&
    activeView !== 'jadwal' &&
    activeView !== 'kalender' &&
    activeView !== 'profil' &&
    activeView !== 'pengaturan';
  const activeSubjectMeta = SUBJECT_META[activeSubject];

  const inspectorTab =
    activeSubId === 'teori' || activeSubId === 'data' || activeSubId === 'topik'
      ? activeSubId
      : 'nyata';

  return (
    <div
      data-subject={isSubjectView ? activeSubject : 'portal'}
      className="min-h-screen lg:h-screen w-full text-[#111827] flex bg-[#F7F8FA]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-[#111827] focus:px-4 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <HornbillCursorFollower />
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectRoute={handleSelectRoute}
      />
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

      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        {/* Clean Header with subtle 3px subject identity accent bar */}
        <header
          style={isSubjectView ? { borderBottomColor: activeSubjectMeta.accent, borderBottomWidth: 2 } : undefined}
          className="no-print sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E4E7EC] bg-white px-4 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white text-[#111827] hover:bg-[#F7F8FA] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {isSubjectView && (
                <span
                  className="hidden sm:inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium shrink-0"
                  style={{
                    backgroundColor: activeSubjectMeta.softBg,
                    color: activeSubjectMeta.ink,
                  }}
                >
                  {activeSubjectMeta.shortName}
                </span>
              )}
              <h1 className="truncate text-[15px] font-semibold text-[#111827]">
                {VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari materi, glosarium, kuis, video, atau referensi (Ctrl+K)"
              title="Pencarian Cepat (Ctrl+K)"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden md:inline">Cari</span>
              <kbd className="hidden lg:inline-flex items-center rounded border border-[#E4E7EC] bg-[#F1F3F6] px-1.5 py-0.5 font-mono text-[11px] text-[#6B7280]">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setThemeMode((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={
                themeMode === 'dark'
                  ? 'Ganti ke mode terang redup'
                  : 'Ganti ke mode gelap nyaman di mata'
              }
              title={themeMode === 'dark' ? 'Mode Terang Redup' : 'Mode Gelap Nyaman'}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827] cursor-pointer"
            >
              {themeMode === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {!isTeacher && (
              <button
                type="button"
                onClick={() => handleSelectRoute('tugas', activeSubject, activeSubject)}
                className={`hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  portalLiveBadge.hasAccessibleTask
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {portalLiveBadge.hasAccessibleTask ? (
                  <Unlock className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                <span>
                  {portalLiveBadge.hasAccessibleTask
                    ? `Blok Tes (${portalLiveBadge.openAssignmentsCount})`
                    : 'Blok Tes terkunci'}
                </span>
              </button>
            )}

            {isTeacher ? (
              <button
                type="button"
                onClick={() => handleSelectRoute('pengaturan')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeView === 'pengaturan'
                    ? 'border-[#111827] bg-[#111827] text-white'
                    : 'border-[#E4E7EC] bg-white text-[#111827] hover:bg-[#F7F8FA]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pengaturan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectRoute('profil')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
              >
                {studentProfile?.photoDataUrl ? (
                  <img
                    src={studentProfile.photoDataUrl}
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 rounded object-cover"
                  />
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {studentProfile?.fullName ?? 'Profil'}
                </span>
              </button>
            )}
          </div>
        </header>

        <OfflineBanner />

        <main
          id="main-content"
          tabIndex={-1}
          onScrollCapture={handleMainScrollCapture}
          className="flex-1 min-h-0 lg:overflow-hidden pb-20 md:pb-0 focus:outline-none"
        >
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
                onOpenSubject={handleOpenSubjectMaterial}
                onOpenProfile={() => handleSelectRoute(isTeacher ? 'pengaturan' : 'profil')}
                onJumpToRoute={handleSelectRoute}
                onOpenQuiz={(subjectId, sphere) =>
                  handleSelectRoute('kuis', sphere ?? DEFAULT_QUIZ_SPHERE[subjectId], subjectId)
                }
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
              <SocialInstitutionsView subjectId="antropologi" />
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
              <SocialInstitutionsView subjectId="pkn" />
            )}
            {activeView === 'pkn-referensi' && (
              <SubjectExplorerView subjectId="pkn" section="referensi" />
            )}

            {activeView === 'video' && (
              <VideoLearningView
                subjectId={activeSubject}
                initialVideoId={activeSubId as VideoId}
                trackActivity={!isTeacher}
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
                <StudentTaskSection
                  activeSphere={activeSphere}
                  subjectId={activeSubject}
                  studentProfile={studentProfile}
                  refreshTrigger={portalRefreshTrigger}
                  onJumpToSphere={handleSelectSphere}
                  onJumpToSubjectMaterial={handleOpenSubjectMaterial}
                  onPortalStatusChange={setPortalLiveBadge}
                  onOpenAdminPanel={isTeacher ? () => handleSelectRoute('pengaturan') : undefined}
                />
              </div>
            )}
          </Suspense>
        </main>
      </div>

      {/* Exact 5-Tab Mobile Bottom Navigation */}
      <nav
        aria-label={isTeacher ? 'Navigasi bawah guru' : 'Navigasi bawah siswa'}
        className="no-print fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[#E4E7EC] bg-white md:hidden pb-[env(safe-area-inset-bottom)]"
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
              active: mobileMenuOpen || isSubjectView,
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
                tab.active ? 'text-[#111827]' : 'text-[#6B7280]'
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-md ${
                  tab.active ? 'bg-[#F1F3F6]' : ''
                }`}
              >
                <TabIcon className="h-[18px] w-[18px]" strokeWidth={tab.active ? 2 : 1.6} />
              </span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
