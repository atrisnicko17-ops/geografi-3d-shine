import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Film,
  KeyRound,
  Lock,
  LogOut,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { formatElapsedMs } from '../../lib/quizStore';
import {
  fetchStudentMe,
  logoutStudent,
  updateStudentAvatar,
  updateStudentPin,
} from '../../services/portalService';
import {
  SUBJECT_META,
  type StudentAccountProfile,
  type StudentActivityRow,
  type StudentExamHistoryItem,
  type StudentQuizHistoryItem,
  type SubjectId,
} from '../../types/portal';

export interface StudentProfileViewProps {
  studentProfile: StudentAccountProfile | null;
  onAuthChange: (profile: StudentAccountProfile | null) => void;
}

function fmtMinutes(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

async function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const webp = canvas.toDataURL('image/webp', 0.8);
        if (webp.startsWith('data:image/webp') && webp.length <= 90000) {
          resolve(webp);
          return;
        }
        const jpg = canvas.toDataURL('image/jpeg', 0.78);
        if (jpg.length > 95000) {
          reject(new Error('Ukuran foto terlalu besar. Pilih gambar lain.'));
          return;
        }
        resolve(jpg);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  studentProfile,
  onAuthChange,
}) => {
  const [quizHistory, setQuizHistory] = useState<StudentQuizHistoryItem[]>([]);
  const [examHistory, setExamHistory] = useState<StudentExamHistoryItem[]>([]);
  const [activityHistory, setActivityHistory] = useState<StudentActivityRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');

  const [avatarBusy, setAvatarBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!studentProfile) {
      setQuizHistory([]);
      setExamHistory([]);
      setActivityHistory([]);
      return;
    }
    setLoadingHistory(true);
    void fetchStudentMe()
      .then((res) => {
        if (!res) {
          onAuthChange(null);
          return;
        }
        onAuthChange(res.profile);
        setQuizHistory(res.quizHistory);
        setExamHistory(res.examHistory);
        setActivityHistory(res.activityHistory);
      })
      .finally(() => setLoadingHistory(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentProfile?.nisn]);

  const handleLogout = async () => {
    await logoutStudent();
    onAuthChange(null);
  };

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !studentProfile) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setAvatarBusy(true);
    try {
      const dataUrl = await compressAvatarFile(file);
      const res = await updateStudentAvatar(dataUrl);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onAuthChange({ ...studentProfile, photoDataUrl: res.photoDataUrl });
      setInfoMsg('Foto profil diperbarui.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui foto.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!studentProfile) return;
    setAvatarBusy(true);
    try {
      const res = await updateStudentAvatar(null);
      if (res.ok) {
        onAuthChange({ ...studentProfile, photoDataUrl: null });
        setInfoMsg('Foto profil dihapus.');
      }
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const cur = currentPin.replace(/\D/g, '').trim();
    const next = newPin.replace(/\D/g, '').trim();
    const conf = confirmPin.replace(/\D/g, '').trim();
    if (cur.length < 4 || cur.length > 10) {
      setErrorMsg('Masukkan PIN saat ini (4–10 digit).');
      return;
    }
    if (next.length < 4 || next.length > 10) {
      setErrorMsg('PIN baru harus 4–10 digit angka.');
      return;
    }
    if (cur === next) {
      setErrorMsg('PIN baru harus berbeda dari PIN sebelumnya.');
      return;
    }
    if (next !== conf) {
      setErrorMsg('Konfirmasi PIN baru tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await updateStudentPin({ currentPin: cur, newPin: next });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      onAuthChange({ ...studentProfile!, mustChangePin: false });
      setInfoMsg('PIN berhasil diperbarui.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!studentProfile) return null;

  const filteredQuiz =
    subjectFilter === 'all'
      ? quizHistory
      : quizHistory.filter((q) => q.subject_id === subjectFilter);
  const filteredExam =
    subjectFilter === 'all'
      ? examHistory
      : examHistory.filter((ex) => ex.subject_id === subjectFilter);
  const filteredAct =
    subjectFilter === 'all'
      ? activityHistory
      : activityHistory.filter((a) => a.subject_id === subjectFilter);

  const avgQuizScore =
    filteredQuiz.length > 0
      ? Math.round(
          filteredQuiz.reduce((sum, q) => sum + Number(q.score_percent || 0), 0) /
            filteredQuiz.length
        )
      : null;

  const totalWatchSec = filteredAct
    .filter((a) => a.activity_type === 'video')
    .reduce((sum, a) => sum + (a.watched_seconds || 0), 0);
  const materialsCount = filteredAct.filter((a) => a.activity_type === 'material').length;

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1000px] space-y-6 pb-8">
        {/* Identity Header */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {studentProfile.photoDataUrl ? (
                <img
                  src={studentProfile.photoDataUrl}
                  alt={studentProfile.fullName}
                  width={68}
                  height={68}
                  className="h-[68px] w-[68px] rounded-2xl object-cover border border-[#E4E7EC]"
                />
              ) : (
                <span className="flex h-[68px] w-[68px] items-center justify-center rounded-2xl bg-[#F1F3F6] text-[#4B5563] border border-[#E4E7EC]">
                  <User className="h-7 w-7" strokeWidth={1.6} />
                </span>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => void handlePickPhoto(e)}
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <h2 className="truncate text-lg sm:text-xl font-semibold text-[#111827]">
                {studentProfile.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#E4E7EC] bg-[#F7F8FA] px-2 py-0.5 font-medium tabular-nums text-[#111827]">
                  <Lock className="h-3 w-3 text-[#6B7280]" />
                  NISN {studentProfile.nisn}
                </span>
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 font-medium">
                  Kelas {studentProfile.className}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer disabled:opacity-50"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{avatarBusy ? 'Menyimpan...' : 'Ganti foto'}</span>
                </button>
                {studentProfile.photoDataUrl ? (
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => void handleRemovePhoto()}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs text-[#6B7280] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </section>

        {/* Feedback */}
        {errorMsg ? (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {errorMsg}
          </p>
        ) : null}
        {infoMsg ? (
          <p className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {infoMsg}
          </p>
        ) : null}

        {/* Filter + Compact Stat Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua', color: '#111827' },
                { id: 'geografi', label: 'Geografi', color: SUBJECT_META.geografi.accent },
                { id: 'antropologi', label: 'Antropologi', color: SUBJECT_META.antropologi.accent },
                { id: 'pkn', label: 'PKN', color: SUBJECT_META.pkn.accent },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSubjectFilter(opt.id)}
                style={
                  subjectFilter === opt.id
                    ? { backgroundColor: opt.color, borderColor: opt.color, color: '#FFFFFF' }
                    : undefined
                }
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  subjectFilter === opt.id
                    ? ''
                    : 'border-[#E4E7EC] bg-white text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
            <p className="text-xs text-[#6B7280]">Blok Tes dikirim</p>
            <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">{filteredExam.length}</p>
          </div>
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
            <p className="text-xs text-[#6B7280]">Rata-rata kuis</p>
            <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">
              {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
            <p className="text-xs text-[#6B7280]">Durasi tonton video</p>
            <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">{fmtMinutes(totalWatchSec)}</p>
          </div>
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
            <p className="text-xs text-[#6B7280]">Materi dibuka</p>
            <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">{materialsCount}</p>
          </div>
        </div>

        {/* Learning Progress History */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#6B7280]" strokeWidth={1.6} />
            <h3 className="text-sm font-semibold text-[#111827]">Progres belajar saya</h3>
          </div>
          {loadingHistory ? (
            <p className="text-xs text-[#6B7280]">Memuat...</p>
          ) : filteredAct.length === 0 ? (
            <p className="text-xs text-[#6B7280]">Belum ada riwayat video atau materi yang tercatat.</p>
          ) : (
            <div className="divide-y divide-[#F1F3F6]">
              {filteredAct.map((act) => {
                const meta = SUBJECT_META[act.subject_id] ?? SUBJECT_META.geografi;
                return (
                  <div key={act.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                        style={{ backgroundColor: meta.softBg, color: meta.ink }}
                      >
                        {act.activity_type === 'video' ? (
                          <Film className="h-3.5 w-3.5" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs sm:text-sm font-medium text-[#111827]">
                          {act.item_title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] tabular-nums">
                          {meta.shortName} ·{' '}
                          {act.activity_type === 'video'
                            ? `${fmtMinutes(act.watched_seconds)} / ${fmtMinutes(act.duration_seconds)}`
                            : `Dibaca ${act.progress_pct}%`}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 text-xs font-semibold tabular-nums"
                      style={{ color: meta.ink }}
                    >
                      {act.progress_pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Block Test History */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[#6B7280]" strokeWidth={1.6} />
              <h3 className="text-sm font-semibold text-[#111827]">Riwayat Blok Tes</h3>
            </div>
            <span className="rounded-md bg-[#F1F3F6] px-2.5 py-1 text-xs font-medium text-[#4B5563] tabular-nums">
              Target nilai (KKM): 75
            </span>
          </div>
          {loadingHistory ? (
            <p className="text-xs text-[#6B7280]">Memuat...</p>
          ) : filteredExam.length === 0 ? (
            <p className="text-xs text-[#6B7280]">Belum ada Blok Tes yang dikirim.</p>
          ) : (
            <div className="divide-y divide-[#F1F3F6]">
              {filteredExam.map((ex) => {
                const subj = SUBJECT_META[ex.subject_id] ?? SUBJECT_META.geografi;
                const finalScore = ex.teacher_score ?? ex.auto_score;
                return (
                  <div key={ex.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111827]">
                        {ex.assignment_title || ex.sphere}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {subj.shortName} · {new Date(ex.submitted_at).toLocaleDateString('id-ID')} ·{' '}
                        {ex.status === 'dinilai' ? 'Dinilai' : 'Terkirim'}
                      </p>
                      {ex.teacher_feedback ? (
                        <p className="mt-1 text-xs text-[#374151]">{ex.teacher_feedback}</p>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center rounded-lg bg-[#F1F3F6] px-3 py-1.5 text-sm font-semibold text-[#111827] tabular-nums">
                      {finalScore}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quiz History */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#6B7280]" strokeWidth={1.6} />
            <h3 className="text-sm font-semibold text-[#111827]">Riwayat kuis</h3>
          </div>
          {loadingHistory ? (
            <p className="text-xs text-[#6B7280]">Memuat...</p>
          ) : filteredQuiz.length === 0 ? (
            <p className="text-xs text-[#6B7280]">Belum ada riwayat kuis.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7EC] text-[#6B7280]">
                    <th className="py-2 pr-3 font-medium">Game</th>
                    <th className="py-2 pr-3 font-medium">Mapel</th>
                    <th className="py-2 pr-3 font-medium text-right">Benar</th>
                    <th className="py-2 pr-3 font-medium text-right">Skor</th>
                    <th className="py-2 font-medium text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F6]">
                  {filteredQuiz.map((q) => {
                    const meta = SUBJECT_META[q.subject_id] ?? SUBJECT_META.geografi;
                    return (
                      <tr key={q.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#111827]">{q.game_title}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className="inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium"
                            style={{ backgroundColor: meta.softBg, color: meta.ink }}
                          >
                            {meta.shortName}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-right tabular-nums">
                          {q.correct_count}/{q.total_questions}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                          {q.score_percent}%
                        </td>
                        <td className="py-2.5 text-right text-[#6B7280] tabular-nums">
                          {formatElapsedMs(q.elapsed_ms)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Change PIN (4-10 digits) */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#6B7280]" strokeWidth={1.6} />
            <h3 className="text-sm font-semibold text-[#111827]">Ubah PIN (4–10 digit)</h3>
          </div>
          <form
            onSubmit={(e) => void handleChangePin(e)}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">PIN saat ini</label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="4–10 digit"
                className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">PIN baru</label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="4–10 digit"
                className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">Konfirmasi PIN baru</label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Ulangi PIN baru"
                className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#111827] px-4 text-xs font-medium text-white hover:bg-[#1F2937] cursor-pointer disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{submitting ? 'Menyimpan...' : 'Simpan PIN baru'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
