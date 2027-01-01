import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import {
  adminCreateCalendarEvent,
  adminDeleteCalendarEvent,
  adminListStudents,
  adminResetStudentPin,
  adminUpdateProgress,
  fetchPortalOverview,
} from '../../services/portalService';
import {
  SUBJECT_META,
  type AdminStudentAccountRow,
  type CalendarCategory,
  type CalendarEventItem,
  type LearningProgressItem,
  type ProgressStatus,
  type SubjectId,
} from '../../types/portal';

export interface AdminCalendarProgressTabProps {
  onToast: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

export const AdminCalendarProgressTab: React.FC<AdminCalendarProgressTabProps> = ({
  onToast,
}) => {
  const [progress, setProgress] = useState<LearningProgressItem[]>([]);
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [students, setStudents] = useState<AdminStudentAccountRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [evTitle, setEvTitle] = useState('');
  const [evSubject, setEvSubject] = useState<'all' | SubjectId>('geografi');
  const [evCat, setEvCat] = useState<CalendarCategory>('blok_tes');
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evTime, setEvTime] = useState('08:00');
  const [evDesc, setEvDesc] = useState('');
  const [pinDraft, setPinDraft] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, stu] = await Promise.all([fetchPortalOverview(), adminListStudents()]);
      setProgress(ov.progress);
      setEvents(ov.officialEvents);
      setStudents(stu);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleProgressField = (
    id: string,
    patch: Partial<Pick<LearningProgressItem, 'status' | 'progress_pct' | 'current_note'>>
  ) => {
    setProgress((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSaveProgress = async (item: LearningProgressItem) => {
    const ok = await adminUpdateProgress({
      id: item.id,
      status: item.status,
      progressPct: item.progress_pct,
      currentNote: item.current_note,
    });
    if (ok) {
      onToast(`Progres ${item.chapter_code} ${item.chapter_title} tersimpan.`, 'success');
    } else {
      onToast('Gagal menyimpan progres bab.', 'error');
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const res = await adminCreateCalendarEvent({
      subjectId: evSubject,
      title: evTitle.trim(),
      category: evCat,
      eventDate: evDate,
      eventTime: evTime,
      description: evDesc.trim(),
    });
    if (!res.ok) {
      onToast(res.error, 'error');
      return;
    }
    setEvTitle('');
    setEvDesc('');
    onToast('Jadwal resmi berhasil dipublikasikan ke seluruh siswa.', 'success');
    void loadAll();
  };

  const handleDeleteEvent = async (id: string) => {
    const ok = await adminDeleteCalendarEvent(id);
    if (ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      onToast('Jadwal resmi dihapus.', 'info');
    }
  };

  const handleResetPin = async (nisn: string, name: string) => {
    const nextPin = (pinDraft[nisn] ?? '123456').replace(/\D/g, '').slice(0, 6);
    if (nextPin.length < 4) {
      onToast('PIN baru minimal 4 digit angka.', 'error');
      return;
    }
    const ok = await adminResetStudentPin(nisn, nextPin);
    if (ok) {
      onToast(`PIN untuk ${name} direset ke ${nextPin}.`, 'success');
      setPinDraft((p) => ({ ...p, [nisn]: '' }));
    } else {
      onToast('Gagal mereset PIN siswa.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-[#1F1B16]">
            Kalender Resmi, Progres Bab &amp; Akun Siswa
          </h3>
          <p className="text-xs text-[#5A5248]">
            Semua perubahan langsung tampil di halaman depan seluruh siswa (sinkron Cloudflare D1).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/14 bg-white px-3 text-xs font-semibold text-[#1F1B16] hover:bg-[#F6F7F2] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {/* 1. Learning Progress Control */}
      <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-4">
        <h4 className="text-sm font-semibold text-[#1F1B16]">
          1. Kendali Progres Pembelajaran (7 Bab Kelas X)
        </h4>
        <div className="space-y-3">
          {progress.map((item) => {
            const subj = SUBJECT_META[item.subject_id] ?? SUBJECT_META.geografi;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#1F1B16]/10 bg-[#FAF9F5] p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: subj.accent }}
                    />
                    <span className="text-xs font-semibold text-[#6E655A]">{subj.shortName}</span>
                    <span className="text-sm font-semibold text-[#1F1B16]">
                      {item.chapter_code}: {item.chapter_title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSaveProgress(item)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#1F1B16] px-3 text-xs font-semibold text-white hover:bg-[#36312A] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[160px_140px_1fr] gap-2.5 items-center">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleProgressField(item.id, {
                        status: e.target.value as ProgressStatus,
                        progress_pct:
                          e.target.value === 'COMPLETED'
                            ? 100
                            : e.target.value === 'NOT_STARTED'
                            ? 0
                            : item.progress_pct || 50,
                      })
                    }
                    className="min-h-[38px] rounded-lg border border-[#1F1B16]/14 bg-white px-2.5 text-xs"
                  >
                    <option value="NOT_STARTED">Terjadwal</option>
                    <option value="IN_PROGRESS">Berjalan</option>
                    <option value="COMPLETED">Selesai</option>
                  </select>

                  <label className="flex items-center gap-2 text-xs text-[#5A5248] tabular-nums">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={item.progress_pct}
                      onChange={(e) =>
                        handleProgressField(item.id, { progress_pct: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                    <span className="w-9 text-right font-semibold text-[#1F1B16]">
                      {item.progress_pct}%
                    </span>
                  </label>

                  <input
                    type="text"
                    value={item.current_note}
                    onChange={(e) =>
                      handleProgressField(item.id, { current_note: e.target.value })
                    }
                    placeholder="Catatan fokus pekan ini..."
                    className="min-h-[38px] rounded-lg border border-[#1F1B16]/14 bg-white px-3 text-xs text-[#1F1B16]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Official Calendar Manager */}
      <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#5A5248]" />
          <h4 className="text-sm font-semibold text-[#1F1B16]">
            2. Kalender Resmi (Tampil ke Semua Siswa)
          </h4>
        </div>

        <form
          onSubmit={(e) => void handleAddEvent(e)}
          className="rounded-xl border border-[#1F1B16]/10 bg-[#FAF9F5] p-4 grid grid-cols-1 md:grid-cols-6 gap-2.5"
        >
          <input
            type="text"
            required
            placeholder="Judul agenda (contoh: Blok Tes Bab 2)"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            className="md:col-span-2 min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-3 text-xs"
          />
          <select
            value={evSubject}
            onChange={(e) => setEvSubject(e.target.value as 'all' | SubjectId)}
            className="min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-2.5 text-xs"
          >
            <option value="all">Lintas Mapel</option>
            <option value="geografi">Geografi</option>
            <option value="antropologi">Antropologi</option>
            <option value="pkn">PKN</option>
          </select>
          <select
            value={evCat}
            onChange={(e) => setEvCat(e.target.value as CalendarCategory)}
            className="min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-2.5 text-xs"
          >
            <option value="blok_tes">Blok Tes</option>
            <option value="tugas">Tugas</option>
            <option value="ujian">Ujian</option>
            <option value="agenda">Agenda</option>
          </select>
          <input
            type="date"
            required
            value={evDate}
            onChange={(e) => setEvDate(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-2.5 text-xs"
          />
          <input
            type="time"
            value={evTime}
            onChange={(e) => setEvTime(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-2.5 text-xs"
          />
          <input
            type="text"
            placeholder="Catatan/instruksi tambahan (opsional)"
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            className="md:col-span-5 min-h-[40px] rounded-lg border border-[#1F1B16]/14 bg-white px-3 text-xs"
          />
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-[#1F1B16] px-3 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Publikasikan
          </button>
        </form>

        <div className="divide-y divide-[#1F1B16]/8">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-semibold text-[#1F1B16]">{ev.title}</span>
                <span className="ml-2 text-[#6E655A] tabular-nums">
                  {ev.event_date} {ev.event_time} · {ev.category} · {ev.subject_id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteEvent(ev.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Hapus
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Registered Student Accounts & Reset PIN */}
      <section className="rounded-2xl border border-[#1F1B16]/10 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#5A5248]" />
          <h4 className="text-sm font-semibold text-[#1F1B16]">
            3. Akun Siswa Terdaftar ({students.length})
          </h4>
        </div>
        {students.length === 0 ? (
          <p className="text-xs text-[#6E655A]">
            Belum ada siswa yang mendaftar akun NISN + PIN.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1F1B16]/10 text-[#6E655A]">
                  <th className="py-2 pr-3 font-medium">NISN</th>
                  <th className="py-2 pr-3 font-medium">Nama</th>
                  <th className="py-2 pr-3 font-medium">Kelas</th>
                  <th className="py-2 font-medium text-right">Reset PIN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1B16]/8">
                {students.map((st) => (
                  <tr key={st.nisn}>
                    <td className="py-2 pr-3 font-mono-data">{st.nisn}</td>
                    <td className="py-2 pr-3 font-medium text-[#1F1B16]">{st.full_name}</td>
                    <td className="py-2 pr-3 text-[#5A5248]">{st.class_name}</td>
                    <td className="py-2 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="123456"
                          value={pinDraft[st.nisn] ?? ''}
                          onChange={(e) =>
                            setPinDraft((p) => ({
                              ...p,
                              [st.nisn]: e.target.value.replace(/\D/g, '').slice(0, 6),
                            }))
                          }
                          className="w-20 rounded-md border border-[#1F1B16]/14 px-2 py-1 text-xs font-mono-data"
                        />
                        <button
                          type="button"
                          onClick={() => void handleResetPin(st.nisn, st.full_name)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#1F1B16]/14 bg-[#F6F7F2] px-2.5 py-1 text-[11px] font-semibold text-[#1F1B16] cursor-pointer"
                        >
                          <KeyRound className="h-3 w-3" />
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
