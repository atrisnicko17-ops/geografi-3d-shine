import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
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
  type SubjectId,
} from '../../types/portal';

export interface PortalHomeViewProps {
  mode?: 'beranda' | 'jadwal' | 'kalender';
  progress: LearningProgressItem[];
  officialEvents: CalendarEventItem[];
  personalEvents: CalendarEventItem[];
  studentProfile: StudentAccountProfile | null;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenProfile: () => void;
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
  ujian: { label: 'Ujian', dot: '#0B6FA4', bg: '#EDF6FC', text: '#0C4A6E', border: '#BAE6FD' },
  agenda: { label: 'Agenda', dot: '#0D7A6F', bg: '#ECF8F6', text: '#115E59', border: '#99F6E4' },
};

const STATUS_BADGE: Record<
  LearningProgressItem['status'],
  { label: string; bg: string; text: string; border: string }
> = {
  COMPLETED: { label: 'Selesai', bg: '#ECFDF5', text: '#166534', border: '#BBF7D0' },
  IN_PROGRESS: { label: 'Berjalan', bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
  NOT_STARTED: { label: 'Terjadwal', bg: '#F4F4F1', text: '#5A5248', border: '#DDDAD2' },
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
  onAddPersonalEvent,
  onDeletePersonalEvent,
}) => {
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
        <div className="rounded-xl border border-dashed border-[#1F1B16]/15 bg-[#F9F9F6] px-3 py-4 text-center text-xs text-[#6E655A]">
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
              className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-3 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#6E655A] tabular-nums">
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
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-[#1F1B16] leading-snug">
                    {ev.title}
                  </p>
                </div>
                {isPersonal ? (
                  <button
                    type="button"
                    onClick={() => void onDeletePersonalEvent(ev.id)}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#8A8175] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    aria-label="Hapus catatan pribadi"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              {ev.description ? (
                <p className="text-[11px] leading-relaxed text-[#5A5248]">{ev.description}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span
                  className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: cat.bg, color: cat.text, borderColor: cat.border }}
                >
                  {cat.label}
                </span>
                <span className="rounded-md bg-[#F3F3EE] px-2 py-0.5 text-[10px] font-medium text-[#5A5248]">
                  {subjLabel}
                </span>
                <span className="rounded-md bg-[#F3F3EE] px-2 py-0.5 text-[10px] font-medium text-[#5A5248]">
                  {isPersonal ? 'Pribadi' : 'Resmi Guru'}
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderCalendarWidget = () => (
    <div className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#5A5248]" />
          <h3 className="text-sm font-semibold text-[#1F1B16]">Kalender Akademik</h3>
        </div>
        {studentProfile ? (
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#1F1B16]/14 bg-[#F6F7F2] px-2.5 text-[11px] font-semibold text-[#1F1B16] hover:bg-[#EAECE4] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Catatan</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#1F1B16]/14 bg-[#F6F7F2] px-2.5 text-[11px] font-medium text-[#5A5248] hover:bg-[#EAECE4] cursor-pointer"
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
          className="rounded-xl border border-[#1F1B16]/12 bg-[#F6F7F2] p-3 space-y-2.5"
        >
          <p className="text-[11px] font-semibold text-[#1F1B16]">
            Tambah jadwal pribadi (hanya terlihat di akun Anda)
          </p>
          <input
            type="text"
            required
            placeholder="Contoh: Belajar kelompok PKN"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full rounded-lg border border-[#1F1B16]/15 bg-white px-2.5 py-2 text-xs text-[#1F1B16]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-lg border border-[#1F1B16]/15 bg-white px-2 py-1.5 text-xs text-[#1F1B16]"
            />
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-full rounded-lg border border-[#1F1B16]/15 bg-white px-2 py-1.5 text-xs text-[#1F1B16]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as 'all' | SubjectId)}
              className="w-full rounded-lg border border-[#1F1B16]/15 bg-white px-2 py-1.5 text-xs text-[#1F1B16]"
            >
              <option value="all">Lintas Mapel</option>
              <option value="geografi">Geografi</option>
              <option value="antropologi">Antropologi</option>
              <option value="pkn">PKN</option>
            </select>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as CalendarCategory)}
              className="w-full rounded-lg border border-[#1F1B16]/15 bg-white px-2 py-1.5 text-xs text-[#1F1B16]"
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
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5A5248] hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#1F1B16] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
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
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F1B16]/10 bg-[#F9F9F6] text-[#5A5248] hover:bg-[#ECEEE8] cursor-pointer"
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold text-[#1F1B16] tabular-nums">
          {MONTH_NAMES[calCursor.month]} {calCursor.year}
        </span>
        <button
          type="button"
          onClick={() =>
            setCalCursor((c) =>
              c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }
            )
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F1B16]/10 bg-[#F9F9F6] text-[#5A5248] hover:bg-[#ECEEE8] cursor-pointer"
          aria-label="Bulan berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Month Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {DAY_HEADERS.map((dh) => (
          <div key={dh} className="pb-1 text-[10px] font-medium text-[#8A8175]">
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
                  ? 'bg-[#1F1B16] text-white font-semibold'
                  : dayEvents.length > 0
                  ? 'bg-[#F6F7F2] font-semibold text-[#1F1B16] hover:bg-[#EAECE4]'
                  : 'text-[#5A5248] hover:bg-[#F6F7F2]'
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F1B16]/10 pt-3">
        <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#5A5248]">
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
            className="text-[11px] font-semibold text-[#0B6FA4] hover:underline cursor-pointer"
          >
            Semua tanggal
          </button>
        ) : null}
      </div>

      {/* Stacked Upcoming Events */}
      <div className="border-t border-[#1F1B16]/10 pt-3 space-y-2">
        <p className="text-[11px] font-semibold text-[#5A5248]">
          {selectedDate ? `Jadwal ${formatDateId(selectedDate)}` : 'Agenda terdekat'}
        </p>
        {renderEventStack(visibleEvents)}
      </div>

      <p className="text-[11px] text-[#8A8175]">
        Jadwal resmi dikelola Guru · Catatan pribadi tersimpan ke akun siswa.
      </p>
    </div>
  );

  // Mobile-dedicated views for 5-tab navigation
  if (mode === 'kalender') {
    return (
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 py-5 pb-24">
        <div className="mx-auto max-w-[680px] space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-[#1F1B16]">Kalender Belajar</h2>
            <p className="text-xs text-[#6E655A] mt-0.5">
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
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 py-5 pb-24">
        <div className="mx-auto max-w-[680px] space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-[#1F1B16]">Jadwal & Tenggat</h2>
              <p className="text-xs text-[#6E655A] mt-0.5">
                Daftar Blok Tes, tugas, dan persiapan ujian mendatang.
              </p>
            </div>
            <span className="text-xs font-medium text-[#5A5248] tabular-nums">
              {allEvents.length} agenda
            </span>
          </div>
          {renderEventStack(allEvents)}
        </div>
      </div>
    );
  }

  // Default: Desktop 3-column portal home (Center summary + Right sticky calendar stack)
  return (
    <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
      <div className="mx-auto max-w-[1380px] grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
        {/* CENTER SUMMARY */}
        <div className="space-y-6 min-w-0">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B16]">
                Ringkasan Progres Pembelajaran Kelas X
              </h1>
              <p className="mt-1 text-sm text-[#5A5248]">
                Semester Genap T.A. 2026/2027 · Progres bab diperbarui langsung oleh Guru.
              </p>
            </div>
            <span className="inline-flex items-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#5A5248]">
              SMA Shine High School
            </span>
          </header>

          {/* Quiet 3-stat strip (numbers only per unslop) */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6E655A]">Mata pelajaran</p>
              <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">3</p>
            </div>
            <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6E655A]">Bab semester ini</p>
              <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">
                {progress.length || 7}
              </p>
            </div>
            <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
              <p className="text-xs text-[#6E655A]">Blok tes terjadwal</p>
              <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">
                {blockTestCount}
              </p>
            </div>
          </div>

          {/* 3 Subject Progress Cards */}
          <div className="space-y-4">
            {subjectSummaries.map(({ meta, chapters, avgPct, activeNote }) => (
              <section
                key={meta.id}
                className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.accent }}
                      />
                      <h2 className="text-base font-semibold text-[#1F1B16]">{meta.name}</h2>
                      <span className="text-xs text-[#6E655A]">· {meta.chaptersLabel}</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#5A5248]">{meta.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(meta.id)}
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1F1B16] px-4 text-xs sm:text-sm font-medium text-white hover:bg-[#36312A] transition-colors cursor-pointer"
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#5A5248]">Capaian kelas</span>
                    <span
                      className="font-semibold tabular-nums"
                      style={{ color: meta.accent }}
                    >
                      {avgPct}% selesai
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEE8]">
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
                  <p className="rounded-lg bg-[#F6F7F2] px-3 py-2 text-xs text-[#4F473E]">
                    Catatan Guru: {activeNote}
                  </p>
                ) : null}
              </section>
            ))}
          </div>

          {/* Quiet System Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] px-4 py-3 text-xs text-[#5A5248]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#166534]">
              <ShieldCheck className="h-4 w-4" />
              ExamGuard anti-cheat aktif pada seluruh Blok Tes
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
