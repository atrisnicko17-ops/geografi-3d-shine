import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gamepad2,
  Lock,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useToast } from '../ui/ToastProvider';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import {
  SUBJECT_META,
  type CalendarCategory,
  type CalendarEventItem,
  type LearningProgressItem,
  type StudentAccountProfile,
  type StudentActivityRow,
  type StudentQuizHistoryItem,
  type SubjectId,
} from '../../types/portal';
import { CLASS_X_NAME, CLASS_X_TIMETABLE } from '../../data/classScheduleData';
import {
  CALENDAR_MONTH_THEMES,
  INDONESIA_HOLIDAYS_2027,
  type CalendarPatternKind,
  type IndonesiaHoliday2027,
} from '../../data/calendarThemesData';
import { fetchStudentMe } from '../../services/portalService';
import {
  getAllQuizGames,
  getSubjectFromSphereCategory,
  SPHERE_QUIZ_META,
  type QuizGameItem,
  type SphereQuizCategory,
} from '../../data/quizGamesData';
import type { AppViewId } from '../layout/ObservatorySidebar';

export interface PortalHomeViewProps {
  mode?: 'beranda' | 'jadwal' | 'kalender';
  progress: LearningProgressItem[];
  officialEvents: CalendarEventItem[];
  personalEvents: CalendarEventItem[];
  studentProfile: StudentAccountProfile | null;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenProfile: () => void;
  onJumpToRoute?: (view: AppViewId, subId?: string, subject?: SubjectId) => void;
  onOpenQuiz?: (subjectId: SubjectId, sphere?: SphereQuizCategory) => void;
  onAddPersonalEvent: (payload: {
    subjectId: 'all' | SubjectId;
    title: string;
    category: CalendarCategory;
    eventDate: string;
    eventTime?: string;
    description?: string;
  }) => Promise<void>;
  onDeletePersonalEvent: (id: string) => Promise<void>;
}

const CAT_META: Record<
  CalendarCategory,
  { label: string; dot: string; bg: string; text: string; border: string }
> = {
  blok_tes: { label: 'Blok Tes', dot: '#DC2626', bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' },
  tugas: { label: 'Tugas', dot: '#D97706', bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
  ujian: { label: 'Ujian', dot: '#0F766E', bg: '#F0FDFA', text: '#115E59', border: '#99F6E4' },
  agenda: { label: 'Agenda', dot: '#4B5563', bg: '#F1F3F6', text: '#374151', border: '#E4E7EC' },
};

const STATUS_BADGE: Record<
  LearningProgressItem['status'],
  { label: string; bg: string; text: string; border: string }
> = {
  COMPLETED: { label: 'Selesai', bg: '#ECFDF5', text: '#166534', border: '#BBF7D0' },
  IN_PROGRESS: { label: 'Berjalan', bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
  NOT_STARTED: { label: 'Terjadwal', bg: '#F1F3F6', text: '#4B5563', border: '#E4E7EC' },
};

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const FULL_DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const SUBJECT_SHOWCASE_VISUALS: Record<
  SubjectId,
  { imageUrl: string; imageAlt: string; accentHex: string; badgeText: string }
> = {
  geografi: {
    imageUrl: '/assets/videos/cover-litosfer.webp',
    imageAlt: 'Visual geosfer Litosfer, Atmosfer, dan Hidrosfer untuk Geografi Kelas X',
    accentHex: '#0D6E6E',
    badgeText: 'Observatorium Geosfer 3D',
  },
  antropologi: {
    imageUrl: '/assets/budaya/noken-papua.webp',
    imageAlt: 'Noken Papua warisan budaya takbenda UNESCO untuk Antropologi Kelas X',
    accentHex: '#A65310',
    badgeText: 'Galeri Budaya & Struktur Sosial',
  },
  pkn: {
    imageUrl: '/assets/pkn/garuda-pancasila.webp',
    imageAlt: 'Kompleks Gedung MPR/DPR RI untuk Pendidikan Pancasila Kelas X',
    accentHex: '#A81C33',
    badgeText: 'Konstitusi & Bhinneka Nusantara',
  },
};

function formatTodayDateId(date: Date): string {
  const dayName = FULL_DAY_NAMES[date.getDay()] ?? '';
  const monthName = MONTH_NAMES[date.getMonth()] ?? '';
  return `${dayName}, ${date.getDate()} ${monthName} ${date.getFullYear()}`;
}

function toIsoDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

function renderCalendarPattern(kind: CalendarPatternKind, strokeHex: string) {
  switch (kind) {
    case 'contours':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.4">
            <path d="M-20 60 Q 90 15, 190 70 T 350 55" />
            <path d="M-20 110 Q 100 65, 200 120 T 350 105" />
            <path d="M-20 190 Q 80 140, 185 200 T 350 185" />
            <path d="M-20 270 Q 110 220, 210 280 T 350 265" />
            <path d="M-20 350 Q 90 305, 195 360 T 350 345" />
          </g>
        </svg>
      );
    case 'woven':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.2">
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={`d1-${i}`} d={`M${i * 40 - 120} 0 L${i * 40 + 180} 420`} />
            ))}
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={`d2-${i}`} d={`M${i * 40 + 180} 0 L${i * 40 - 120} 420`} />
            ))}
          </g>
        </svg>
      );
    case 'waves':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.4">
            {[50, 110, 170, 230, 290, 350, 400].map((y) => (
              <path
                key={y}
                d={`M-10 ${y} Q 40 ${y - 18}, 90 ${y} T 190 ${y} T 290 ${y} T 360 ${y}`}
              />
            ))}
          </g>
        </svg>
      );
    case 'stars':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.3">
            {[
              [48, 56],
              [260, 74],
              [140, 150],
              [275, 220],
              [62, 260],
              [190, 330],
              [84, 380],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx} ${cy})`}>
                <path d="M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z" />
              </g>
            ))}
          </g>
        </svg>
      );
    case 'leaves':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.3">
            {[
              [55, 65, -20],
              [255, 110, 25],
              [70, 220, 18],
              [250, 285, -24],
              [145, 365, 10],
            ].map(([x, y, rot], idx) => (
              <g key={idx} transform={`translate(${x} ${y}) rotate(${rot})`}>
                <path d="M0 -24 C16 -12, 16 12, 0 24 C-16 12, -16 -12, 0 -24 Z" />
                <path d="M0 -22 L0 22" />
              </g>
            ))}
          </g>
        </svg>
      );
    case 'heritage':
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 420"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={strokeHex} strokeWidth="1.2">
            {[60, 180, 300].map((cy) =>
              [60, 160, 260].map((cx) => (
                <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`}>
                  <polygon points="0,-24 24,0 0,24 -24,0" />
                  <circle r="7" />
                </g>
              ))
            )}
          </g>
        </svg>
      );
  }
}

function formatDateId(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const [, m, d] = parts;
  return `${d} ${(MONTH_NAMES[(m || 1) - 1] ?? '').slice(0, 3)}`;
}

function buildCalendarCells(year: number, monthIdx: number): Array<string | null> {
  const firstDay = new Date(year, monthIdx, 1).getDay(); // 0=Sun..6=Sat
  const offset = (firstDay + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const cells: Array<string | null> = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const mm = String(monthIdx + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${year}-${mm}-${dd}`);
  }
  return cells;
}

export const PortalHomeView: React.FC<PortalHomeViewProps> = ({
  mode = 'beranda',
  progress,
  officialEvents,
  personalEvents,
  studentProfile,
  onOpenSubject,
  onOpenProfile,
  onJumpToRoute,
  onOpenQuiz,
  onAddPersonalEvent,
  onDeletePersonalEvent,
}) => {
  const { showToast } = useToast();
  const [activityHistory, setActivityHistory] = useState<StudentActivityRow[]>([]);
  const [quizHistory, setQuizHistory] = useState<StudentQuizHistoryItem[]>([]);
  const [studentDashLoading, setStudentDashLoading] = useState<boolean>(false);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState<CalendarEventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<boolean>(false);

  const totalQuizCount = useMemo(() => getAllQuizGames().length, []);

  // Fetch student activity & quiz history once when student is logged in on beranda
  useEffect(() => {
    if (!studentProfile || mode !== 'beranda') return;
    let active = true;
    setStudentDashLoading(true);
    void fetchStudentMe()
      .then((res) => {
        if (!active || !res) return;
        setActivityHistory(res.activityHistory ?? []);
        setQuizHistory(res.quizHistory ?? []);
      })
      .finally(() => {
        if (active) setStudentDashLoading(false);
      });
    return () => {
      active = false;
    };
  }, [studentProfile?.nisn, mode]);

  const latestActivity = useMemo<StudentActivityRow | null>(() => {
    if (activityHistory.length === 0) return null;
    return [...activityHistory].sort((a, b) =>
      (b.last_seen_at || '').localeCompare(a.last_seen_at || '')
    )[0] ?? null;
  }, [activityHistory]);

  const unplayedQuizzes = useMemo<Array<{ game: QuizGameItem; subjectId: SubjectId }>>(() => {
    const playedIds = new Set(quizHistory.map((q) => q.game_id));
    const allUnplayed = getAllQuizGames()
      .filter((g) => !playedIds.has(g.id))
      .map((game) => ({ game, subjectId: getSubjectFromSphereCategory(game.sphere) }));

    // Balance up to 3 unplayed quizzes across Geografi, Antropologi, PKN first
    const picked: Array<{ game: QuizGameItem; subjectId: SubjectId }> = [];
    const pickedIds = new Set<string>();
    const subjectOrder: SubjectId[] = ['geografi', 'antropologi', 'pkn'];

    for (const sid of subjectOrder) {
      const match = allUnplayed.find((item) => item.subjectId === sid && !pickedIds.has(item.game.id));
      if (match) {
        picked.push(match);
        pickedIds.add(match.game.id);
      }
    }
    for (const item of allUnplayed) {
      if (picked.length >= 3) break;
      if (!pickedIds.has(item.game.id)) {
        picked.push(item);
        pickedIds.add(item.game.id);
      }
    }
    return picked.slice(0, 3);
  }, [quizHistory]);

  const handleResumeActivity = (row: StudentActivityRow) => {
    if (!onJumpToRoute) {
      onOpenSubject(row.subject_id);
      return;
    }
    if (row.activity_type === 'video') {
      onJumpToRoute('video', row.item_id, row.subject_id);
      return;
    }
    const validMaterialViews = new Set<AppViewId>([
      'litosfer',
      'atmosfer',
      'hidrosfer',
      'sejarah',
      'ant-eksplorasi',
      'ant-sejarah',
      'pkn-eksplorasi',
      'pkn-sejarah',
    ]);
    if (validMaterialViews.has(row.item_id as AppViewId)) {
      onJumpToRoute(row.item_id as AppViewId, undefined, row.subject_id);
    } else {
      onOpenSubject(row.subject_id);
    }
  };
  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<'all' | SubjectId>('all');
  const [newCategory, setNewCategory] = useState<CalendarCategory>('agenda');
  const [newDate, setNewDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });
  const [newTime, setNewTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [liveSubjectFilter, setLiveSubjectFilter] = useState<'all' | SubjectId>('all');
  const [liveQuery, setLiveQuery] = useState('');

  const allEvents = useMemo<CalendarEventItem[]>(
    () =>
      [...officialEvents, ...personalEvents].sort((a, b) =>
        `${a.event_date} ${a.event_time}`.localeCompare(`${b.event_date} ${b.event_time}`)
      ),
    [officialEvents, personalEvents]
  );

  const holidaysByDate = useMemo(() => {
    const map = new Map<string, IndonesiaHoliday2027[]>();
    for (const h of INDONESIA_HOLIDAYS_2027) {
      const list = map.get(h.date) ?? [];
      list.push(h);
      map.set(h.date, list);
    }
    return map;
  }, []);

  const currentMonthHolidays = useMemo(() => {
    const prefix = `${calCursor.year}-${String(calCursor.month + 1).padStart(2, '0')}-`;
    return INDONESIA_HOLIDAYS_2027.filter((h) => h.date.startsWith(prefix)).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [calCursor.year, calCursor.month]);

  const selectedDateHolidays = useMemo(() => {
    if (!selectedDate) return [];
    return holidaysByDate.get(selectedDate) ?? [];
  }, [selectedDate, holidaysByDate]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of allEvents) {
      const list = map.get(ev.event_date) ?? [];
      list.push(ev);
      map.set(ev.event_date, list);
    }
    return map;
  }, [allEvents]);

  const subjectSummaries = useMemo(() => {
    const order: SubjectId[] = ['geografi', 'antropologi', 'pkn'];
    return order.map((sid) => {
      const chapters = progress.filter((p) => p.subject_id === sid);
      const avgPct = chapters.length
        ? Math.round(chapters.reduce((acc, c) => acc + c.progress_pct, 0) / chapters.length)
        : 0;
      const activeNote =
        chapters.find((c) => c.status === 'IN_PROGRESS')?.current_note ||
        chapters[0]?.current_note ||
        '';
      return {
        meta: SUBJECT_META[sid],
        chapters,
        avgPct,
        activeNote,
      };
    });
  }, [progress]);

  const cells = useMemo(
    () => buildCalendarCells(calCursor.year, calCursor.month),
    [calCursor.year, calCursor.month]
  );

  const visibleEvents = useMemo(() => {
    const q = liveQuery.trim().toLowerCase();
    const filtered = allEvents.filter((ev) => {
      if (mode === 'beranda' && liveSubjectFilter !== 'all') {
        if (ev.subject_id !== 'all' && ev.subject_id !== liveSubjectFilter) return false;
      }
      if (mode === 'beranda' && q) {
        const hay = `${ev.title} ${ev.description || ''} ${ev.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (selectedDate) {
      return filtered.filter((e) => e.event_date === selectedDate);
    }
    return filtered.slice(0, 8);
  }, [allEvents, selectedDate, mode, liveSubjectFilter, liveQuery]);

  const filteredSubjectSummaries = useMemo(() => {
    const q = liveQuery.trim().toLowerCase();
    return subjectSummaries.filter(({ meta, chapters, activeNote }) => {
      if (liveSubjectFilter !== 'all' && meta.id !== liveSubjectFilter) return false;
      if (!q) return true;
      const chapterText = chapters.map((c) => `${c.chapter_code} ${c.chapter_title}`).join(' ');
      const hay = `${meta.name} ${meta.shortName} ${meta.tagline} ${chapterText} ${activeNote}`.toLowerCase();
      return hay.includes(q);
    });
  }, [subjectSummaries, liveSubjectFilter, liveQuery]);

  const filteredTimetable = useMemo(() => {
    const q = liveQuery.trim().toLowerCase();
    return CLASS_X_TIMETABLE.filter((slot) => {
      if (liveSubjectFilter !== 'all' && slot.subjectId !== liveSubjectFilter) return false;
      if (!q) return true;
      const hay = `${slot.day} ${slot.subjectLabel} ${slot.timeRangeWit} ${slot.note || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [liveSubjectFilter, liveQuery]);

  const filteredUnplayedQuizzes = useMemo(() => {
    const q = liveQuery.trim().toLowerCase();
    return unplayedQuizzes.filter(({ game, subjectId }) => {
      if (liveSubjectFilter !== 'all' && subjectId !== liveSubjectFilter) return false;
      if (!q) return true;
      const sm = SUBJECT_META[subjectId];
      const sphereLabel = SPHERE_QUIZ_META[game.sphere]?.label ?? '';
      return `${game.title} ${sm.name} ${sm.shortName} ${sphereLabel}`.toLowerCase().includes(q);
    });
  }, [unplayedQuizzes, liveSubjectFilter, liveQuery]);

  const hasLiveFilter = liveSubjectFilter !== 'all' || liveQuery.trim().length > 0;

  const todayInfo = useMemo(() => {
    const now = new Date();
    return {
      isoKey: toIsoDateKey(now),
      formatted: formatTodayDateId(now),
    };
  }, []);

  const nearestUpcomingEvent = useMemo(() => {
    const upcoming = allEvents.filter((ev) => ev.event_date >= todayInfo.isoKey);
    if (upcoming.length === 0) return null;
    const priority = upcoming.find(
      (ev) => ev.category === 'blok_tes' || ev.category === 'ujian' || ev.category === 'tugas'
    );
    return priority ?? upcoming[0];
  }, [allEvents, todayInfo.isoKey]);

  const nearestDaysLeft = useMemo(() => {
    if (!nearestUpcomingEvent) return null;
    const [y, m, d] = nearestUpcomingEvent.event_date.split('-').map(Number);
    const [ty, tm, td] = todayInfo.isoKey.split('-').map(Number);
    if (!y || !m || !d || !ty || !tm || !td) return null;
    const targetMs = Date.UTC(y, m - 1, d);
    const todayMs = Date.UTC(ty, tm - 1, td);
    return Math.round((targetMs - todayMs) / 86400000);
  }, [nearestUpcomingEvent, todayInfo.isoKey]);

  const activeMonthTheme =
    CALENDAR_MONTH_THEMES[calCursor.month] ?? CALENDAR_MONTH_THEMES[0];

  const blockTestCount = officialEvents.filter((e) => e.category === 'blok_tes').length;

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;
    setSaving(true);
    try {
      await onAddPersonalEvent({
        subjectId: newSubject,
        title: newTitle.trim(),
        category: newCategory,
        eventDate: newDate,
        eventTime: newTime.trim(),
      });
      setNewTitle('');
      setNewTime('');
      setShowAddForm(false);
      showToast('Catatan pribadi berhasil disimpan ke kalender.', 'success');
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const msg =
        /failed to fetch|networkerror/i.test(raw)
          ? 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.'
          : raw || 'Gagal menyimpan catatan pribadi.';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeletePersonal = async () => {
    if (!pendingDeleteEvent) return;
    setDeletingEvent(true);
    try {
      await onDeletePersonalEvent(pendingDeleteEvent.id);
      showToast('Catatan pribadi berhasil dihapus.', 'info');
      setPendingDeleteEvent(null);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const msg =
        /failed to fetch|networkerror/i.test(raw)
          ? 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.'
          : raw || 'Gagal menghapus catatan pribadi.';
      showToast(msg, 'error');
    } finally {
      setDeletingEvent(false);
    }
  };

  const renderEventStack = (items: CalendarEventItem[]) => (
    <div className="space-y-2.5">
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E4E7EC] bg-[#F7F8FA] px-3 py-4 text-center text-xs text-[#6B7280]">
          {selectedDate ? 'Tidak ada jadwal pada tanggal ini.' : 'Belum ada jadwal tercatat.'}
        </div>
      ) : (
        items.map((ev) => {
          const cat = CAT_META[ev.category] ?? CAT_META.agenda;
          const isPersonal = Boolean(ev.owner_nisn);
          const subjLabel =
            ev.subject_id === 'all' ? 'Lintas Mapel' : SUBJECT_META[ev.subject_id].shortName;
          const leftBarColor =
            ev.subject_id === 'all' ? cat.dot : SUBJECT_META[ev.subject_id].accent;
          return (
            <div
              key={ev.id}
              style={{ borderLeftColor: leftBarColor }}
              className="rounded-xl border border-[#E4E7EC] border-l-4 bg-[#FFFFFF] p-3 space-y-1.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#6B7280] tabular-nums">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.dot }}
                    />
                    <span>{formatDateId(ev.event_date)}</span>
                    {ev.event_time ? (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="h-3.5 w-3.5" />
                          {ev.event_time}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-[#111827] leading-snug">
                    {ev.title}
                  </p>
                </div>
                {isPersonal ? (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteEvent(ev)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#6B7280] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    aria-label={`Hapus catatan pribadi: ${ev.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
              {ev.description ? (
                <p className="text-xs leading-relaxed text-[#4B5563]">{ev.description}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span
                  className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: cat.bg, color: cat.text, borderColor: cat.border }}
                >
                  {cat.label}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                  {subjLabel}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                  {isPersonal ? 'Pribadi' : 'Resmi Guru'}
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderTimetableCards = (compact = false, slots = CLASS_X_TIMETABLE) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {slots.length === 0 ? (
        <div className="md:col-span-3 rounded-xl border border-dashed border-[#E4E7EC] bg-[#F7F8FA] p-4 text-center text-xs text-[#6B7280]">
          Tidak ada jadwal mingguan yang cocok dengan filter saat ini.
        </div>
      ) : (
        slots.map((slot) => {
          const meta = SUBJECT_META[slot.subjectId];
          return (
            <div
              key={slot.id}
              style={{ borderColor: meta.border }}
              className={`bento-card rounded-xl border bg-white ${compact ? 'p-3.5' : 'p-4'} flex flex-col justify-between gap-3`}
            >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: meta.softBg, color: meta.ink }}
                >
                  {slot.day}
                </span>
                <span className="text-xs font-medium text-[#6B7280] tabular-nums">
                  {slot.periodsLabel} · {slot.totalJp} JP
                </span>
              </div>
              <div>
                <h3 className={`${compact ? 'text-sm' : 'text-base'} font-semibold text-[#111827]`}>
                  {slot.subjectLabel}
                </h3>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#4B5563] tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#6B7280]" />
                  {slot.timeRangeWit}
                </p>
              </div>
              {!compact ? (
                <div className="space-y-1 border-t border-[#F1F3F6] pt-2">
                  {slot.periodDetails.map((pd) => (
                    <div
                      key={`${slot.id}-${pd.label}`}
                      className={`flex items-center justify-between text-xs tabular-nums ${
                        pd.isRecess ? 'text-amber-700 italic' : 'text-[#4B5563]'
                      }`}
                    >
                      <span>{pd.label}</span>
                      <span>{pd.time}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {slot.note && !compact ? (
                <p className="text-xs text-[#6B7280]">{slot.note}</p>
              ) : null}
            </div>
              <button
                type="button"
                onClick={() => onOpenSubject(slot.subjectId)}
                className="inline-flex min-h-[44px] items-center justify-between rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors cursor-pointer"
              >
                <span>Buka {meta.shortName}</span>
                <ArrowRight className="h-3.5 w-3.5" style={{ color: meta.accent }} />
              </button>
            </div>
          );
        })
      )}
    </div>
  );

  const renderCalendarWidget = () => {
    const calStyle = {
      '--cal-body-light': activeMonthTheme.bodyTintLight,
      '--cal-body-dark': activeMonthTheme.bodyTintDark,
      '--cal-cell-light': activeMonthTheme.cellTintLight,
      '--cal-cell-dark': activeMonthTheme.cellTintDark,
      borderColor: `${activeMonthTheme.accentHex}38`,
    } as React.CSSProperties;

    return (
      <div
        style={calStyle}
        className="calendar-full-body relative overflow-hidden rounded-2xl border shadow-xs"
      >
        {/* Subtle Month-Specific Decorative SVG Pattern */}
        {renderCalendarPattern(activeMonthTheme.patternKind, activeMonthTheme.accentHex)}

        {/* Canva-Style Illustrated Monthly Photo Header */}
        <div className="relative z-10 h-40 sm:h-44 w-full overflow-hidden bg-[#111827]">
          <img
            src={activeMonthTheme.imageUrl}
            alt={activeMonthTheme.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-all duration-500"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />

          {/* Floating Top Controls: Month Nav + Add Note */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setCalCursor((c) =>
                    c.month === 0
                      ? { year: c.year - 1, month: 11 }
                      : { year: c.year, month: c.month - 1 }
                  )
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors cursor-pointer"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalCursor((c) =>
                    c.month === 11
                      ? { year: c.year + 1, month: 0 }
                      : { year: c.year, month: c.month + 1 }
                  )
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors cursor-pointer"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {studentProfile ? (
              <button
                type="button"
                onClick={() => setShowAddForm((s) => !s)}
                aria-expanded={showAddForm}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/30 bg-black/45 px-3 text-xs font-semibold text-white backdrop-blur-sm hover:bg-black/65 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Catatan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/30 bg-black/45 px-3 text-xs font-medium text-white backdrop-blur-sm hover:bg-black/65 transition-colors cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Masuk</span>
              </button>
            )}
          </div>

          {/* Bottom Editorial Month Title & Papua/Nusantara Theme Quote */}
          <div className="absolute inset-x-0 bottom-0 p-3.5 text-white space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-white/95 backdrop-blur-xs">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: activeMonthTheme.accentHex }}
              />
              <span>{activeMonthTheme.title}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight leading-none tabular-nums">
              {MONTH_NAMES[calCursor.month].toUpperCase()} {calCursor.year}
            </h3>
            <p className="text-xs italic text-white/90 leading-snug line-clamp-2">
              &ldquo;{activeMonthTheme.quote}&rdquo;
            </p>
          </div>
        </div>

        {/* Full-Body Dynamic Calendar Content */}
        <div className="relative z-10 p-4 space-y-4">
          {/* Add Personal Event Form (Students Only) */}
          {showAddForm && studentProfile ? (
            <form
              onSubmit={(e) => void handleSavePersonal(e)}
              className="rounded-xl border border-[#E4E7EC] bg-white/95 p-3.5 space-y-3"
            >
              <p className="text-xs font-semibold text-[#111827]">
                Tambah jadwal pribadi (hanya terlihat di akun Anda)
              </p>
              <div>
                <label
                  htmlFor="personal-note-title"
                  className="block text-xs font-medium text-[#374151] mb-1"
                >
                  Judul catatan pribadi
                </label>
                <input
                  id="personal-note-title"
                  type="text"
                  required
                  placeholder="Contoh: Belajar kelompok PKN"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs text-[#111827]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="personal-note-date"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Tanggal
                  </label>
                  <input
                    id="personal-note-date"
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="personal-note-time"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Jam (opsional)
                  </label>
                  <input
                    id="personal-note-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#111827]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="personal-note-subject"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Mata pelajaran
                  </label>
                  <select
                    id="personal-note-subject"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as 'all' | SubjectId)}
                    className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#111827]"
                  >
                    <option value="all">Lintas Mapel</option>
                    <option value="geografi">Geografi</option>
                    <option value="antropologi">Antropologi</option>
                    <option value="pkn">PKN</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="personal-note-category"
                    className="block text-xs font-medium text-[#374151] mb-1"
                  >
                    Kategori
                  </label>
                  <select
                    id="personal-note-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CalendarCategory)}
                    className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#111827]"
                  >
                    <option value="agenda">Agenda</option>
                    <option value="tugas">Tugas</option>
                    <option value="ujian">Ujian</option>
                    <option value="blok_tes">Blok Tes</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[44px] rounded-lg px-3.5 text-xs font-medium text-[#4B5563] hover:bg-white cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-lg bg-[#111827] px-4 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          ) : null}

          {/* Month Grid with Weekend Tint, Today Ring, & SKB 2027 Holiday Highlights */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAY_HEADERS.map((dh, idx) => {
              const isWeekend = idx >= 5;
              return (
                <div
                  key={dh}
                  className={`rounded-md py-1 text-xs font-semibold ${
                    isWeekend ? 'text-rose-700' : 'text-[#4B5563]'
                  }`}
                >
                  {dh}
                </div>
              );
            })}
            {cells.map((dateStr, i) => {
              const isWeekend = i % 7 >= 5;
              if (!dateStr) {
                return <div key={`e-${i}`} className="min-h-[44px] rounded-lg" />;
              }
              const dayNum = Number(dateStr.split('-')[2]);
              const dayEvents = eventsByDate.get(dateStr) ?? [];
              const dayHolidays = holidaysByDate.get(dateStr) ?? [];
              const hasLiburNasional = dayHolidays.some((h) => h.kind === 'libur_nasional');
              const hasCutiBersama = dayHolidays.some((h) => h.kind === 'cuti_bersama');
              const isSelected = selectedDate === dateStr;
              const isToday = dateStr === todayInfo.isoKey;

              const cellClass = isSelected
                ? 'bg-[#111827] text-white font-semibold shadow-xs'
                : isToday
                ? 'bg-white font-bold text-[#0D6E6E] ring-2 ring-[#0D6E6E] ring-inset'
                : hasLiburNasional
                ? 'bg-rose-100/90 text-rose-800 font-bold ring-1 ring-rose-300 hover:bg-rose-200/80'
                : hasCutiBersama
                ? 'bg-amber-100/90 text-amber-900 font-semibold ring-1 ring-amber-300 hover:bg-amber-200/80'
                : dayEvents.length > 0
                ? 'bg-white/90 font-semibold text-[#111827] ring-1 ring-[#111827]/12 hover:bg-white'
                : isWeekend
                ? 'bg-white/45 text-rose-700/90 hover:bg-white/80'
                : 'text-[#374151] hover:bg-white/75';

              return (
                <button
                  key={dateStr}
                  type="button"
                  aria-label={`${dayNum} ${MONTH_NAMES[calCursor.month]} ${calCursor.year}${
                    dayHolidays.length > 0 ? ` — ${dayHolidays.map((h) => h.title).join(', ')}` : ''
                  }${dayEvents.length > 0 ? ` (${dayEvents.length} agenda)` : ''}`}
                  aria-pressed={isSelected}
                  title={
                    dayHolidays.length > 0
                      ? dayHolidays.map((h) => h.title).join(' · ')
                      : undefined
                  }
                  onClick={() => setSelectedDate((curr) => (curr === dateStr ? null : dateStr))}
                  className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-lg text-xs tabular-nums transition-colors cursor-pointer ${cellClass}`}
                >
                  <span>{dayNum}</span>
                  {dayEvents.length > 0 || dayHolidays.length > 0 ? (
                    <span className="mt-0.5 flex items-center gap-0.5">
                      {hasLiburNasional ? (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: isSelected ? '#FFFFFF' : '#DC2626' }}
                        />
                      ) : null}
                      {hasCutiBersama ? (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: isSelected ? '#FFFFFF' : '#D97706' }}
                        />
                      ) : null}
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span
                          key={ev.id}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? '#FFFFFF'
                              : (CAT_META[ev.category] ?? CAT_META.agenda).dot,
                          }}
                        />
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Legend + Clear Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111827]/10 pt-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1 font-medium text-rose-700">
                <span className="h-2 w-2 rounded-full bg-rose-600" />
                Libur Nasional
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Cuti Bersama
              </span>
              {(Object.keys(CAT_META) as CalendarCategory[]).map((k) => (
                <span key={k} className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: CAT_META[k].dot }}
                  />
                  {CAT_META[k].label}
                </span>
              ))}
            </div>
            {selectedDate ? (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="min-h-[36px] px-2 text-xs font-semibold text-[#0D6E6E] hover:underline cursor-pointer"
              >
                Semua tanggal
              </button>
            ) : null}
          </div>

          {/* Selected Date SKB 2027 Holiday Banner */}
          {selectedDate && selectedDateHolidays.length > 0 ? (
            <div className="space-y-1.5">
              {selectedDateHolidays.map((h) => (
                <div
                  key={`${h.date}-${h.title}`}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    h.kind === 'libur_nasional'
                      ? 'border-rose-300 bg-rose-50 text-rose-900'
                      : 'border-amber-300 bg-amber-50 text-amber-950'
                  }`}
                >
                  <p className="text-xs font-bold uppercase tracking-wide">
                    {h.kind === 'libur_nasional'
                      ? 'Libur Nasional (SKB 3 Menteri 2027)'
                      : 'Cuti Bersama (SKB 3 Menteri 2027)'}
                  </p>
                  <p className="mt-0.5 font-semibold">{h.title}</p>
                </div>
              ))}
            </div>
          ) : null}

          {/* Monthly SKB 2027 Holidays Section */}
          <div className="border-t border-[#111827]/10 pt-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111827]">
                Libur Nasional &amp; Cuti Bersama (SKB 2027)
              </p>
              <span className="rounded-md bg-white/80 px-2 py-0.5 text-xs font-semibold text-[#4B5563] tabular-nums">
                {currentMonthHolidays.length} hari
              </span>
            </div>
            {currentMonthHolidays.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#111827]/15 bg-white/60 px-3 py-2 text-xs text-[#6B7280]">
                {calCursor.year === 2027
                  ? `Tidak ada hari libur nasional pada ${MONTH_NAMES[calCursor.month]} 2027.`
                  : 'Geser ke tahun 2027 untuk melihat daftar libur resmi SKB 3 Menteri.'}
              </p>
            ) : (
              <div className="space-y-1.5">
                {currentMonthHolidays.map((h) => {
                  const isNat = h.kind === 'libur_nasional';
                  return (
                    <button
                      key={`${h.date}-${h.title}`}
                      type="button"
                      onClick={() =>
                        setSelectedDate((curr) => (curr === h.date ? null : h.date))
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#E4E7EC] bg-white/90 px-3 py-2 text-left flex items-start justify-between gap-2 hover:bg-white transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111827] leading-snug">
                          {h.title}
                        </p>
                        <p className="text-xs text-[#6B7280] tabular-nums">
                          {formatDateId(h.date)} 2027
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${
                          isNat
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isNat ? 'Libur' : 'Cuti'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Stacked Upcoming Events */}
          <div className="border-t border-[#111827]/10 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#111827]">
                {selectedDate ? `Jadwal ${formatDateId(selectedDate)}` : 'Agenda terdekat'}
              </p>
              <CalendarIcon className="h-4 w-4 text-[#6B7280]" />
            </div>
            {renderEventStack(visibleEvents)}
          </div>

          <p className="text-xs text-[#6B7280]">
            Jadwal resmi dikelola Guru · Catatan pribadi tersimpan ke akun siswa.
          </p>
        </div>
      </div>
    );
  };

  const confirmDialogNode = (
    <ConfirmDialog
      open={Boolean(pendingDeleteEvent)}
      title="Hapus catatan pribadi?"
      description={
        pendingDeleteEvent
          ? `Catatan "${pendingDeleteEvent.title}" pada ${formatDateId(pendingDeleteEvent.event_date)} akan dihapus permanen dari kalender akunmu.`
          : ''
      }
      confirmLabel="Ya, hapus"
      cancelLabel="Batal"
      destructive
      loading={deletingEvent}
      onConfirm={() => void handleConfirmDeletePersonal()}
      onCancel={() => {
        if (!deletingEvent) setPendingDeleteEvent(null);
      }}
    />
  );

  // Mobile-dedicated views for 5-tab navigation
  if (mode === 'kalender') {
    return (
      <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 py-5 pb-24">
        <div className="mx-auto max-w-[680px] space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-[#111827]">Kalender Belajar</h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Tanggal resmi Guru tampil ke seluruh kelas; catatan pribadi hanya untuk akun Anda.
            </p>
          </div>
          {renderCalendarWidget()}
        </div>
        {confirmDialogNode}
      </div>
    );
  }

  if (mode === 'jadwal') {
    return (
      <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="mx-auto max-w-[960px] space-y-6">
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold text-[#111827]">
                  Jadwal Pelajaran Kelas {CLASS_X_NAME}
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Khusus mata pelajaran Geografi, Pendidikan Pancasila, dan Antropologi (waktu WIT).
                </p>
              </div>
              <span className="rounded-md border border-[#E4E7EC] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563]">
                3 Mapel · 7 JP / minggu
              </span>
            </div>
            {renderTimetableCards(false)}
          </section>

          <section className="space-y-3 border-t border-[#E4E7EC] pt-5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">Agenda &amp; Tenggat</h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Daftar Blok Tes, tugas, dan persiapan ujian mendatang.
                </p>
              </div>
              <span className="text-xs font-medium text-[#4B5563] tabular-nums">
                {allEvents.length} agenda
              </span>
            </div>
            {renderEventStack(allEvents)}
          </section>
        </div>
        {confirmDialogNode}
      </div>
    );
  }

  // Default: Desktop 3-column portal home (Center summary + Right sticky calendar stack)
  return (
    <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
      <div className="mx-auto max-w-[1380px] grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
        {/* CENTER SUMMARY */}
        <div className="space-y-6 min-w-0">
          {/* Atmospheric Editorial Hero Banner */}
          <header className="editorial-card overflow-hidden rounded-2xl border border-[#E4E7EC] bg-[#FFFFFF]">
            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] items-stretch">
              <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-1 text-xs font-semibold text-[#1A564C]">
                      <CalendarIcon className="h-3.5 w-3.5" />
                      <span>{todayInfo.formatted}</span>
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-[#4B5563]">
                      SMA Shine High School
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">
                    {studentProfile
                      ? `Halo, ${studentProfile.fullName}`
                      : `Portal Guru & Siswa Kelas ${CLASS_X_NAME}`}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                    Semester Genap T.A. 2026/2027 · Eksplorasi 3D Geografi, Galeri Budaya Antropologi, dan Konstitusi Pendidikan Pancasila.
                  </p>
                </div>

                {/* Integrated Compact 3-Metric Strip */}
                <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#E4E7EC]">
                  <div className="rounded-xl bg-[#F7F8FA] px-3 py-2.5 flex items-center gap-2.5">
                    <span className="clay-icon hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0D6E6E]">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B7280]">Mata pelajaran</p>
                      <p className="mt-0.5 text-lg sm:text-xl font-bold text-[#111827] tabular-nums">3</p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F8FA] px-3 py-2.5 flex items-center gap-2.5">
                    <span className="clay-icon hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#A65310]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B7280]">Bab semester</p>
                      <p className="mt-0.5 text-lg sm:text-xl font-bold text-[#111827] tabular-nums">
                        {progress.length || 7}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F8FA] px-3 py-2.5 flex items-center gap-2.5">
                    <span className="clay-icon hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#A81C33]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B7280]">Blok tes</p>
                      <p className="mt-0.5 text-lg sm:text-xl font-bold text-[#111827] tabular-nums">
                        {blockTestCount}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right-Aligned Editorial Visual Frame (SMA Shine Collage) */}
              <div className="relative min-h-[210px] lg:min-h-full overflow-hidden bg-[#111827]">
                <img
                  src="/assets/school/sma-shine-collage.webp"
                  alt="Kolase kegiatan siswa SMA Shine High School Kota Sorong"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                    SMA Shine High School · Kota Sorong
                  </p>
                  <p className="text-xs sm:text-sm font-semibold leading-snug mt-0.5">
                    Kelas {CLASS_X_NAME} · Kurikulum Merdeka Fase E
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Sticky Scroll Live Filter Bar */}
          <div
            role="search"
            aria-label="Filter cepat Beranda"
            className="sticky top-0 z-20 rounded-2xl border border-[#E4E7EC] bg-[#FFFFFF]/95 p-3 shadow-xs backdrop-blur-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Semua', accent: '#1A564C' },
                    { id: 'geografi', label: 'Geografi', accent: '#0D6E6E' },
                    { id: 'antropologi', label: 'Antropologi', accent: '#A65310' },
                    { id: 'pkn', label: 'PKN', accent: '#A81C33' },
                  ] as const
                ).map((pill) => {
                  const isActive = liveSubjectFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setLiveSubjectFilter(pill.id)}
                      aria-pressed={isActive}
                      style={
                        isActive
                          ? { backgroundColor: pill.accent, borderColor: pill.accent }
                          : undefined
                      }
                      className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'text-white shadow-2xs'
                          : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:border-[#111827]/25'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 sm:max-w-[260px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="search"
                  value={liveQuery}
                  onChange={(e) => setLiveQuery(e.target.value)}
                  placeholder="Filter mapel, bab, jadwal, kuis..."
                  aria-label="Cari di Beranda"
                  className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] pl-9 pr-10 text-xs text-[#111827]"
                />
                {hasLiveFilter ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLiveSubjectFilter('all');
                      setLiveQuery('');
                    }}
                    aria-label="Reset filter"
                    className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#E4E7EC] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Modular Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Nearest Upcoming Deadline Highlight Tile */}
            {nearestUpcomingEvent ? (
              <div
                style={{
                  borderColor: (CAT_META[nearestUpcomingEvent.category] ?? CAT_META.agenda).border,
                  backgroundColor: (CAT_META[nearestUpcomingEvent.category] ?? CAT_META.agenda).bg,
                }}
                className="bento-card md:col-span-12 rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="clay-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white"
                    style={{
                      color: (CAT_META[nearestUpcomingEvent.category] ?? CAT_META.agenda).dot,
                    }}
                  >
                    <AlertCircle className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="clay-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: '#FFFFFF',
                          color: (CAT_META[nearestUpcomingEvent.category] ?? CAT_META.agenda).text,
                        }}
                      >
                        Tenggat Terdekat · {(CAT_META[nearestUpcomingEvent.category] ?? CAT_META.agenda).label}
                      </span>
                      <span className="text-xs font-semibold text-[#111827] tabular-nums">
                        {formatDateId(nearestUpcomingEvent.event_date)}
                        {nearestUpcomingEvent.event_time ? ` · ${nearestUpcomingEvent.event_time}` : ''}
                      </span>
                      {nearestDaysLeft !== null ? (
                        <span className="rounded-md bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#111827] tabular-nums">
                          {nearestDaysLeft === 0
                            ? 'Hari ini'
                            : nearestDaysLeft === 1
                            ? 'Besok'
                            : `${nearestDaysLeft} hari lagi`}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                      {nearestUpcomingEvent.title}
                    </p>
                    {nearestUpcomingEvent.description ? (
                      <p className="text-xs text-[#4B5563] line-clamp-2">
                        {nearestUpcomingEvent.description}
                      </p>
                    ) : null}
                  </div>
                </div>
                {nearestUpcomingEvent.subject_id !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const sid = nearestUpcomingEvent.subject_id as SubjectId;
                      if (nearestUpcomingEvent.category === 'blok_tes' && onJumpToRoute) {
                        onJumpToRoute('tugas', undefined, sid);
                      } else {
                        onOpenSubject(sid);
                      }
                    }}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#111827] px-4 text-xs font-semibold text-white hover:bg-[#1F2937] transition-colors cursor-pointer"
                  >
                    <span>
                      {nearestUpcomingEvent.category === 'blok_tes'
                        ? `Buka Blok Tes ${SUBJECT_META[nearestUpcomingEvent.subject_id].shortName}`
                        : `Buka ${SUBJECT_META[nearestUpcomingEvent.subject_id].shortName}`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Student Dashboard Bento Tiles (5 + 7) */}
            {studentProfile && (
              <>
                <div className="bento-card md:col-span-5 rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-[#111827]">
                        Lanjutkan Terakhir Dibuka
                      </h2>
                      {latestActivity ? (
                        <span
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
                          style={{
                            backgroundColor: SUBJECT_META[latestActivity.subject_id].softBg,
                            color: SUBJECT_META[latestActivity.subject_id].ink,
                          }}
                        >
                          {SUBJECT_META[latestActivity.subject_id].shortName}
                        </span>
                      ) : null}
                    </div>

                    {studentDashLoading ? (
                      <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 text-xs text-[#6B7280]">
                        Memuat aktivitas terakhir...
                      </div>
                    ) : latestActivity ? (
                      <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-3">
                        <div className="flex items-start gap-2.5">
                          <span
                            className="clay-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                            style={{
                              backgroundColor: SUBJECT_META[latestActivity.subject_id].softBg,
                              color: SUBJECT_META[latestActivity.subject_id].ink,
                            }}
                          >
                            {latestActivity.activity_type === 'video' ? (
                              <PlayCircle className="h-4 w-4" />
                            ) : (
                              <BookOpen className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#6B7280]">
                              {latestActivity.activity_type === 'video'
                                ? 'Video Pembelajaran'
                                : 'Materi Ajar'}
                            </p>
                            <p className="text-sm font-semibold text-[#111827] leading-snug">
                              {latestActivity.item_title}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#4B5563]">Progres belajarmu</span>
                            <span
                              className="font-semibold tabular-nums"
                              style={{ color: SUBJECT_META[latestActivity.subject_id].ink }}
                            >
                              {Math.min(100, Math.max(0, Math.round(latestActivity.progress_pct)))}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFF3]">
                            <div
                              className="h-full rounded-full transition-[width] duration-300"
                              style={{
                                width: `${Math.min(100, Math.max(0, Math.round(latestActivity.progress_pct)))}%`,
                                backgroundColor: SUBJECT_META[latestActivity.subject_id].accent,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#E4E7EC] bg-[#F7F8FA] p-3.5 space-y-2.5">
                        <p className="text-xs leading-relaxed text-[#4B5563]">
                          Belum ada materi atau video yang dibuka. Pilih salah satu mata pelajaran untuk memulai catatan progresmu:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(['geografi', 'antropologi', 'pkn'] as SubjectId[]).map((sid) => {
                            const sm = SUBJECT_META[sid];
                            return (
                              <button
                                key={sid}
                                type="button"
                                onClick={() => onOpenSubject(sid)}
                                style={{
                                  borderColor: sm.border,
                                  backgroundColor: sm.softBg,
                                  color: sm.ink,
                                }}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border px-3 text-xs font-semibold hover:opacity-90 cursor-pointer"
                              >
                                <span>{sm.shortName}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {latestActivity ? (
                    <button
                      type="button"
                      onClick={() => handleResumeActivity(latestActivity)}
                      style={{ backgroundColor: SUBJECT_META[latestActivity.subject_id].accent }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <span>Lanjutkan Sekarang</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* Kuis yang Belum Dikerjakan */}
                <div className="bento-card md:col-span-7 rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F3F6] text-[#111827]">
                        <Gamepad2 className="h-4 w-4" />
                      </span>
                      <h2 className="text-sm font-semibold text-[#111827]">
                        Kuis yang Belum Dikerjakan
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-[#4B5563] tabular-nums">
                      {quizHistory.length} dari {totalQuizCount} kuis selesai
                    </span>
                  </div>

                  {studentDashLoading ? (
                    <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 text-xs text-[#6B7280]">
                      Menyiapkan rekomendasi kuis...
                    </div>
                  ) : filteredUnplayedQuizzes.length === 0 ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 text-xs text-[#166534]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        {hasLiveFilter
                          ? 'Tidak ada kuis belum dikerjakan yang cocok dengan filter.'
                          : 'Semua kuis interaktif pada 3 mata pelajaran sudah kamu selesaikan!'}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredUnplayedQuizzes.map(({ game, subjectId }) => {
                        const sm = SUBJECT_META[subjectId];
                        const sphereMeta = SPHERE_QUIZ_META[game.sphere];
                        return (
                          <div
                            key={game.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-2.5"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
                                  style={{ backgroundColor: sm.softBg, color: sm.ink }}
                                >
                                  {sm.shortName}
                                </span>
                                <span className="text-xs text-[#6B7280]">
                                  {sphereMeta.label} · {game.questionCount} soal · ~{game.estimatedMinutes} mnt
                                </span>
                              </div>
                              <p className="truncate text-xs sm:text-sm font-semibold text-[#111827]">
                                {game.title}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (onOpenQuiz) {
                                  onOpenQuiz(subjectId, game.sphere);
                                } else if (onJumpToRoute) {
                                  onJumpToRoute('kuis', game.sphere, subjectId);
                                } else {
                                  onOpenSubject(subjectId);
                                }
                              }}
                              style={{ borderColor: sm.border, color: sm.ink }}
                              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-lg border bg-white px-3.5 text-xs font-semibold hover:bg-[#ECEFF3] transition-colors cursor-pointer"
                            >
                              <span>Mulai Kuis</span>
                              <ArrowRight className="h-3.5 w-3.5" style={{ color: sm.accent }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Compact Weekly Schedule Bento Tile (12 cols) */}
            <section className="md:col-span-12 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#111827]">
                  Jadwal Mingguan Kelas {CLASS_X_NAME}
                </h2>
                <span className="text-xs text-[#6B7280]">Geografi · PKN · Antropologi</span>
              </div>
              {renderTimetableCards(true, filteredTimetable)}
            </section>

            {/* Visual 3-Subject Bento Showcase Cards (7 + 5 + 8 + 4 ExamGuard tile) */}
            {filteredSubjectSummaries.length === 0 ? (
              <div className="md:col-span-12 rounded-2xl border border-dashed border-[#E4E7EC] bg-white p-8 text-center space-y-2">
                <p className="text-sm text-[#4B5563]">
                  Tidak ada mata pelajaran yang cocok dengan kata kunci &ldquo;{liveQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLiveSubjectFilter('all');
                    setLiveQuery('');
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-xs font-semibold text-[#111827] hover:bg-[#ECEFF3] cursor-pointer"
                >
                  <span>Tampilkan Semua Mapel</span>
                </button>
              </div>
            ) : (
              filteredSubjectSummaries.map(({ meta, chapters, avgPct, activeNote }, idx) => {
                const showcase = SUBJECT_SHOWCASE_VISUALS[meta.id];
                const spanClass =
                  filteredSubjectSummaries.length === 1
                    ? 'md:col-span-12'
                    : idx === 0
                    ? 'md:col-span-7'
                    : idx === 1
                    ? 'md:col-span-5'
                    : 'md:col-span-8';
                const isCompactCard = filteredSubjectSummaries.length > 1 && idx === 1;
                return (
                  <section
                    key={meta.id}
                    style={{ borderColor: meta.border }}
                    className={`bento-card editorial-card ${spanClass} overflow-hidden rounded-2xl border bg-[#FFFFFF] flex flex-col`}
                  >
                    <div
                      className={`grid flex-1 grid-cols-1 ${
                        isCompactCard ? '' : 'lg:grid-cols-[200px_1fr]'
                      } items-stretch`}
                    >
                      {/* Real Visual Thumbnail */}
                      <div
                        className={`relative aspect-[16/9] ${
                          isCompactCard ? '' : 'lg:aspect-auto lg:min-h-[200px]'
                        } w-full overflow-hidden bg-[#111827]`}
                      >
                        <img
                          src={showcase.imageUrl}
                          alt={showcase.imageAlt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        <span
                          className="clay-badge absolute left-3 top-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm"
                          style={{ backgroundColor: showcase.accentHex }}
                        >
                          {meta.shortName}
                        </span>
                        <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                          <p className="text-xs font-semibold leading-snug">
                            {showcase.badgeText}
                          </p>
                          <p className="text-xs text-white/85">{meta.chaptersLabel}</p>
                        </div>
                      </div>

                      {/* Subject Details & Progress */}
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-3.5">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className="clay-icon flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
                                  style={{ backgroundColor: meta.softBg, color: showcase.accentHex }}
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                </span>
                                <h2 className="text-base font-bold text-[#111827]">{meta.name}</h2>
                              </div>
                              <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
                                {meta.tagline}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenSubject(meta.id)}
                              style={{ backgroundColor: showcase.accentHex }}
                              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              <span>Lanjutkan</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Progress Bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#4B5563]">Rata-rata kelas</span>
                              <span
                                className="font-semibold tabular-nums"
                                style={{ color: showcase.accentHex }}
                              >
                                {avgPct}% tercapai
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEFF3]">
                              <div
                                className="h-full rounded-full transition-[width] duration-300"
                                style={{ width: `${avgPct}%`, backgroundColor: showcase.accentHex }}
                              />
                            </div>
                          </div>

                          {/* Chapter Status Pills */}
                          <div className="flex flex-wrap gap-1.5">
                            {chapters.map((ch) => {
                              const st = STATUS_BADGE[ch.status] ?? STATUS_BADGE.NOT_STARTED;
                              return (
                                <span
                                  key={ch.id}
                                  className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
                                  style={{
                                    backgroundColor: st.bg,
                                    color: st.text,
                                    borderColor: st.border,
                                  }}
                                >
                                  <span>
                                    {ch.chapter_code} · {ch.chapter_title}
                                  </span>
                                  <span className="opacity-75 tabular-nums">({st.label})</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        {activeNote ? (
                          <p className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 py-2 text-xs text-[#4B5563]">
                            <strong>Catatan Guru:</strong> {activeNote}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </section>
                );
              })
            )}

            {/* Bento System & ExamGuard Status Tile (4 cols when 3 subjects shown, 12 otherwise) */}
            <div
              className={`bento-card ${
                filteredSubjectSummaries.length === 3 ? 'md:col-span-4' : 'md:col-span-12'
              } rounded-2xl border border-[#E4E7EC] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4`}
            >
              <div className="space-y-2.5">
                <span className="clay-badge inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  ExamGuard Aktif
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[#111827]">
                  Ekosistem Belajar Terpadu
                </h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Seluruh Blok Tes dilindungi ExamGuard. Materi 3D, video HD, dan kuis interaktif dapat diakses lintas perangkat.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E7EC] text-center">
                <div className="rounded-lg bg-[#F7F8FA] p-2">
                  <p className="text-sm font-bold text-[#111827] tabular-nums">42</p>
                  <p className="text-xs text-[#6B7280]">Kuis</p>
                </div>
                <div className="rounded-lg bg-[#F7F8FA] p-2">
                  <p className="text-sm font-bold text-[#111827] tabular-nums">7</p>
                  <p className="text-xs text-[#6B7280]">Video HD</p>
                </div>
                <div className="rounded-lg bg-[#F7F8FA] p-2">
                  <p className="text-sm font-bold text-[#111827] tabular-nums">7</p>
                  <p className="text-xs text-[#6B7280]">Blok Tes</p>
                </div>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
                <Sparkles className="h-3.5 w-3.5 text-[#0D6E6E]" />
                <span>SKB 3 Menteri 2027 (26 hari libur) aktif di kalender</span>
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT STICKY CALENDAR STACK */}
        <aside className="xl:sticky xl:top-6">{renderCalendarWidget()}</aside>
      </div>
      {confirmDialogNode}
    </div>
  );
};
