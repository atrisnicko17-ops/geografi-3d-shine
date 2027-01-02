import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  Gamepad2,
  History,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import type { TaskAssignmentMeta, TaskQuestionItem } from '../../types/geosfer';
import {
  MECHANIC_LABELS,
  QUIZ_GAMES,
  SPHERE_QUIZ_META,
  type SphereQuizCategory,
} from '../../data/quizGamesData';
import {
  deleteQuestionOverride,
  downloadQuizAttemptsCsv,
  formatElapsedMs,
  getEditableQuestionsForGame,
  getLeaderboard,
  isGameLocked,
  resetGameOverrides,
  saveQuestionOverride,
  setQuizLock,
  setSphereLock,
  supportsQuestionOverrides,
  type EditableQuizQuestion,
  type QuizAttemptRecord,
} from '../../lib/quizStore';
import {
  adminToggleAssignment,
  adminToggleGlobalPortal,
  downloadSubmissionsCsv,
  fetchAssignmentQuestions,
  fetchAuditLogs,
  fetchPortalStatus,
  fetchStudentSubmissions,
  getCurrentAdminSession,
  gradeStudentSubmission,
  signInAdmin,
  signOutAdmin,
  watchAdminAuthState,
  type AdminSessionInfo,
  type AuditLogRecord,
  type StudentSubmissionRecord,
} from '../../services/taskService';

export interface AdminControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPortalStateChanged?: () => void;
}

type AdminTabId = 'kontrol' | 'penilaian' | 'kuis' | 'kelola_kuis' | 'audit';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function describeAuditAction(action: string): { label: string; badgeClass: string } {
  const normalized = action.toLowerCase();
  if (normalized.includes('global') || normalized.includes('portal')) {
    return {
      label: 'Sakelar Portal Utama',
      badgeClass: 'bg-[#0B253A] border-[#1E567F] text-[#BAE6FD]',
    };
  }
  if (normalized.includes('assignment') || normalized.includes('tugas')) {
    return {
      label: 'Akses Paket Tugas',
      badgeClass: 'bg-[#261B0A] border-[#6E4D16] text-[#FDE68A]',
    };
  }
  if (normalized.includes('grade') || normalized.includes('nilai')) {
    return {
      label: 'Penilaian Siswa',
      badgeClass: 'bg-[#08281E] border-[#176348] text-[#A7F3D0]',
    };
  }
  return {
    label: action,
    badgeClass: 'bg-[#132334] border-[#24405E] text-[#9EB5C9]',
  };
}

function summarizeAuditMetadata(metadata: Record<string, unknown>): string {
  const parts: string[] = [];
  if (typeof metadata.is_open === 'boolean') {
    parts.push(metadata.is_open ? 'Status: DIBUKA' : 'Status: DIKUNCI');
  }
  if (typeof metadata.global_portal_open === 'boolean') {
    parts.push(metadata.global_portal_open ? 'Portal Global: DIBUKA' : 'Portal Global: DIKUNCI');
  }
  if (typeof metadata.student_name === 'string') {
    parts.push(`Siswa: ${metadata.student_name}`);
  }
  if (typeof metadata.teacher_score === 'number') {
    parts.push(`Nilai Akhir: ${metadata.teacher_score}`);
  }
  if (typeof metadata.note === 'string' && metadata.note.trim().length > 0) {
    parts.push(`Catatan: ${metadata.note}`);
  }
  if (typeof metadata.teacher_note === 'string' && metadata.teacher_note.trim().length > 0) {
    parts.push(`Instruksi: ${metadata.teacher_note}`);
  }
  if (parts.length > 0) {
    return parts.join(' · ');
  }
  const entries = Object.entries(metadata);
  if (entries.length === 0) {
    return 'Tercatat oleh sistem keamanan portal';
  }
  return entries
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join(' · ');
}

export function AdminControlModal({
  isOpen,
  onClose,
  onPortalStateChanged,
}: AdminControlModalProps): React.ReactElement | null {
  const [sessionInfo, setSessionInfo] = useState<AdminSessionInfo>({
    isAdmin: false,
    userId: null,
    email: null,
  });
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);

  // Login form state
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin dashboard state
  const [activeTab, setActiveTab] = useState<AdminTabId>('kontrol');
  const [globalPortalOpen, setGlobalPortalOpen] = useState<boolean>(false);
  const [portalNoteDraft, setPortalNoteDraft] = useState<string>('');
  const [assignments, setAssignments] = useState<TaskAssignmentMeta[]>([]);
  const [teacherNoteDrafts, setTeacherNoteDrafts] = useState<Record<string, string>>({});
  const [submissions, setSubmissions] = useState<StudentSubmissionRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [questionsCache, setQuestionsCache] = useState<Record<string, TaskQuestionItem[]>>({});

  // Action & Feedback states
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);
  const [busyActionKey, setBusyActionKey] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  // Submissions tab filter & grading states
  const [filterAssignmentId, setFilterAssignmentId] = useState<string>('ALL');
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const [gradeScoreDraft, setGradeScoreDraft] = useState<string>('');
  const [gradeFeedbackDraft, setGradeFeedbackDraft] = useState<string>('');

  // Rekap Kuis lokal (quizStore) states
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [quizFilterSphere, setQuizFilterSphere] = useState<'ALL' | SphereQuizCategory>('ALL');
  const [quizFilterGameId, setQuizFilterGameId] = useState<string>('ALL');
  const [quizSearchQuery, setQuizSearchQuery] = useState<string>('');

  // Kelola Kuis & Bank Soal (Locks + CRUD) states
  const editableQuizGames = useMemo(
    () => QUIZ_GAMES.filter((g) => supportsQuestionOverrides(g)),
    []
  );
  const [quizLockVersion, setQuizLockVersion] = useState<number>(0);
  const [selectedBankGameId, setSelectedBankGameId] = useState<string>(
    () => QUIZ_GAMES.find((g) => supportsQuestionOverrides(g))?.id ?? ''
  );
  const [bankVersion, setBankVersion] = useState<number>(0);
  const [editingQuestion, setEditingQuestion] = useState<EditableQuizQuestion | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState<boolean>(false);

  // Watch auth session changes (OWASP: auto-reset to login view on session expiry)
  useEffect(() => {
    let mounted = true;
    void getCurrentAdminSession()
      .then((info) => {
        if (mounted) {
          setSessionInfo(info);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsCheckingSession(false);
        }
      });

    const unsubscribe = watchAdminAuthState((nextSession) => {
      if (!mounted) {
        return;
      }
      setSessionInfo(nextSession);
      if (!nextSession.isAdmin) {
        setSubmissions([]);
        setAuditLogs([]);
        setSelectedSubmissionId(null);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const loadAdminDashboardData = useCallback(async () => {
    if (!sessionInfo.isAdmin) {
      return;
    }
    setIsLoadingDashboard(true);
    setBannerError(null);

    try {
      const [portalSnap, submissionRows, auditRows] = await Promise.all([
        fetchPortalStatus(),
        fetchStudentSubmissions(),
        fetchAuditLogs(60),
      ]);

      setGlobalPortalOpen(portalSnap.globalPortalOpen);
      setPortalNoteDraft(portalSnap.portalNote ?? '');
      setAssignments(portalSnap.assignments);
      setTeacherNoteDrafts((prev) => {
        const next: Record<string, string> = { ...prev };
        for (const item of portalSnap.assignments) {
          if (next[item.id] === undefined) {
            next[item.id] = item.teacherNote ?? '';
          }
        }
        return next;
      });
      setSubmissions(submissionRows);
      setAuditLogs(auditRows);
      setQuizAttempts(getLeaderboard());
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Gagal memuat data Panel Kontrol Guru.'
      );
    } finally {
      setIsLoadingDashboard(false);
    }
  }, [sessionInfo.isAdmin]);

  useEffect(() => {
    if (isOpen && sessionInfo.isAdmin) {
      setQuizAttempts(getLeaderboard());
      void loadAdminDashboardData();
    }
  }, [isOpen, sessionInfo.isAdmin, loadAdminDashboardData]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const selectedSubmission = useMemo<StudentSubmissionRecord | null>(() => {
    if (!selectedSubmissionId) {
      return null;
    }
    return submissions.find((item) => item.id === selectedSubmissionId) ?? null;
  }, [submissions, selectedSubmissionId]);

  // Load questions for selected submission's assignment so Teacher sees prompts alongside answers
  useEffect(() => {
    if (!selectedSubmission || !sessionInfo.isAdmin) {
      return;
    }
    const targetAssignmentId = selectedSubmission.assignmentId;
    if (questionsCache[targetAssignmentId]) {
      return;
    }

    void fetchAssignmentQuestions(targetAssignmentId)
      .then((items) => {
        if (items.length > 0) {
          setQuestionsCache((prev) => ({ ...prev, [targetAssignmentId]: items }));
        }
      })
      .catch(() => {
        // Ignore silently if questions are empty; raw answer map is still rendered safely
      });
  }, [selectedSubmission, sessionInfo.isAdmin, questionsCache]);

  // Populate score & feedback form when a submission is selected
  useEffect(() => {
    if (!selectedSubmission) {
      return;
    }
    const initialScore =
      selectedSubmission.teacherScore !== null
        ? selectedSubmission.teacherScore
        : selectedSubmission.autoScore;
    setGradeScoreDraft(String(initialScore));
    setGradeFeedbackDraft(selectedSubmission.teacherFeedback ?? '');
  }, [selectedSubmission]);

  const assignmentsById = useMemo<Map<string, TaskAssignmentMeta>>(
    () => new Map(assignments.map((item) => [item.id, item])),
    [assignments]
  );

  const submissionCountByAssignment = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const sub of submissions) {
      counts[sub.assignmentId] = (counts[sub.assignmentId] ?? 0) + 1;
    }
    return counts;
  }, [submissions]);

  const distinctClasses = useMemo<string[]>(() => {
    const set = new Set<string>();
    for (const sub of submissions) {
      if (sub.studentClass.trim().length > 0) {
        set.add(sub.studentClass.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [submissions]);

  const filteredSubmissions = useMemo<StudentSubmissionRecord[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (filterAssignmentId !== 'ALL' && sub.assignmentId !== filterAssignmentId) {
        return false;
      }
      if (filterClass !== 'ALL' && sub.studentClass.trim() !== filterClass) {
        return false;
      }
      if (q.length > 0) {
        const haystack = `${sub.studentName} ${sub.studentNisn} ${sub.studentClass}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [submissions, filterAssignmentId, filterClass, searchQuery]);

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setIsSigningIn(true);
    setAuthError(null);

    try {
      const verifiedSession = await signInAdmin(loginEmail, loginPassword);
      setSessionInfo(verifiedSession);
      setLoginPassword('');
      setBannerSuccess('Berhasil masuk ke Panel Kontrol Guru Geografi.');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Autentikasi Guru gagal. Periksa kredensial Anda.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async (): Promise<void> => {
    setBusyActionKey('signout');
    setBannerError(null);
    try {
      await signOutAdmin();
      setSessionInfo({ isAdmin: false, userId: null, email: null });
      setBannerSuccess(null);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Gagal keluar dari sesi Guru.');
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleToggleMasterGate = async (nextOpen: boolean): Promise<void> => {
    setBusyActionKey('master-gate');
    setBannerError(null);
    setBannerSuccess(null);

    try {
      const updatedState = await adminToggleGlobalPortal(nextOpen, portalNoteDraft);
      setGlobalPortalOpen(updatedState);
      setBannerSuccess(
        updatedState
          ? 'Sakelar Utama Portal DIBUKA. Paket tugas yang berstatus aktif kini langsung terlihat di layar siswa.'
          : 'Sakelar Utama Portal DIKUNCI. Seluruh butir soal tugas diamankan dari akses siswa.'
      );
      onPortalStateChanged?.();
      const freshLogs = await fetchAuditLogs(60);
      setAuditLogs(freshLogs);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Gagal mengubah Sakelar Utama Portal.'
      );
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleToggleSingleAssignment = async (
    assignment: TaskAssignmentMeta,
    nextOpen: boolean
  ): Promise<void> => {
    setBusyActionKey(`assignment-${assignment.id}`);
    setBannerError(null);
    setBannerSuccess(null);

    const draftNote = teacherNoteDrafts[assignment.id] ?? assignment.teacherNote ?? '';

    try {
      const updatedOpen = await adminToggleAssignment(assignment.id, nextOpen, draftNote);
      setAssignments((prev) =>
        prev.map((item) =>
          item.id === assignment.id
            ? { ...item, isOpen: updatedOpen, teacherNote: draftNote.trim() || null }
            : item
        )
      );
      setBannerSuccess(
        updatedOpen
          ? `Tugas "${assignment.title}" berhasil DIBUKA.`
          : `Tugas "${assignment.title}" berhasil DIKUNCI.`
      );
      onPortalStateChanged?.();
      const freshLogs = await fetchAuditLogs(60);
      setAuditLogs(freshLogs);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Gagal memperbarui status paket tugas.'
      );
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleSaveAssignmentNoteOnly = async (assignment: TaskAssignmentMeta): Promise<void> => {
    await handleToggleSingleAssignment(assignment, assignment.isOpen);
  };

  const handleSaveGrade = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!selectedSubmission) {
      return;
    }

    const assignmentMeta = assignmentsById.get(selectedSubmission.assignmentId);
    const maxPoints = assignmentMeta?.totalPoints ?? 100;
    const numericScore = Number(gradeScoreDraft);

    setBusyActionKey(`grade-${selectedSubmission.id}`);
    setBannerError(null);
    setBannerSuccess(null);

    try {
      await gradeStudentSubmission({
        submissionId: selectedSubmission.id,
        assignmentId: selectedSubmission.assignmentId,
        studentName: selectedSubmission.studentName,
        teacherScore: numericScore,
        maxPoints,
        teacherFeedback: gradeFeedbackDraft,
      });

      const cleanFeedback = gradeFeedbackDraft.trim() || null;
      const roundedScore = Math.round(numericScore);

      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === selectedSubmission.id
            ? {
                ...item,
                teacherScore: roundedScore,
                teacherFeedback: cleanFeedback,
                status: 'dinilai',
              }
            : item
        )
      );
      setBannerSuccess(
        `Penilaian untuk ${selectedSubmission.studentName} (${roundedScore} poin) berhasil disimpan.`
      );
      const freshLogs = await fetchAuditLogs(60);
      setAuditLogs(freshLogs);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Gagal menyimpan nilai siswa.');
    } finally {
      setBusyActionKey(null);
    }
  };

  const filteredQuizAttempts = useMemo<QuizAttemptRecord[]>(() => {
    const q = quizSearchQuery.trim().toLowerCase();
    return quizAttempts.filter((item) => {
      if (quizFilterSphere !== 'ALL' && item.sphere !== quizFilterSphere) {
        return false;
      }
      if (quizFilterGameId !== 'ALL' && item.gameId !== quizFilterGameId) {
        return false;
      }
      if (q.length > 0) {
        const hay = `${item.studentName} ${item.studentClass} ${item.gameTitle}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [quizAttempts, quizFilterSphere, quizFilterGameId, quizSearchQuery]);

  const quizSummaryStats = useMemo(() => {
    const uniqueNames = new Set(
      filteredQuizAttempts.map((a) => a.studentName.trim().toLowerCase())
    );
    const avgPercent =
      filteredQuizAttempts.length > 0
        ? Math.round(
            filteredQuizAttempts.reduce((acc, item) => acc + item.scorePercent, 0) /
              filteredQuizAttempts.length
          )
        : 0;
    return {
      totalAttempts: filteredQuizAttempts.length,
      uniqueStudents: uniqueNames.size,
      avgPercent,
    };
  }, [filteredQuizAttempts]);

  const handleExportQuizCsv = (): void => {
    if (filteredQuizAttempts.length === 0) {
      setBannerError('Belum ada data hasil Kuis Interaktif pada filter saat ini untuk diunduh.');
      return;
    }
    downloadQuizAttemptsCsv(filteredQuizAttempts);
    setBannerSuccess(
      `Mengunduh ${filteredQuizAttempts.length} baris rekap Kuis Interaktif (.CSV) yang telah diamankan dari Formula Injection.`
    );
  };

  const selectedBankGame = useMemo(
    () => editableQuizGames.find((g) => g.id === selectedBankGameId) ?? null,
    [editableQuizGames, selectedBankGameId]
  );

  const bankQuestions = useMemo<EditableQuizQuestion[]>(() => {
    void bankVersion;
    if (!selectedBankGame) return [];
    return getEditableQuestionsForGame(selectedBankGame);
  }, [selectedBankGame, bankVersion]);

  const handleToggleSphereLock = (sphere: SphereQuizCategory, locked: boolean): void => {
    setSphereLock(sphere, locked);
    setQuizLockVersion((v) => v + 1);
    const meta = SPHERE_QUIZ_META[sphere];
    setBannerSuccess(
      locked
        ? `Seluruh game ${meta.babLabel} · ${meta.label} berhasil DIKUNCI.`
        : `Seluruh game ${meta.babLabel} · ${meta.label} berhasil DIBUKA.`
    );
  };

  const handleToggleSingleQuizLock = (
    gameId: string,
    title: string,
    locked: boolean
  ): void => {
    setQuizLock(gameId, locked);
    setQuizLockVersion((v) => v + 1);
    setBannerSuccess(
      locked ? `Game "${title}" berhasil DIKUNCI.` : `Game "${title}" berhasil DIBUKA.`
    );
  };

  const handleStartAddQuestion = (): void => {
    setIsAddingQuestion(true);
    setEditingQuestion({
      id: `custom-${Date.now()}`,
      prompt: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    });
  };

  const handleSaveBankQuestion = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!selectedBankGame || !editingQuestion) return;
    const cleanPrompt = editingQuestion.prompt.trim();
    const cleanOptions = editingQuestion.options.map((o) => o.trim());
    if (!cleanPrompt || cleanOptions.some((o) => !o)) {
      setBannerError('Pertanyaan dan semua 4 pilihan jawaban wajib diisi.');
      return;
    }
    saveQuestionOverride(selectedBankGame.id, {
      ...editingQuestion,
      prompt: cleanPrompt,
      options: cleanOptions,
      explanation: editingQuestion.explanation.trim() || 'Pembahasan ditambahkan oleh guru.',
    });
    setBankVersion((v) => v + 1);
    setEditingQuestion(null);
    setIsAddingQuestion(false);
    setBannerSuccess(
      isAddingQuestion
        ? `Soal baru berhasil ditambahkan ke "${selectedBankGame.shortTitle}".`
        : `Perubahan soal pada "${selectedBankGame.shortTitle}" berhasil disimpan.`
    );
  };

  const handleDeleteBankQuestion = (questionId: string): void => {
    if (!selectedBankGame) return;
    deleteQuestionOverride(selectedBankGame.id, questionId);
    setBankVersion((v) => v + 1);
    if (editingQuestion?.id === questionId) {
      setEditingQuestion(null);
      setIsAddingQuestion(false);
    }
    setBannerSuccess(`Soal berhasil dihapus dari "${selectedBankGame.shortTitle}".`);
  };

  const handleResetBankGame = (): void => {
    if (!selectedBankGame) return;
    resetGameOverrides(selectedBankGame.id);
    setBankVersion((v) => v + 1);
    setEditingQuestion(null);
    setIsAddingQuestion(false);
    setBannerSuccess(`Bank soal "${selectedBankGame.shortTitle}" dikembalikan ke bawaan.`);
  };

  const handleExportCsv = (): void => {
    if (filteredSubmissions.length === 0) {
      setBannerError('Belum ada data pengumpulan siswa pada filter saat ini untuk diunduh.');
      return;
    }
    downloadSubmissionsCsv(filteredSubmissions, assignments);
    setBannerSuccess(
      `Mengunduh ${filteredSubmissions.length} baris rekap nilai (.CSV) yang telah diamankan dari Formula Injection.`
    );
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#03080D]/85 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0E1A26] border border-[#1D334A] text-[#EEF5FA] shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <header className="px-5 sm:px-6 py-4 bg-[#0A131C] border-b border-[#1D334A] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#132334] border border-[#254363] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="admin-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#EEF5FA] truncate"
              >
                Panel Kontrol Guru Geografi
              </h2>
              <p className="text-xs text-[#9EB5C9] truncate">
                {sessionInfo.isAdmin && sessionInfo.email
                  ? `Sesi Terverifikasi: ${sessionInfo.email}`
                  : 'Manajemen Akses Tugas, Penilaian Siswa & Audit Keamanan Kelas 10'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {sessionInfo.isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => void loadAdminDashboardData()}
                  disabled={isLoadingDashboard}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#132334] hover:bg-[#192F46] border border-[#24405E] text-xs sm:text-sm font-medium text-[#EEF5FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:opacity-60"
                  title="Muat ulang data terbaru"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isLoadingDashboard ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Muat Ulang</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={busyActionKey === 'signout'}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#291317] hover:bg-[#3A1A20] border border-[#7A2733] text-xs sm:text-sm font-medium text-[#FECDD3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E]"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Panel Kontrol Guru"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132334] hover:bg-[#1A3047] border border-[#24405E] text-[#EEF5FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {isCheckingSession ? (
            <div className="py-16 text-center space-y-3">
              <RefreshCw
                className="w-7 h-7 text-[#38BDF8] animate-spin mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm text-[#9EB5C9]">Memverifikasi sesi keamanan Guru...</p>
            </div>
          ) : !sessionInfo.isAdmin ? (
            /* LAYAR LOGIN GURU GEOGRAFI */
            <div className="max-w-md mx-auto my-6 rounded-2xl bg-[#09131D] border border-[#1D334A] p-6 sm:p-7 space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E1A26] border border-[#1D334A] text-xs font-semibold text-[#38BDF8]">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Akses Terbatas Guru & Admin</span>
                </span>
                <h3 className="font-display text-xl font-bold text-[#EEF5FA]">
                  Masuk ke Ruang Kontrol Evaluasi
                </h3>
                <p className="text-sm text-[#9EB5C9] leading-relaxed">
                  Gunakan akun email Guru Geografi yang terdaftar untuk membuka akses tugas siswa,
                  memberi nilai analisis, dan mengunduh rekap nilai kelas.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#2A1215] border border-[#7F2730] p-3.5 flex items-start gap-2.5 text-sm text-[#FECDD3]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={(e) => void handleSignIn(e)} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email-input"
                    className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                  >
                    Email Guru Geografi
                  </label>
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="guru.geografi@sekolah.sch.id"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password-input"
                    className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="admin-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan kata sandi akun Guru"
                      className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      className="absolute right-1 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#9EB5C9] hover:text-[#EEF5FA]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD] disabled:opacity-60"
                >
                  {isSigningIn ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Memverifikasi Akun...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Masuk sebagai Guru</span>
                    </>
                  )}
                </button>
              </form>

              <p className="text-xs text-[#9EB5C9] leading-relaxed border-t border-[#1D334A] pt-4">
                Keamanan berlapis aktif: kunci rahasia server tidak pernah dimuat di peramban, dan
                seluruh perubahan status tugas tercatat di Log Audit.
              </p>
            </div>
          ) : (
            /* DASHBOARD GURU TERVERIFIKASI */
            <div className="space-y-6">
              {/* Navigasi Tab Admin */}
              <div
                role="tablist"
                aria-label="Menu Dashboard Guru"
                className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#1D334A]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'kontrol'}
                  onClick={() => setActiveTab('kontrol')}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    activeTab === 'kontrol'
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#04131E]'
                      : 'bg-[#09131D] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                  }`}
                >
                  <Settings2 className="w-4 h-4" aria-hidden="true" />
                  <span>Kontrol Akses Tugas</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'penilaian'}
                  onClick={() => setActiveTab('penilaian')}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    activeTab === 'penilaian'
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#04131E]'
                      : 'bg-[#09131D] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  <span>Pengumpulan & Penilaian ({submissions.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'kuis'}
                  onClick={() => {
                    setQuizAttempts(getLeaderboard());
                    setActiveTab('kuis');
                  }}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    activeTab === 'kuis'
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#04131E]'
                      : 'bg-[#09131D] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                  <span>Rekap Kuis ({quizAttempts.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'kelola_kuis'}
                  onClick={() => {
                    setQuizLockVersion((v) => v + 1);
                    setBankVersion((v) => v + 1);
                    setActiveTab('kelola_kuis');
                  }}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    activeTab === 'kelola_kuis'
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#04131E]'
                      : 'bg-[#09131D] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                  }`}
                >
                  <Settings2 className="w-4 h-4" aria-hidden="true" />
                  <span>Kelola Kuis &amp; Soal</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'audit'}
                  onClick={() => setActiveTab('audit')}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    activeTab === 'audit'
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#04131E]'
                      : 'bg-[#09131D] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                  }`}
                >
                  <History className="w-4 h-4" aria-hidden="true" />
                  <span>Log Audit Keamanan ({auditLogs.length})</span>
                </button>
              </div>

              {/* Feedback Banners */}
              {bannerError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#2A1215] border border-[#7F2730] p-4 flex items-start justify-between gap-3 text-sm text-[#FECDD3]"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{bannerError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBannerError(null)}
                    aria-label="Tutup pesan kesalahan"
                    className="min-w-[44px] min-h-[44px] -m-2 inline-flex items-center justify-center text-[#FECDD3]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {bannerSuccess && (
                <div
                  role="status"
                  className="rounded-xl bg-[#08261C] border border-[#17664B] p-4 flex items-start justify-between gap-3 text-sm text-[#A7F3D0]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{bannerSuccess}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBannerSuccess(null)}
                    aria-label="Tutup pemberitahuan"
                    className="min-w-[44px] min-h-[44px] -m-2 inline-flex items-center justify-center text-[#A7F3D0]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* TAB 1: SAKELAR UTAMA + KONTROL PER PAKET TUGAS */}
              {activeTab === 'kontrol' && (
                <div className="space-y-6">
                  {/* Sakelar Utama (Master Gate) */}
                  <section className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-display text-lg font-bold text-[#EEF5FA]">
                            Sakelar Utama Portal Tugas (Master Gate)
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-semibold ${
                              globalPortalOpen
                                ? 'bg-[#092C20] border-[#17664B] text-[#A7F3D0]'
                                : 'bg-[#261B0A] border-[#6E4D16] text-[#FDE68A]'
                            }`}
                          >
                            {globalPortalOpen ? 'TERBUKA' : 'TERKUNCI'}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#9EB5C9] leading-relaxed">
                          Siswa hanya dapat membaca soal apabila Sakelar Utama berstatus{' '}
                          <strong className="text-[#EEF5FA]">Terbuka</strong> DAN paket tugas
                          spesifik di bawah juga dibuka.
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={busyActionKey === 'master-gate'}
                        onClick={() => void handleToggleMasterGate(!globalPortalOpen)}
                        className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl font-bold text-sm shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:opacity-60 ${
                          globalPortalOpen
                            ? 'bg-[#261B0A] hover:bg-[#36260E] border border-[#8A611C] text-[#FDE68A]'
                            : 'bg-[#10B981] hover:bg-[#34D399] text-[#031710]'
                        }`}
                      >
                        {globalPortalOpen ? (
                          <>
                            <Lock className="w-4 h-4" aria-hidden="true" />
                            <span>Kunci Seluruh Portal</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-4 h-4" aria-hidden="true" />
                            <span>Buka Gerbang Portal</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="pt-3 border-t border-[#1D334A] flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <label
                          htmlFor="global-portal-note"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                        >
                          Pengumuman Singkat Guru di Atas Portal Tugas
                        </label>
                        <input
                          id="global-portal-note"
                          type="text"
                          maxLength={500}
                          value={portalNoteDraft}
                          onChange={(e) => setPortalNoteDraft(e.target.value)}
                          placeholder="Contoh: Sesi evaluasi Bab 4 Litosfer dibuka pukul 08.15–08.45 WIB. Kerjakan mandiri."
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div className="sm:self-end">
                        <button
                          type="button"
                          disabled={busyActionKey === 'master-gate'}
                          onClick={() => void handleToggleMasterGate(globalPortalOpen)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#132334] hover:bg-[#1B3148] border border-[#264564] text-sm font-semibold text-[#EEF5FA] transition-colors disabled:opacity-60"
                        >
                          <Check className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                          <span>Simpan Pengumuman</span>
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Kontrol Per Paket Tugas */}
                  <section className="space-y-3">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#EEF5FA]">
                      Kontrol Per Paket Tugas Kelas 10
                    </h3>

                    {assignments.length === 0 ? (
                      <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-6 text-center text-sm text-[#9EB5C9]">
                        Daftar paket tugas belum tersedia di database. Klik tombol Muat Ulang
                        setelah sinkronisasi data selesai.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {assignments.map((assignment) => {
                          const isBusy = busyActionKey === `assignment-${assignment.id}`;
                          const noteValue =
                            teacherNoteDrafts[assignment.id] ?? assignment.teacherNote ?? '';
                          const subCount = submissionCountByAssignment[assignment.id] ?? 0;
                          const isLiveForStudents = globalPortalOpen && assignment.isOpen;

                          return (
                            <article
                              key={assignment.id}
                              className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 flex flex-col justify-between gap-4"
                            >
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="px-2.5 py-1 rounded-md bg-[#132334] border border-[#24405E] text-xs font-semibold text-[#BAE6FD] capitalize">
                                    {assignment.sphere} · {assignment.totalPoints} poin
                                  </span>

                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                                      isLiveForStudents
                                        ? 'bg-[#092C20] border-[#17664B] text-[#A7F3D0]'
                                        : assignment.isOpen
                                        ? 'bg-[#0B253A] border-[#1E567F] text-[#BAE6FD]'
                                        : 'bg-[#261B0A] border-[#6E4D16] text-[#FDE68A]'
                                    }`}
                                  >
                                    {isLiveForStudents
                                      ? 'Aktif di Layar Siswa'
                                      : assignment.isOpen
                                      ? 'Siap (Menunggu Master Gate)'
                                      : 'Dikunci'}
                                  </span>
                                </div>

                                <h4 className="font-display text-base font-bold text-[#EEF5FA]">
                                  {assignment.title}
                                </h4>
                                <p className="text-xs text-[#9EB5C9] leading-relaxed">
                                  {assignment.subtitle} · {subCount} pengumpulan masuk
                                </p>

                                <div className="pt-2">
                                  <label
                                    htmlFor={`note-${assignment.id}`}
                                    className="block text-xs font-medium text-[#9EB5C9] mb-1"
                                  >
                                    Instruksi Khusus Guru untuk Paket Ini
                                  </label>
                                  <textarea
                                    id={`note-${assignment.id}`}
                                    rows={2}
                                    maxLength={1000}
                                    value={noteValue}
                                    onChange={(e) =>
                                      setTeacherNoteDrafts((prev) => ({
                                        ...prev,
                                        [assignment.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Tambahkan petunjuk pengerjaan atau batas waktu pengumpulan..."
                                    className="w-full p-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-xs sm:text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8]"
                                  />
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#1D334A]">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleToggleSingleAssignment(
                                      assignment,
                                      !assignment.isOpen
                                    )
                                  }
                                  className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-colors disabled:opacity-60 ${
                                    assignment.isOpen
                                      ? 'bg-[#261B0A] hover:bg-[#36260E] border border-[#8A611C] text-[#FDE68A]'
                                      : 'bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E]'
                                  }`}
                                >
                                  {assignment.isOpen ? (
                                    <>
                                      <Lock className="w-4 h-4" aria-hidden="true" />
                                      <span>Kunci Tugas</span>
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="w-4 h-4" aria-hidden="true" />
                                      <span>Buka Tugas</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleSaveAssignmentNoteOnly(assignment)}
                                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#132334] hover:bg-[#1B3148] border border-[#264564] text-xs sm:text-sm font-semibold text-[#EEF5FA] transition-colors disabled:opacity-60"
                                >
                                  <Check className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                                  <span>Simpan Instruksi</span>
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB 2: PENGUMPULAN & PENILAIAN SISWA */}
              {activeTab === 'penilaian' && (
                <div className="space-y-5">
                  {/* Filter & Tombol Unduh CSV */}
                  <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <div>
                        <label
                          htmlFor="filter-assignment-select"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Filter Paket Tugas
                        </label>
                        <select
                          id="filter-assignment-select"
                          value={filterAssignmentId}
                          onChange={(e) => setFilterAssignmentId(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                        >
                          <option value="ALL">Semua Paket Tugas ({submissions.length})</option>
                          {assignments.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="filter-class-select"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Filter Kelas
                        </label>
                        <select
                          id="filter-class-select"
                          value={filterClass}
                          onChange={(e) => setFilterClass(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                        >
                          <option value="ALL">Semua Kelas</option>
                          {distinctClasses.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="filter-student-search"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Cari Nama atau NISN
                        </label>
                        <div className="relative flex items-center">
                          <Search
                            className="w-4 h-4 text-[#9EB5C9] absolute left-3 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="filter-student-search"
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Ketik nama / NISN..."
                            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#2DD4BF] text-[#041B18] font-bold text-sm shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#99F6E4]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Unduh Rekap Nilai (.CSV)</span>
                    </button>
                  </div>

                  {/* Master-Detail Daftar Pengumpulan */}
                  {filteredSubmissions.length === 0 ? (
                    <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-8 text-center text-sm text-[#9EB5C9]">
                      Belum ada pengumpulan jawaban siswa yang cocok dengan filter saat ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Daftar Siswa (Kiri) */}
                      <div className="lg:col-span-5 space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                        {filteredSubmissions.map((sub) => {
                          const isSelected = selectedSubmission?.id === sub.id;
                          const assignment = assignmentsById.get(sub.assignmentId);
                          const displayScore =
                            sub.teacherScore !== null ? sub.teacherScore : sub.autoScore;

                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => setSelectedSubmissionId(sub.id)}
                              className={`w-full text-left rounded-xl border p-4 min-h-[44px] transition-colors ${
                                isSelected
                                  ? 'bg-[#132B43] border-[#38BDF8]'
                                  : 'bg-[#09131D] hover:bg-[#112030] border-[#1D334A]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-sm text-[#EEF5FA]">
                                  {sub.studentName}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums ${
                                    sub.status === 'dinilai'
                                      ? 'bg-[#092C20] border border-[#17664B] text-[#A7F3D0]'
                                      : 'bg-[#261B0A] border border-[#6E4D16] text-[#FDE68A]'
                                  }`}
                                >
                                  {sub.status === 'dinilai'
                                    ? `Dinilai: ${displayScore}`
                                    : `Skor Awal: ${sub.autoScore}`}
                                </span>
                              </div>
                              <p className="text-xs text-[#9EB5C9] mt-1 tabular-nums">
                                Kelas {sub.studentClass} · NISN {sub.studentNisn}
                              </p>
                              <p className="text-xs text-[#BAE6FD] mt-1 truncate">
                                {assignment?.title ?? 'Paket Tugas Geosfer'}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Lembar Jawaban & Form Penilaian Guru (Kanan) — Murni JSX Text Anti-XSS */}
                      <div className="lg:col-span-7 rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 space-y-5">
                        {selectedSubmission ? (
                          <>
                            <div className="pb-4 border-b border-[#1D334A] flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <h4 className="font-display text-lg font-bold text-[#EEF5FA]">
                                  {selectedSubmission.studentName}
                                </h4>
                                <p className="text-xs sm:text-sm text-[#9EB5C9] tabular-nums">
                                  Kelas {selectedSubmission.studentClass} · NISN{' '}
                                  {selectedSubmission.studentNisn} · Dikirim{' '}
                                  {new Date(selectedSubmission.submittedAt).toLocaleString(
                                    'id-ID',
                                    {
                                      dateStyle: 'medium',
                                      timeStyle: 'short',
                                    }
                                  )}
                                </p>
                              </div>
                              <div className="rounded-xl bg-[#0E1A26] border border-[#1D334A] px-3.5 py-2 text-right tabular-nums">
                                <span className="block text-xs text-[#9EB5C9]">
                                  Skor Objektif Otomatis
                                </span>
                                <span className="font-display text-base font-bold text-[#38BDF8]">
                                  {selectedSubmission.autoScore} /{' '}
                                  {selectedSubmission.maxObjectiveScore}
                                </span>
                              </div>
                            </div>

                            {/* Rincian Jawaban Siswa (Pure JSX text rendering, zero innerHTML) */}
                            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                              {(() => {
                                const knownQuestions =
                                  questionsCache[selectedSubmission.assignmentId] ?? [];
                                if (knownQuestions.length > 0) {
                                  return knownQuestions.map((q) => {
                                    const rawAns = selectedSubmission.answers[q.id];
                                    let formattedAnswer = 'Tidak dijawab';

                                    if (
                                      q.questionType === 'multiple_choice' &&
                                      typeof rawAns === 'number'
                                    ) {
                                      const letter = OPTION_LETTERS[rawAns] ?? String(rawAns + 1);
                                      const optLabel = q.options?.[rawAns] ?? '';
                                      formattedAnswer = `${letter}. ${optLabel}`;
                                    } else if (typeof rawAns === 'string') {
                                      formattedAnswer = rawAns;
                                    }

                                    return (
                                      <div
                                        key={q.id}
                                        className="rounded-xl bg-[#0E1A26] border border-[#1D334A] p-3.5 space-y-1.5 text-sm"
                                      >
                                        <div className="flex items-center justify-between text-xs text-[#9EB5C9]">
                                          <span className="font-semibold text-[#BAE6FD]">
                                            Soal {q.orderNum} (
                                            {q.questionType === 'multiple_choice'
                                              ? 'Pilihan Ganda'
                                              : 'Analisis Esai'}
                                            )
                                          </span>
                                          <span>{q.points} poin</span>
                                        </div>
                                        <p className="text-xs text-[#9EB5C9]">{q.prompt}</p>
                                        <p className="pt-1 font-medium text-[#EEF5FA] whitespace-pre-wrap break-words">
                                          {formattedAnswer}
                                        </p>
                                      </div>
                                    );
                                  });
                                }

                                return Object.entries(selectedSubmission.answers).map(
                                  ([questionId, rawAns], idx) => (
                                    <div
                                      key={questionId}
                                      className="rounded-xl bg-[#0E1A26] border border-[#1D334A] p-3.5 space-y-1 text-sm"
                                    >
                                      <span className="text-xs font-semibold text-[#BAE6FD]">
                                        Butir Jawaban #{idx + 1}
                                      </span>
                                      <p className="font-medium text-[#EEF5FA] whitespace-pre-wrap break-words">
                                        {typeof rawAns === 'number'
                                          ? `Pilihan ${OPTION_LETTERS[rawAns] ?? rawAns + 1}`
                                          : String(rawAns)}
                                      </p>
                                    </div>
                                  )
                                );
                              })()}
                            </div>

                            {/* Form Input Skor Akhir & Umpan Balik Guru */}
                            <form
                              onSubmit={(e) => void handleSaveGrade(e)}
                              className="pt-4 border-t border-[#1D334A] space-y-4"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label
                                    htmlFor="teacher-final-score"
                                    className="block text-xs font-medium text-[#9EB5C9] mb-1"
                                  >
                                    Nilai Akhir Guru (0–
                                    {assignmentsById.get(selectedSubmission.assignmentId)
                                      ?.totalPoints ?? 100}
                                    )
                                  </label>
                                  <input
                                    id="teacher-final-score"
                                    type="number"
                                    min={0}
                                    max={
                                      assignmentsById.get(selectedSubmission.assignmentId)
                                        ?.totalPoints ?? 100
                                    }
                                    required
                                    value={gradeScoreDraft}
                                    onChange={(e) => setGradeScoreDraft(e.target.value)}
                                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm font-bold text-[#EEF5FA] tabular-nums focus:outline-none focus:border-[#38BDF8]"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label
                                    htmlFor="teacher-feedback-input"
                                    className="block text-xs font-medium text-[#9EB5C9] mb-1"
                                  >
                                    Umpan Balik & Evaluasi Guru
                                  </label>
                                  <input
                                    id="teacher-feedback-input"
                                    type="text"
                                    maxLength={2000}
                                    value={gradeFeedbackDraft}
                                    onChange={(e) => setGradeFeedbackDraft(e.target.value)}
                                    placeholder="Contoh: Analisis proses subduksi sudah tepat, lengkapi dampak mitigasinya."
                                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8]"
                                  />
                                </div>
                              </div>

                              <div className="flex justify-end">
                                <button
                                  type="submit"
                                  disabled={busyActionKey === `grade-${selectedSubmission.id}`}
                                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] font-bold text-sm transition-colors disabled:opacity-60"
                                >
                                  <Check className="w-4 h-4" aria-hidden="true" />
                                  <span>Simpan Penilaian Siswa</span>
                                </button>
                              </div>
                            </form>
                          </>
                        ) : (
                          <div className="py-12 text-center text-sm text-[#9EB5C9]">
                            Pilih salah satu nama siswa di sebelah kiri untuk memeriksa jawaban
                            pilihan ganda & analisis esai serta memberikan nilai akhir.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2B: REKAP KUIS INTERAKTIF (LOKAL) */}
              {activeTab === 'kuis' && (
                <div className="space-y-5">
                  {/* Ringkasan Cepat */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-4">
                      <span className="block text-xs text-[#9EB5C9]">Total Percobaan</span>
                      <span className="font-display text-2xl font-bold text-[#EEF5FA] tabular-nums">
                        {quizSummaryStats.totalAttempts}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-4">
                      <span className="block text-xs text-[#9EB5C9]">Siswa Unik</span>
                      <span className="font-display text-2xl font-bold text-[#38BDF8] tabular-nums">
                        {quizSummaryStats.uniqueStudents}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-4">
                      <span className="block text-xs text-[#9EB5C9]">Rata-rata Skor</span>
                      <span className="font-display text-2xl font-bold text-[#34D399] tabular-nums">
                        {quizSummaryStats.avgPercent}%
                      </span>
                    </div>
                  </div>

                  {/* Filter & Tombol Unduh CSV Kuis */}
                  <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <div>
                        <label
                          htmlFor="quiz-filter-sphere"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Filter Bab Geosfer
                        </label>
                        <select
                          id="quiz-filter-sphere"
                          value={quizFilterSphere}
                          onChange={(e) => {
                            setQuizFilterSphere(e.target.value as 'ALL' | SphereQuizCategory);
                            setQuizFilterGameId('ALL');
                          }}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                        >
                          <option value="ALL">Semua Bab ({QUIZ_GAMES.length} Game)</option>
                          <option value="litosfer">Bab 4 · Litosfer</option>
                          <option value="atmosfer">Bab 5 · Atmosfer</option>
                          <option value="hidrosfer">Bab 6 · Hidrosfer</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="quiz-filter-game"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Filter Game Kuis
                        </label>
                        <select
                          id="quiz-filter-game"
                          value={quizFilterGameId}
                          onChange={(e) => setQuizFilterGameId(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                        >
                          <option value="ALL">Semua Game</option>
                          {QUIZ_GAMES.filter(
                            (g) => quizFilterSphere === 'ALL' || g.sphere === quizFilterSphere
                          ).map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.shortTitle}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="quiz-search-student"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1"
                        >
                          Cari Nama atau Kelas
                        </label>
                        <div className="relative flex items-center">
                          <Search
                            className="w-4 h-4 text-[#9EB5C9] absolute left-3 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="quiz-search-student"
                            type="search"
                            value={quizSearchQuery}
                            onChange={(e) => setQuizSearchQuery(e.target.value)}
                            placeholder="Ketik nama / kelas..."
                            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportQuizCsv}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#2DD4BF] text-[#041B18] font-bold text-sm shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#99F6E4]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Unduh Rekap Kuis (.CSV)</span>
                    </button>
                  </div>

                  {/* Tabel Leaderboard Kuis Lokal */}
                  <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#1D334A] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#EEF5FA]">
                          Papan Peringkat Lokal Kuis Interaktif
                        </h3>
                      </div>
                      <span className="text-xs text-[#9EB5C9]">
                        Urutan: Benar terbanyak → Waktu tercepat
                      </span>
                    </div>

                    {filteredQuizAttempts.length === 0 ? (
                      <div className="p-8 text-center text-sm text-[#9EB5C9]">
                        Belum ada data skor Kuis Interaktif lokal yang cocok dengan filter saat ini.
                      </div>
                    ) : (
                      <div className="overflow-x-auto max-h-[460px]">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead className="sticky top-0 bg-[#0E1A26] border-b border-[#1D334A] text-xs font-semibold text-[#9EB5C9]">
                            <tr>
                              <th className="py-3 px-4">#</th>
                              <th className="py-3 px-4">Siswa &amp; Kelas</th>
                              <th className="py-3 px-4">Game &amp; Bab</th>
                              <th className="py-3 px-4 text-right">Benar / Salah</th>
                              <th className="py-3 px-4 text-right">Skor</th>
                              <th className="py-3 px-4 text-right">Durasi</th>
                              <th className="py-3 px-4 text-right">Waktu Selesai</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1D334A]">
                            {filteredQuizAttempts.map((entry, idx) => {
                              const sphereMeta = SPHERE_QUIZ_META[entry.sphere];
                              return (
                                <tr
                                  key={entry.id}
                                  className="hover:bg-[#112030] transition-colors"
                                >
                                  <td className="py-3 px-4 font-bold text-[#BAE6FD] tabular-nums whitespace-nowrap">
                                    #{idx + 1}
                                  </td>
                                  <td className="py-3 px-4">
                                    <span className="block font-semibold text-[#EEF5FA]">
                                      {entry.studentName}
                                    </span>
                                    <span className="block text-xs text-[#9EB5C9]">
                                      {entry.studentClass || 'Tanpa keterangan kelas'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4">
                                    <span className="block text-[#EEF5FA] font-medium">
                                      {entry.gameTitle}
                                    </span>
                                    <span className="block text-xs text-[#9EB5C9]">
                                      {sphereMeta.babLabel} · {sphereMeta.label}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                                    <span className="font-semibold text-[#34D399]">
                                      {entry.correctCount}
                                    </span>
                                    <span className="text-[#67829B]"> / </span>
                                    <span className="font-semibold text-[#FB7185]">
                                      {entry.wrongCount}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-right font-bold text-[#EEF5FA] tabular-nums whitespace-nowrap">
                                    {entry.scorePercent}%
                                  </td>
                                  <td className="py-3 px-4 text-right text-xs font-semibold text-[#BAE6FD] tabular-nums whitespace-nowrap">
                                    {formatElapsedMs(entry.elapsedMs)}
                                  </td>
                                  <td className="py-3 px-4 text-right text-xs text-[#9EB5C9] tabular-nums whitespace-nowrap">
                                    {new Date(entry.createdAt).toLocaleString('id-ID', {
                                      dateStyle: 'short',
                                      timeStyle: 'short',
                                    })}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2C: KELOLA KUIS & BANK SOAL (LOCK + CRUD) */}
              {activeTab === 'kelola_kuis' && (
                <div className="space-y-6">
                  {/* Akses Kuis per Bab & per Game */}
                  <section className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#EEF5FA]">
                        Akses Kuis Interaktif (Buka / Kunci)
                      </h3>
                      <p className="text-xs text-[#9EB5C9] leading-relaxed">
                        Default: <strong className="text-[#EEF5FA]">Mode Lokal</strong> = semua
                        game terbuka; <strong className="text-[#EEF5FA]">Mode Live</strong> = Bab
                        4 terbuka, Bab 5 &amp; 6 terkunci sampai dibuka guru.
                      </p>
                    </div>

                    {/* Quick Toggle per Bab */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(['litosfer', 'atmosfer', 'hidrosfer'] as SphereQuizCategory[]).map(
                        (sphereId) => {
                          void quizLockVersion;
                          const meta = SPHERE_QUIZ_META[sphereId];
                          const gamesInSphere = QUIZ_GAMES.filter((g) => g.sphere === sphereId);
                          const lockedCount = gamesInSphere.filter((g) =>
                            isGameLocked(g.id, g.sphere)
                          ).length;
                          const allLocked = lockedCount === gamesInSphere.length;

                          return (
                            <div
                              key={sphereId}
                              className="rounded-xl bg-[#0E1A26] border border-[#1D334A] p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <p className="text-xs font-semibold text-[#BAE6FD]">
                                    {meta.babLabel}
                                  </p>
                                  <p className="text-sm font-bold text-[#EEF5FA]">{meta.label}</p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${
                                    allLocked
                                      ? 'bg-[#261B0A] border-[#6E4D16] text-[#FDE68A]'
                                      : 'bg-[#092C20] border-[#17664B] text-[#A7F3D0]'
                                  }`}
                                >
                                  {gamesInSphere.length - lockedCount}/{gamesInSphere.length}{' '}
                                  terbuka
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSphereLock(sphereId, false)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] rounded-lg bg-[#092C20] hover:bg-[#0D3D2D] border border-[#17664B] text-xs font-semibold text-[#A7F3D0]"
                                >
                                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Buka Bab</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleSphereLock(sphereId, true)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] rounded-lg bg-[#261B0A] hover:bg-[#38270E] border border-[#6E4D16] text-xs font-semibold text-[#FDE68A]"
                                >
                                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Kunci Bab</span>
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>

                    {/* Toggle Individual per Game */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                      {QUIZ_GAMES.map((game) => {
                        void quizLockVersion;
                        const locked = isGameLocked(game.id, game.sphere);
                        const meta = SPHERE_QUIZ_META[game.sphere];
                        return (
                          <div
                            key={game.id}
                            className="flex items-center justify-between gap-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#EEF5FA] line-clamp-2" title={game.shortTitle}>
                                {game.shortTitle}
                              </p>
                              <p className="text-xs text-[#9EB5C9] truncate">
                                {meta.label} · {MECHANIC_LABELS[game.mechanic]}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleSingleQuizLock(game.id, game.shortTitle, !locked)
                              }
                              className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold shrink-0 transition-colors ${
                                locked
                                  ? 'bg-[#261B0A] hover:bg-[#38270E] border-[#6E4D16] text-[#FDE68A]'
                                  : 'bg-[#092C20] hover:bg-[#0D3D2D] border-[#17664B] text-[#A7F3D0]'
                              }`}
                            >
                              {locked ? (
                                <>
                                  <Lock className="w-3 h-3" aria-hidden="true" />
                                  <span>Terkunci</span>
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3 h-3" aria-hidden="true" />
                                  <span>Terbuka</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Bank Soal Kuis (CRUD) */}
                  <section className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
                      <div className="flex-1 max-w-md">
                        <label
                          htmlFor="bank-game-select"
                          className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                        >
                          Pilih Game untuk Kelola Bank Soal
                        </label>
                        <select
                          id="bank-game-select"
                          value={selectedBankGameId}
                          onChange={(e) => {
                            setSelectedBankGameId(e.target.value);
                            setEditingQuestion(null);
                            setIsAddingQuestion(false);
                          }}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                        >
                          {editableQuizGames.map((g) => (
                            <option key={g.id} value={g.id}>
                              {SPHERE_QUIZ_META[g.sphere].babLabel} · {g.shortTitle} (
                              {MECHANIC_LABELS[g.mechanic]})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleStartAddQuestion}
                          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] text-xs font-bold"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Tambah Soal Baru</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetBankGame}
                          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#132334] hover:bg-[#1B3148] border border-[#264564] text-xs font-semibold text-[#EEF5FA]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reset ke Default</span>
                        </button>
                      </div>
                    </div>

                    {/* Form Edit / Tambah Soal */}
                    {editingQuestion && (
                      <form
                        onSubmit={handleSaveBankQuestion}
                        className="rounded-xl bg-[#0E1A26] border border-[#38BDF8]/50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-[#BAE6FD]">
                            {isAddingQuestion ? 'Tambah Soal Baru' : 'Edit Soal'}
                          </h4>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQuestion(null);
                              setIsAddingQuestion(false);
                            }}
                            className="text-xs text-[#9EB5C9] hover:text-[#EEF5FA]"
                          >
                            Batal
                          </button>
                        </div>

                        <div>
                          <label className="block text-xs text-[#9EB5C9] mb-1">
                            Pertanyaan
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={editingQuestion.prompt}
                            onChange={(e) =>
                              setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg bg-[#09131D] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {[0, 1, 2, 3].map((optIdx) => (
                            <div key={optIdx}>
                              <label className="block text-xs text-[#9EB5C9] mb-1">
                                Pilihan {OPTION_LETTERS[optIdx]}
                              </label>
                              <input
                                type="text"
                                required
                                value={editingQuestion.options[optIdx] ?? ''}
                                onChange={(e) => {
                                  const nextOpts = [...editingQuestion.options];
                                  while (nextOpts.length < 4) nextOpts.push('');
                                  nextOpts[optIdx] = e.target.value;
                                  setEditingQuestion({
                                    ...editingQuestion,
                                    options: nextOpts,
                                  });
                                }}
                                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#09131D] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8]"
                              />
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-xs text-[#9EB5C9] mb-1">
                              Jawaban Benar
                            </label>
                            <select
                              value={editingQuestion.correctIndex}
                              onChange={(e) =>
                                setEditingQuestion({
                                  ...editingQuestion,
                                  correctIndex: Number(e.target.value),
                                })
                              }
                              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#09131D] border border-[#1D334A] text-sm text-[#EEF5FA]"
                            >
                              {[0, 1, 2, 3].map((idx) => (
                                <option key={idx} value={idx}>
                                  Pilihan {OPTION_LETTERS[idx]}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs text-[#9EB5C9] mb-1">
                              Pembahasan
                            </label>
                            <input
                              type="text"
                              value={editingQuestion.explanation}
                              onChange={(e) =>
                                setEditingQuestion({
                                  ...editingQuestion,
                                  explanation: e.target.value,
                                })
                              }
                              placeholder="Penjelasan ilmiah singkat untuk siswa..."
                              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#09131D] border border-[#1D334A] text-sm text-[#EEF5FA]"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#031710] text-xs font-bold"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>Simpan Soal</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Daftar Soal Aktif */}
                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                      {bankQuestions.length === 0 ? (
                        <div className="p-6 text-center text-sm text-[#9EB5C9]">
                          Belum ada soal tersedia untuk game ini.
                        </div>
                      ) : (
                        bankQuestions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="rounded-xl bg-[#0E1A26] border border-[#1D334A] p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold text-[#BAE6FD]">
                                  Soal #{idx + 1}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#092C20] border border-[#17664B] text-[#A7F3D0] font-semibold">
                                  Kunci: {OPTION_LETTERS[q.correctIndex] ?? q.correctIndex + 1}
                                </span>
                              </div>
                              <p className="text-sm text-[#EEF5FA] font-medium">{q.prompt}</p>
                              <p className="text-xs text-[#9EB5C9]">
                                {q.explanation}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsAddingQuestion(false);
                                  setEditingQuestion({
                                    ...q,
                                    options: [...q.options],
                                  });
                                }}
                                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg bg-[#132334] hover:bg-[#1B3148] border border-[#264564] text-xs font-semibold text-[#EEF5FA]"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBankQuestion(q.id)}
                                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg bg-[#291317] hover:bg-[#3A1A20] border border-[#7A2733] text-xs font-semibold text-[#FECDD3]"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 3: LOG AUDIT KEAMANAN */}
              {activeTab === 'audit' && (
                <div className="rounded-2xl bg-[#09131D] border border-[#1D334A] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#1D334A] flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#EEF5FA]">
                        Riwayat Log Audit Keamanan
                      </h3>
                      <p className="text-xs text-[#9EB5C9]">
                        Rekam jejak waktu nyata setiap pembukaan tugas, penguncian portal, dan
                        perubahan nilai siswa.
                      </p>
                    </div>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#9EB5C9]">
                      Belum ada catatan aktivitas di log audit keamanan.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#1D334A] max-h-[480px] overflow-y-auto">
                      {auditLogs.map((log) => {
                        const descriptor = describeAuditAction(log.action);
                        const targetAssignment = log.targetId
                          ? assignmentsById.get(log.targetId)
                          : undefined;

                        return (
                          <div
                            key={log.id}
                            className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md border text-xs font-semibold ${descriptor.badgeClass}`}
                                >
                                  {descriptor.label}
                                </span>
                                <span className="font-medium text-[#EEF5FA]">
                                  {targetAssignment ? targetAssignment.title : log.action}
                                </span>
                              </div>
                              <p className="text-xs text-[#9EB5C9]">
                                {summarizeAuditMetadata(log.metadata)}
                              </p>
                            </div>

                            <time
                              dateTime={log.createdAt}
                              className="text-xs text-[#9EB5C9] tabular-nums shrink-0"
                            >
                              {new Date(log.createdAt).toLocaleString('id-ID', {
                                dateStyle: 'medium',
                                timeStyle: 'medium',
                              })}
                            </time>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminControlModal;
