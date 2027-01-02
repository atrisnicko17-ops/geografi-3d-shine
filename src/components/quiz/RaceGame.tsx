import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Flame,
  LogOut,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  type AnswerReviewItem,
  type ChoiceQuestion,
  getAvatarById,
  MECHANIC_LABELS,
  type QuizCompletionPayload,
  type QuizGameItem,
} from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';
import { ExplorerAvatarBadge } from './AvatarSelectModal';

export interface RaceGameProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  onComplete: (result: QuizCompletionPayload) => void;
  onExit?: () => void;
}

interface ShuffledOption {
  text: string;
  originalIndex: number;
}

interface RacerState {
  id: string;
  name: string;
  avatarId: string;
  progress: number; // 0 to 100
  isPlayer: boolean;
  speedProfile: number; // base advance factor per question
  lastDelta: number;
}

const OPTION_STYLES = [
  { key: 'A', bg: '#FDF1EE', border: '#E9B9AD', labelBg: '#C84B31' },
  { key: 'B', bg: '#EDF6FC', border: '#AED3E9', labelBg: '#0B6FA4' },
  { key: 'C', bg: '#ECF8F6', border: '#9FD8D1', labelBg: '#0D7A6F' },
  { key: 'D', bg: '#FEF6E7', border: '#E9CB92', labelBg: '#B06B00' },
];

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildInitialRacers(
  studentName: string,
  avatarId: string
): RacerState[] {
  const rivalPresets = [
    { id: 'rival-raka', name: 'Raka', avatarId: 'seismik', speedProfile: 0.88 },
    { id: 'rival-nadia', name: 'Nadia', avatarId: 'cuaca', speedProfile: 0.78 },
    { id: 'rival-dika', name: 'Dika', avatarId: 'palung', speedProfile: 0.68 },
  ];

  // Pick distinct avatars for rivals if student picked the same one
  const fallbackPool = ['vulkan', 'stratosfer', 'das', 'seismik', 'cuaca', 'palung'];
  const used = new Set<string>([avatarId]);
  const rivals: RacerState[] = rivalPresets.map((preset) => {
    let chosenAvatar = preset.avatarId;
    if (used.has(chosenAvatar)) {
      chosenAvatar = fallbackPool.find((id) => !used.has(id)) ?? preset.avatarId;
    }
    used.add(chosenAvatar);
    return {
      id: preset.id,
      name: preset.name,
      avatarId: chosenAvatar,
      progress: 0,
      isPlayer: false,
      speedProfile: preset.speedProfile,
      lastDelta: 0,
    };
  });

  return [
    {
      id: 'player',
      name: studentName.trim() || 'Penjelajah',
      avatarId,
      progress: 0,
      isPlayer: true,
      speedProfile: 1,
      lastDelta: 0,
    },
    ...rivals,
  ];
}

export const RaceGame: React.FC<RaceGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const questions = useMemo<ChoiceQuestion[]>(() => game.questions ?? [], [game.questions]);
  const shuffledByQuestion = useMemo<ShuffledOption[][]>(
    () =>
      questions.map((q) =>
        fisherYatesShuffle(q.options.map((text, originalIndex) => ({ text, originalIndex })))
      ),
    [questions]
  );

  const [racers, setRacers] = useState<RacerState[]>(() =>
    buildInitialRacers(studentName, avatarId)
  );
  const [idx, setIdx] = useState(0);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [playerBoost, setPlayerBoost] = useState<'none' | 'turbo' | 'stumble'>('none');
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answersReview, setAnswersReview] = useState<AnswerReviewItem[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);

  const startTimeRef = useRef<number>(Date.now());
  const finishedRef = useRef<boolean>(false);

  const current = questions[idx];
  const currentOptions = shuffledByQuestion[idx] ?? [];
  const limitSec = current?.timeLimitSec ?? game.timePerQuestionSec ?? 40;
  const [remainingMs, setRemainingMs] = useState(limitSec * 1000);
  const isAnswered = selectedOrigIdx !== null || timedOut;

  // Reset match if game changes
  useEffect(() => {
    startTimeRef.current = Date.now();
    finishedRef.current = false;
    setElapsedMs(0);
    setRacers(buildInitialRacers(studentName, avatarId));
    setIdx(0);
    setSelectedOrigIdx(null);
    setTimedOut(false);
    setPlayerBoost('none');
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setAnswersReview([]);

    const timer = window.setInterval(() => {
      if (!finishedRef.current) {
        setElapsedMs(Date.now() - startTimeRef.current);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [game.id, studentName, avatarId]);

  useEffect(() => {
    setRemainingMs((current?.timeLimitSec ?? game.timePerQuestionSec ?? 40) * 1000);
    setSelectedOrigIdx(null);
    setTimedOut(false);
    setPlayerBoost('none');
  }, [idx, current?.timeLimitSec, game.timePerQuestionSec]);

  const commitAnswer = useCallback(
    (chosenOrigIndex: number | null, wasTimeout: boolean) => {
      if (!current || isAnswered) return;

      const isCorrect = !wasTimeout && chosenOrigIndex === current.correctIndex;
      const stepSize = questions.length > 0 ? 100 / questions.length : 16;
      const safeLimitMs = Math.max(1, limitSec) * 1000;
      const speedRatio = Math.max(0, Math.min(1, remainingMs / safeLimitMs));

      setSelectedOrigIdx(chosenOrigIndex);
      setTimedOut(wasTimeout);
      setPlayerBoost(isCorrect ? 'turbo' : 'stumble');

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        setStreak((s) => s + 1);
      } else {
        setWrongCount((w) => w + 1);
        setStreak(0);
      }

      // Advance player & AI classmate rivals with balanced pace
      setRacers((prev) =>
        prev.map((r) => {
          if (r.isPlayer) {
            // Fast & correct gets full step + subtle speed lead (capped at 100)
            const bonus = isCorrect ? speedRatio * 2.4 : 0;
            const delta = isCorrect ? stepSize + bonus : 0;
            return {
              ...r,
              progress: Math.min(100, r.progress + delta),
              lastDelta: delta,
            };
          }
          // AI rival moves steadily so answering right & fast actually wins #1!
          const jitter = 0.72 + Math.random() * 0.42;
          const rivalStep = stepSize * r.speedProfile * jitter;
          const delta = Math.max(4, Math.min(stepSize * 1.08, rivalStep));
          return {
            ...r,
            progress: Math.min(99, r.progress + delta),
            lastDelta: delta,
          };
        })
      );

      setAnswersReview((prev) => [
        ...prev,
        {
          questionId: current.id,
          prompt: current.prompt,
          userAnswer: wasTimeout
            ? 'Waktu habis'
            : chosenOrigIndex !== null
            ? current.options[chosenOrigIndex] ?? '-'
            : '-',
          correctAnswer: current.options[current.correctIndex] ?? '-',
          isCorrect,
          explanation: current.explanation,
        },
      ]);
    },
    [current, isAnswered, questions.length, remainingMs, limitSec]
  );

  // Per-question countdown timer (40s default)
  useEffect(() => {
    if (!current || isAnswered) return undefined;
    const interval = window.setInterval(() => {
      setRemainingMs((prev) => {
        if (prev <= 100) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [current, isAnswered]);

  useEffect(() => {
    if (!isAnswered && remainingMs === 0 && current) {
      commitAnswer(null, true);
    }
  }, [isAnswered, remainingMs, current, commitAnswer]);

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const finalElapsed = Math.max(0, Date.now() - startTimeRef.current);
      setElapsedMs(finalElapsed);
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs: finalElapsed,
        answersReview,
      });
      return;
    }
    setIdx((prev) => prev + 1);
  };

  // Compute live ranking (progress DESC, player wins ties)
  const playerRank = useMemo(() => {
    const sorted = [...racers].sort((a, b) => {
      if (Math.abs(b.progress - a.progress) > 0.05) {
        return b.progress - a.progress;
      }
      return a.isPlayer ? -1 : b.isPlayer ? 1 : 0;
    });
    const pos = sorted.findIndex((r) => r.isPlayer);
    return pos >= 0 ? pos + 1 : 1;
  }, [racers]);

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Soal Balap Geosfer belum tersedia.
      </div>
    );
  }

  const timePct = Math.max(0, Math.min(100, (remainingMs / (Math.max(1, limitSec) * 1000)) * 100));
  const timerColor =
    timePct > 50 ? game.accentColor : timePct > 25 ? '#D97706' : '#E11D48';

  const correctDisplayPos = currentOptions.findIndex(
    (opt) => opt.originalIndex === current.correctIndex
  );
  const correctKey = OPTION_STYLES[Math.max(0, correctDisplayPos)]?.key ?? 'A';
  const isCorrectCurrent = !timedOut && selectedOrigIdx === current.correctIndex;
  const playerAvatar = getAvatarById(avatarId);

  return (
    <div className="space-y-4 animate-panel-in">
      <style>{`
        @keyframes rgTurbo {
          0% { transform: scale(1); }
          40% { transform: scale(1.12); }
          100% { transform: scale(1); }
        }
        @keyframes rgStumble {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px) rotate(-5deg); }
          60% { transform: translateX(5px) rotate(4deg); }
        }
        .rg-turbo { animation: rgTurbo 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
        .rg-stumble { animation: rgStumble 0.4s ease-in-out; }
      `}</style>

      {/* Top HUD */}
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-3 sm:p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0">
              <ExplorerAvatarBadge
                avatarKey={playerAvatar.svgKey}
                color={playerAvatar.color}
                accent={playerAvatar.accent}
                size={40}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="clay-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: game.accentColor }}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {MECHANIC_LABELS[game.mechanic]}
                </span>
                <span className="truncate text-sm font-bold text-[#111827]">
                  {studentName || 'Penjelajah'}
                </span>
                {studentClass ? (
                  <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                    {studentClass}
                  </span>
                ) : null}
              </div>
              <p className="truncate text-xs text-[#6B7280]">{game.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border"
              style={{
                backgroundColor: playerRank === 1 ? '#FEF3C7' : '#F7F8FA',
                borderColor: playerRank === 1 ? '#F59E0B' : 'rgba(31,27,22,0.14)',
                color: playerRank === 1 ? '#92400E' : '#111827',
              }}
            >
              <Trophy className="h-3.5 w-3.5" />
              Posisi #{playerRank} / 4
            </span>

            {streak >= 2 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-xs font-bold text-amber-800">
                <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
                x{streak}
              </span>
            ) : null}

            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {correctCount}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-800 tabular-nums">
              <XCircle className="h-3.5 w-3.5 text-rose-600" />
              {wrongCount}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F8FA] border border-[#111827]/12 px-2.5 py-1 text-xs font-semibold text-[#111827] font-mono-data">
              <Clock className="h-3.5 w-3.5 text-[#4B5563]" />
              {formatElapsedMs(elapsedMs)}
            </span>

            {onExit ? (
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-white px-3 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            ) : null}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2.5">
          <span className="shrink-0 text-xs font-semibold text-[#4B5563] tabular-nums">
            Soal {idx + (isAnswered ? 1 : 0)}/{questions.length}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F1F3F6]">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${questions.length ? ((idx + (isAnswered ? 1 : 0)) / questions.length) * 100 : 0}%`,
                backgroundColor: game.accentColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal Race Track (START -> FINISH) */}
      <section className="rounded-2xl border border-[#111827]/12 bg-white p-3.5 sm:p-4 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-2.5">
          <span>START</span>
          <span className="inline-flex items-center gap-1 text-[#111827]">
            <Flag className="h-3.5 w-3.5" />
            FINISH (Soal {idx + (isAnswered ? 1 : 0)}/{questions.length})
          </span>
        </div>

        <div className="relative space-y-2.5">
          {/* Checkered Finish Line strip on the right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 right-2 w-2 rounded-sm opacity-80"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, #111827 0px, #111827 6px, #FFFFFF 6px, #FFFFFF 12px)',
            }}
          />

          {racers.map((racer) => {
            const avatar = getAvatarById(racer.avatarId);
            const pct = Math.round(racer.progress);
            const laneAnim =
              racer.isPlayer && playerBoost === 'turbo'
                ? 'rg-turbo'
                : racer.isPlayer && playerBoost === 'stumble'
                ? 'rg-stumble'
                : '';

            return (
              <div
                key={racer.id}
                className={`relative rounded-xl border px-2.5 py-2 pr-6 transition-colors ${
                  racer.isPlayer
                    ? 'border-2 bg-[#FDFCFA]'
                    : 'border-[#111827]/10 bg-[#F7F8FA]'
                }`}
                style={
                  racer.isPlayer ? { borderColor: game.accentColor } : undefined
                }
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs font-bold text-[#111827]">
                      {racer.name}
                    </span>
                    {racer.isPlayer ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-extrabold uppercase text-white shrink-0"
                        style={{ backgroundColor: game.accentColor }}
                      >
                        Kamu
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#6B7280] shrink-0">
                        AI
                      </span>
                    )}
                    {racer.isPlayer && playerBoost === 'turbo' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 shrink-0">
                        <Zap className="h-3 w-3 fill-amber-500 text-amber-600" />
                        Turbo!
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs font-bold font-mono-data text-[#4B5563] shrink-0">
                    {pct}%
                  </span>
                </div>

                {/* Track Rail + Moving Avatar */}
                <div className="relative h-9 rounded-full bg-[#F1F3F6] border border-[#111827]/10">
                  {/* Filled track progress */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      backgroundColor: racer.isPlayer
                        ? `${game.accentColor}30`
                        : `${avatar.color}22`,
                    }}
                  />
                  {/* Lane center dashed line */}
                  <div className="pointer-events-none absolute inset-x-3 top-1/2 border-t border-dashed border-[#111827]/20" />

                  {/* Racer SVG avatar token */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-[left] duration-700 ease-out z-10 ${laneAnim}`}
                    style={{
                      left: `calc(${Math.min(96, Math.max(5, racer.progress))}%)`,
                    }}
                  >
                    <ExplorerAvatarBadge
                      avatarKey={avatar.svgKey}
                      color={avatar.color}
                      accent={avatar.accent}
                      size={32}
                      className="drop-shadow-sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Question Card */}
      <section className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-[#4B5563]">
              Soal {idx + 1} dari {questions.length}
            </span>
            <span
              className="inline-flex items-center gap-1 font-mono-data font-bold"
              style={{ color: timerColor }}
            >
              {timePct <= 25 ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {(remainingMs / 1000).toFixed(1)} dtk
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F3F6]">
            <div
              className="h-full rounded-full transition-[width] duration-100 linear"
              style={{ width: `${timePct}%`, backgroundColor: timerColor }}
            />
          </div>
        </div>

        <h3 className="text-base sm:text-xl font-bold text-[#111827] leading-snug break-words">
          {current.prompt}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentOptions.map((opt, displayIdx) => {
            const style = OPTION_STYLES[displayIdx % OPTION_STYLES.length];
            const isPicked = isAnswered && selectedOrigIdx === opt.originalIndex;

            return (
              <button
                key={`${current.id}-${opt.originalIndex}`}
                type="button"
                disabled={isAnswered}
                onClick={() => commitAnswer(opt.originalIndex, false)}
                className={`min-h-[60px] rounded-2xl border-2 p-3.5 text-left transition-all duration-150 flex items-center gap-3 min-w-0 ${
                  isAnswered
                    ? 'cursor-default'
                    : 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]'
                }`}
                style={{
                  backgroundColor: isPicked
                    ? '#F3F4F6'
                    : isAnswered
                    ? '#F9FAF7'
                    : style.bg,
                  borderColor: isPicked
                    ? '#111827'
                    : isAnswered
                    ? 'rgba(31,27,22,0.1)'
                    : style.border,
                  opacity: isAnswered && !isPicked ? 0.55 : 1,
                }}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{
                    backgroundColor: isPicked ? '#111827' : style.labelBg,
                  }}
                >
                  {style.key}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#111827] leading-snug break-words min-w-0">
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>

        {isAnswered ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[#111827]/12 bg-[#F7F8FA] p-4 animate-panel-in text-[#111827]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm flex items-center gap-1.5">
                  {timedOut ? (
                    <>
                      <Clock className="h-4 w-4 text-[#6B7280]" />
                      <span>Waktu habis — jawaban dilewati.</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 text-[#111827]" />
                      <span>Jawaban tersimpan · Posisi sementara #{playerRank}/4</span>
                    </>
                  )}
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Kunci jawaban dan pembahasan lengkap dibuka setelah seluruh soal selesai.
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer shrink-0 hover:brightness-110 active:scale-[0.98]"
                style={{ backgroundColor: game.accentColor }}
              >
                <span>
                  {idx + 1 >= questions.length
                    ? 'Lihat Hasil & Pembahasan'
                    : 'Lanjut Balapan'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default RaceGame;
