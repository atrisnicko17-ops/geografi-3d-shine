import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  Save,
  User,
} from 'lucide-react';
import { EXPLORER_AVATARS, getAvatarById } from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';
import {
  clearStudentSession,
  fetchStudentMe,
  loginStudent,
  registerStudent,
  updateStudentProfile,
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
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [nisn, setNisn] = useState('');
  const [pin, setPin] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('X-A');
  const [avatarId, setAvatarId] = useState('vulkan');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [quizHistory, setQuizHistory] = useState<StudentQuizHistoryItem[]>([]);
  const [examHistory, setExamHistory] = useState<StudentExamHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [newPin, setNewPin] = useState('');
  const [editAvatar, setEditAvatar] = useState(studentProfile?.avatarId ?? 'vulkan');

  useEffect(() => {
    if (!studentProfile) {
      setQuizHistory([]);
      setExamHistory([]);
      return;
    }
    setEditAvatar(studentProfile.avatarId);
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await loginStudent({ nisn, pin });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onAuthChange(res.profile);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await registerStudent({
        nisn,
        fullName,
        className,
        pin,
        avatarId,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onAuthChange(res.profile);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      const res = await updateStudentProfile({
        avatarId: editAvatar,
        ...(newPin.trim() ? { newPin: newPin.trim() } : {}),
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setNewPin('');
      if (studentProfile) {
        onAuthChange({ ...studentProfile, avatarId: editAvatar });
      }
      setInfoMsg('Perubahan profil tersimpan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearStudentSession();
    onAuthChange(null);
  };

  if (!studentProfile) {
    return (
      <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 py-8 pb-24">
        <div className="mx-auto max-w-[460px] space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-[#1F1B16]">Profil Siswa</h2>
            <p className="text-sm text-[#5A5248]">
              Masuk memakai NISN dan PIN untuk menyimpan riwayat nilai serta catatan kalender pribadi.
            </p>
          </div>

          <div className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F3F3EE] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setErrorMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authTab === 'login' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setErrorMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authTab === 'register' ? 'bg-white text-[#1F1B16] shadow-xs' : 'text-[#5A5248]'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {errorMsg ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {errorMsg}
              </div>
            ) : null}

            {authTab === 'login' ? (
              <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#4F473E] mb-1">
                    NISN (4–12 digit angka)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    placeholder="Contoh: 0091234567"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4F473E] mb-1">
                    PIN (4–6 digit angka)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Masukkan PIN"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] rounded-xl bg-[#1F1B16] text-sm font-semibold text-white hover:bg-[#36312A] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Memeriksa...' : 'Masuk ke Akun Siswa'}
                </button>
                <p className="text-[11px] text-[#6E655A]">
                  Lupa PIN? Minta Guru mereset PIN melalui Panel Guru.
                </p>
              </form>
            ) : (
              <form onSubmit={(e) => void handleRegister(e)} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#4F473E] mb-1">Nama lengkap</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama sesuai absen"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-[#4F473E] mb-1">Kelas</label>
                    <input
                      type="text"
                      required
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder="X-A"
                      className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4F473E] mb-1">NISN</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={nisn}
                      onChange={(e) => setNisn(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      placeholder="0091234567"
                      className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4F473E] mb-1">
                    Buat PIN (4–6 digit angka)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Minimal 4 digit"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm text-[#1F1B16]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4F473E] mb-1.5">Pilih avatar</label>
                  <div className="grid grid-cols-6 gap-2">
                    {EXPLORER_AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setAvatarId(av.id)}
                        className={`flex flex-col items-center rounded-xl border p-1.5 cursor-pointer ${
                          avatarId === av.id
                            ? 'border-[#1F1B16] bg-[#F6F7F2]'
                            : 'border-[#1F1B16]/10 bg-white'
                        }`}
                        title={av.name}
                      >
                        <ExplorerAvatarBadge
                          avatarKey={av.svgKey}
                          color={av.color}
                          accent={av.accent}
                          size={30}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] rounded-xl bg-[#1F1B16] text-sm font-semibold text-white hover:bg-[#36312A] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Mendaftarkan...' : 'Buat Akun Siswa'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const avatar = getAvatarById(studentProfile.avatarId);
  const filteredQuiz =
    subjectFilter === 'all'
      ? quizHistory
      : quizHistory.filter((q) => q.subject_id === subjectFilter);
  const filteredExam =
    subjectFilter === 'all'
      ? examHistory
      : examHistory.filter((e) => e.subject_id === subjectFilter);

  const avgQuizScore = filteredQuiz.length
    ? Math.round(
        filteredQuiz.reduce((acc, q) => acc + Number(q.score_percent || 0), 0) / filteredQuiz.length
      )
    : 0;

  return (
    <div className="h-full overflow-y-auto bg-[#F6F7F2] px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <div className="mx-auto max-w-[1040px] space-y-6">
        {/* Identity Header */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <ExplorerAvatarBadge
              avatarKey={avatar.svgKey}
              color={avatar.color}
              accent={avatar.accent}
              size={54}
            />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-semibold text-[#1F1B16] truncate">
                {studentProfile.fullName}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5248] tabular-nums">
                Kelas {studentProfile.className} · NISN {studentProfile.nisn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1F1B16]/14 bg-white px-3.5 text-xs font-semibold text-[#5A5248] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </section>

        {/* Quiet Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
            <p className="text-xs text-[#6E655A]">Kuis selesai</p>
            <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">
              {filteredQuiz.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
            <p className="text-xs text-[#6E655A]">Rata-rata kuis</p>
            <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">
              {avgQuizScore}%
            </p>
          </div>
          <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
            <p className="text-xs text-[#6E655A]">Blok tes dikirim</p>
            <p className="mt-1 text-2xl font-semibold text-[#1F1B16] tabular-nums">
              {filteredExam.length}
            </p>
          </div>
        </div>

        {/* Filter Mapel */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Semua mapel' },
            { id: 'geografi', label: 'Geografi' },
            { id: 'antropologi', label: 'Antropologi' },
            { id: 'pkn', label: 'PKN' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSubjectFilter(f.id as 'all' | SubjectId)}
              className={`min-h-[38px] rounded-lg border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                subjectFilter === f.id
                  ? 'border-[#1F1B16] bg-[#1F1B16] text-white'
                  : 'border-[#1F1B16]/12 bg-white text-[#5A5248] hover:bg-[#ECEEE8]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Exam Track Record */}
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

        {/* Edit Profile / Change PIN */}
        <section className="rounded-2xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#5A5248]" />
            <h3 className="text-sm font-semibold text-[#1F1B16]">Pengaturan Akun Siswa</h3>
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
          <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#4F473E] mb-1.5">Avatar</label>
              <div className="flex flex-wrap gap-2">
                {EXPLORER_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setEditAvatar(av.id)}
                    className={`rounded-xl border p-2 cursor-pointer ${
                      editAvatar === av.id
                        ? 'border-[#1F1B16] bg-[#F6F7F2]'
                        : 'border-[#1F1B16]/10 bg-white'
                    }`}
                  >
                    <ExplorerAvatarBadge
                      avatarKey={av.svgKey}
                      color={av.color}
                      accent={av.accent}
                      size={32}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="max-w-xs">
              <label className="block text-xs font-medium text-[#4F473E] mb-1">
                Ganti PIN (opsional, 4–6 digit)
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Kosongkan bila tidak diganti"
                className="w-full min-h-[42px] rounded-xl border border-[#1F1B16]/15 px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1F1B16] px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan Perubahan
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
