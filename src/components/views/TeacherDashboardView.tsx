import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Printer,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
} from 'lucide-react';
import {
  getAllQuizGames,
  SPHERE_QUIZ_META,
  type QuizGameItem,
  type SphereQuizCategory,
} from '../../data/quizGamesData';
import {
  deleteQuestionOverride,
  downloadQuizAttemptsCsv,
  formatElapsedMs,
  getEditableQuestionsForGame,
  getLeaderboard,
  isGameLocked,
  pushQuizLocksToCloud,
  pushQuizOverrideToCloud,
  resetGameOverrides,
  saveQuestionOverride,
  setQuizLock,
  setSphereLock,
  supportsQuestionOverrides,
  type EditableQuizQuestion,
} from '../../lib/quizStore';
import {
  addAdminBlockTestQuestion,
  adminToggleAssignment,
  adminToggleGlobalPortal,
  changeAdminPassword,
  deleteAdminBlockTestQuestion,
  downloadSubmissionsCsv,
  fetchAdminAssignmentQuestions,
  fetchAdminAssignments,
  fetchAuditLogs,
  fetchPortalStatus,
  fetchStudentSubmissions,
  formatTaskServiceError,
  getStoredAdminToken,
  gradeStudentSubmission,
  signInAdmin,
  signOutAdmin,
  updateAdminBlockTestQuestion,
  updateAssignmentSettings,
  updateAssignmentToken,
  type AdminBlockTestQuestion,
  type AdminSessionInfo,
  type AuditLogRecord,
  type StudentSubmissionRecord,
} from '../../services/taskService';
import type { TaskAssignmentMeta } from '../../types/geosfer';
import { AdminCalendarProgressTab } from './AdminCalendarProgressTab';
import { AdminStudentActivityTab } from './AdminStudentActivityTab';
import { AdminMonitoringBackupTab, getBackupReminderState } from './AdminMonitoringBackupTab';
import { ProctorDashboardTab } from './ProctorDashboardTab';
import { adminRotateAllAssignmentTokens } from '../../services/portalService';
import { useToast } from '../ui/ToastProvider';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { formatFriendlyError } from '../../lib/errorMessages';

type TeacherTab =
  | 'ringkasan'
  | 'aktivitas'
  | 'kalender'
  | 'blok-tes'
  | 'pengawas'
  | 'nilai'
  | 'kuis'
  | 'rekap-kuis'
  | 'monitoring'
  | 'keamanan';

export interface TeacherDashboardViewProps {
  adminSession: AdminSessionInfo;
  onSessionChanged: (session: AdminSessionInfo) => void;
  onBackToAtlas: () => void;
  onPortalUpdated?: () => void;
  embedded?: boolean;
}

const SPHERE_LABELS: Record<string, string> = {
  litosfer: 'Bab 4 · Litosfer (Geografi)',
  atmosfer: 'Bab 5 · Atmosfer (Geografi)',
  hidrosfer: 'Bab 6 · Hidrosfer (Geografi)',
  evaluasi: 'Terpadu · Fase E',
  'ant-bab2': 'Bab 2 · Diferensiasi Sosial (Antropologi)',
  'ant-bab3': 'Bab 3 · Stratifikasi Sosial (Antropologi)',
  'pkn-bab3': 'Bab 3 · Bhinneka Tunggal Ika (PKN)',
  'pkn-bab4': 'Bab 4 · NKRI & Bela Negara (PKN)',
};

const TAB_GROUPS: Array<{
  title: string;
  items: Array<{
    id: TeacherTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    title: 'Ujian',
    items: [
      { id: 'blok-tes', label: 'Blok Tes & Token', icon: KeyRound },
      { id: 'pengawas', label: 'Pengawas Live', icon: Radio },
      { id: 'nilai', label: 'Nilai & Pengumpulan', icon: ClipboardList },
    ],
  },
  {
    title: 'Kuis',
    items: [
      { id: 'kuis', label: 'Kelola Kuis & Soal', icon: FileSpreadsheet },
      { id: 'rekap-kuis', label: 'Rekap Kuis', icon: Trophy },
    ],
  },
  {
    title: 'Siswa & Kalender',
    items: [
      { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
      { id: 'aktivitas', label: 'Aktivitas Siswa', icon: Activity },
      { id: 'kalender', label: 'Kalender & Progres', icon: Calendar },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { id: 'monitoring', label: 'Monitoring & Backup', icon: Database },
      { id: 'keamanan', label: 'Keamanan & Sandi', icon: ShieldCheck },
    ],
  },
];

const SPHERE_SUBJECT_MAP: Record<SphereQuizCategory, 'geografi' | 'antropologi' | 'pkn'> = {
  litosfer: 'geografi',
  atmosfer: 'geografi',
  hidrosfer: 'geografi',
  'ant-bab2': 'antropologi',
  'ant-bab3': 'antropologi',
  'pkn-bab3': 'pkn',
  'pkn-bab4': 'pkn',
};

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  adminSession,
  onSessionChanged,
  onBackToAtlas,
  onPortalUpdated,
  embedded = false,
}) => {
  const { showToast: pushGlobalToast } = useToast();
  const [activeTab, setActiveTab] = useState<TeacherTab>('ringkasan');
  const [backupReminder, setBackupReminder] = useState(() => getBackupReminderState());

  // Login form state
  const [loginEmail, setLoginEmail] = useState('atris.nicko17@admin.sma.belajar.id');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Portal & Block Tests data
  const [globalOpen, setGlobalOpen] = useState(false);
  const [portalNote, setPortalNote] = useState('');
  const [assignments, setAssignments] = useState<TaskAssignmentMeta[]>([]);
  const [submissions, setSubmissions] = useState<StudentSubmissionRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataLoadError, setDataLoadError] = useState<string | null>(null);

  // Confirm Dialogs
  const [confirmRotateAllOpen, setConfirmRotateAllOpen] = useState(false);
  const [rotatingAllTokens, setRotatingAllTokens] = useState(false);
  const [confirmBulkQuiz, setConfirmBulkQuiz] = useState<{
    sphere: SphereQuizCategory;
    label: string;
    lock: boolean;
  } | null>(null);

  // Token editing & Block Test question editor
  const [tokenDrafts, setTokenDrafts] = useState<Record<string, string>>({});
  const [timerDrafts, setTimerDrafts] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingBlockTestId, setEditingBlockTestId] = useState<string | null>(null);
  const [blockQuestions, setBlockQuestions] = useState<AdminBlockTestQuestion[]>([]);
  const [btEditQ, setBtEditQ] = useState<Omit<AdminBlockTestQuestion, 'assignmentId' | 'orderNum'> | null>(null);
  const [btIsNew, setBtIsNew] = useState(false);
  const [btSaving, setBtSaving] = useState(false);

  // Submissions grading
  const [subFilter, setSubFilter] = useState<string>('all');
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeScore, setGradeScore] = useState<string>('');
  const [gradeFeedback, setGradeFeedback] = useState<string>('');

  // Quiz lock & Bank Soal state
  const [lockTick, setLockTick] = useState(0);
  const [quizSubjectFilter, setQuizSubjectFilter] = useState<'all' | 'geografi' | 'antropologi' | 'pkn'>('all');
  const [quizSearch, setQuizSearch] = useState('');
  const allQuizGames = useMemo(() => getAllQuizGames(), []);
  const [selectedQuizId, setSelectedQuizId] = useState<string>(
    () => getAllQuizGames().find(supportsQuestionOverrides)?.id ?? getAllQuizGames()[0].id
  );
  const [editingQuestion, setEditingQuestion] = useState<EditableQuizQuestion | null>(null);
  const [isNewQuestion, setIsNewQuestion] = useState(false);

  // Quiz recap filters
  const [recapSphere, setRecapSphere] = useState<'all' | SphereQuizCategory>('all');
  const [recapGame, setRecapGame] = useState<string>('all');
  const [recapSearch, setRecapSearch] = useState('');

  // Change password state
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurPwd, setShowCurPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);

  const showToast = useCallback(
    (kind: 'ok' | 'err', text: string) => {
      pushGlobalToast(text, kind === 'ok' ? 'success' : 'error');
    },
    [pushGlobalToast]
  );

  const loadAllTeacherData = useCallback(async () => {
    if (!adminSession.isAdmin) return;
    setLoadingData(true);
    setDataLoadError(null);
    try {
      const [portal, adminAsg, subs, logs] = await Promise.all([
        fetchPortalStatus(),
        fetchAdminAssignments(),
        fetchStudentSubmissions(),
        fetchAuditLogs(60),
      ]);
      setGlobalOpen(portal.globalPortalOpen);
      setPortalNote(portal.portalNote ?? '');
      setAssignments(adminAsg);
      setSubmissions(subs);
      setAuditLogs(logs);
      const nextDrafts: Record<string, string> = {};
      const nextTimers: Record<string, string> = {};
      for (const a of adminAsg) {
        nextDrafts[a.id] = a.accessToken ?? '';
        nextTimers[a.id] = String(a.estimatedMinutes ?? 35);
      }
      setTokenDrafts(nextDrafts);
      setTimerDrafts(nextTimers);
    } catch (err) {
      const msg = formatFriendlyError(err, formatTaskServiceError(err, 'Gagal memuat data Panel Guru.'));
      setDataLoadError(msg);
      showToast('err', msg);
    } finally {
      setLoadingData(false);
    }
  }, [adminSession.isAdmin, showToast]);

  useEffect(() => {
    if (adminSession.isAdmin) {
      void loadAllTeacherData();
    }
  }, [adminSession.isAdmin, loadAllTeacherData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginError(null);
    try {
      const info = await signInAdmin(loginEmail, loginPassword);
      setLoginPassword('');
      onSessionChanged(info);
    } catch (err) {
      setLoginError(formatTaskServiceError(err, 'Login Guru gagal.'));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    onSessionChanged({ isAdmin: false, userId: null, email: null });
    onBackToAtlas();
  };

  const handleToggleGlobalPortal = async (next: boolean) => {
    try {
      const updated = await adminToggleGlobalPortal(next, portalNote || null);
      setGlobalOpen(updated);
      onPortalUpdated?.();
      showToast('ok', updated ? 'Gerbang Portal Tugas dibuka.' : 'Gerbang Portal Tugas ditutup.');
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal mengubah status portal.'));
    }
  };

  const handleToggleAssignment = async (item: TaskAssignmentMeta) => {
    try {
      const next = !item.isOpen;
      await adminToggleAssignment(item.id, next, item.teacherNote);
      setAssignments((prev) => prev.map((a) => (a.id === item.id ? { ...a, isOpen: next } : a)));
      onPortalUpdated?.();
      showToast('ok', `${item.title} ${next ? 'dibuka' : 'dikunci'}.`);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal memperbarui status Blok Tes.'));
    }
  };

  const handleRotateToken = async (item: TaskAssignmentMeta) => {
    try {
      const res = await updateAssignmentToken(item.id, { rotate: true, requiresToken: true });
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === item.id
            ? { ...a, accessToken: res.accessToken, requiresToken: res.requiresToken }
            : a
        )
      );
      setTokenDrafts((prev) => ({ ...prev, [item.id]: res.accessToken ?? '' }));
      showToast('ok', `Token baru dibuat: ${res.accessToken}`);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal mengacak token.'));
    }
  };

  const handleSaveCustomToken = async (item: TaskAssignmentMeta) => {
    const val = (tokenDrafts[item.id] ?? '').trim().toUpperCase();
    if (val.length < 4) {
      showToast('err', 'Token minimal 4 karakter huruf/angka.');
      return;
    }
    try {
      const res = await updateAssignmentToken(item.id, { accessToken: val, requiresToken: true });
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === item.id
            ? { ...a, accessToken: res.accessToken, requiresToken: res.requiresToken }
            : a
        )
      );
      setTokenDrafts((prev) => ({ ...prev, [item.id]: res.accessToken ?? '' }));
      showToast('ok', `Token ${item.title} disimpan.`);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal menyimpan token.'));
    }
  };

  const handleSaveTimer = async (item: TaskAssignmentMeta) => {
    const mins = Math.min(Math.max(Number(timerDrafts[item.id] ?? item.estimatedMinutes), 5), 180);
    try {
      const res = await updateAssignmentSettings(item.id, mins, item.teacherNote);
      setAssignments((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, estimatedMinutes: res.estimatedMinutes } : a))
      );
      setTimerDrafts((prev) => ({ ...prev, [item.id]: String(res.estimatedMinutes) }));
      showToast('ok', `Batas waktu ${item.title}: ${res.estimatedMinutes} menit.`);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal menyimpan batas waktu ujian.'));
    }
  };

  const handleOpenBlockTestEditor = async (item: TaskAssignmentMeta) => {
    if (editingBlockTestId === item.id) {
      setEditingBlockTestId(null);
      setBtEditQ(null);
      return;
    }
    try {
      const qs = await fetchAdminAssignmentQuestions(item.id);
      setBlockQuestions(qs);
      setEditingBlockTestId(item.id);
      setBtEditQ(null);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal memuat soal Blok Tes.'));
    }
  };

  const handleSaveBlockQuestion = async () => {
    if (!editingBlockTestId || !btEditQ || !btEditQ.prompt.trim() || btSaving) return;
    setBtSaving(true);
    try {
      if (btIsNew) {
        await addAdminBlockTestQuestion(editingBlockTestId, {
          questionType: btEditQ.questionType,
          prompt: btEditQ.prompt,
          contextData: btEditQ.contextData,
          options: btEditQ.options,
          points: btEditQ.points,
          correctIndex: btEditQ.correctIndex,
          modelAnswer: btEditQ.modelAnswer,
        });
      } else {
        await updateAdminBlockTestQuestion(editingBlockTestId, btEditQ.id, {
          questionType: btEditQ.questionType,
          prompt: btEditQ.prompt,
          contextData: btEditQ.contextData,
          options: btEditQ.options,
          points: btEditQ.points,
          correctIndex: btEditQ.correctIndex,
          modelAnswer: btEditQ.modelAnswer,
        });
      }
      const qs = await fetchAdminAssignmentQuestions(editingBlockTestId);
      setBlockQuestions(qs);
      setBtEditQ(null);
      showToast('ok', 'Soal Blok Tes disimpan.');
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal menyimpan soal Blok Tes.'));
    } finally {
      setBtSaving(false);
    }
  };

  const handleDeleteBlockQuestion = async (qid: string) => {
    if (!editingBlockTestId) return;
    try {
      await deleteAdminBlockTestQuestion(editingBlockTestId, qid);
      setBlockQuestions((prev) => prev.filter((q) => q.id !== qid));
      showToast('ok', 'Soal Blok Tes dihapus.');
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal menghapus soal Blok Tes.'));
    }
  };

  const handleToggleRequiresToken = async (item: TaskAssignmentMeta) => {
    try {
      const next = !item.requiresToken;
      const res = await updateAssignmentToken(item.id, { requiresToken: next });
      setAssignments((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, requiresToken: res.requiresToken } : a))
      );
      showToast(
        'ok',
        next ? `Token wajib diaktifkan untuk ${item.title}.` : `Token dinonaktifkan untuk ${item.title}.`
      );
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal mengubah pengaturan token.'));
    }
  };

  const handleCopyToken = async (id: string, token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      showToast('err', 'Tidak dapat menyalin token.');
    }
  };

  const handleSaveGrade = async (sub: StudentSubmissionRecord) => {
    const trimmed = gradeScore.trim();
    const num = Number(trimmed);
    const maxPts = assignments.find((a) => a.id === sub.assignmentId)?.totalPoints ?? 100;
    if (!trimmed || !Number.isFinite(num) || num < 0 || num > maxPts) {
      showToast('err', `Nilai harus berupa angka antara 0 dan ${maxPts}.`);
      return;
    }
    try {
      await gradeStudentSubmission({
        submissionId: sub.id,
        assignmentId: sub.assignmentId,
        studentName: sub.studentName,
        teacherScore: num,
        maxPoints: maxPts,
        teacherFeedback: gradeFeedback,
      });
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === sub.id
            ? { ...s, teacherScore: Math.round(num), teacherFeedback: gradeFeedback, status: 'dinilai' }
            : s
        )
      );
      setGradingId(null);
      showToast('ok', `Nilai ${sub.studentName} tersimpan.`);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal menyimpan nilai.'));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdBusy) return;
    if (newPwd !== confirmPwd) {
      showToast('err', 'Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setPwdBusy(true);
    try {
      const msg = await changeAdminPassword(curPwd, newPwd);
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
      showToast('ok', msg);
      const logs = await fetchAuditLogs(60);
      setAuditLogs(logs);
    } catch (err) {
      showToast('err', formatTaskServiceError(err, 'Gagal mengganti kata sandi.'));
    } finally {
      setPwdBusy(false);
    }
  };

  const filteredSubmissions = useMemo(
    () =>
      subFilter === 'all' ? submissions : submissions.filter((s) => s.assignmentId === subFilter),
    [submissions, subFilter]
  );

  const selectedQuizGame: QuizGameItem = useMemo(
    () => allQuizGames.find((g) => g.id === selectedQuizId) ?? allQuizGames[0],
    [allQuizGames, selectedQuizId]
  );

  const editableQuestions = useMemo(
    () => getEditableQuestionsForGame(selectedQuizGame),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedQuizGame, lockTick]
  );

  const quizRecapList = useMemo(() => {
    const all = getLeaderboard(
      recapGame === 'all' ? undefined : recapGame,
      recapSphere === 'all' ? undefined : recapSphere
    );
    const q = recapSearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (a) =>
        a.studentName.toLowerCase().includes(q) ||
        a.studentClass.toLowerCase().includes(q) ||
        a.gameTitle.toLowerCase().includes(q)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recapGame, recapSphere, recapSearch, lockTick]);

  const openQuizCount = useMemo(
    () => allQuizGames.filter((g) => !isGameLocked(g.id, g.sphere)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allQuizGames, lockTick]
  );

  const executeRotateAllTokens = async () => {
    setRotatingAllTokens(true);
    try {
      const tokens = await adminRotateAllAssignmentTokens();
      if (!tokens) {
        showToast('err', 'Gagal memutar seluruh token.');
        return;
      }
      const map = new Map(tokens.map((t) => [t.id, t.accessToken]));
      setAssignments((prev) =>
        prev.map((a) => (map.has(a.id) ? { ...a, accessToken: map.get(a.id), requiresToken: true } : a))
      );
      setTokenDrafts((prev) => {
        const next = { ...prev };
        for (const t of tokens) next[t.id] = t.accessToken;
        return next;
      });
      showToast('ok', `${tokens.length} token Blok Tes berhasil diputar.`);
    } catch (err) {
      showToast('err', formatFriendlyError(err, 'Gagal memutar seluruh token.'));
    } finally {
      setRotatingAllTokens(false);
      setConfirmRotateAllOpen(false);
    }
  };

  const executeBulkQuizLock = () => {
    if (!confirmBulkQuiz) return;
    const { sphere, label, lock } = confirmBulkQuiz;
    setSphereLock(sphere, lock);
    setLockTick((t) => t + 1);
    void pushQuizLocksToCloud(getStoredAdminToken());
    showToast('ok', lock ? `Semua kuis ${label} dikunci.` : `Semua kuis ${label} dibuka.`);
    setConfirmBulkQuiz(null);
  };

  // ── Full-page Login View when unauthenticated ──────────────────────────────
  if (!adminSession.isAdmin) {
    return (
      <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[#111827]/10 bg-[#FFFFFF] px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackToAtlas}
            className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Atlas</span>
          </button>
          <span className="text-xs font-medium text-[#6B7280]">Pengaturan Portal</span>
        </header>

        <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-[420px] rounded-2xl border border-[#111827]/10 bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-[#FFFFFF]">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-[#111827]">
              Masuk Panel Guru
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">
              Kelola Blok Tes, token ujian siswa, rekap nilai, Bank Soal, dan kata sandi akun.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                  Email Guru
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoComplete="email"
                  className="w-full rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2.5 pr-10 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd((v) => !v)}
                    aria-label={showLoginPwd ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="rounded-lg border border-[#B91C1C]/20 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full rounded-lg bg-[#111827] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#332E27] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loginBusy ? 'Memverifikasi...' : 'Masuk sebagai Guru'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // ── Authenticated Teacher Dashboard (Full-page or Embedded) ────────────────
  return (
    <div
      className={`${
        embedded ? 'h-full' : 'min-h-screen h-screen'
      } w-full overflow-hidden bg-[#F7F8FA] text-[#111827] flex flex-col`}
    >
      {/* Top Bar (shown only when standalone) */}
      {!embedded ? (
        <header className="shrink-0 flex h-14 items-center justify-between gap-3 border-b border-[#111827]/10 bg-[#FFFFFF] px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToAtlas}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#111827]/12 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Atlas</span>
            </button>
            <div className="hidden sm:block h-5 w-px bg-[#111827]/12" />
            <div className="min-w-0 hidden sm:block">
              <h1 className="text-sm font-semibold text-[#111827] leading-none">
                Panel Kontrol Guru
              </h1>
              <p className="mt-0.5 text-xs text-[#6B7280] truncate">{adminSession.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAllTeacherData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#111827]/12 px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827] transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Muat ulang</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#B91C1C]/20 bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </header>
      ) : null}

      {/* Main Split Workspace */}
      <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        {/* Sidebar Sub-Menus (Desktop: 4 grouped sections) / Horizontal Tabs (Mobile) */}
        <aside
          aria-label="Navigasi Panel Guru"
          className="no-print shrink-0 border-b md:border-b-0 md:border-r border-[#E4E7EC] bg-[#F1F3F6] md:w-[252px] p-2.5 md:p-4 overflow-x-auto md:overflow-y-auto"
        >
          <nav className="flex md:flex-col gap-3 md:gap-4">
            {TAB_GROUPS.map((group) => (
              <div key={group.title} className="flex md:flex-col items-center md:items-stretch gap-1 shrink-0">
                <p className="hidden md:block px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  {group.title}
                </p>
                <span className="md:hidden px-2 text-xs font-semibold text-[#6B7280] whitespace-nowrap">
                  {group.title}:
                </span>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#FFFFFF] text-[#111827] border border-[#CBD5E1] shadow-xs'
                          : 'text-[#4B5563] hover:bg-[#FFFFFF]/70 hover:text-[#111827] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'monitoring' && backupReminder.isOverdue ? (
                        <span
                          title="Backup berkala disarankan"
                          className="h-2 w-2 rounded-full bg-amber-500 shrink-0"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1160px] space-y-6">

            {/* ── TAB 1: RINGKASAN & PORTAL ────────────────────────────────── */}
            {activeTab === 'ringkasan' && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">Ringkasan &amp; Portal</h2>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Kontrol utama gerbang Blok Tes siswa dan statistik singkat portal.
                  </p>
                </div>

                {backupReminder.isOverdue ? (
                  <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                    <span className="inline-flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                      <span>
                        {backupReminder.daysSince !== null
                          ? `Pengingat backup: sudah ${backupReminder.daysSince} hari sejak backup terakhir.`
                          : 'Pengingat backup: belum ada catatan backup dari perangkat ini.'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('monitoring')}
                      className="rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-900 cursor-pointer"
                    >
                      Buka Monitoring &amp; Backup
                    </button>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4">
                    <p className="text-xs text-[#6B7280]">Portal Tugas</p>
                    <p className="mt-2 text-xl font-semibold tabular-nums text-[#111827]">
                      {globalOpen ? 'Terbuka' : 'Terkunci'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4">
                    <p className="text-xs text-[#6B7280]">Blok Tes dibuka</p>
                    <p className="mt-2 text-xl font-semibold tabular-nums text-[#111827]">
                      {assignments.filter((a) => a.isOpen).length} / {assignments.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4">
                    <p className="text-xs text-[#6B7280]">Jawaban masuk</p>
                    <p className="mt-2 text-xl font-semibold tabular-nums text-[#111827]">
                      {submissions.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4">
                    <p className="text-xs text-[#6B7280]">Kuis latihan terbuka</p>
                    <p className="mt-2 text-xl font-semibold tabular-nums text-[#111827]">
                      {openQuizCount} / {allQuizGames.length}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111827]">
                        Sakelar Utama Portal Blok Tes
                      </h3>
                      <p className="mt-0.5 text-xs text-[#6B7280]">
                        Saat ditutup, siswa tidak bisa mengakses Blok Tes mana pun meskipun memiliki token.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleGlobalPortal(!globalOpen)}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        globalOpen
                          ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                          : 'bg-[#111827] text-white hover:bg-[#332E27]'
                      }`}
                    >
                      {globalOpen ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      <span>{globalOpen ? 'Portal sedang dibuka · Tutup' : 'Buka Portal Utama'}</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4B5563] mb-1">
                      Pengumuman untuk siswa (opsional)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={portalNote}
                        onChange={(e) => setPortalNote(e.target.value)}
                        placeholder="Contoh: Blok Tes Bab 4 dibuka hari ini sampai pukul 12.00"
                        className="flex-1 rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#111827] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleToggleGlobalPortal(globalOpen)}
                        className="rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
                      >
                        Simpan catatan
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ── TAB 2: BLOK TES & TOKEN UJIAN ────────────────────────────── */}
            {activeTab === 'blok-tes' && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#111827]">Blok Tes &amp; Token Ujian</h2>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Atur status buka/kunci dan putar token per paket ujian.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={assignments.length === 0 || rotatingAllTokens}
                    onClick={() => setConfirmRotateAllOpen(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 text-xs font-medium text-white hover:bg-[#1F2937] disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Putar semua token</span>
                  </button>
                </div>

                {dataLoadError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-rose-700 shrink-0" aria-hidden="true" />
                      <span>{dataLoadError}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void loadAllTeacherData()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-700 px-3 text-xs font-medium text-white hover:bg-rose-800 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Coba lagi</span>
                    </button>
                  </div>
                )}

                {loadingData && assignments.length === 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" aria-busy="true">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 space-y-4 animate-pulse"
                      >
                        <div className="h-3 w-32 rounded bg-[#E4E7EC]" />
                        <div className="h-5 w-48 rounded bg-[#E4E7EC]" />
                        <div className="h-24 w-full rounded-lg bg-[#F1F3F6]" />
                        <div className="flex justify-between gap-2">
                          <div className="h-8 w-28 rounded bg-[#E4E7EC]" />
                          <div className="h-8 w-36 rounded bg-[#E4E7EC]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !dataLoadError && assignments.length === 0 ? (
                  <div className="rounded-2xl border border-[#E4E7EC] bg-white p-8 text-center space-y-3">
                    <KeyRound className="mx-auto h-8 w-8 text-[#9CA3AF]" aria-hidden="true" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#111827]">
                        Belum ada paket Blok Tes
                      </h3>
                      <p className="text-xs text-[#6B7280] max-w-md mx-auto">
                        Daftar paket Blok Tes belum ditemukan di server. Klik tombol di bawah untuk
                        memuat ulang data dari portal.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadAllTeacherData()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#111827] px-4 text-xs font-medium text-white hover:bg-[#1F2937] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Muat ulang daftar</span>
                    </button>
                  </div>
                ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {assignments.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 flex flex-col gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-xs font-medium text-[#6B7280]">
                            {SPHERE_LABELS[item.sphere] ?? item.sphere}
                          </span>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#111827]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                            {item.subtitle}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${
                            item.isOpen
                              ? 'bg-[#F0FDF4] text-[#166534] border border-[#15803D]/20'
                              : 'bg-[#F1F3F6] text-[#4B5563] border border-[#111827]/10'
                          }`}
                        >
                          {item.isOpen ? 'Dibuka' : 'Terkunci'}
                        </span>
                      </div>

                      <div className="rounded-lg border border-[#111827]/10 bg-[#F7F8FA] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Token / Sandi Siswa
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(item.requiresToken)}
                              onChange={() => void handleToggleRequiresToken(item)}
                            />
                            <span>Wajib token</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={tokenDrafts[item.id] ?? item.accessToken ?? ''}
                            onChange={(e) =>
                              setTokenDrafts((prev) => ({
                                ...prev,
                                [item.id]: e.target.value.toUpperCase(),
                              }))
                            }
                            maxLength={12}
                            className="flex-1 rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 py-1.5 font-mono text-sm font-semibold tracking-widest text-[#111827] uppercase"
                          />
                          <button
                            type="button"
                            title="Salin token"
                            onClick={() =>
                              void handleCopyToken(
                                item.id,
                                tokenDrafts[item.id] ?? item.accessToken ?? ''
                              )
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#111827]/15 bg-[#FFFFFF] text-[#4B5563] hover:text-[#111827] cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <Check className="h-3.5 w-3.5 text-[#15803D]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Acak token baru"
                            onClick={() => void handleRotateToken(item)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#111827]/15 bg-[#FFFFFF] text-[#4B5563] hover:text-[#111827] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleSaveCustomToken(item)}
                          className="w-full rounded-lg border border-[#111827]/12 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
                        >
                          Simpan token
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                          <span>Waktu:</span>
                          <input
                            type="number"
                            min={5}
                            max={180}
                            aria-label={`Batas waktu ${item.title} dalam menit`}
                            value={timerDrafts[item.id] ?? String(item.estimatedMinutes)}
                            onChange={(e) =>
                              setTimerDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            className="w-14 rounded border border-[#111827]/15 bg-[#F7F8FA] px-1.5 py-0.5 text-center font-mono text-xs text-[#111827]"
                          />
                          <span>mnt</span>
                          <button
                            type="button"
                            onClick={() => void handleSaveTimer(item)}
                            className="rounded border border-[#111827]/15 px-2 py-1 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleOpenBlockTestEditor(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-2.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F1F3F6] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{editingBlockTestId === item.id ? 'Tutup Soal' : 'Kelola Soal'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleAssignment(item)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              item.isOpen
                                ? 'border border-[#111827]/15 bg-[#FFFFFF] text-[#111827] hover:bg-[#F1F3F6]'
                                : 'bg-[#111827] text-white hover:bg-[#332E27]'
                            }`}
                          >
                            {item.isOpen ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                            <span>{item.isOpen ? 'Kunci' : 'Buka'}</span>
                          </button>
                        </div>
                      </div>

                      {editingBlockTestId === item.id && (
                        <div className="border-t border-[#111827]/10 pt-3 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-semibold text-[#111827]">
                              Daftar Soal ({blockQuestions.length})
                            </h4>
                            <button
                              type="button"
                              onClick={() => {
                                setBtIsNew(true);
                                setBtEditQ({
                                  id: 'new',
                                  questionType: 'multiple_choice',
                                  prompt: '',
                                  contextData: '',
                                  options: ['', '', '', '', ''],
                                  points: 20,
                                  correctIndex: 0,
                                  modelAnswer: '',
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Tambah soal</span>
                            </button>
                          </div>

                          {btEditQ && (
                            <div className="rounded-lg border border-[#111827]/15 bg-[#F7F8FA] p-3 space-y-2">
                              <div className="flex flex-wrap gap-2">
                                <select
                                  value={btEditQ.questionType}
                                  onChange={(e) => {
                                    const qt = e.target.value as AdminBlockTestQuestion['questionType'];
                                    setBtEditQ({
                                      ...btEditQ,
                                      questionType: qt,
                                      options:
                                        qt === 'multiple_choice'
                                          ? ['', '', '', '', '']
                                          : qt === 'true_false'
                                            ? ['Benar', 'Salah']
                                            : qt === 'matching'
                                              ? ['Kiri 1 = Kanan 1', 'Kiri 2 = Kanan 2', 'Kiri 3 = Kanan 3']
                                              : [],
                                      correctIndex: 0,
                                    });
                                  }}
                                  className="rounded border border-[#111827]/15 bg-[#FFFFFF] px-2 py-1 text-xs"
                                >
                                  <option value="multiple_choice">Pilihan Ganda (5 Opsi A–E)</option>
                                  <option value="true_false">Benar / Salah</option>
                                  <option value="matching">Mencocokkan (Pasangan)</option>
                                  <option value="short_analysis">Analisis Singkat</option>
                                  <option value="essay">Uraian Panjang</option>
                                </select>
                                <input
                                  type="number"
                                  min={1}
                                  max={100}
                                  value={btEditQ.points}
                                  onChange={(e) =>
                                    setBtEditQ({ ...btEditQ, points: Number(e.target.value) || 10 })
                                  }
                                  className="w-20 rounded border border-[#111827]/15 bg-[#FFFFFF] px-2 py-1 text-xs"
                                  placeholder="Poin"
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={btEditQ.prompt}
                                onChange={(e) => setBtEditQ({ ...btEditQ, prompt: e.target.value })}
                                placeholder="Tulis pertanyaan..."
                                className="w-full rounded border border-[#111827]/15 bg-[#FFFFFF] p-2 text-xs"
                              />
                              {btEditQ.questionType === 'multiple_choice' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {['A', 'B', 'C', 'D', 'E'].map((letter, oi) => (
                                    <label key={letter} className="flex items-center gap-1.5 text-xs">
                                      <input
                                        type="radio"
                                        checked={btEditQ.correctIndex === oi}
                                        onChange={() => setBtEditQ({ ...btEditQ, correctIndex: oi })}
                                      />
                                      <input
                                        type="text"
                                        value={btEditQ.options[oi] ?? ''}
                                        placeholder={`Opsi ${letter} (wajib)`}
                                        onChange={(e) => {
                                          const next = [0, 1, 2, 3, 4].map(
                                            (i) => btEditQ.options[i] ?? ''
                                          );
                                          next[oi] = e.target.value;
                                          setBtEditQ({ ...btEditQ, options: next });
                                        }}
                                        className="flex-1 rounded border border-[#111827]/15 bg-[#FFFFFF] px-2 py-1 text-xs"
                                      />
                                    </label>
                                  ))}
                                </div>
                              ) : btEditQ.questionType === 'true_false' ? (
                                <div className="flex items-center gap-4 text-xs">
                                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={btEditQ.correctIndex === 0}
                                      onChange={() => setBtEditQ({ ...btEditQ, correctIndex: 0 })}
                                    />
                                    <span>Kunci: Benar</span>
                                  </label>
                                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={btEditQ.correctIndex === 1}
                                      onChange={() => setBtEditQ({ ...btEditQ, correctIndex: 1 })}
                                    />
                                    <span>Kunci: Salah</span>
                                  </label>
                                </div>
                              ) : btEditQ.questionType === 'matching' ? (
                                <div className="space-y-1.5">
                                  <p className="text-xs text-[#6B7280]">
                                    Tulis 1 pasangan per baris dengan format: <code>Istilah = Jawaban</code>
                                  </p>
                                  <textarea
                                    rows={3}
                                    value={btEditQ.options.join('\n')}
                                    onChange={(e) => {
                                      const lines = e.target.value.split('\n');
                                      const map: Record<string, string> = {};
                                      for (const line of lines) {
                                        const [l, r] = line.split('=').map((s) => (s ?? '').trim());
                                        if (l && r) map[l] = r;
                                      }
                                      setBtEditQ({
                                        ...btEditQ,
                                        options: lines,
                                        modelAnswer: JSON.stringify(map),
                                      });
                                    }}
                                    placeholder={'Sial = Kerak benua\nSima = Kerak samudra'}
                                    className="w-full rounded border border-[#111827]/15 bg-[#FFFFFF] p-2 font-mono text-xs"
                                  />
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  value={btEditQ.modelAnswer}
                                  onChange={(e) => setBtEditQ({ ...btEditQ, modelAnswer: e.target.value })}
                                  placeholder="Pedoman jawaban Guru (opsional)"
                                  className="w-full rounded border border-[#111827]/15 bg-[#FFFFFF] px-2 py-1 text-xs"
                                />
                              )}
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={btSaving}
                                  onClick={() => void handleSaveBlockQuestion()}
                                  className="rounded bg-[#111827] px-3 py-1 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
                                >
                                  {btSaving ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setBtEditQ(null)}
                                  className="rounded border border-[#111827]/15 bg-[#FFFFFF] px-3 py-1 text-xs cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="divide-y divide-[#111827]/8 max-h-56 overflow-y-auto">
                            {blockQuestions.map((q, qi) => (
                              <div key={q.id} className="flex items-start justify-between gap-2 py-2 text-xs">
                                <div className="min-w-0">
                                  <p className="font-medium text-[#111827]">
                                    {qi + 1}. {q.prompt}
                                  </p>
                                  <p className="text-xs text-[#6B7280]">
                                    {q.questionType === 'multiple_choice'
                                      ? `PG A–E · ${q.points} poin · Kunci ${String.fromCharCode(65 + q.correctIndex)}`
                                      : q.questionType === 'true_false'
                                        ? `Benar/Salah · ${q.points} poin · Kunci ${q.correctIndex === 0 ? 'Benar' : 'Salah'}`
                                        : q.questionType === 'matching'
                                          ? `Mencocokkan · ${q.points} poin`
                                          : q.questionType === 'essay'
                                            ? `Uraian · ${q.points} poin`
                                            : `Analisis · ${q.points} poin`}
                                  </p>
                                </div>
                                <div className="flex shrink-0 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBtIsNew(false);
                                      setBtEditQ({
                                        id: q.id,
                                        questionType: q.questionType,
                                        prompt: q.prompt,
                                        contextData: q.contextData,
                                        options:
                                          q.questionType === 'multiple_choice'
                                            ? [0, 1, 2, 3, 4].map((i) => q.options[i] ?? '')
                                            : q.options.length
                                              ? [...q.options]
                                              : [],
                                        points: q.points,
                                        correctIndex: q.correctIndex,
                                        modelAnswer: q.modelAnswer,
                                      });
                                    }}
                                    className="p-1 rounded border border-[#111827]/10 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteBlockQuestion(q.id)}
                                    className="p-1 rounded border border-[#111827]/10 text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                )}
              </section>
            )}

            {/* ── TAB 1B: KALENDER, PROGRES & AKUN SISWA ──────────────────── */}
            {activeTab === 'aktivitas' && <AdminStudentActivityTab />}

            {activeTab === 'kalender' && (
              <AdminCalendarProgressTab
                onToast={(msg, tone) => showToast(tone === 'error' ? 'err' : 'ok', msg)}
              />
            )}

            {activeTab === 'monitoring' && (
              <AdminMonitoringBackupTab
                teacherEmail={adminSession.email}
                onToast={showToast}
                onBackupCompleted={() => setBackupReminder(getBackupReminderState())}
              />
            )}

            {/* ── TAB 2B: PENGAWAS LIVE ────────────────────────────────────── */}
            {activeTab === 'pengawas' && (
              <ProctorDashboardTab assignments={assignments} onToast={showToast} />
            )}

            {/* ── TAB 3: NILAI & PENGUMPULAN ───────────────────────────────── */}
            {activeTab === 'nilai' && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#111827]">Nilai &amp; Pengumpulan</h2>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      Daftar jawaban Blok Tes siswa yang masuk.
                    </p>
                  </div>
                  <div className="no-print flex flex-col items-start sm:items-end gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cetak / PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadSubmissionsCsv(filteredSubmissions, assignments)}
                        disabled={filteredSubmissions.length === 0}
                        title={
                          filteredSubmissions.length === 0
                            ? 'Belum ada data pengumpulan untuk diunduh'
                            : 'Unduh rekap nilai dalam format CSV'
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1F2937] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unduh CSV Nilai</span>
                      </button>
                    </div>
                    {filteredSubmissions.length === 0 && (
                      <p className="text-xs text-[#6B7280]">
                        Tombol Unduh CSV aktif setelah ada jawaban siswa pada filter ini.
                      </p>
                    )}
                  </div>
                </div>

                <div className="no-print flex flex-wrap gap-2">
                  <select
                    aria-label="Filter pengumpulan berdasarkan Blok Tes"
                    value={subFilter}
                    onChange={(e) => setSubFilter(e.target.value)}
                    className="min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 py-2 text-xs text-[#111827]"
                  >
                    <option value="all">Semua Blok Tes ({submissions.length})</option>
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Stacked Cards (< md) */}
                <div className="md:hidden space-y-2.5">
                  {filteredSubmissions.length === 0 ? (
                    <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] px-4 py-8 text-center text-xs text-[#6B7280]">
                      Belum ada pengumpulan Blok Tes untuk filter ini.
                    </div>
                  ) : (
                    filteredSubmissions.map((sub) => {
                      const asg = assignments.find((a) => a.id === sub.assignmentId);
                      const isEditing = gradingId === sub.id;
                      return (
                        <div
                          key={sub.id}
                          className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4 space-y-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-[#111827]">{sub.studentName}</p>
                              <p className="text-xs text-[#6B7280] tabular-nums">
                                {sub.studentClass} · {sub.studentNisn}
                              </p>
                            </div>
                            {(sub.cheatViolations ?? 0) > 0 ? (
                              <span className="shrink-0 rounded bg-[#FEF2F2] border border-[#B91C1C]/20 px-2 py-0.5 text-xs font-semibold text-[#991B1B]">
                                {sub.cheatViolations}× pindah tab
                              </span>
                            ) : (
                              <span className="shrink-0 text-xs font-medium text-[#166534]">
                                Bersih
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-[#4B5563]">
                            <p className="font-medium text-[#111827]">
                              {asg?.title ?? sub.assignmentId}
                            </p>
                            {sub.examDate && (
                              <p className="text-xs text-[#6B7280]">Tanggal: {sub.examDate}</p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111827]/8">
                            <span className="tabular-nums text-[#4B5563]">
                              Skor PG:{' '}
                              <strong className="text-[#111827]">
                                {sub.autoScore}/{sub.maxObjectiveScore}
                              </strong>
                            </span>
                            <span className="tabular-nums text-[#4B5563]">
                              Nilai Guru:{' '}
                              <strong className="text-[#166534]">
                                {sub.teacherScore !== null ? sub.teacherScore : '-'}
                              </strong>
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="space-y-2 pt-2 border-t border-[#111827]/8">
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={asg?.totalPoints ?? 100}
                                  aria-label="Nilai Guru"
                                  value={gradeScore}
                                  onChange={(e) => setGradeScore(e.target.value)}
                                  className="w-20 min-h-[40px] rounded border border-[#111827]/20 px-2 text-right text-xs"
                                />
                                <input
                                  type="text"
                                  placeholder="Catatan guru..."
                                  aria-label="Catatan guru"
                                  value={gradeFeedback}
                                  onChange={(e) => setGradeFeedback(e.target.value)}
                                  className="flex-1 min-h-[40px] rounded border border-[#111827]/20 px-2.5 text-xs"
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleSaveGrade(sub)}
                                  className="flex-1 min-h-[40px] rounded-lg bg-[#111827] px-3 text-xs font-medium text-white cursor-pointer"
                                >
                                  Simpan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setGradingId(null)}
                                  className="flex-1 min-h-[40px] rounded-lg border border-[#111827]/15 px-3 text-xs font-medium cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setGradingId(sub.id);
                                setGradeScore(String(sub.teacherScore ?? sub.autoScore));
                                setGradeFeedback(sub.teacherFeedback ?? '');
                              }}
                              className="w-full min-h-[40px] rounded-lg border border-[#111827]/15 bg-[#F7F8FA] text-xs font-medium text-[#111827] cursor-pointer"
                            >
                              Beri / Ubah Nilai
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Table (>= md) */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-[#111827]/10 bg-[#FFFFFF]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#111827]/10 bg-[#F7F8FA] text-[#4B5563]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Siswa</th>
                        <th className="px-4 py-3 font-medium">Kelas / NISN</th>
                        <th className="px-4 py-3 font-medium">Blok Tes</th>
                        <th className="px-4 py-3 font-medium text-right">Anti-Nyontek</th>
                        <th className="px-4 py-3 font-medium text-right">Skor PG</th>
                        <th className="px-4 py-3 font-medium text-right">Nilai Guru</th>
                        <th className="px-4 py-3 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#111827]/8">
                      {filteredSubmissions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-[#6B7280]">
                            Belum ada pengumpulan Blok Tes untuk filter ini.
                          </td>
                        </tr>
                      ) : (
                        filteredSubmissions.map((sub) => {
                          const asg = assignments.find((a) => a.id === sub.assignmentId);
                          const isEditing = gradingId === sub.id;
                          return (
                            <tr key={sub.id}>
                              <td className="px-4 py-3 font-medium text-[#111827]">
                                {sub.studentName}
                              </td>
                              <td className="px-4 py-3 text-[#6B7280] tabular-nums">
                                {sub.studentClass} · {sub.studentNisn}
                              </td>
                              <td className="px-4 py-3 text-[#4B5563]">
                                {asg?.title ?? sub.assignmentId}
                                {sub.examDate && (
                                  <span className="block text-xs text-[#6B7280]">
                                    Tgl: {sub.examDate}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums">
                                {(sub.cheatViolations ?? 0) > 0 ? (
                                  <span className="rounded bg-[#FEF2F2] border border-[#B91C1C]/20 px-2 py-0.5 text-xs font-semibold text-[#991B1B]">
                                    {sub.cheatViolations}× pindah tab
                                  </span>
                                ) : (
                                  <span className="text-xs text-[#166534]">Bersih</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums text-[#111827]">
                                {sub.autoScore}/{sub.maxObjectiveScore}
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    min={0}
                                    max={asg?.totalPoints ?? 100}
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                    className="w-16 rounded border border-[#111827]/20 px-2 py-1 text-right text-xs"
                                  />
                                ) : sub.teacherScore !== null ? (
                                  <span className="font-semibold text-[#166534]">
                                    {sub.teacherScore}
                                  </span>
                                ) : (
                                  <span className="text-[#6B7280]">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {isEditing ? (
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      placeholder="Catatan..."
                                      value={gradeFeedback}
                                      onChange={(e) => setGradeFeedback(e.target.value)}
                                      className="w-28 rounded border border-[#111827]/20 px-2 py-1 text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => void handleSaveGrade(sub)}
                                      className="rounded bg-[#111827] px-2.5 py-1 text-xs text-white cursor-pointer"
                                    >
                                      Simpan
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setGradingId(null)}
                                      className="rounded border border-[#111827]/15 px-2.5 py-1 text-xs cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setGradingId(sub.id);
                                      setGradeScore(String(sub.teacherScore ?? sub.autoScore));
                                      setGradeFeedback(sub.teacherFeedback ?? '');
                                    }}
                                    className="text-xs font-medium text-[#111827] underline underline-offset-2 cursor-pointer"
                                  >
                                    Nilai
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ── TAB 4: KELOLA KUIS & BANK SOAL ──────────────────────────── */}
            {activeTab === 'kuis' && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#111827]">Kelola Kuis &amp; Bank Soal</h2>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      Buka/kunci {allQuizGames.length} kuis latihan lintas Geografi, Antropologi, dan PKN per bab atau per game, dan sunting soal langsung.
                    </p>
                  </div>
                </div>

                {/* Search & Subject Filter */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search
                      className="h-3.5 w-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Cari judul kuis"
                      value={quizSearch}
                      onChange={(e) => setQuizSearch(e.target.value)}
                      placeholder="Cari judul kuis..."
                      className="w-full min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#FFFFFF] pl-9 pr-3 text-xs focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                  <select
                    aria-label="Filter kuis berdasarkan mata pelajaran"
                    value={quizSubjectFilter}
                    onChange={(e) =>
                      setQuizSubjectFilter(
                        e.target.value as 'all' | 'geografi' | 'antropologi' | 'pkn'
                      )
                    }
                    className="min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 text-xs text-[#111827]"
                  >
                    <option value="all">Semua Mata Pelajaran</option>
                    <option value="geografi">Geografi</option>
                    <option value="antropologi">Antropologi</option>
                    <option value="pkn">Pendidikan Pancasila (PKN)</option>
                  </select>
                </div>

                {/* Sphere Quick Locks */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {(
                    [
                      'litosfer',
                      'atmosfer',
                      'hidrosfer',
                      'ant-bab2',
                      'ant-bab3',
                      'pkn-bab3',
                      'pkn-bab4',
                    ] as SphereQuizCategory[]
                  )
                    .filter(
                      (sphere) =>
                        quizSubjectFilter === 'all' ||
                        SPHERE_SUBJECT_MAP[sphere] === quizSubjectFilter
                    )
                    .map((sphere) => {
                      const q = quizSearch.trim().toLowerCase();
                      const allInSphere = allQuizGames.filter((g) => g.sphere === sphere);
                      const games = q
                        ? allInSphere.filter((g) => g.title.toLowerCase().includes(q))
                        : allInSphere;
                      if (q && games.length === 0) return null;
                      const unlocked = allInSphere.filter((g) => !isGameLocked(g.id, sphere)).length;
                      const meta = SPHERE_QUIZ_META[sphere];
                      return (
                        <div
                          key={sphere}
                          className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#111827]">{meta.label}</h3>
                            <span className="text-xs tabular-nums text-[#6B7280] shrink-0">
                              {unlocked}/{allInSphere.length} terbuka
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmBulkQuiz({
                                  sphere,
                                  label: meta.label,
                                  lock: false,
                                })
                              }
                              className="flex-1 min-h-[38px] rounded-lg bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                            >
                              Buka semua
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmBulkQuiz({
                                  sphere,
                                  label: meta.label,
                                  lock: true,
                                })
                              }
                              className="flex-1 min-h-[38px] rounded-lg border border-[#111827]/15 px-2.5 py-1.5 text-xs font-medium text-[#111827] cursor-pointer"
                            >
                              Kunci semua
                            </button>
                          </div>
                          <div className="divide-y divide-[#111827]/8">
                            {games.map((g) => {
                              const locked = isGameLocked(g.id, sphere);
                              return (
                                <div
                                  key={g.id}
                                  className="flex items-center justify-between gap-2.5 py-2.5 text-xs"
                                >
                                  <span
                                    title={g.title}
                                    className="line-clamp-2 leading-snug text-[#111827]"
                                  >
                                    {g.title}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQuizLock(g.id, !locked);
                                      setLockTick((t) => t + 1);
                                      void pushQuizLocksToCloud(getStoredAdminToken());
                                      showToast(
                                        'ok',
                                        locked ? `Kuis "${g.title}" dibuka.` : `Kuis "${g.title}" dikunci.`
                                      );
                                    }}
                                    className={`shrink-0 min-h-[32px] rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                      locked
                                        ? 'bg-[#F1F3F6] text-[#4B5563]'
                                        : 'bg-[#F0FDF4] text-[#166534]'
                                    }`}
                                  >
                                    {locked ? 'Terkunci' : 'Terbuka'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Bank Soal CRUD */}
                <div className="rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111827]">Bank Soal</h3>
                      <p className="text-xs text-[#6B7280]">
                        Tambah, ubah, hapus, atau kembalikan soal ke bawaan.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={selectedQuizId}
                        onChange={(e) => {
                          setSelectedQuizId(e.target.value);
                          setEditingQuestion(null);
                        }}
                        className="rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-1.5 text-xs text-[#111827]"
                      >
                        {allQuizGames.filter(supportsQuestionOverrides).map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewQuestion(true);
                          setEditingQuestion({
                            id: `custom-${Date.now()}`,
                            prompt: '',
                            options: ['', '', '', ''],
                            correctIndex: 0,
                            explanation: '',
                            timeLimitSec: 40,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Tambah soal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetGameOverrides(selectedQuizId);
                          setLockTick((t) => t + 1);
                          void pushQuizOverrideToCloud(selectedQuizId, getStoredAdminToken());
                          showToast('ok', 'Soal dikembalikan ke bawaan.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#111827]/15 px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {editingQuestion && (
                    <div className="rounded-xl border border-[#111827]/15 bg-[#F7F8FA] p-4 space-y-3">
                      <h4 className="text-xs font-semibold text-[#111827]">
                        {isNewQuestion ? 'Soal baru' : 'Ubah soal'}
                      </h4>
                      <textarea
                        rows={2}
                        placeholder="Tulis pertanyaan..."
                        value={editingQuestion.prompt}
                        onChange={(e) =>
                          setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#111827]/15 bg-[#FFFFFF] p-2.5 text-xs"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {editingQuestion.options.map((opt, idx) => (
                          <label key={idx} className="flex items-center gap-2 text-xs">
                            <input
                              type="radio"
                              checked={editingQuestion.correctIndex === idx}
                              onChange={() =>
                                setEditingQuestion({ ...editingQuestion, correctIndex: idx })
                              }
                            />
                            <input
                              type="text"
                              value={opt}
                              placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                              onChange={(e) => {
                                const next = [...editingQuestion.options];
                                next[idx] = e.target.value;
                                setEditingQuestion({ ...editingQuestion, options: next });
                              }}
                              className="flex-1 rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                            />
                          </label>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Pembahasan singkat (ditampilkan setelah siswa selesai)..."
                        value={editingQuestion.explanation}
                        onChange={(e) =>
                          setEditingQuestion({ ...editingQuestion, explanation: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#111827]/15 bg-[#FFFFFF] p-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!editingQuestion.prompt.trim()) return;
                            saveQuestionOverride(selectedQuizId, editingQuestion);
                            setEditingQuestion(null);
                            setLockTick((t) => t + 1);
                            void pushQuizOverrideToCloud(selectedQuizId, getStoredAdminToken());
                            showToast('ok', 'Soal disimpan.');
                          }}
                          className="rounded-lg bg-[#111827] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                        >
                          Simpan soal
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingQuestion(null)}
                          className="rounded-lg border border-[#111827]/15 px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-[#111827]/8">
                    {editableQuestions.map((q, idx) => (
                      <div key={q.id} className="flex items-start justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#111827]">
                            <span className="mr-1.5 tabular-nums text-[#6B7280]">{idx + 1}.</span>
                            {q.prompt}
                          </p>
                          <p className="mt-1 text-xs text-[#6B7280]">
                            Kunci: {String.fromCharCode(65 + q.correctIndex)} ·{' '}
                            {q.options[q.correctIndex]}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewQuestion(false);
                              setEditingQuestion({ ...q, options: [...q.options] });
                            }}
                            className="p-1.5 rounded-lg border border-[#111827]/10 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                            title="Ubah soal"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteQuestionOverride(selectedQuizId, q.id);
                              setLockTick((t) => t + 1);
                              void pushQuizOverrideToCloud(selectedQuizId, getStoredAdminToken());
                              showToast('ok', 'Soal dihapus.');
                            }}
                            className="p-1.5 rounded-lg border border-[#111827]/10 text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                            title="Hapus soal"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* ── TAB 5: REKAP KUIS ────────────────────────────────────────── */}
            {activeTab === 'rekap-kuis' && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#111827]">Rekap Kuis</h2>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      Urutan peringkat berdasarkan jawaban benar terbanyak, lalu waktu tercepat.
                    </p>
                  </div>
                  <div className="no-print flex flex-col items-start sm:items-end gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cetak / PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadQuizAttemptsCsv(quizRecapList)}
                        disabled={quizRecapList.length === 0}
                        title={
                          quizRecapList.length === 0
                            ? 'Belum ada data percobaan kuis untuk diunduh'
                            : 'Unduh rekap kuis dalam format CSV'
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1F2937] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unduh CSV Kuis</span>
                      </button>
                    </div>
                    {quizRecapList.length === 0 && (
                      <p className="text-xs text-[#6B7280]">
                        Tombol Unduh CSV aktif setelah ada riwayat kuis yang tersimpan.
                      </p>
                    )}
                  </div>
                </div>

                <div className="no-print flex flex-wrap gap-2">
                  <select
                    value={recapSphere}
                    onChange={(e) => {
                      setRecapSphere(e.target.value as 'all' | SphereQuizCategory);
                      setRecapGame('all');
                    }}
                    className="rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 py-2 text-xs"
                  >
                    <option value="all">Semua bab</option>
                    <option value="litosfer">Geografi · Bab 4 Litosfer</option>
                    <option value="atmosfer">Geografi · Bab 5 Atmosfer</option>
                    <option value="hidrosfer">Geografi · Bab 6 Hidrosfer</option>
                    <option value="ant-bab2">Antropologi · Bab 2 Diferensiasi</option>
                    <option value="ant-bab3">Antropologi · Bab 3 Stratifikasi</option>
                    <option value="pkn-bab3">PKN · Bab 3 Bhinneka Tunggal Ika</option>
                    <option value="pkn-bab4">PKN · Bab 4 NKRI &amp; Bela Negara</option>
                  </select>
                  <select
                    value={recapGame}
                    onChange={(e) => setRecapGame(e.target.value)}
                    className="rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 py-2 text-xs"
                  >
                    <option value="all">Semua game ({allQuizGames.length})</option>
                    {allQuizGames.filter((g) => recapSphere === 'all' || g.sphere === recapSphere).map(
                      (g) => (
                        <option key={g.id} value={g.id}>
                          {g.title}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    type="search"
                    placeholder="Cari nama atau kelas"
                    value={recapSearch}
                    onChange={(e) => setRecapSearch(e.target.value)}
                    className="rounded-lg border border-[#111827]/15 bg-[#FFFFFF] px-3 py-2 text-xs"
                  />
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#111827]/10 bg-[#FFFFFF]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#111827]/10 bg-[#F7F8FA] text-[#4B5563]">
                      <tr>
                        <th className="px-4 py-3 font-medium">#</th>
                        <th className="px-4 py-3 font-medium">Siswa</th>
                        <th className="px-4 py-3 font-medium">Game</th>
                        <th className="px-4 py-3 font-medium text-right">Benar</th>
                        <th className="px-4 py-3 font-medium text-right">Skor</th>
                        <th className="px-4 py-3 font-medium text-right">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#111827]/8">
                      {quizRecapList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-[#6B7280]">
                            Belum ada percobaan kuis yang tersimpan.
                          </td>
                        </tr>
                      ) : (
                        quizRecapList.map((a, idx) => (
                          <tr key={a.id}>
                            <td className="px-4 py-3 tabular-nums text-[#6B7280]">{idx + 1}</td>
                            <td className="px-4 py-3 font-medium text-[#111827]">
                              {a.studentName}{' '}
                              {a.studentClass && (
                                <span className="font-normal text-[#6B7280]">({a.studentClass})</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-[#4B5563]">{a.gameTitle}</td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#166534]">
                              {a.correctCount}/{a.totalQuestions}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#111827]">
                              {a.scorePercent}%
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums font-mono text-[#4B5563]">
                              {formatElapsedMs(a.elapsedMs)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ── TAB 6: KEAMANAN & GANTI SANDI ────────────────────────────── */}
            {activeTab === 'keamanan' && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">Keamanan &amp; Sandi</h2>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Perbarui kata sandi akun Guru dan pantau catatan aktivitas.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <form
                    onSubmit={handleChangePassword}
                    className="lg:col-span-5 rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-[#111827]">Ganti kata sandi Guru</h3>
                    <div>
                      <label
                        htmlFor="teacher-cur-pwd"
                        className="block text-xs font-medium text-[#4B5563] mb-1.5"
                      >
                        Kata sandi saat ini
                      </label>
                      <div className="relative">
                        <input
                          id="teacher-cur-pwd"
                          type={showCurPwd ? 'text' : 'password'}
                          required
                          value={curPwd}
                          onChange={(e) => setCurPwd(e.target.value)}
                          autoComplete="current-password"
                          className="w-full min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2 pr-10 text-xs focus:border-[#111827] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurPwd((v) => !v)}
                          aria-label={
                            showCurPwd ? 'Sembunyikan sandi saat ini' : 'Lihat sandi saat ini'
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                        >
                          {showCurPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="teacher-new-pwd"
                        className="block text-xs font-medium text-[#4B5563] mb-1.5"
                      >
                        Kata sandi baru
                      </label>
                      <div className="relative">
                        <input
                          id="teacher-new-pwd"
                          type={showNewPwd ? 'text' : 'password'}
                          required
                          minLength={8}
                          value={newPwd}
                          onChange={(e) => setNewPwd(e.target.value)}
                          autoComplete="new-password"
                          className="w-full min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2 pr-10 text-xs focus:border-[#111827] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPwd((v) => !v)}
                          aria-label={showNewPwd ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                        >
                          {showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs">
                        <li
                          className={`inline-flex items-center gap-1.5 ${
                            newPwd.length >= 8 ? 'text-emerald-700' : 'text-[#6B7280]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Minimal 8 karakter</span>
                        </li>
                        <li
                          className={`flex items-center gap-1.5 ${
                            /[A-Za-z]/.test(newPwd) && /\d/.test(newPwd)
                              ? 'text-emerald-700'
                              : 'text-[#6B7280]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Mengandung kombinasi huruf dan angka</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <label
                        htmlFor="teacher-confirm-pwd"
                        className="block text-xs font-medium text-[#4B5563] mb-1.5"
                      >
                        Ulangi kata sandi baru
                      </label>
                      <div className="relative">
                        <input
                          id="teacher-confirm-pwd"
                          type={showConfirmPwd ? 'text' : 'password'}
                          required
                          minLength={8}
                          value={confirmPwd}
                          onChange={(e) => setConfirmPwd(e.target.value)}
                          autoComplete="new-password"
                          className="w-full min-h-[44px] rounded-lg border border-[#111827]/15 bg-[#F7F8FA] px-3 py-2 pr-10 text-xs focus:border-[#111827] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPwd((v) => !v)}
                          aria-label={
                            showConfirmPwd
                              ? 'Sembunyikan konfirmasi sandi'
                              : 'Lihat konfirmasi sandi'
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                        >
                          {showConfirmPwd ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {confirmPwd.length > 0 && newPwd !== confirmPwd && (
                        <p className="mt-1.5 text-xs text-rose-700">
                          Konfirmasi kata sandi belum cocok.
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={pwdBusy}
                      className="w-full min-h-[44px] rounded-lg bg-[#111827] px-4 py-2 text-xs font-medium text-white hover:bg-[#332E27] disabled:opacity-60 cursor-pointer"
                    >
                      {pwdBusy ? 'Menyimpan...' : 'Perbarui kata sandi'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 rounded-xl border border-[#111827]/10 bg-[#FFFFFF] p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-[#111827]">Log audit keamanan</h3>
                    <div className="divide-y divide-[#111827]/8 max-h-[380px] overflow-y-auto">
                      {auditLogs.length === 0 ? (
                        <div className="py-10 text-center space-y-2">
                          <ShieldCheck
                            className="mx-auto h-7 w-7 text-[#9CA3AF]"
                            aria-hidden="true"
                          />
                          <p className="text-xs font-medium text-[#111827]">
                            Belum ada log aktivitas keamanan
                          </p>
                          <p className="text-xs text-[#6B7280] max-w-xs mx-auto">
                            Perubahan sandi, buka/kunci Blok Tes, dan penilaian guru akan tercatat
                            otomatis di sini.
                          </p>
                        </div>
                      ) : (
                        auditLogs.map((log) => (
                          <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <p className="font-medium text-[#111827]">{log.action}</p>
                              <p className="text-xs text-[#6B7280] truncate">
                                {log.targetId ?? '-'}
                              </p>
                            </div>
                            <span className="shrink-0 tabular-nums text-xs text-[#6B7280]">
                              {new Date(log.createdAt).toLocaleString('id-ID', {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmRotateAllOpen}
        title="Putar Semua Token Blok Tes?"
        description="Seluruh paket Blok Tes akan mendapatkan token acak baru. Siswa yang belum masuk harus menggunakan token terbaru."
        confirmLabel="Ya, Putar Semua Token"
        cancelLabel="Batal"
        destructive
        loading={rotatingAllTokens}
        onConfirm={() => void executeRotateAllTokens()}
        onCancel={() => setConfirmRotateAllOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(confirmBulkQuiz)}
        title={
          confirmBulkQuiz?.lock
            ? `Kunci Semua Kuis ${confirmBulkQuiz.label}?`
            : `Buka Semua Kuis ${confirmBulkQuiz?.label ?? ''}?`
        }
        description={
          confirmBulkQuiz?.lock
            ? `Seluruh kuis latihan pada ${confirmBulkQuiz.label} akan dikunci sehingga tidak dapat diakses siswa.`
            : `Seluruh kuis latihan pada ${confirmBulkQuiz?.label ?? ''} akan dibuka untuk seluruh siswa.`
        }
        confirmLabel={confirmBulkQuiz?.lock ? 'Ya, Kunci Semua' : 'Ya, Buka Semua'}
        cancelLabel="Batal"
        destructive={Boolean(confirmBulkQuiz?.lock)}
        onConfirm={executeBulkQuizLock}
        onCancel={() => setConfirmBulkQuiz(null)}
      />
    </div>
  );
};
