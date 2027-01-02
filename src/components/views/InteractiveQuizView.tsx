import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Flag,
  Flame,
  Gamepad2,
  Gauge,
  HelpCircle,
  Leaf,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Unlock,
  Users,
} from 'lucide-react';
import {
  MECHANIC_LABELS,
  SPHERE_QUIZ_META,
  getAvatarById,
  getQuizGamesBySphere,
  getQuizGamesBySubject,
  type QuizCompletionPayload,
  type QuizGameItem,
  type SphereQuizCategory,
} from '../../data/quizGamesData';
import type { SubjectId } from '../../types/portal';
import {
  formatElapsedMs,
  getAttemptsBySphere,
  getBestAttemptForGame,
  getEffectiveGame,
  getLeaderboard,
  isGameLocked,
  loadLastStudentProfile,
  submitQuizAttempt,
  syncQuizConfigFromCloud,
  type QuizAttemptRecord,
} from '../../lib/quizStore';
import {
  AvatarSelectModal,
  ExplorerAvatarBadge,
  type StudentExplorerProfile,
} from '../quiz/AvatarSelectModal';
import { GameMechanics } from '../quiz/GameMechanics';
import { PlayableMiniGame } from '../quiz/PlayableMiniGames';
import { QuizResultReview } from '../quiz/QuizResultReview';
import { RaceGame } from '../quiz/RaceGame';
import { WordwallGameRouter } from '../quiz/WordwallGames';
import { useToast } from '../ui/ToastProvider';
import { formatFriendlyError } from '../../lib/errorMessages';
import { getCachedStudentProfile } from '../../services/portalService';

export interface InteractiveQuizViewProps {
  subjectId?: SubjectId;
  initialSphere?: SphereQuizCategory;
  onSphereChange?: (sphere: SphereQuizCategory) => void;
}

type QuizViewPhase = 'lobby' | 'playing' | 'result';

const SPHERE_ORDER_BY_SUBJECT: Record<SubjectId, SphereQuizCategory[]> = {
  geografi: ['litosfer', 'atmosfer', 'hidrosfer'],
  antropologi: ['ant-bab2', 'ant-bab3'],
  pkn: ['pkn-bab3', 'pkn-bab4'],
};

const DIFFICULTY_STYLES: Record<
  QuizGameItem['difficulty'],
  { bg: string; text: string; border: string; Icon: React.FC<{ className?: string }> }
> = {
  Dasar: { bg: '#ECF7F0', text: '#166534', border: '#BBE2C8', Icon: Leaf },
  Menengah: { bg: '#FEF5E6', text: '#9A5B00', border: '#F2D6A2', Icon: Gauge },
  Tantangan: { bg: '#FDF1EE', text: '#A93226', border: '#F2C5BC', Icon: Flame },
};

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40';
  if (rank === 2) return 'bg-[#F1F5F9] text-[#334155] border-[#94A3B8]/40';
  if (rank === 3) return 'bg-[#FFEDD5] text-[#9A3412] border-[#FB923C]/40';
  return 'bg-[#F7F8FA] text-[#4B5563] border-[#111827]/12';
}

export const InteractiveQuizView: React.FC<InteractiveQuizViewProps> = ({
  subjectId = 'geografi',
  initialSphere,
  onSphereChange,
}) => {
  const subjectSpheres = SPHERE_ORDER_BY_SUBJECT[subjectId] ?? SPHERE_ORDER_BY_SUBJECT.geografi;
  const resolvedInitial: SphereQuizCategory =
    initialSphere && subjectSpheres.includes(initialSphere)
      ? initialSphere
      : subjectSpheres[0];
  const subjectGames = useMemo(() => getQuizGamesBySubject(subjectId), [subjectId]);
  const [activeSphere, setActiveSphere] = useState<SphereQuizCategory>(resolvedInitial);
  const [showAllSpheres, setShowAllSpheres] = useState<boolean>(false);
  const [phase, setPhase] = useState<QuizViewPhase>('lobby');

  const { showToast } = useToast();
  const [pendingGame, setPendingGame] = useState<QuizGameItem | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState<boolean>(false);
  const [activeGame, setActiveGame] = useState<QuizGameItem | null>(null);
  const [activeProfile, setActiveProfile] = useState<StudentExplorerProfile>(() => {
    const portalProfile = getCachedStudentProfile();
    const saved = loadLastStudentProfile();
    return {
      studentName: portalProfile?.fullName?.trim() || saved?.studentName || '',
      studentClass: portalProfile?.className?.trim() || saved?.studentClass || '',
      avatarId: portalProfile?.avatarId || saved?.avatarId || 'vulkan',
    };
  });

  const [latestAttempt, setLatestAttempt] = useState<QuizAttemptRecord | null>(null);
  const [isSavingAttempt, setIsSavingAttempt] = useState<boolean>(false);
  const savingAttemptRef = useRef<boolean>(false);
  const [cloudSyncTick, setCloudSyncTick] = useState<number>(0);

  useEffect(() => {
    void syncQuizConfigFromCloud()
      .then((updated) => {
        if (updated) setCloudSyncTick((t) => t + 1);
      })
      .catch((err) => {
        showToast(
          formatFriendlyError(err, 'Gagal menyinkronkan pengaturan kuis terbaru.'),
          'info'
        );
      });
  }, [showToast]);
  void cloudSyncTick;
  const [leaderboardVersion, setLeaderboardVersion] = useState<number>(0);
  const [leaderboardGameFilter, setLeaderboardGameFilter] = useState<string>('ALL');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset scroll ke paling atas saat berpindah ke layar bermain atau hasil
  useEffect(() => {
    if (phase === 'playing' || phase === 'result') {
      scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [phase, activeGame?.id]);

  // Sinkronkan sub-menu aktif saat pengguna berpindah dari sidebar
  useEffect(() => {
    setActiveSphere(resolvedInitial);
    setShowAllSpheres(false);
    setLeaderboardGameFilter('ALL');
    setPhase('lobby');
    setActiveGame(null);
    setLatestAttempt(null);
  }, [resolvedInitial, subjectId]);

  const activeMeta = SPHERE_QUIZ_META[activeSphere];

  const handleSelectSphere = useCallback(
    (sphere: SphereQuizCategory) => {
      setActiveSphere(sphere);
      setShowAllSpheres(false);
      setLeaderboardGameFilter('ALL');
      onSphereChange?.(sphere);
    },
    [onSphereChange]
  );

  const visibleGames = useMemo<QuizGameItem[]>(() => {
    const base = showAllSpheres ? subjectGames : getQuizGamesBySphere(activeSphere);
    return base.map((g) => getEffectiveGame(g));
  }, [activeSphere, showAllSpheres, subjectGames]);

  const sphereGames = useMemo<QuizGameItem[]>(
    () => getQuizGamesBySphere(activeSphere),
    [activeSphere]
  );

  const sphereLeaderboard = useMemo<QuizAttemptRecord[]>(() => {
    // leaderboardVersion memicu pembaruan pasca attempt baru disimpan
    void leaderboardVersion;
    if (leaderboardGameFilter !== 'ALL') {
      return getLeaderboard(leaderboardGameFilter);
    }
    return getAttemptsBySphere(activeSphere);
  }, [activeSphere, leaderboardGameFilter, leaderboardVersion]);

  const bestAttemptsByGame = useMemo<Record<string, QuizAttemptRecord | null>>(() => {
    void leaderboardVersion;
    const map: Record<string, QuizAttemptRecord | null> = {};
    for (const g of subjectGames) {
      map[g.id] = getBestAttemptForGame(g.id);
    }
    return map;
  }, [leaderboardVersion, subjectGames]);

  const activeGameLeaderboard = useMemo<QuizAttemptRecord[]>(() => {
    void leaderboardVersion;
    if (!activeGame) return [];
    return getLeaderboard(activeGame.id);
  }, [activeGame, leaderboardVersion]);

  const handleRequestPlay = useCallback((game: QuizGameItem) => {
    if (isGameLocked(game.id, game.sphere)) {
      return;
    }
    setPendingGame(getEffectiveGame(game));
    setIsAvatarModalOpen(true);
  }, []);

  const handleConfirmProfile = useCallback(
    (profile: StudentExplorerProfile) => {
      if (!pendingGame) return;
      setActiveProfile(profile);
      setIsAvatarModalOpen(false);
      setActiveGame(getEffectiveGame(pendingGame));
      setLatestAttempt(null);
      setPhase('playing');
    },
    [pendingGame]
  );

  const handleCompleteGame = useCallback(
    async (payload: QuizCompletionPayload) => {
      if (!activeGame || savingAttemptRef.current) return;
      savingAttemptRef.current = true;
      setIsSavingAttempt(true);
      try {
        const result = await submitQuizAttempt({
          gameId: activeGame.id,
          gameTitle: activeGame.title,
          sphere: activeGame.sphere,
          studentName: activeProfile.studentName,
          studentClass: activeProfile.studentClass,
          avatarId: activeProfile.avatarId,
          correctCount: payload.correctCount,
          wrongCount: payload.wrongCount,
          totalQuestions: activeGame.questionCount,
          elapsedMs: payload.elapsedMs,
          answersReview: payload.answersReview,
        });
        setLatestAttempt(result.record);
        setLeaderboardVersion((v) => v + 1);
        setPhase('result');
        showToast(
          result.syncedRemote
            ? 'Skor kuis berhasil disimpan ke server dan perangkat ini.'
            : 'Skor kuis tersimpan di perangkat ini.',
          'success'
        );
      } catch (err) {
        showToast(
          formatFriendlyError(err, 'Gagal menyimpan skor kuis. Silakan coba lagi.'),
          'error'
        );
      } finally {
        savingAttemptRef.current = false;
        setIsSavingAttempt(false);
      }
    },
    [activeGame, activeProfile, showToast]
  );

  const handleExitToLobby = useCallback(() => {
    setPhase('lobby');
    setActiveGame(null);
    setPendingGame(null);
    setLatestAttempt(null);
  }, []);

  const handlePlayAgain = useCallback(() => {
    if (!activeGame) return;
    setLatestAttempt(null);
    setPhase('playing');
  }, [activeGame]);

  // MODE 1: SEDANG BERMAIN (ExplorerRoomGame atau GameMechanics)
  if (phase === 'playing' && activeGame) {
    return (
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto bg-[#F7F8FA] px-3 sm:px-6 py-4 sm:py-6"
      >
        <div className="mx-auto max-w-[1160px] space-y-3">
          {isSavingAttempt && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[#111827]/12 bg-[#FFFFFF] px-4 py-3 text-sm font-medium text-[#111827]"
            >
              Menyimpan skor &amp; memperbarui papan peringkat perangkat ini...
            </div>
          )}

          {activeGame.mechanic === 'race_sprint' ? (
            <RaceGame
              game={activeGame}
              studentName={activeProfile.studentName}
              studentClass={activeProfile.studentClass}
              avatarId={activeProfile.avatarId}
              onComplete={(payload) => void handleCompleteGame(payload)}
              onExit={handleExitToLobby}
            />
          ) : activeGame.mechanic === 'drag_match' ||
            activeGame.mechanic === 'crossword' ||
            activeGame.mechanic === 'gameshow_visual' ||
            activeGame.mechanic === 'diagram_drag_pin' ||
            activeGame.mechanic === 'lives_visual_quiz' ||
            activeGame.mechanic === 'scenario_decision' ? (
            <WordwallGameRouter
              game={activeGame}
              studentName={activeProfile.studentName}
              studentClass={activeProfile.studentClass}
              avatarId={activeProfile.avatarId}
              onComplete={(payload) => void handleCompleteGame(payload)}
              onExit={handleExitToLobby}
            />
          ) : activeGame.mechanic === 'balloon_ascent' ||
            activeGame.mechanic === 'rescue_mission' ||
            activeGame.mechanic === 'pipe_puzzle' ? (
            <PlayableMiniGame
              game={activeGame}
              studentName={activeProfile.studentName}
              studentClass={activeProfile.studentClass}
              avatarId={activeProfile.avatarId}
              onComplete={(payload) => void handleCompleteGame(payload)}
              onExit={handleExitToLobby}
            />
          ) : (
            <GameMechanics
              game={activeGame}
              studentName={activeProfile.studentName}
              studentClass={activeProfile.studentClass}
              avatarId={activeProfile.avatarId}
              onComplete={(payload) => void handleCompleteGame(payload)}
              onExit={handleExitToLobby}
            />
          )}
        </div>
      </div>
    );
  }

  // MODE 2: HASIL & REVIEW JAWABAN LANGSUNG
  if (phase === 'result' && activeGame && latestAttempt) {
    return (
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto bg-[#F7F8FA] px-3 sm:px-6 py-4 sm:py-6"
      >
        <div className="mx-auto max-w-[1120px]">
          <QuizResultReview
            game={activeGame}
            attempt={latestAttempt}
            leaderboard={activeGameLeaderboard}
            onPlayAgain={handlePlayAgain}
            onChooseOtherGame={handleExitToLobby}
            onBackToMenu={handleExitToLobby}
          />
        </div>
      </div>
    );
  }

  // MODE 3: LOBI KUIS INTERAKTIF (Daylight Atlas)
  return (
    <div ref={scrollRef} className="h-full overflow-y-auto bg-[#F7F8FA] text-[#111827]">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header Hero Ringkas & Tab Sub-Menu Bab */}
        <section
          style={{
            backgroundColor: activeMeta.softBg,
            borderColor: activeMeta.border,
          }}
          className="rounded-2xl border p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{ backgroundColor: activeMeta.accent }}
                  className="clay-badge inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold text-white"
                >
                  <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kuis Interaktif</span>
                </span>
                <span className="clay-badge rounded-xl border border-[#111827]/12 bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#4B5563]">
                  {showAllSpheres
                    ? `Menampilkan ${subjectGames.length} Game (Semua Bab)`
                    : `${activeMeta.babLabel} · ${activeMeta.label} (${sphereGames.length} game)`}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">
                {showAllSpheres
                  ? 'Semua Game Mapel Ini'
                  : `Arena Kuis ${activeMeta.label}`}
              </h2>
              <p className="text-sm text-[#374151] max-w-2xl leading-relaxed">
                {showAllSpheres
                  ? `Pilih salah satu dari ${subjectGames.length} game interaktif pada mata pelajaran ini.`
                  : activeMeta.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="clay-badge rounded-xl border border-[#111827]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-center min-w-[104px]">
                <span className="block text-xs font-medium text-[#6B7280]">
                  Game Bab Ini
                </span>
                <span
                  style={{ color: activeMeta.accent }}
                  className="text-lg font-bold tabular-nums"
                >
                  {showAllSpheres ? subjectGames.length : sphereGames.length}
                </span>
              </div>
              <div className="clay-badge rounded-xl border border-[#111827]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-center min-w-[132px]">
                <span className="block text-xs font-medium text-[#6B7280]">
                  Rekor Perangkat Ini
                </span>
                <span className="text-lg font-bold text-[#111827] tabular-nums">
                  {getAttemptsBySphere(activeSphere).length}
                </span>
              </div>
            </div>
          </div>

          {/* Sub-Menu Switcher: Pisah Tegas Litosfer / Atmosfer / Hidrosfer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#111827]/10">
            <div
              role="tablist"
              aria-label="Pilih Bab Kuis Geosfer"
              className="flex flex-wrap items-center gap-2"
            >
              {subjectSpheres.map((sphereId) => {
                const meta = SPHERE_QUIZ_META[sphereId];
                const isSelected = !showAllSpheres && activeSphere === sphereId;
                return (
                  <button
                    key={sphereId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectSphere(sphereId)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: meta.accent,
                            borderColor: meta.accent,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`clay-badge inline-flex items-center gap-2 min-h-[44px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'shadow-sm'
                        : 'border-[#111827]/12 bg-[#FFFFFF] text-[#374151] hover:text-[#111827]'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: isSelected ? '#FFFFFF' : meta.accent,
                      }}
                      className="h-2 w-2 rounded-full"
                      aria-hidden="true"
                    />
                    <span>
                      {meta.label} ({getQuizGamesBySphere(sphereId).length})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllSpheres((prev) => !prev)}
              className={`clay-badge inline-flex items-center gap-1.5 min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                showAllSpheres
                  ? 'border-[#111827] bg-[#111827] text-[#F7F8FA]'
                  : 'border-[#111827]/15 bg-[#FFFFFF]/90 text-[#374151] hover:text-[#111827]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showAllSpheres ? 'Fokus 1 Bab' : `Lihat Semua ${subjectGames.length} Game`}
              </span>
            </button>
          </div>
        </section>

        {/* Grid Kartu Game (Default 6 Kartu Rapi per Bab) */}
        <section aria-label="Daftar Game Kuis" className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleGames.map((game) => {
              const sphereMeta = SPHERE_QUIZ_META[game.sphere];
              const diffStyle = DIFFICULTY_STYLES[game.difficulty];
              const DiffIcon = diffStyle.Icon;
              const best = bestAttemptsByGame[game.id];
              const mechanicLabel = MECHANIC_LABELS[game.mechanic];
              const isRace = game.mechanic === 'race_sprint';
              const locked = isGameLocked(game.id, game.sphere);
              const lockHintId = `lock-hint-${game.id}`;

              return (
                <article
                  key={game.id}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                    locked
                      ? 'border-[#111827]/12 bg-[#F2F3EE] opacity-90'
                      : 'border-[#111827]/12 bg-[#FFFFFF] shadow-[0_1px_3px_rgba(31,27,22,0.04)] hover:border-[#111827]/25 hover:shadow-[0_6px_18px_rgba(31,27,22,0.07)]'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Baris Badge: Mekanik + Status + Kesulitan (non-color icons + >=12px text) */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        style={{
                          backgroundColor: sphereMeta.softBg,
                          color: sphereMeta.accent,
                          borderColor: sphereMeta.border,
                        }}
                        className="clay-badge inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold"
                      >
                        {isRace ? (
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{mechanicLabel}</span>
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {locked ? (
                          <span className="clay-badge inline-flex items-center gap-1 rounded-xl border border-[#6E4D16]/25 bg-[#FEF5E6] px-2.5 py-0.5 text-xs font-semibold text-[#9A5B00]">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Terkunci</span>
                          </span>
                        ) : (
                          <span className="clay-badge inline-flex items-center gap-1 rounded-xl border border-[#BBE2C8] bg-[#ECF7F0] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Terbuka</span>
                          </span>
                        )}
                        {showAllSpheres && (
                          <span className="clay-badge rounded-xl border border-[#111827]/10 bg-[#F7F8FA] px-2.5 py-0.5 text-xs font-medium text-[#4B5563]">
                            {sphereMeta.label}
                          </span>
                        )}
                        <span
                          style={{
                            backgroundColor: diffStyle.bg,
                            color: diffStyle.text,
                            borderColor: diffStyle.border,
                          }}
                          className="clay-badge inline-flex items-center gap-1 rounded-xl border px-2.5 py-0.5 text-xs font-semibold"
                        >
                          <DiffIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{game.difficulty}</span>
                        </span>
                      </div>
                    </div>

                    {/* Judul & Deskripsi */}
                    <div className="space-y-1">
                      <h3 className="text-base font-bold leading-snug text-[#111827]">
                        {game.title}
                      </h3>
                      <p className="text-xs font-medium text-[#6B7280]">
                        {game.subtitle}
                      </p>
                      <p className="text-xs text-[#374151] leading-relaxed pt-1 line-clamp-3">
                        {game.description}
                      </p>
                    </div>

                    {/* Meta: Estimasi Waktu & Jumlah Soal */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                        <span>~{game.estimatedMinutes} menit</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <HelpCircle
                          className="h-3.5 w-3.5 text-[#6B7280]"
                          aria-hidden="true"
                        />
                        <span>{game.questionCount} soal</span>
                      </span>
                    </div>

                    {/* Rekor Terbaik Perangkat Ini (jika sudah pernah dimainkan) */}
                    {best ? (
                      <div className="rounded-xl border border-[#111827]/10 bg-[#F7F8FA] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#374151] min-w-0">
                          <span className="clay-icon inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B06B00]">
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span className="truncate">Terbaik: {best.studentName}</span>
                        </span>
                        <span className="font-semibold text-[#111827] tabular-nums shrink-0">
                          {best.correctCount}/{best.totalQuestions} ·{' '}
                          {formatElapsedMs(best.elapsedMs)}
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#111827]/15 bg-[#F7F8FA]/60 px-3 py-2 text-xs text-[#6B7280]">
                        Belum ada rekor di perangkat ini — jadilah peringkat #1!
                      </div>
                    )}
                  </div>

                  {/* Tombol Mainkan Besar (atau Terkunci · Menunggu Guru) */}
                  {locked ? (
                    <div className="mt-4 space-y-1.5">
                      <button
                        type="button"
                        disabled
                        aria-describedby={lockHintId}
                        className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#111827]/15 bg-[#E6E8E1] px-4 py-2.5 text-sm font-semibold text-[#4B5563] cursor-not-allowed"
                      >
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>Terkunci · Menunggu Guru</span>
                      </button>
                      <p id={lockHintId} className="text-xs text-[#6B7280] text-center">
                        Akses kuis belum dibuka oleh guru.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestPlay(game)}
                      style={{ backgroundColor: sphereMeta.accent }}
                      className="mt-4 inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-95 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>Mainkan</span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Papan Peringkat Perangkat Ini Bab Aktif (Benar Terbanyak + Tercepat) */}
        <section
          aria-label={`Papan Peringkat Perangkat Ini ${activeMeta.label}`}
          className="rounded-2xl border border-[#111827]/12 bg-[#FFFFFF] p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                style={{
                  backgroundColor: activeMeta.softBg,
                  color: activeMeta.accent,
                  borderColor: activeMeta.border,
                }}
                className="clay-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              >
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#111827]">
                  Papan Peringkat Perangkat Ini · {activeMeta.label}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Urutan otomatis: jawaban benar terbanyak, lalu waktu tercepat. Rekor disimpan di perangkat ini.
                </p>
              </div>
            </div>

            <div className="sm:w-[240px]">
              <label htmlFor="quiz-leaderboard-filter" className="sr-only">
                Filter Game Papan Peringkat
              </label>
              <select
                id="quiz-leaderboard-filter"
                value={leaderboardGameFilter}
                onChange={(e) => setLeaderboardGameFilter(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#111827]/15 bg-[#F7F8FA] px-3 text-xs font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/20"
              >
                <option value="ALL">Semua Game {activeMeta.label}</option>
                {sphereGames.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.shortTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {sphereLeaderboard.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#111827]/15 bg-[#F7F8FA]/60 px-4 py-8 text-center space-y-1">
              <Users className="h-6 w-6 mx-auto text-[#6B7280]/70" aria-hidden="true" />
              <p className="text-sm font-medium text-[#374151]">
                Belum ada rekor tercatat di perangkat ini untuk {activeMeta.label}.
              </p>
              <p className="text-xs text-[#6B7280]">
                Pilih salah satu game di atas untuk mulai bermain dan mencetak peringkat #1!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#111827]/10 text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    <th className="py-2.5 pr-3">Peringkat</th>
                    <th className="py-2.5 px-3">Siswa</th>
                    <th className="py-2.5 px-3">Game</th>
                    <th className="py-2.5 px-3 text-right">Benar</th>
                    <th className="py-2.5 pl-3 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111827]/8">
                  {sphereLeaderboard.slice(0, 10).map((entry, idx) => {
                    const rank = idx + 1;
                    const avatar = getAvatarById(entry.avatarId);
                    return (
                      <tr key={entry.id} className="hover:bg-[#F7F8FA]/70 transition-colors">
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span
                            className={`clay-badge inline-flex h-7 min-w-[32px] items-center justify-center rounded-lg border px-2 text-xs font-bold tabular-nums ${getRankBadgeClass(
                              rank
                            )}`}
                          >
                            #{rank}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <ExplorerAvatarBadge
                              avatarKey={avatar.svgKey}
                              color={avatar.color}
                              accent={avatar.accent}
                              size={32}
                              className="shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="block truncate font-semibold text-[#111827]">
                                {entry.studentName}
                              </span>
                              {entry.studentClass && (
                                <span className="block text-xs text-[#6B7280]">
                                  {entry.studentClass}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-[#374151] max-w-[220px] truncate">
                          {entry.gameTitle}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums">
                          <span className="font-bold text-[#111827]">
                            {entry.correctCount}/{entry.totalQuestions}
                          </span>
                          <span className="ml-1.5 text-xs text-[#6B7280]">
                            ({entry.scorePercent}%)
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right whitespace-nowrap text-xs font-semibold text-[#374151] tabular-nums">
                          {formatElapsedMs(entry.elapsedMs)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Modal Input Nama + Avatar Wajib Sebelum Mulai */}
      <AvatarSelectModal
        open={isAvatarModalOpen}
        gameTitle={pendingGame?.title ?? ''}
        sphere={pendingGame?.sphere ?? activeSphere}
        accentColor={pendingGame?.accentColor ?? activeMeta.accent}
        initialProfile={activeProfile}
        onClose={() => setIsAvatarModalOpen(false)}
        onConfirm={handleConfirmProfile}
      />
    </div>
  );
};

export default InteractiveQuizView;
