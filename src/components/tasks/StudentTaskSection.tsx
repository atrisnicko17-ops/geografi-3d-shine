import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Layers,
  Lock,
  Mountain,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  Unlock,
  Waves,
  Wind,
} from 'lucide-react';
import type { SphereId, TaskAssignmentMeta, TaskQuestionItem } from '../../types/geosfer';
import {
  fetchAssignmentQuestions,
  fetchPortalStatus,
  isValidUuid,
  subscribeToPortalRealtime,
  submitStudentAssignment,
  unlockAssignmentWithToken,
  type StudentAnswerMap,
  type SubmissionReceipt,
} from '../../services/taskService';

export interface StudentTaskSectionProps {
  /** Opsional: status gerbang global apabila dikelola oleh induk App */
  globalPortalOpen?: boolean;
  /** Opsional: catatan pengumuman portal dari Guru */
  portalNote?: string | null;
  /** Opsional: daftar paket tugas apabila dikelola oleh induk App */
  assignments?: TaskAssignmentMeta[];
  /** Opsional: sphere 3D yang sedang aktif untuk menyorot paket tugas terkait */
  activeSphere?: SphereId;
  /** Opsional: pemicu muat ulang manual setelah Guru mengubah pengaturan */
  refreshTrigger?: number;
  /** Pintasan kembali ke panggung eksplorasi 3D Bab terkait */
  onJumpToSphere?: (sphere: Exclude<SphereId, 'overview'>) => void;
  /** Opsional: memberi tahu komponen induk (mis. badge Navbar) saat status live berubah */
  onPortalStatusChange?: (status: {
    globalPortalOpen: boolean;
    openAssignmentsCount: number;
    hasAccessibleTask: boolean;
  }) => void;
  /** Opsional: membuka modal Panel Kontrol Guru */
  onOpenAdminPanel?: () => void;
}

interface SphereVisualTheme {
  chapterLabel: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  prepHeading: string;
  prepChecklist: string[];
  targetSphere: Exclude<SphereId, 'overview'> | null;
}

const SPHERE_THEMES: Record<TaskAssignmentMeta['sphere'], SphereVisualTheme> = {
  litosfer: {
    chapterLabel: 'Bab 4 · Dinamika Litosfer',
    accentHex: '#E06D3B',
    badgeBg: 'bg-[#2B160D]',
    badgeText: 'text-[#FFC3A8]',
    badgeBorder: 'border-[#7C3A1E]',
    prepHeading: 'Materi 3D & Kasat Mata Litosfer yang perlu kamu kuasai sebelum misi dibuka:',
    prepChecklist: [
      'Bandingkan penampang 3D Kerak Benua (Sial) vs Kerak Samudra (Sima) di zona subduksi Indonesia.',
      'Amati foto kasat mata dapur magma, stratovolcano, serta mekanisme patahan dan hiposentrum gempa.',
      'Pelajari siklus batuan (beku, sedimen, metamorf) dan profil horizon tanah pada katalog materi mendalam.',
    ],
    targetSphere: 'litosfer',
  },
  atmosfer: {
    chapterLabel: 'Bab 5 · Dinamika Atmosfer',
    accentHex: '#38BDF8',
    badgeBg: 'bg-[#0B253A]',
    badgeText: 'text-[#BAE6FD]',
    badgeBorder: 'border-[#1E567F]',
    prepHeading: 'Materi 3D & Kasat Mata Atmosfer yang perlu kamu amati sebelum misi dibuka:',
    prepChecklist: [
      'Telusuri kolom vertikal 3D dari Troposfer (pusat cuaca & awan Cumulonimbus) hingga Eksosfer.',
      'Cermati fungsi perisai Ozon (O₃) di Stratosfer, ablasi meteor di Mesosfer, dan aurora di Termosfer.',
      'Pahami pola angin Monsun, klasifikasi iklim Indonesia, serta dampak El Niño dan La Niña.',
    ],
    targetSphere: 'atmosfer',
  },
  hidrosfer: {
    chapterLabel: 'Bab 6 · Dinamika Hidrosfer',
    accentHex: '#14B8A6',
    badgeBg: 'bg-[#082A28]',
    badgeText: 'text-[#99F6E4]',
    badgeBorder: 'border-[#176660]',
    prepHeading: 'Materi 3D & Kasat Mata Hidrosfer yang perlu kamu teliti sebelum misi dibuka:',
    prepChecklist: [
      'Ikuti alur 3D siklus hidrologi mulai dari evaporasi, DAS sungai hulu-hilir, hingga akuifer air tanah.',
      'Inspeksi morfologi dasar laut: Zona Litoral-Neritik (terumbu karang), Lereng Batial, hingga Palung Abisal.',
      'Pelajari pola aliran sungai serta batas wilayah laut Indonesia (Teritorial, Landas Kontinen, dan ZEE).',
    ],
    targetSphere: 'hidrosfer',
  },
  evaluasi: {
    chapterLabel: 'Evaluasi Terpadu · Fase E',
    accentHex: '#F59E0B',
    badgeBg: 'bg-[#2B1F09]',
    badgeText: 'text-[#FDE68A]',
    badgeBorder: 'border-[#785313]',
    prepHeading: 'Persiapan Evaluasi Terpadu (Block Test) Lintas Geosfer Kelas 10:',
    prepChecklist: [
      'Hubungkan interaksi nyata ketiga geosfer: misalnya letusan gunung api bawah laut terhadap atmosfer & hidrosfer.',
      'Uji pemahaman awalmu menggunakan Latihan Mandiri di setiap Bab Litosfer, Atmosfer, dan Hidrosfer.',
      'Tinjau kembali istilah kunci pada glosarium geosfer dan studi kasus bencana kebumian di kepulauan Indonesia.',
    ],
    targetSphere: null,
  },
};

const LOCKED_PREVIEW_FALLBACKS: TaskAssignmentMeta[] = [
  {
    id: 'preview-litosfer',
    slug: 'misi-ekspedisi-litosfer',
    sphere: 'litosfer',
    title: 'Jurnal Ekspedisi Litosfer & Tektonik Kepulauan Indonesia',
    subtitle: 'Analisis struktur lapisan Bumi, tektonisme, vulkanisme, seisme, dan pedosfer.',
    estimatedMinutes: 30,
    totalPoints: 100,
    isOpen: false,
    teacherNote: null,
    openedAt: null,
    dueAt: null,
  },
  {
    id: 'preview-atmosfer',
    slug: 'lkpd-investigasi-atmosfer',
    sphere: 'atmosfer',
    title: 'LKPD Investigasi Lapisan Atmosfer & Cuaca Ekstrem',
    subtitle: 'Observasi gradien suhu vertikal atmosfer, dinamika awan, dan klasifikasi iklim.',
    estimatedMinutes: 30,
    totalPoints: 100,
    isOpen: false,
    teacherNote: null,
    openedAt: null,
    dueAt: null,
  },
  {
    id: 'preview-hidrosfer',
    slug: 'jurnal-lapangan-hidrosfer',
    sphere: 'hidrosfer',
    title: 'Jurnal Lapangan Siklus Hidrologi, DAS & Batimetri Laut',
    subtitle: 'Kajian perairan darat, konservasi air tanah, dan zona kedalaman samudra Nusantara.',
    estimatedMinutes: 30,
    totalPoints: 100,
    isOpen: false,
    teacherNote: null,
    openedAt: null,
    dueAt: null,
  },
  {
    id: 'preview-evaluasi',
    slug: 'block-test-geosfer-fase-e',
    sphere: 'evaluasi',
    title: 'Block Test Semester Genap — Integrasi Sistem Geosfer Fase E',
    subtitle: 'Evaluasi komprehensif keterkaitan Litosfer, Atmosfer, dan Hidrosfer di Indonesia.',
    estimatedMinutes: 45,
    totalPoints: 100,
    isOpen: false,
    teacherNote: null,
    openedAt: null,
    dueAt: null,
  },
];

const SUGGESTED_CLASSES = ['X-1', 'X-2', 'X-3', 'X-4', 'X-5', 'X Fase E'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function renderSphereIcon(sphere: TaskAssignmentMeta['sphere']): React.ReactNode {
  switch (sphere) {
    case 'litosfer':
      return <Mountain className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'atmosfer':
      return <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'hidrosfer':
      return <Waves className="w-4 h-4 shrink-0" aria-hidden="true" />;
    default:
      return <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

export function StudentTaskSection({
  globalPortalOpen: externalGlobalOpen,
  portalNote: externalPortalNote,
  assignments: externalAssignments,
  activeSphere,
  refreshTrigger = 0,
  onJumpToSphere,
  onPortalStatusChange,
  onOpenAdminPanel,
}: StudentTaskSectionProps): React.ReactElement {
  const [internalGlobalOpen, setInternalGlobalOpen] = useState<boolean>(false);
  const [internalPortalNote, setInternalPortalNote] = useState<string | null>(null);
  const [internalAssignments, setInternalAssignments] = useState<TaskAssignmentMeta[]>([]);
  const [isLoadingPortal, setIsLoadingPortal] = useState<boolean>(true);
  const [portalLoadError, setPortalLoadError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
  const [questionsByAssignment, setQuestionsByAssignment] = useState<
    Record<string, TaskQuestionItem[]>
  >({});
  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  // Student identity & answers
  const [studentName, setStudentName] = useState<string>('');
  const [studentClass, setStudentClass] = useState<string>('X-1');
  const [studentNisn, setStudentNisn] = useState<string>('');
  const [examDate, setExamDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [cheatViolations, setCheatViolations] = useState<number>(0);
  const [violationLog, setViolationLog] = useState<string[]>([]);
  const [cheatBanner, setCheatBanner] = useState<string | null>(null);
  const [answersByAssignment, setAnswersByAssignment] = useState<
    Record<string, StudentAnswerMap>
  >({});
  const [receiptsByAssignment, setReceiptsByAssignment] = useState<
    Record<string, SubmissionReceipt>
  >({});
  const [tokenInput, setTokenInput] = useState('');
  const [unlockingToken, setUnlockingToken] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [examTokensByAssignment, setExamTokensByAssignment] = useState<Record<string, string>>({});
  const [examRemainingSec, setExamRemainingSec] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadPortalSnapshot = useCallback(async () => {
    try {
      const snapshot = await fetchPortalStatus();
      setInternalGlobalOpen(snapshot.globalPortalOpen);
      setInternalPortalNote(snapshot.portalNote);
      setInternalAssignments(snapshot.assignments);
      setPortalLoadError(null);
      setLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );

      const openCount = snapshot.assignments.filter((item) => item.isOpen).length;
      onPortalStatusChange?.({
        globalPortalOpen: snapshot.globalPortalOpen,
        openAssignmentsCount: openCount,
        hasAccessibleTask: snapshot.globalPortalOpen && openCount > 0,
      });
    } catch (err) {
      setPortalLoadError(
        err instanceof Error ? err.message : 'Gagal menyinkronkan status portal tugas.'
      );
    } finally {
      setIsLoadingPortal(false);
    }
  }, [onPortalStatusChange]);

  useEffect(() => {
    void loadPortalSnapshot();
  }, [loadPortalSnapshot, refreshTrigger]);

  useEffect(() => {
    const unsubscribe = subscribeToPortalRealtime(() => {
      void loadPortalSnapshot();
    });
    return unsubscribe;
  }, [loadPortalSnapshot]);

  const effectiveGlobalOpen =
    typeof externalGlobalOpen === 'boolean' ? externalGlobalOpen : internalGlobalOpen;
  const effectivePortalNote =
    externalPortalNote !== undefined ? externalPortalNote : internalPortalNote;

  const displayAssignments = useMemo<TaskAssignmentMeta[]>(() => {
    if (externalAssignments && externalAssignments.length > 0) {
      return externalAssignments;
    }
    if (internalAssignments.length > 0) {
      return internalAssignments;
    }
    return LOCKED_PREVIEW_FALLBACKS;
  }, [externalAssignments, internalAssignments]);

  // Select appropriate default assignment (prefer matching activeSphere if set)
  useEffect(() => {
    if (displayAssignments.length === 0) {
      return;
    }
    const stillExists = displayAssignments.some((item) => item.id === selectedAssignmentId);
    if (stillExists) {
      return;
    }
    if (activeSphere && activeSphere !== 'overview') {
      const matched = displayAssignments.find((item) => item.sphere === activeSphere);
      if (matched) {
        setSelectedAssignmentId(matched.id);
        return;
      }
    }
    setSelectedAssignmentId(displayAssignments[0].id);
  }, [displayAssignments, selectedAssignmentId, activeSphere]);

  const selectedAssignment = useMemo<TaskAssignmentMeta | null>(() => {
    if (displayAssignments.length === 0) {
      return null;
    }
    return (
      displayAssignments.find((item) => item.id === selectedAssignmentId) ??
      displayAssignments[0]
    );
  }, [displayAssignments, selectedAssignmentId]);

  const isSelectedUnlocked = Boolean(
    effectiveGlobalOpen &&
      selectedAssignment &&
      selectedAssignment.isOpen &&
      isValidUuid(selectedAssignment.id)
  );

  // Automatically fetch questions whenever selected assignment becomes unlocked (unless token-protected)
  useEffect(() => {
    if (!selectedAssignment || !isSelectedUnlocked) {
      setQuestionsError(null);
      return;
    }

    if (selectedAssignment.requiresToken && !examTokensByAssignment[selectedAssignment.id]) {
      setQuestionsError(null);
      return;
    }

    if (questionsByAssignment[selectedAssignment.id]?.length) {
      return;
    }

    const assignmentId = selectedAssignment.id;
    let cancelled = false;

    setIsLoadingQuestions(true);
    setQuestionsError(null);

    void fetchAssignmentQuestions(assignmentId)
      .then((items) => {
        if (!cancelled) {
          setQuestionsByAssignment((prev) => ({ ...prev, [assignmentId]: items }));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQuestionsError(
            err instanceof Error ? err.message : 'Gagal memuat daftar soal misi.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingQuestions(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAssignment, isSelectedUnlocked, examTokensByAssignment, questionsByAssignment]);

  const handleUnlockWithToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setUnlockingToken(true);
    setTokenError(null);
    try {
      const res = await unlockAssignmentWithToken(selectedAssignment.id, tokenInput);
      setExamTokensByAssignment((prev) => ({ ...prev, [selectedAssignment.id]: res.examToken }));
      setQuestionsByAssignment((prev) => ({ ...prev, [selectedAssignment.id]: res.questions }));
      setTokenInput('');
      setCheatViolations(0);
      setViolationLog([]);
      setCheatBanner(null);
      try {
        await document.documentElement.requestFullscreen?.();
      } catch {
        // Fullscreen optional if browser blocks gesture
      }
    } catch (err) {
      setTokenError(err instanceof Error ? err.message : 'Token / sandi Blok Tes tidak valid.');
    } finally {
      setUnlockingToken(false);
    }
  };

  const activeQuestions = useMemo<TaskQuestionItem[]>(() => {
    if (!selectedAssignment || !isSelectedUnlocked) {
      return [];
    }
    return questionsByAssignment[selectedAssignment.id] ?? [];
  }, [selectedAssignment, isSelectedUnlocked, questionsByAssignment]);

  const activeAnswers = useMemo<StudentAnswerMap>(() => {
    if (!selectedAssignment) {
      return {};
    }
    return answersByAssignment[selectedAssignment.id] ?? {};
  }, [selectedAssignment, answersByAssignment]);

  const activeReceipt = useMemo<SubmissionReceipt | null>(() => {
    if (!selectedAssignment) {
      return null;
    }
    return receiptsByAssignment[selectedAssignment.id] ?? null;
  }, [selectedAssignment, receiptsByAssignment]);

  // Live exam countdown timer when a student has unlocked a Block Test
  useEffect(() => {
    const isActiveExam =
      selectedAssignment &&
      isSelectedUnlocked &&
      !activeReceipt &&
      (!selectedAssignment.requiresToken || Boolean(examTokensByAssignment[selectedAssignment.id]));

    if (!isActiveExam || !selectedAssignment) {
      setExamRemainingSec(null);
      return;
    }

    const totalSec = Math.max(60, (selectedAssignment.estimatedMinutes || 35) * 60);
    setExamRemainingSec(totalSec);
    const interval = window.setInterval(() => {
      setExamRemainingSec((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAssignment?.id, isSelectedUnlocked, activeReceipt, examTokensByAssignment]);

  const isExamLockdownActive = Boolean(
    selectedAssignment &&
      isSelectedUnlocked &&
      !activeReceipt &&
      (!selectedAssignment.requiresToken || examTokensByAssignment[selectedAssignment.id])
  );

  // Anti-cheat Exam Lockdown: block copy/cut/paste/shortcuts, warn on tab switch, auto-submit on 3rd strike
  useEffect(() => {
    if (!isExamLockdownActive) return;

    const recordViolation = (reason: string) => {
      setCheatViolations((prev) => {
        const next = prev + 1;
        setViolationLog((logs) => [
          ...logs,
          `${new Date().toLocaleTimeString('id-ID')} - ${reason}`,
        ]);
        if (next >= 3) {
          setCheatBanner(
            `Pelanggaran ke-${next}: Terdeteksi meninggalkan halaman ujian. Jawaban akan dikirim otomatis.`
          );
        } else {
          setCheatBanner(
            `Peringatan Anti-Nyontek (${next}/3): Jangan keluar tab atau menyalin soal! Pada pelanggaran ke-3 ujian otomatis dikumpulkan.`
          );
        }
        return next;
      });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('Pindah tab / buka aplikasi lain');
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'x', 'v', 'p', 'u', 's'].includes(k))
      ) {
        e.preventDefault();
        setCheatBanner('Salin, tempel, cetak, dan pintasan inspeksi dinonaktifkan selama ujian.');
      }
    };
    const onClipboard = (e: Event) => {
      e.preventDefault();
      setCheatBanner('Aksi salin/tempel/klik kanan diblokir selama Blok Tes berlangsung.');
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('contextmenu', onClipboard);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('contextmenu', onClipboard);
    };
  }, [isExamLockdownActive]);

  // Auto-submit on 3rd anti-cheat violation (if identity fields are filled)
  useEffect(() => {
    if (
      !isExamLockdownActive ||
      cheatViolations < 3 ||
      !selectedAssignment ||
      isSubmitting ||
      activeReceipt
    ) {
      return;
    }
    if (studentName.trim().length >= 2 && /^\d{4,15}$/.test(studentNisn.trim())) {
      setIsSubmitting(true);
      void submitStudentAssignment({
        assignmentId: selectedAssignment.id,
        assignmentTitle: selectedAssignment.title,
        studentName,
        studentClass,
        studentNisn,
        examDate,
        cheatViolations,
        violationLog,
        examToken: examTokensByAssignment[selectedAssignment.id] ?? '',
        answers: activeAnswers,
        questions: activeQuestions,
      })
        .then((receipt) => {
          setReceiptsByAssignment((prev) => ({ ...prev, [selectedAssignment.id]: receipt }));
        })
        .catch(() => {
          // Keep banner visible if missing network
        })
        .finally(() => setIsSubmitting(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheatViolations, isExamLockdownActive]);

  const answeredCount = useMemo<number>(() => {
    if (activeQuestions.length === 0) {
      return 0;
    }
    return activeQuestions.reduce((acc, q) => {
      const val = activeAnswers[q.id];
      if (q.questionType === 'multiple_choice' && typeof val === 'number') {
        return acc + 1;
      }
      if (q.questionType === 'short_analysis' && typeof val === 'string' && val.trim().length >= 12) {
        return acc + 1;
      }
      return acc;
    }, 0);
  }, [activeQuestions, activeAnswers]);

  const progressPercentage =
    activeQuestions.length > 0
      ? Math.round((answeredCount / activeQuestions.length) * 100)
      : 0;

  const openAssignmentsCount = useMemo<number>(
    () =>
      effectiveGlobalOpen
        ? displayAssignments.filter((item) => item.isOpen && isValidUuid(item.id)).length
        : 0,
    [effectiveGlobalOpen, displayAssignments]
  );

  const handleSelectChoice = (questionId: string, optionIndex: number): void => {
    if (!selectedAssignment) {
      return;
    }
    setSubmitError(null);
    setAnswersByAssignment((prev) => ({
      ...prev,
      [selectedAssignment.id]: {
        ...(prev[selectedAssignment.id] ?? {}),
        [questionId]: optionIndex,
      },
    }));
  };

  const handleChangeAnalysis = (questionId: string, textValue: string): void => {
    if (!selectedAssignment) {
      return;
    }
    setSubmitError(null);
    setAnswersByAssignment((prev) => ({
      ...prev,
      [selectedAssignment.id]: {
        ...(prev[selectedAssignment.id] ?? {}),
        [questionId]: textValue,
      },
    }));
  };

  const handleJumpExplore = (sphere: Exclude<SphereId, 'overview'>): void => {
    if (onJumpToSphere) {
      onJumpToSphere(sphere);
    }
    const stageElement = document.getElementById('observatory-3d-stage');
    if (stageElement) {
      stageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitAssignment = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!selectedAssignment || !isSelectedUnlocked) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const receipt = await submitStudentAssignment({
        assignmentId: selectedAssignment.id,
        assignmentTitle: selectedAssignment.title,
        studentName,
        studentClass,
        studentNisn,
        examDate,
        cheatViolations,
        violationLog,
        examToken: examTokensByAssignment[selectedAssignment.id] ?? '',
        answers: activeAnswers,
        questions: activeQuestions,
      });

      setReceiptsByAssignment((prev) => ({
        ...prev,
        [selectedAssignment.id]: receipt,
      }));
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Terjadi kendala saat mengirim jawaban.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedTheme = selectedAssignment
    ? SPHERE_THEMES[selectedAssignment.sphere]
    : SPHERE_THEMES.litosfer;

  return (
    <section
      id="misi-tugas-section"
      aria-labelledby="misi-tugas-heading"
      className="w-full bg-[#071018] text-[#EEF5FA] border-t border-[#1D334A] py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Bar Observatorium Misi */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-6 border-b border-[#1D334A]">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1A26] border border-[#1D334A] text-xs font-medium text-[#9EB5C9]">
              <Radio
                className={`w-3.5 h-3.5 ${
                  openAssignmentsCount > 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'
                }`}
                aria-hidden="true"
              />
              <span>
                Sinkronisasi Langsung Server Guru
                {lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
              </span>
            </div>
            <h2
              id="misi-tugas-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#EEF5FA]"
            >
              Misi & Evaluasi Eksplorasi Kelas 10
            </h2>
            <p className="text-sm sm:text-base text-[#9EB5C9] leading-relaxed">
              Setiap paket misi dikunci secara bawaan agar kamu dapat mengamati model 3D dan bukti
              kasat mata terlebih dahulu. Begitu Guru membuka akses di kelas, lembar misi di bawah
              ini terbuka otomatis secara waktu nyata tanpa perlu memuat ulang halaman.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Gerbang Portal */}
            <div
              className={`inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium ${
                openAssignmentsCount > 0
                  ? 'bg-[#08281E] border-[#176348] text-[#A7F3D0]'
                  : 'bg-[#261B0A] border-[#6E4D16] text-[#FDE68A]'
              }`}
            >
              {openAssignmentsCount > 0 ? (
                <>
                  <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{openAssignmentsCount} Paket Misi Dibuka Guru</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Terkunci — Menunggu Guru Membuka Akses</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadPortalSnapshot()}
              disabled={isLoadingPortal}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0E1A26] hover:bg-[#132334] border border-[#1D334A] text-sm font-medium text-[#EEF5FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:opacity-60"
              title="Segarkan status portal tugas"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoadingPortal ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Segarkan Status</span>
            </button>

            {onOpenAdminPanel && (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#132334] hover:bg-[#1A3047] border border-[#284766] text-sm font-medium text-[#EEF5FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Panel Guru</span>
              </button>
            )}
          </div>
        </div>

        {/* Pengumuman Global Guru jika ada */}
        {effectivePortalNote && effectivePortalNote.trim().length > 0 && (
          <div className="rounded-xl bg-[#0E1A26] border border-[#1D334A] p-4 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm leading-relaxed">
              <span className="font-semibold text-[#EEF5FA]">Catatan Portal Guru: </span>
              <span className="text-[#9EB5C9]">{effectivePortalNote}</span>
            </div>
          </div>
        )}

        {portalLoadError && (
          <div
            role="alert"
            className="rounded-xl bg-[#2A1215] border border-[#7F2730] p-4 flex items-start gap-3 text-sm text-[#FECDD3]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Gangguan sinkronisasi status tugas</p>
              <p className="mt-0.5 text-[#FDA4AF]">{portalLoadError}</p>
            </div>
          </div>
        )}

        {/* Grid Utama: Daftar 4 Paket Misi (Kiri) + Ruang Kerja / Brankas Misi (Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daftar Paket Misi */}
          <div
            role="tablist"
            aria-label="Daftar Paket Misi Geografi Kelas 10"
            className="lg:col-span-5 space-y-3"
          >
            {displayAssignments.map((assignment) => {
              const theme = SPHERE_THEMES[assignment.sphere];
              const isSelected = selectedAssignment?.id === assignment.id;
              const isAccessible =
                effectiveGlobalOpen && assignment.isOpen && isValidUuid(assignment.id);
              const hasSubmitted = Boolean(receiptsByAssignment[assignment.id]);

              return (
                <button
                  key={assignment.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedAssignmentId(assignment.id);
                    setSubmitError(null);
                  }}
                  style={{
                    borderLeftColor: isSelected ? theme.accentHex : undefined,
                  }}
                  className={`w-full text-left rounded-2xl border p-4 sm:p-5 transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                    isSelected
                      ? 'bg-[#132334] border-[#2E4F73] border-l-4'
                      : 'bg-[#0E1A26] hover:bg-[#112030] border-[#1D334A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                    >
                      {renderSphereIcon(assignment.sphere)}
                      <span>{theme.chapterLabel}</span>
                    </span>

                    {hasSubmitted ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#092C20] border border-[#17664B] text-xs font-semibold text-[#A7F3D0]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terkirim</span>
                      </span>
                    ) : isAccessible ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#092C20] border border-[#17664B] text-xs font-semibold text-[#A7F3D0]">
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Dibuka Guru</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#261B0A] border border-[#6E4D16] text-xs font-semibold text-[#FDE68A]">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terkunci</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#EEF5FA] leading-snug">
                    {assignment.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#9EB5C9] line-clamp-2 leading-relaxed">
                    {assignment.subtitle}
                  </p>

                  <div className="mt-3.5 pt-3 border-t border-[#1D334A] flex items-center gap-4 text-xs text-[#9EB5C9] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                      <span>Estimasi {assignment.estimatedMinutes} menit</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                      <span>Total {assignment.totalPoints} poin</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel Detail Misi Terpilih */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0E1A26] border border-[#1D334A] overflow-hidden">
            {selectedAssignment ? (
              <>
                {/* Header Detail Misi */}
                <div
                  className="p-6 sm:p-7 border-b border-[#1D334A] bg-[#101E2C]"
                  style={{ borderTop: `3px solid ${selectedTheme.accentHex}` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${selectedTheme.badgeBg} ${selectedTheme.badgeText} ${selectedTheme.badgeBorder}`}
                    >
                      {renderSphereIcon(selectedAssignment.sphere)}
                      <span>{selectedTheme.chapterLabel}</span>
                    </span>

                    <div className="flex items-center gap-3 text-xs sm:text-sm text-[#9EB5C9] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                        <span>{selectedAssignment.estimatedMinutes} menit</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                        <span>{selectedAssignment.totalPoints} poin</span>
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#EEF5FA]">
                    {selectedAssignment.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#9EB5C9] leading-relaxed">
                    {selectedAssignment.subtitle}
                  </p>
                </div>

                {/* KONDISI 1: TERKUNCI (!globalPortalOpen || !assignment.isOpen) */}
                {!isSelectedUnlocked ? (
                  <div className="p-6 sm:p-7 space-y-6">
                    {/* Banner Status Kunci Tanpa Bocoran Soal */}
                    <div className="rounded-xl bg-[#231909] border border-[#6E4D16] p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-[#38270D] border border-[#8A611C] flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5 text-[#FDE68A]" aria-hidden="true" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-display text-base sm:text-lg font-semibold text-[#FEF3C7]">
                          Terkunci — Menunggu Guru Membuka Akses
                        </h4>
                        <p className="text-sm text-[#FDE68A]/90 leading-relaxed">
                          {!effectiveGlobalOpen
                            ? 'Gerbang utama Portal Evaluasi masih dikunci oleh Guru. Seluruh butir soal diamankan di server dan baru dikirim ke perangkatmu tepat saat Guru membuka sesi.'
                            : 'Portal evaluasi sudah aktif, namun paket tugas untuk bab ini belum dibuka oleh Guru. Tetap di halaman ini atau pelajari kembali model 3D terlebih dahulu.'}
                        </p>
                      </div>
                    </div>

                    {/* Panduan Eksplorasi 3D Sambil Menunggu */}
                    <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-5 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <Compass className="w-5 h-5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                        <h4 className="font-display text-base font-semibold text-[#EEF5FA]">
                          {selectedTheme.prepHeading}
                        </h4>
                      </div>

                      <ul className="space-y-3">
                        {selectedTheme.prepChecklist.map((tip, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-3 text-sm text-[#9EB5C9] leading-relaxed"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#132334] border border-[#24405E] text-xs font-semibold text-[#EEF5FA] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                              {index + 1}
                            </span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tombol Pintas Eksplorasi 3D Bab Ini */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      {selectedTheme.targetSphere ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedTheme.targetSphere) {
                              handleJumpExplore(selectedTheme.targetSphere);
                            }
                          }}
                          className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD]"
                        >
                          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Kembali Eksplorasi 3D Bab Ini</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleJumpExplore('litosfer')}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2B160D] hover:bg-[#3A1E12] border border-[#7C3A1E] text-[#FFC3A8] font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D3B]"
                          >
                            <Mountain className="w-4 h-4" aria-hidden="true" />
                            <span>Eksplorasi 3D Litosfer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleJumpExplore('atmosfer')}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B253A] hover:bg-[#10324E] border border-[#1E567F] text-[#BAE6FD] font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                          >
                            <Wind className="w-4 h-4" aria-hidden="true" />
                            <span>Eksplorasi 3D Atmosfer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleJumpExplore('hidrosfer')}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#082A28] hover:bg-[#0D3B38] border border-[#176660] text-[#99F6E4] font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
                          >
                            <Waves className="w-4 h-4" aria-hidden="true" />
                            <span>Eksplorasi 3D Hidrosfer</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : activeReceipt ? (
                  /* KONDISI 2: SUDAH DIKIRIM — TAMPILKAN BUKTI TANDA TERIMA RESMI */
                  <div className="p-6 sm:p-7 space-y-6">
                    <div className="rounded-2xl bg-[#08261C] border border-[#17664B] p-6 space-y-4">
                      <div className="flex items-start gap-3.5">
                        <CheckCircle2
                          className="w-7 h-7 text-[#34D399] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <h4 className="font-display text-lg sm:text-xl font-bold text-[#ECFDF5]">
                            Bukti Tanda Terima Pengiriman Misi
                          </h4>
                          <p className="text-sm text-[#A7F3D0] mt-1">
                            Jawabanmu telah tercatat aman di server Guru Geografi.
                          </p>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#17664B]/60 text-sm">
                        <div className="rounded-xl bg-[#061C15] p-3.5 border border-[#124D39]">
                          <dt className="text-xs text-[#9EB5C9]">Nama & Kelas Siswa</dt>
                          <dd className="mt-1 font-semibold text-[#EEF5FA]">
                            {activeReceipt.studentName} · {activeReceipt.studentClass}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#061C15] p-3.5 border border-[#124D39]">
                          <dt className="text-xs text-[#9EB5C9]">NISN & Kode Bukti</dt>
                          <dd className="mt-1 font-semibold text-[#EEF5FA] tabular-nums">
                            {activeReceipt.studentNisn} · #
                            {activeReceipt.submissionId.slice(0, 8).toUpperCase()}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#061C15] p-3.5 border border-[#124D39]">
                          <dt className="text-xs text-[#9EB5C9]">Skor Objektif Awal (Pilihan Ganda)</dt>
                          <dd className="mt-1 font-display text-lg font-bold text-[#6EE7B7] tabular-nums">
                            {activeReceipt.autoScore} / {activeReceipt.maxObjectiveScore} poin
                          </dd>
                        </div>
                        <div className="rounded-xl bg-[#061C15] p-3.5 border border-[#124D39]">
                          <dt className="text-xs text-[#9EB5C9]">Waktu Tercatat</dt>
                          <dd className="mt-1 font-semibold text-[#EEF5FA] tabular-nums">
                            {new Date(activeReceipt.submittedAt).toLocaleString('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'medium',
                            })}
                          </dd>
                        </div>
                      </dl>

                      <p className="text-xs text-[#A7F3D0]/90 leading-relaxed">
                        Catatan: Soal analisis kasus singkat akan diperiksa oleh Guru untuk
                        menentukan nilai akhir lengkap beserta umpan balik tertulis.
                      </p>

                      {typeof activeReceipt.correctCount === 'number' &&
                        typeof activeReceipt.wrongCount === 'number' && (
                          <div className="pt-3 border-t border-[#17664B]/60 space-y-3">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                              <span className="rounded-lg bg-[#052E16] border border-[#15803D] px-2.5 py-1 text-[#86EFAC]">
                                Benar: {activeReceipt.correctCount}
                              </span>
                              <span className="rounded-lg bg-[#4C0519] border border-[#BE123C] px-2.5 py-1 text-[#FDA4AF]">
                                Salah: {activeReceipt.wrongCount}
                              </span>
                            </div>
                            {Array.isArray(activeReceipt.review) && activeReceipt.review.length > 0 && (
                              <div className="space-y-2">
                                {activeReceipt.review.map((rev) => (
                                  <div
                                    key={rev.questionId}
                                    className={`rounded-xl border p-3 text-xs ${
                                      rev.isCorrect
                                        ? 'border-[#15803D]/60 bg-[#052E16]/60 text-[#DCFCE7]'
                                        : 'border-[#BE123C]/60 bg-[#4C0519]/50 text-[#FFE4E6]'
                                    }`}
                                  >
                                    <p className="font-semibold">
                                      {rev.orderNum}. {rev.prompt}
                                    </p>
                                    <p className="mt-1 opacity-90">
                                      Jawabanmu: <strong>{rev.userAnswer}</strong>
                                      {!rev.isCorrect && (
                                        <>
                                          {' '}· Kunci: <strong>{rev.correctAnswer}</strong>
                                        </>
                                      )}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                ) : selectedAssignment.requiresToken &&
                  !examTokensByAssignment[selectedAssignment.id] ? (
                  /* KONDISI 2B: TOKEN / SANDI UJIAN WAJIB */
                  <form
                    onSubmit={(e) => void handleUnlockWithToken(e)}
                    className="p-6 sm:p-8 max-w-md mx-auto space-y-4"
                  >
                    <div className="flex items-center gap-2.5 text-[#38BDF8]">
                      <Lock className="w-5 h-5" />
                      <h4 className="font-display text-lg font-semibold text-[#EEF5FA]">
                        Masukkan Token / Sandi Blok Tes
                      </h4>
                    </div>
                    <p className="text-sm text-[#9EB5C9] leading-relaxed">
                      Blok Tes <strong>{selectedAssignment.title}</strong> sudah dibuka oleh Guru.
                      Masukkan kode token yang diberikan Guru untuk membuka soal.
                    </p>
                    <input
                      type="text"
                      required
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                      placeholder="Contoh: LIT10A"
                      maxLength={12}
                      className="w-full rounded-xl border border-[#24405E] bg-[#09131D] px-4 py-3 font-mono text-base font-bold tracking-widest text-[#EEF5FA] uppercase focus:border-[#38BDF8] focus:outline-none"
                    />
                    {tokenError && (
                      <p className="rounded-xl border border-[#BE123C]/50 bg-[#4C0519]/40 px-3 py-2 text-xs text-[#FECDD3]">
                        {tokenError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={unlockingToken || tokenInput.trim().length < 4}
                      className="w-full min-h-[46px] rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] disabled:opacity-50 text-[#04131E] font-semibold text-sm transition-colors cursor-pointer"
                    >
                      {unlockingToken ? 'Memeriksa token...' : 'Buka Soal Blok Tes'}
                    </button>
                  </form>
                ) : (
                  /* KONDISI 3: DIBUKA OLEH GURU — FORM IDENTITAS & DAFTAR SOAL INTERAKTIF */
                  <form
                    onSubmit={(e) => void handleSubmitAssignment(e)}
                    className="p-6 sm:p-7 space-y-7 select-none"
                  >
                    {cheatBanner && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#F59E0B] bg-[#451A03]/90 px-4 py-3 text-xs font-semibold text-[#FDE68A]"
                      >
                        {cheatBanner}
                      </div>
                    )}
                    {/* Batas Waktu Ujian Live */}
                    {examRemainingSec !== null && (
                      <div
                        className={`sticky top-2 z-20 flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold backdrop-blur-md ${
                          examRemainingSec === 0
                            ? 'border-[#BE123C] bg-[#4C0519]/90 text-[#FECDD3]'
                            : examRemainingSec <= 300
                            ? 'border-[#F59E0B] bg-[#451A03]/90 text-[#FDE68A]'
                            : 'border-[#1F537D] bg-[#0B2236]/90 text-[#BAE6FD]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {examRemainingSec === 0
                            ? 'Waktu ujian telah habis — silakan kirim jawabanmu sekarang.'
                            : 'Sisa waktu ujian Blok Tes'}
                        </span>
                        <span className="font-mono text-sm tabular-nums">
                          {String(Math.floor(examRemainingSec / 60)).padStart(2, '0')}:
                          {String(examRemainingSec % 60).padStart(2, '0')}
                        </span>
                      </div>
                    )}
                    {/* Catatan / Instruksi Guru */}
                    {selectedAssignment.teacherNote && (
                      <div className="rounded-xl bg-[#0B2236] border border-[#1F537D] p-4 flex items-start gap-3">
                        <FileText
                          className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="text-sm leading-relaxed">
                          <p className="font-semibold text-[#E0F2FE]">Instruksi Guru:</p>
                          <p className="mt-0.5 text-[#BAE6FD]">{selectedAssignment.teacherNote}</p>
                        </div>
                      </div>
                    )}

                    {/* Form Identitas Siswa */}
                    <fieldset className="rounded-xl bg-[#09131D] border border-[#1D334A] p-5 space-y-4">
                      <legend className="px-2 font-display text-sm font-semibold text-[#EEF5FA]">
                        Identitas Peserta Didik Kelas 10
                      </legend>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="student-fullname-input"
                            className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                          >
                            Nama Lengkap Siswa
                          </label>
                          <input
                            id="student-fullname-input"
                            type="text"
                            required
                            maxLength={80}
                            autoComplete="name"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="Contoh: Nadia Putri Pratama"
                            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="student-class-input"
                            className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                          >
                            Kelas (pilih cepat atau ketik)
                          </label>
                          <input
                            id="student-class-input"
                            type="text"
                            required
                            maxLength={24}
                            value={studentClass}
                            onChange={(e) => setStudentClass(e.target.value)}
                            placeholder="Contoh: X-1 atau X Fase E"
                            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                          />
                          <div className="flex flex-wrap gap-2 mt-2">
                            {SUGGESTED_CLASSES.map((cls) => (
                              <button
                                key={cls}
                                type="button"
                                onClick={() => setStudentClass(cls)}
                                className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                                  studentClass === cls
                                    ? 'bg-[#17324D] border-[#38BDF8] text-[#EEF5FA]'
                                    : 'bg-[#0E1A26] hover:bg-[#132334] border-[#1D334A] text-[#9EB5C9]'
                                }`}
                              >
                                {cls}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="student-nisn-input"
                            className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                          >
                            NISN / Nomor Induk (4–15 digit angka)
                          </label>
                          <input
                            id="student-nisn-input"
                            type="text"
                            inputMode="numeric"
                            pattern="\d{4,15}"
                            required
                            maxLength={15}
                            value={studentNisn}
                            onChange={(e) =>
                              setStudentNisn(e.target.value.replace(/[^\d]/g, '').slice(0, 15))
                            }
                            placeholder="Contoh: 0094827163"
                            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] tabular-nums focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="student-exam-date-input"
                            className="block text-xs font-medium text-[#9EB5C9] mb-1.5"
                          >
                            Tanggal Ujian
                          </label>
                          <input
                            id="student-exam-date-input"
                            type="date"
                            required
                            value={examDate}
                            onChange={(e) => setExamDate(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                          />
                        </div>
                      </div>
                    </fieldset>

                    {/* Indikator Progres Pengisian Soal */}
                    {activeQuestions.length > 0 && (
                      <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-medium text-[#EEF5FA]">
                            Progres Pengisian Lembar Misi
                          </span>
                          <span className="font-semibold text-[#38BDF8] tabular-nums">
                            {answeredCount} dari {activeQuestions.length} soal terjawab (
                            {progressPercentage}%)
                          </span>
                        </div>
                        <div
                          role="progressbar"
                          aria-valuenow={progressPercentage}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="w-full h-2.5 rounded-full bg-[#132334] overflow-hidden"
                        >
                          <div
                            className="h-full bg-[#38BDF8] transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Daftar Soal Interaktif */}
                    {isLoadingQuestions ? (
                      <div className="py-12 text-center space-y-3">
                        <RefreshCw
                          className="w-7 h-7 text-[#38BDF8] animate-spin mx-auto"
                          aria-hidden="true"
                        />
                        <p className="text-sm text-[#9EB5C9]">
                          Memuat butir soal resmi dari server Observatorium...
                        </p>
                      </div>
                    ) : questionsError ? (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#2A1215] border border-[#7F2730] p-4 text-sm text-[#FECDD3]"
                      >
                        {questionsError}
                      </div>
                    ) : activeQuestions.length === 0 ? (
                      <div className="rounded-xl bg-[#09131D] border border-[#1D334A] p-6 text-center text-sm text-[#9EB5C9]">
                        Belum ada butir soal aktif untuk paket tugas ini. Silakan klik tombol
                        Segarkan Status beberapa saat lagi.
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {activeQuestions.map((question) => {
                          const currentVal = activeAnswers[question.id];
                          return (
                            <article
                              key={question.id}
                              className="rounded-2xl bg-[#09131D] border border-[#1D334A] p-5 space-y-4"
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#9EB5C9]">
                                  <span className="px-2.5 py-1 rounded-md bg-[#132334] border border-[#24405E] text-[#EEF5FA] tabular-nums">
                                    Soal {question.orderNum}
                                  </span>
                                  <span>
                                    {question.questionType === 'multiple_choice'
                                      ? 'Pilihan Ganda (A–E)'
                                      : question.questionType === 'true_false'
                                        ? 'Benar / Salah'
                                        : question.questionType === 'matching'
                                          ? 'Mencocokkan'
                                          : question.questionType === 'essay'
                                            ? 'Uraian Panjang'
                                            : 'Analisis Kasus Singkat'}
                                  </span>
                                </span>
                                <span className="text-xs font-semibold text-[#FDE68A] tabular-nums">
                                  {question.points} poin
                                </span>
                              </div>

                              {question.contextData && (
                                <div className="rounded-xl bg-[#0E1A26] border-l-4 border-[#38BDF8] p-3.5 text-xs sm:text-sm text-[#C4D6E5] leading-relaxed">
                                  {question.contextData}
                                </div>
                              )}

                              <p className="text-sm sm:text-base font-medium text-[#EEF5FA] leading-relaxed max-w-[68ch]">
                                {question.prompt}
                              </p>

                              {question.questionType === 'multiple_choice' ||
                              question.questionType === 'true_false' ? (
                                <div
                                  role="radiogroup"
                                  aria-label={`Pilihan jawaban soal nomor ${question.orderNum}`}
                                  className={
                                    question.questionType === 'true_false'
                                      ? 'grid grid-cols-2 gap-3 pt-1'
                                      : 'space-y-2.5 pt-1'
                                  }
                                >
                                  {(question.questionType === 'true_false'
                                    ? ['Benar', 'Salah']
                                    : question.options ?? []
                                  ).map((optionText, optIdx) => {
                                    const isChecked = currentVal === optIdx;
                                    const letter =
                                      question.questionType === 'true_false'
                                        ? optIdx === 0
                                          ? 'B'
                                          : 'S'
                                        : OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                                    return (
                                      <button
                                        key={optIdx}
                                        type="button"
                                        role="radio"
                                        aria-checked={isChecked}
                                        onClick={() => handleSelectChoice(question.id, optIdx)}
                                        className={`w-full min-h-[48px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                                          isChecked
                                            ? 'bg-[#132B43] border-[#38BDF8] text-[#EEF5FA]'
                                            : 'bg-[#0E1A26] hover:bg-[#132334] border-[#1D334A] text-[#C4D6E5]'
                                        }`}
                                      >
                                        <span
                                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                                            isChecked
                                              ? 'bg-[#38BDF8] text-[#04131E]'
                                              : 'bg-[#132334] border border-[#264361] text-[#9EB5C9]'
                                          }`}
                                        >
                                          {letter}
                                        </span>
                                        <span className="text-sm leading-relaxed pt-0.5">
                                          {optionText}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : question.questionType === 'matching' ? (
                                (() => {
                                  const rawLines = (question.options ?? []).filter((l) =>
                                    l.includes('=')
                                  );
                                  const pairs = rawLines.map((line) => {
                                    const [l, r] = line.split('=').map((s) => (s ?? '').trim());
                                    return { left: l, right: r };
                                  });
                                  const rightChoices = pairs.map((p) => p.right);
                                  let currentMap: Record<string, string> = {};
                                  if (typeof currentVal === 'string' && currentVal.startsWith('{')) {
                                    try {
                                      currentMap = JSON.parse(currentVal) as Record<string, string>;
                                    } catch {
                                      currentMap = {};
                                    }
                                  }
                                  return (
                                    <div className="space-y-2.5 pt-1">
                                      {pairs.map((pair, pi) => (
                                        <div
                                          key={pi}
                                          className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-[#1D334A] bg-[#0E1A26] p-3"
                                        >
                                          <span className="text-sm font-medium text-[#EEF5FA] sm:w-1/2">
                                            {pair.left}
                                          </span>
                                          <select
                                            value={currentMap[pair.left] ?? ''}
                                            onChange={(e) => {
                                              const next = {
                                                ...currentMap,
                                                [pair.left]: e.target.value,
                                              };
                                              handleChangeAnalysis(
                                                question.id,
                                                JSON.stringify(next)
                                              );
                                            }}
                                            className="flex-1 rounded-lg border border-[#24405E] bg-[#09131D] px-3 py-2 text-xs text-[#EEF5FA]"
                                          >
                                            <option value="">-- Pilih pasangan --</option>
                                            {rightChoices.map((rc, ri) => (
                                              <option key={ri} value={rc}>
                                                {rc}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      ))}
                                    </div>
                                  );
                                })()
                              ) : (
                                <div className="space-y-2 pt-1">
                                  <label
                                    htmlFor={`analysis-${question.id}`}
                                    className="block text-xs font-medium text-[#9EB5C9]"
                                  >
                                    {question.questionType === 'essay'
                                      ? 'Tuliskan uraian jawaban lengkapmu secara terstruktur:'
                                      : 'Tuliskan analisis ilmiahmu secara ringkas dan sistematis:'}
                                  </label>
                                  <textarea
                                    id={`analysis-${question.id}`}
                                    rows={question.questionType === 'essay' ? 6 : 4}
                                    maxLength={4000}
                                    value={typeof currentVal === 'string' ? currentVal : ''}
                                    onChange={(e) =>
                                      handleChangeAnalysis(question.id, e.target.value)
                                    }
                                    placeholder="Uraikan proses geosfer, faktor penyebab, serta dampaknya berdasarkan konsep yang telah dipelajari..."
                                    className="w-full p-3.5 rounded-xl bg-[#0E1A26] border border-[#1D334A] text-sm text-[#EEF5FA] placeholder-[#67829B] leading-relaxed focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]"
                                  />
                                  <div className="flex justify-between text-xs text-[#9EB5C9] tabular-nums">
                                    <span>Minimal 12 karakter penjelasan ilmiah</span>
                                    <span>
                                      {typeof currentVal === 'string' ? currentVal.trim().length : 0}{' '}
                                      / 4000
                                    </span>
                                  </div>
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#2A1215] border border-[#7F2730] p-4 flex items-start gap-3 text-sm text-[#FECDD3]"
                      >
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {activeQuestions.length > 0 && (
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#1D334A]">
                        <p className="text-xs text-[#9EB5C9]">
                          Periksa kembali identitas dan seluruh jawabanmu sebelum dikirim ke Guru.
                        </p>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD] disabled:opacity-60"
                        >
                          {isSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                              <span>Mengirim Jawaban...</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" aria-hidden="true" />
                              <span>Kirim Jawaban Misi</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default StudentTaskSection;
