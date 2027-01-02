import React, { useEffect, useMemo, useState } from 'react';
import {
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
  ShieldCheck,
  Trash2,
} from 'lucide-react';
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

const DAY_HEADERS = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];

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
  const [activityHistory, setActivityHistory] = useState<StudentActivityRow[]>([]);
  const [quizHistory, setQuizHistory] = useState<StudentQuizHistoryItem[]>([]);
  const [studentDashLoading, setStudentDashLoading] = useState<boolean>(false);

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

  const allEvents = useMemo<CalendarEventItem[]>(
    () =>
      [...officialEvents, ...personalEvents].sort((a, b) =>
        `${a.event_date} ${a.event_time}`.localeCompare(`${b.event_date} ${b.event_time}`)
      ),
    [officialEvents, personalEvents]
  );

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
    if (selectedDate) {
      return allEvents.filter((e) => e.event_date === selectedDate);
    }
    return allEvents.slice(0, 8);
  }, [allEvents, selectedDate]);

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
    } finally {
      setSaving(false);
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
          return (
            <div
              key={ev.id}
              className="rounded-xl border border-[#E4E7EC] bg-[#FFFFFF] p-3 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#6B7280] tabular-nums">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.dot }}
                    />
                    <span>{formatDateId(ev.event_date)}</span>
                    {ev.event_time ? (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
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
                    onClick={() => void onDeletePersonalEvent(ev.id)}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#6B7280] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    aria-label="Hapus catatan pribadi"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              {ev.description ? (
                <p className="text-[11px] leading-relaxed text-[#4B5563]">{ev.description}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span
                  className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: cat.bg, color: cat.text, borderColor: cat.border }}
                >
                  {cat.label}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-[10px] font-medium text-[#4B5563]">
                  {subjLabel}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-[10px] font-medium text-[#4B5563]">
                  {isPersonal ? 'Pribadi' : 'Resmi Guru'}
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderTimetableCards = (compact = false) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {CLASS_X_TIMETABLE.map((slot) => {
        const meta = SUBJECT_META[slot.subjectId];
        return (
          <div
            key={slot.id}
            style={{ borderColor: meta.border }}
            className={`rounded-xl border bg-white ${compact ? 'p-3.5' : 'p-4'} flex flex-col justify-between gap-3`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: meta.softBg, color: meta.ink }}
                >
                  {slot.day}
                </span>
                <span className="text-[11px] font-medium text-[#6B7280] tabular-nums">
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
                      className={`flex items-center justify-between text-[11px] tabular-nums ${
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
                <p className="text-[11px] text-[#6B7280]">{slot.note}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onOpenSubject(slot.subjectId)}
              className="inline-flex min-h-[34px] items-center justify-between rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-3 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] transition-colors cursor-pointer"
            >
              <span>Buka {meta.shortName}</span>
              <ArrowRight className="h-3.5 w-3.5" style={{ color: meta.accent }} />
            </button>
          </div>
        );
      })}
    </div>
  );

  const renderCalendarWidget = () => (
    <div className="rounded-2xl border border-[#E4E7EC] bg-[#FFFFFF] p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#4B5563]" />
          <h3 className="text-sm font-semibold text-[#111827]">Kalender Akademik</h3>
        </div>
        {studentProfile ? (
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 text-[11px] font-semibold text-[#111827] hover:bg-[#ECEFF3] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Catatan</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-2.5 text-[11px] font-medium text-[#4B5563] hover:bg-[#ECEFF3] cursor-pointer"
          >
            <Lock className="h-3 w-3" />
            <span>Masuk</span>
          </button>
        )}
      </div>

      {/* Add Personal Event Form (Students Only) */}
      {showAddForm && studentProfile ? (
        <form
          onSubmit={(e) => void handleSavePersonal(e)}
          className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3 space-y-2.5"
        >
          <p className="text-[11px] font-semibold text-[#111827]">
            Tambah jadwal pribadi (hanya terlihat di akun Anda)
          </p>
          <input
            type="text"
            required
            placeholder="Contoh: Belajar kelompok PKN"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-2 text-xs text-[#111827]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2 py-1.5 text-xs text-[#111827]"
            />
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2 py-1.5 text-xs text-[#111827]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as 'all' | SubjectId)}
              className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2 py-1.5 text-xs text-[#111827]"
            >
              <option value="all">Lintas Mapel</option>
              <option value="geografi">Geografi</option>
              <option value="antropologi">Antropologi</option>
              <option value="pkn">PKN</option>
            </select>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as CalendarCategory)}
              className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2 py-1.5 text-xs text-[#111827]"
            >
              <option value="agenda">Agenda</option>
              <option value="tugas">Tugas</option>
              <option value="ujian">Ujian</option>
              <option value="blok_tes">Blok Tes</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Month Switcher */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() =>
            setCalCursor((c) =>
              c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 }
            )
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:bg-[#ECEFF3] cursor-pointer"
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold text-[#111827] tabular-nums">
          {MONTH_NAMES[calCursor.month]} {calCursor.year}
        </span>
        <button
          type="button"
          onClick={() =>
            setCalCursor((c) =>
              c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }
            )
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] text-[#4B5563] hover:bg-[#ECEFF3] cursor-pointer"
          aria-label="Bulan berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Month Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {DAY_HEADERS.map((dh) => (
          <div key={dh} className="pb-1 text-[10px] font-medium text-[#6B7280]">
            {dh}
          </div>
        ))}
        {cells.map((dateStr, i) => {
          if (!dateStr) return <div key={`e-${i}`} className="h-9" />;
          const dayNum = Number(dateStr.split('-')[2]);
          const dayEvents = eventsByDate.get(dateStr) ?? [];
          const isSelected = selectedDate === dateStr;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDate((curr) => (curr === dateStr ? null : dateStr))}
              className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs tabular-nums transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#111827] text-white font-semibold'
                  : dayEvents.length > 0
                  ? 'bg-[#F1F3F6] font-semibold text-[#111827] hover:bg-[#E4E7EC]'
                  : 'text-[#4B5563] hover:bg-[#F7F8FA]'
              }`}
            >
              <span>{dayNum}</span>
              {dayEvents.length > 0 ? (
                <span className="mt-0.5 flex items-center gap-0.5">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className="h-1 w-1 rounded-full"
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E7EC] pt-3">
        <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#4B5563]">
          {(Object.keys(CAT_META) as CalendarCategory[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: CAT_META[k].dot }} />
              {CAT_META[k].label}
            </span>
          ))}
        </div>
        {selectedDate ? (
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className="text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
          >
            Semua tanggal
          </button>
        ) : null}
      </div>

      {/* Stacked Upcoming Events */}
      <div className="border-t border-[#E4E7EC] pt-3 space-y-2">
        <p className="text-[11px] font-semibold text-[#4B5563]">
          {selectedDate ? `Jadwal ${formatDateId(selectedDate)}` : 'Agenda terdekat'}
        </p>
        {renderEventStack(visibleEvents)}
      </div>

      <p className="text-[11px] text-[#6B7280]">
        Jadwal resmi dikelola Guru · Catatan pribadi tersimpan ke akun siswa.
      </p>
    </div>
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
      </div>
    );
  }

  // Default: Desktop 3-column portal home (Center summary + Right sticky calendar stack)
  return (
    <div className="h-full overflow-y-auto bg-[#F7F8FA] px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
      <div className="mx-auto max-w-[1380px] grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
        {/* CENTER SUMMARY */}
        <div className="space-y-6 min-w-0">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                Ringkasan Pembelajaran Kelas {CLASS_X_NAME}
              </h1>
              <p className="mt-1 text-sm text-[#4B5563]">
                Semester Genap T.A. 2026/2027 · Progres bab diperbarui langsung oleh Guru.
              </p>
            </div>
            <span className="inline-flex items-center rounded-lg border border-[#E4E7EC] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#4B5563]">
              SMA Shine High School
            </span>
          </header>

          {/* Quiet 3-stat strip (numbers only per unslop) */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E4E7EC] bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6B7280]">Mata pelajaran</p>
              <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">3</p>
            </div>
            <div className="rounded-xl border border-[#E4E7EC] bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6B7280]">Bab semester ini</p>
              <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
                {progress.length || 7}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E7EC] bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6B7280]">Blok tes terjadwal</p>
              <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
                {blockTestCount}
              </p>
            </div>
          </div>

          {/* Interactive Student Dashboard (Paket A1: Resume Last Opened + Unplayed Quizzes) */}
          {studentProfile && (
            <section
              aria-label="Dasbor belajar pribadi"
              className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-4 items-stretch"
            >
              {/* Lanjutkan Terakhir Dibuka */}
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#111827]">
                      Lanjutkan Terakhir Dibuka
                    </h2>
                    {latestActivity ? (
                      <span
                        className="inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-semibold"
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
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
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
                          <p className="text-[11px] font-medium text-[#6B7280]">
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
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#4B5563]">Progres baca/tonton</span>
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
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                            >
                              <span>{sm.shortName}</span>
                              <ArrowRight className="h-3 w-3" />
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
                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Lanjutkan Sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {/* Kuis yang Belum Dikerjakan */}
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="h-4 w-4 text-[#4B5563]" />
                    <h2 className="text-sm font-semibold text-[#111827]">
                      Kuis yang Belum Dikerjakan
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#6B7280] tabular-nums">
                    {quizHistory.length} selesai
                  </span>
                </div>

                {studentDashLoading ? (
                  <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-3.5 text-xs text-[#6B7280]">
                    Menyiapkan rekomendasi kuis...
                  </div>
                ) : unplayedQuizzes.length === 0 ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-4 text-xs text-[#166534]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Semua kuis interaktif pada 3 mata pelajaran sudah kamu selesaikan!</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {unplayedQuizzes.map(({ game, subjectId }) => {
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
                                className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold"
                                style={{ backgroundColor: sm.softBg, color: sm.ink }}
                              >
                                {sm.shortName}
                              </span>
                              <span className="text-[10.5px] text-[#6B7280]">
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
                            className="inline-flex min-h-[32px] shrink-0 items-center justify-center gap-1 rounded-lg border bg-white px-3 text-xs font-semibold hover:bg-[#ECEFF3] transition-colors cursor-pointer"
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
            </section>
          )}

          {/* Compact Weekly Schedule Strip (H-X.xlsx: 3 subjects only) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111827]">
                Jadwal Mingguan Kelas {CLASS_X_NAME}
              </h2>
              <span className="text-xs text-[#6B7280]">Geografi · PKN · Antropologi</span>
            </div>
            {renderTimetableCards(true)}
          </section>

          {/* 3 Subject Progress Cards */}
          <div className="space-y-4">
            {subjectSummaries.map(({ meta, chapters, avgPct, activeNote }) => (
              <section
                key={meta.id}
                style={{ borderColor: meta.border }}
                className="rounded-2xl border bg-[#FFFFFF] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.accent }}
                      />
                      <h2 className="text-base font-semibold text-[#111827]">{meta.name}</h2>
                      <span className="text-xs text-[#6B7280]">· {meta.chaptersLabel}</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">{meta.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(meta.id)}
                    style={{ backgroundColor: meta.accent }}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-xs sm:text-sm font-medium text-white hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4B5563]">Capaian kelas</span>
                    <span
                      className="font-semibold tabular-nums"
                      style={{ color: meta.ink }}
                    >
                      {avgPct}% selesai
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEFF3]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{ width: `${avgPct}%`, backgroundColor: meta.accent }}
                    />
                  </div>
                </div>

                {/* Chapter Status Pills */}
                <div className="flex flex-wrap gap-2">
                  {chapters.map((ch) => {
                    const st = STATUS_BADGE[ch.status] ?? STATUS_BADGE.NOT_STARTED;
                    return (
                      <span
                        key={ch.id}
                        className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
                        style={{ backgroundColor: st.bg, color: st.text, borderColor: st.border }}
                      >
                        <span>
                          {ch.chapter_code} · {ch.chapter_title}
                        </span>
                        <span className="opacity-75 tabular-nums">({st.label})</span>
                      </span>
                    );
                  })}
                </div>

                {activeNote ? (
                  <p className="rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs text-[#4B5563]">
                    Catatan Guru: {activeNote}
                  </p>
                ) : null}
              </section>
            ))}
          </div>

          {/* Quiet System Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-[#FFFFFF] px-4 py-3 text-xs text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#166534]">
              <ShieldCheck className="h-4 w-4" />
              ExamGuard aktif pada seluruh Blok Tes
            </span>
            <span className="tabular-nums">42 kuis interaktif · 7 video HD · 7 Blok Tes</span>
          </div>
        </div>

        {/* RIGHT STICKY CALENDAR STACK */}
        <aside className="xl:sticky xl:top-6">{renderCalendarWidget()}</aside>
      </div>
    </div>
  );
};
