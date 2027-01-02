import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  Download,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Shuffle,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  adminBulkCreateStudents,
  adminCreateCalendarEvent,
  adminDeleteCalendarEvent,
  adminDeleteStudent,
  adminListStudents,
  adminResetStudentPin,
  adminUpdateProgress,
  fetchPortalOverview,
  type BulkStudentCredential,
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
import { ConfirmDialog } from '../ui/ConfirmDialog';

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
  const [bulkText, setBulkText] = useState('');
  const [bulkResetExisting, setBulkResetExisting] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState<BulkStudentCredential[]>([]);
  const [lastResetNote, setLastResetNote] = useState<{ nisn: string; name: string; pin: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ nisn: string; name: string } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, stu] = await Promise.all([fetchPortalOverview(), adminListStudents()]);
      setProgress(ov.progress);
      setEvents(ov.officialEvents);
      setStudents(stu);
    } catch {
      onToast('Gagal memuat data kalender, progres, dan akun siswa.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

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
    try {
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
    } catch {
      onToast('Gagal menyimpan progres bab.', 'error');
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || addingEvent) return;
    setAddingEvent(true);
    try {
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
    } catch {
      onToast('Gagal menambahkan jadwal resmi.', 'error');
    } finally {
      setAddingEvent(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      const ok = await adminDeleteCalendarEvent(id);
      if (ok) {
        setEvents((prev) => prev.filter((e) => e.id !== id));
        onToast('Jadwal resmi dihapus.', 'info');
      } else {
        onToast('Gagal menghapus jadwal resmi.', 'error');
      }
    } catch {
      onToast('Gagal menghapus jadwal resmi.', 'error');
    }
  };

  const sanitizeCsvCell = (val: string): string => {
    const str = String(val ?? '');
    const safe = /^[=+\-@\t\r]|^\s+[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkBusy) return;
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const students: Array<{ nisn: string; fullName: string; className: string }> = [];
    for (const line of lines) {
      const parts = line.split(/[,\t;]+/).map((p) => p.trim());
      if (parts.length < 2) continue;
      const nisn = parts[0].replace(/\D/g, '');
      const fullName = parts[1];
      const className = parts[2] || 'H-X';
      if (nisn.length < 4 || fullName.length < 2) continue;
      students.push({ nisn, fullName, className });
    }
    if (students.length === 0) {
      onToast('Format baris belum valid. Gunakan: NISN, Nama Lengkap, Kelas', 'error');
      return;
    }
    setBulkBusy(true);
    try {
      const res = await adminBulkCreateStudents({
        students,
        resetExistingPin: bulkResetExisting,
      });
      if (!res.ok) {
        onToast(res.error, 'error');
        return;
      }
      setGeneratedCreds(res.credentials.filter((c) => c.pin !== null));
      setBulkText('');
      onToast(
        `Impor selesai: ${res.createdCount} baru, ${res.updatedCount} diperbarui, ${res.skippedCount} dilewati.`,
        'success'
      );
      void loadAll();
    } catch {
      onToast('Gagal mengimpor akun siswa. Periksa koneksi lalu coba lagi.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleDownloadCredsCsv = () => {
    if (generatedCreds.length === 0) return;
    const header = ['NISN (Username)', 'Nama Lengkap', 'Kelas', 'PIN Awal', 'Status']
      .map(sanitizeCsvCell)
      .join(',');
    const rows = generatedCreds.map((c) =>
      [c.nisn, c.fullName, c.className, c.pin ?? '', c.status].map(sanitizeCsvCell).join(',')
    );
    const csv = `\uFEFF${[header, ...rows].join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kredensial-siswa-antrogeopkn10-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetPin = async (nisn: string, name: string, random = false) => {
    const manualPin = (pinDraft[nisn] ?? '').replace(/\D/g, '').slice(0, 10);
    if (!random && manualPin.length < 4) {
      onToast('Isi 4–10 digit PIN atau klik tombol Acak.', 'error');
      return;
    }
    try {
      const res = await adminResetStudentPin(nisn, random ? undefined : manualPin, random);
      if (res.ok) {
        const shownPin = res.generatedPin ?? manualPin;
        setLastResetNote({ nisn, name, pin: shownPin });
        onToast(`PIN baru untuk ${name}: ${shownPin}`, 'success');
        setPinDraft((p) => ({ ...p, [nisn]: '' }));
      } else {
        onToast(res.error || 'Gagal mereset PIN siswa.', 'error');
      }
    } catch {
      onToast('Gagal mereset PIN siswa.', 'error');
    }
  };

  const handleDeleteStudent = (nisn: string, name: string) => {
    setDeleteTarget({ nisn, name });
  };

  const executeDeleteStudent = async () => {
    if (!deleteTarget) return;
    const { nisn, name } = deleteTarget;
    setDeleteTarget(null);
    try {
      const ok = await adminDeleteStudent(nisn);
      if (ok) {
        setStudents((prev) => prev.filter((s) => s.nisn !== nisn));
        onToast(`Akun ${name} dihapus.`, 'info');
      } else {
        onToast('Gagal menghapus akun siswa.', 'error');
      }
    } catch {
      onToast('Gagal menghapus akun siswa.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-[#111827]">
            Kalender Resmi, Progres Bab &amp; Akun Siswa
          </h3>
          <p className="text-xs text-[#6B7280]">
            Perubahan langsung tampil pada beranda seluruh siswa.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#111827]/14 bg-white px-3 text-xs font-semibold text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {/* 1. Learning Progress Control */}
      <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-4">
        <h4 className="text-sm font-semibold text-[#111827]">
          1. Kendali Progres Pembelajaran (7 Bab Kelas X)
        </h4>
        <div className="space-y-3">
          {progress.map((item) => {
            const subj = SUBJECT_META[item.subject_id] ?? SUBJECT_META.geografi;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#111827]/10 bg-[#F7F8FA] p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: subj.accent }}
                    />
                    <span className="text-xs font-semibold text-[#6B7280]">{subj.shortName}</span>
                    <span className="text-sm font-semibold text-[#111827]">
                      {item.chapter_code}: {item.chapter_title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSaveProgress(item)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#111827] px-3 text-xs font-semibold text-white hover:bg-[#36312A] cursor-pointer"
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
                    className="min-h-[38px] rounded-lg border border-[#111827]/14 bg-white px-2.5 text-xs"
                  >
                    <option value="NOT_STARTED">Terjadwal</option>
                    <option value="IN_PROGRESS">Berjalan</option>
                    <option value="COMPLETED">Selesai</option>
                  </select>

                  <label className="flex items-center gap-2 text-xs text-[#4B5563] tabular-nums">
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
                    <span className="w-9 text-right font-semibold text-[#111827]">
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
                    className="min-h-[38px] rounded-lg border border-[#111827]/14 bg-white px-3 text-xs text-[#111827]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Official Calendar Manager */}
      <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#4B5563]" />
          <h4 className="text-sm font-semibold text-[#111827]">
            2. Kalender Resmi (Tampil ke Semua Siswa)
          </h4>
        </div>

        <form
          onSubmit={(e) => void handleAddEvent(e)}
          className="rounded-xl border border-[#111827]/10 bg-[#F7F8FA] p-4 grid grid-cols-1 md:grid-cols-6 gap-2.5"
        >
          <input
            type="text"
            required
            placeholder="Judul agenda (contoh: Blok Tes Bab 2)"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            className="md:col-span-2 min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-3 text-xs"
          />
          <select
            value={evSubject}
            onChange={(e) => setEvSubject(e.target.value as 'all' | SubjectId)}
            className="min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-2.5 text-xs"
          >
            <option value="all">Lintas Mapel</option>
            <option value="geografi">Geografi</option>
            <option value="antropologi">Antropologi</option>
            <option value="pkn">PKN</option>
          </select>
          <select
            value={evCat}
            onChange={(e) => setEvCat(e.target.value as CalendarCategory)}
            className="min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-2.5 text-xs"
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
            className="min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-2.5 text-xs"
          />
          <input
            type="time"
            value={evTime}
            onChange={(e) => setEvTime(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-2.5 text-xs"
          />
          <input
            type="text"
            placeholder="Catatan/instruksi tambahan (opsional)"
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            className="md:col-span-5 min-h-[40px] rounded-lg border border-[#111827]/14 bg-white px-3 text-xs"
          />
          <button
            type="submit"
            disabled={addingEvent}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-[#111827] px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {addingEvent ? 'Menyimpan...' : 'Publikasikan'}
          </button>
        </form>

        <div className="divide-y divide-[#111827]/8">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-semibold text-[#111827]">{ev.title}</span>
                <span className="ml-2 text-[#6B7280] tabular-nums">
                  {ev.event_date} {ev.event_time} · {ev.category} · {ev.subject_id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteEvent(ev.id)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Registered Student Accounts, Bulk Import & Random PIN */}
      <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#4B5563]" />
          <div>
            <h4 className="text-sm font-semibold text-[#111827]">
              3. Kelola Akun Siswa ({students.length})
            </h4>
            <p className="text-xs text-[#6B7280]">
              Impor NISN, Nama, dan Kelas; PIN 6 digit awal dibuat acak dan siswa wajib menggantinya saat login pertama.
            </p>
          </div>
        </div>

        {/* Bulk Import Form */}
        <form
          onSubmit={(e) => void handleBulkImport(e)}
          className="rounded-xl border border-[#111827]/10 bg-[#F7F8FA] p-4 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
            <Upload className="h-3.5 w-3.5" />
            <span>Impor Massal Siswa (format: NISN, Nama Lengkap, Kelas)</span>
          </div>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'0111166794, Nama Siswa 1, H-X\n0127877068, Nama Siswa 2, H-X\n3114167399\tNama Siswa 3\tH-X'}
            className="w-full rounded-lg border border-[#111827]/14 bg-white p-3 font-mono text-xs focus:border-[#111827] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={bulkResetExisting}
                onChange={(e) => setBulkResetExisting(e.target.checked)}
              />
              <span>Acak ulang PIN jika NISN sudah ada</span>
            </label>
            <button
              type="submit"
              disabled={bulkBusy}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#111827] px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{bulkBusy ? 'Memproses...' : 'Buat Akun & Acak PIN'}</span>
            </button>
          </div>
        </form>

        {/* One-time Generated Credentials Table */}
        {generatedCreds.length > 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-emerald-900">
                Kredensial Baru ({generatedCreds.length} siswa) — simpan sebelum menutup halaman!
              </p>
              <button
                type="button"
                onClick={handleDownloadCredsCsv}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-800 px-3 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh CSV Kredensial
              </button>
            </div>
            <div className="overflow-x-auto max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-200 text-emerald-900">
                    <th className="py-1.5 pr-3 font-medium">NISN</th>
                    <th className="py-1.5 pr-3 font-medium">Nama</th>
                    <th className="py-1.5 pr-3 font-medium">Kelas</th>
                    <th className="py-1.5 font-medium">PIN Awal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {generatedCreds.map((c) => (
                    <tr key={c.nisn}>
                      <td className="py-1.5 pr-3 font-mono-data">{c.nisn}</td>
                      <td className="py-1.5 pr-3">{c.fullName}</td>
                      <td className="py-1.5 pr-3">{c.className}</td>
                      <td className="py-1.5 font-mono-data font-bold text-emerald-900">
                        {c.pin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {lastResetNote ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            PIN baru untuk <strong>{lastResetNote.name}</strong> ({lastResetNote.nisn}):{' '}
            <strong className="font-mono-data text-sm">{lastResetNote.pin}</strong> — segera sampaikan ke siswa.
          </div>
        ) : null}

        {students.length === 0 ? (
          <p className="text-xs text-[#6B7280]">
            Belum ada akun siswa terdaftar. Gunakan formulir impor di atas untuk membuat akun NISN + PIN acak.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#111827]/10 text-[#6B7280]">
                  <th className="py-2 pr-3 font-medium">NISN (Username)</th>
                  <th className="py-2 pr-3 font-medium">Nama</th>
                  <th className="py-2 pr-3 font-medium">Kelas</th>
                  <th className="py-2 font-medium text-right">Aksi PIN &amp; Akun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111827]/8">
                {students.map((st) => (
                  <tr key={st.nisn}>
                    <td className="py-2 pr-3 font-mono-data">{st.nisn}</td>
                    <td className="py-2 pr-3 font-medium text-[#111827]">{st.full_name}</td>
                    <td className="py-2 pr-3 text-[#4B5563]">{st.class_name}</td>
                    <td className="py-2 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="PIN baru"
                          value={pinDraft[st.nisn] ?? ''}
                          onChange={(e) =>
                            setPinDraft((p) => ({
                              ...p,
                              [st.nisn]: e.target.value.replace(/\D/g, '').slice(0, 10),
                            }))
                          }
                          className="w-20 rounded-md border border-[#111827]/14 px-2 py-1 text-xs font-mono-data"
                        />
                        <button
                          type="button"
                          onClick={() => void handleResetPin(st.nisn, st.full_name, false)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#111827]/14 bg-[#F7F8FA] px-2.5 py-1 text-xs font-semibold text-[#111827] cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          Set
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResetPin(st.nisn, st.full_name, true)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-md bg-[#111827] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                          Acak
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(st.nisn, st.full_name)}
                          aria-label={`Hapus ${st.full_name}`}
                          className="inline-flex min-h-[36px] items-center rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Akun Siswa?"
        description={
          deleteTarget
            ? `Hapus akun siswa ${deleteTarget.name} (NISN ${deleteTarget.nisn})? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus Akun"
        cancelLabel="Batal"
        destructive
        onConfirm={() => void executeDeleteStudent()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
