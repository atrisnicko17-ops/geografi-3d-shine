import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  Lock,
  LogOut,
  Save,
} from 'lucide-react';
import { getAvatarById } from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';
import {
  clearStudentSession,
  fetchStudentMe,
  updateStudentPin,
} from '../../services/portalService';
import {
  SUBJECT_META,
  type StudentAccountProfile,
  type StudentExamHistoryItem,
  type StudentQuizHistoryItem,
  type SubjectId,
} from '../../types/portal';
import { ExplorerAvatarBadge } from '../quiz/AvatarSelectModal';

export interface StudentProfileViewProps {
  studentProfile: StudentAccountProfile | null;
  onAuthChange: (profile: StudentAccountProfile | null) => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  studentProfile,
  onAuthChange,
}) => {
  const [quizHistory, setQuizHistory] = useState<StudentQuizHistoryItem[]>([]);
  const [examHistory, setExamHistory] = useState<StudentExamHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');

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
      })
      .finally(() => setLoadingHistory(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentProfile?.nisn]);

  const handleLogout = () => {
    clearStudentSession();
    onAuthChange(null);
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const cur = currentPin.replace(/\D/g, '').trim();
    const next = newPin.replace(/\D/g, '').trim();
    const conf = confirmPin.replace(/\D/g, '').trim();
    if (cur.length < 4 || cur.length > 6) {
      setErrorMsg('Masukkan PIN saat ini (4–6 digit angka).');
      return;
    }
    if (next.length < 4 || next.length > 6) {
      setErrorMsg('PIN baru harus 4–6 digit angka.');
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
      setInfoMsg('PIN berhasil diperbarui.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!studentProfile) {
    return null;
  }

  const avatar = getAvatarById(studentProfile.avatarId);
  const filteredQuiz =
    subjectFilter === 'all'
      ? quizHistory
      : quizHistory.filter((q) => q.subject_id === subjectFilter);
  const filteredExam =
    subjectFilter === 'all'
      ? examHistory
      : examHistory.filter((ex) => ex.subject_id === subjectFilter);

  const avgQuizScore =
    filteredQuiz.length > 0
      ? Math.round(
          filteredQuiz.reduce((sum, q) => sum + Number(q.score_percent || 0), 0) /
            filteredQuiz.length
        )
      : null;

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-[1040px] space-y-6 pb-8">
        {/* Identity Summary Header (Locked NISN / Username) */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="shrink-0">
              <ExplorerAvatarBadge
                avatarKey={avatar.svgKey}
                color={avatar.color}
                accent={avatar.accent}
                size={52}
              />
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="truncate text-lg sm:text-xl font-semibold text-[#1F1B16]">
                {studentProfile.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5248]">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#1F1B16]/12 bg-[#F6F7F2] px-2 py-0.5 font-medium tabular-nums text-[#1F1B16]">
                  <Lock className="h-3 w-3 text-[#6E655A]" />
                  Username / NISN: {studentProfile.nisn}
                </span>
                <span className="rounded-md bg-[#ECEEE8] px-2 py-0.5 font-medium">
                  Kelas {studentProfile.className}
                </span>
              </div>
              <p className="text-[11px] text-[#6E655A]">
                Username (NISN), nama, dan kelas dikunci oleh Guru. Anda hanya dapat mengubah PIN.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </section>

        {/* Stats Row & Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Semua Mapel' },
                { id: 'geografi', label: 'Geografi' },
                { id: 'antropologi', label: 'Antropologi' },
                { id: 'pkn', label: 'PKN' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSubjectFilter(opt.id)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  subjectFilter === opt.id
                    ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F6F7F2]'
                    : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#4F473E] hover:bg-[#ECEEE8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5A5248] tabular-nums">
            <span>
              Blok Tes: <strong className="text-[#1F1B16]">{filteredExam.length}</strong>
            </span>
            <span>
              Kuis: <strong className="text-[#1F1B16]">{filteredQuiz.length}</strong>
            </span>
            {avgQuizScore !== null ? (
              <span>
                Rata-rata: <strong className="text-[#1F1B16]">{avgQuizScore}%</strong>
              </span>
            ) : null}
          </div>
        </div>

        {/* Block Test History */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#5A5248]" />
            <h3 className="text-sm font-semibold text-[#1F1B16]">Riwayat Nilai Blok Tes</h3>
          </div>
          {loadingHistory ? (
            <p className="text-xs text-[#6E655A]">Memuat riwayat...</p>
          ) : filteredExam.length === 0 ? (
            <p className="text-xs text-[#6E655A]">
              Belum ada Blok Tes yang dikirim untuk filter ini.
            </p>
          ) : (
            <div className="divide-y divide-[#1F1B16]/8">
              {filteredExam.map((ex) => {
                const subj = SUBJECT_META[ex.subject_id] ?? SUBJECT_META.geografi;
                const finalScore = ex.teacher_score ?? ex.auto_score;
                return (
                  <div
                    key={ex.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F1B16]">
                        {ex.assignment_title || ex.sphere}
                      </p>
                      <p className="text-xs text-[#6E655A]">
                        {subj.shortName} ·{' '}
                        {new Date(ex.submitted_at).toLocaleDateString('id-ID')} ·{' '}
                        {ex.status === 'dinilai' ? 'Sudah dinilai Guru' : 'Terkirim'}
                      </p>
                      {ex.teacher_feedback ? (
                        <p className="mt-1 text-xs text-[#4F473E]">
                          Catatan: {ex.teacher_feedback}
                        </p>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center rounded-lg bg-[#F6F7F2] px-3 py-1.5 text-sm font-semibold text-[#1F1B16] tabular-nums">
                      {finalScore}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quiz Track Record */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#5A5248]" />
            <h3 className="text-sm font-semibold text-[#1F1B16]">Riwayat Latihan Kuis</h3>
          </div>
          {loadingHistory ? (
            <p className="text-xs text-[#6E655A]">Memuat riwayat...</p>
          ) : filteredQuiz.length === 0 ? (
            <p className="text-xs text-[#6E655A]">
              Belum ada latihan kuis tercatat. Mulai bermain di menu Mapel.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#1F1B16]/10 text-[#6E655A]">
                    <th className="py-2 pr-3 font-medium">Game</th>
                    <th className="py-2 pr-3 font-medium">Mapel</th>
                    <th className="py-2 pr-3 font-medium text-right">Benar</th>
                    <th className="py-2 pr-3 font-medium text-right">Skor</th>
                    <th className="py-2 font-medium text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F1B16]/8">
                  {filteredQuiz.map((q) => (
                    <tr key={q.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#1F1B16]">{q.game_title}</td>
                      <td className="py-2.5 pr-3 text-[#5A5248]">
                        {(SUBJECT_META[q.subject_id] ?? SUBJECT_META.geografi).shortName}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        {q.correct_count}/{q.total_questions}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                        {q.score_percent}%
                      </td>
                      <td className="py-2.5 text-right text-[#6E655A] tabular-nums">
                        {formatElapsedMs(q.elapsed_ms)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Change PIN Only */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#5A5248]" />
            <div>
              <h3 className="text-sm font-semibold text-[#1F1B16]">Ubah PIN Keamanan</h3>
              <p className="text-[11px] text-[#6E655A]">
                Hanya PIN yang dapat diubah. Username (NISN) bersifat tetap.
              </p>
            </div>
          </div>

          {errorMsg ? (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{errorMsg}</p>
          ) : null}
          {infoMsg ? (
            <p className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {infoMsg}
            </p>
          ) : null}

          <form
            onSubmit={(e) => void handleChangePin(e)}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-[#4F473E] mb-1">
                PIN Saat Ini
              </label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="4–6 digit"
                className="w-full min-h-[42px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4F473E] mb-1">
                PIN Baru (4–6 digit)
              </label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="PIN baru"
                className="w-full min-h-[42px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4F473E] mb-1">
                Konfirmasi PIN Baru
              </label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Ulangi PIN baru"
                className="w-full min-h-[42px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1F1B16] px-4 text-xs font-semibold text-white hover:bg-[#332D26] cursor-pointer disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{submitting ? 'Menyimpan...' : 'Simpan PIN Baru'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
