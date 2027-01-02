import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Heart,
  HelpCircle,
  LogOut,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Wind,
  XCircle,
} from 'lucide-react';
import {
  type AnswerReviewItem,
  type BalloonStage,
  type ChoiceQuestion,
  getAvatarById,
  MECHANIC_LABELS,
  type PipePuzzleConfig,
  type PipePuzzleTileKind,
  type PipePuzzleTileSpec,
  type QuizCompletionPayload,
  type QuizGameItem,
  type RescueScenario,
} from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';
import { ExplorerAvatarBadge } from './AvatarSelectModal';

export interface PlayableMiniGameProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  onComplete: (payload: QuizCompletionPayload) => void;
  onExit?: () => void;
}

type Direction = 'N' | 'E' | 'S' | 'W';

const OPTION_STYLES = [
  { key: 'A', bg: '#FDF1EE', border: '#E9B9AD', accent: '#C84B31' },
  { key: 'B', bg: '#EDF6FC', border: '#AED3E9', accent: '#0B6FA4' },
  { key: 'C', bg: '#ECF8F6', border: '#9FD8D1', accent: '#0D7A6F' },
  { key: 'D', bg: '#FEF6E7', border: '#E9CB92', accent: '#B06B00' },
];

const DIR_ORDER: readonly Direction[] = ['N', 'E', 'S', 'W'];

const DIR_OFFSET: Record<Direction, { dr: number; dc: number; opposite: Direction }> = {
  N: { dr: -1, dc: 0, opposite: 'S' },
  E: { dr: 0, dc: 1, opposite: 'W' },
  S: { dr: 1, dc: 0, opposite: 'N' },
  W: { dr: 0, dc: -1, opposite: 'E' },
};

const BASE_OPENINGS: Record<PipePuzzleTileKind, readonly Direction[]> = {
  source: ['E'],
  sink: ['W'],
  straight: ['E', 'W'],
  corner: ['S', 'E'],
  tee: ['E', 'S', 'W'],
  hazard: [],
  rock: [],
};

function getRotatedOpenings(kind: PipePuzzleTileKind, rotation: number): Direction[] {
  const steps = (((Math.round(rotation / 90) % 4) + 4) % 4);
  return BASE_OPENINGS[kind].map((dir) => {
    const idx = DIR_ORDER.indexOf(dir);
    return DIR_ORDER[(idx + steps) % 4];
  });
}

function normalizeRot(deg: number): 0 | 90 | 180 | 270 {
  const r = (((Math.round(deg / 90) % 4) + 4) % 4) * 90;
  return r as 0 | 90 | 180 | 270;
}

interface ShuffledOption {
  text: string;
  originalIndex: number;
}

function fisherYatesShuffleOptions(options: string[]): ShuffledOption[] {
  const arr: ShuffledOption[] = options.map((text, originalIndex) => ({ text, originalIndex }));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function useElapsedTimer(running: boolean): { elapsedMs: number; reset: () => void } {
  const startedAtRef = useRef<number>(Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 250);
    return () => window.clearInterval(timer);
  }, [running]);

  const reset = useCallback(() => {
    startedAtRef.current = Date.now();
    setElapsedMs(0);
  }, []);

  return { elapsedMs, reset };
}

/** Shared scoped micro-animation styles for tactile mini-game feedback. */
const MiniGameKeyframes: React.FC = () => (
  <style>{`
    @keyframes pm-shake {
      0%, 100% { transform: translate3d(0, 0, 0); }
      18% { transform: translate3d(-5px, 2px, 0); }
      36% { transform: translate3d(5px, -2px, 0); }
      54% { transform: translate3d(-3px, 1px, 0); }
      72% { transform: translate3d(3px, -1px, 0); }
    }
    @keyframes pm-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }
    @keyframes pm-wobble {
      0%, 100% { transform: rotate(0deg) translateY(0px); }
      25% { transform: rotate(-6deg) translateY(5px); }
      65% { transform: rotate(5deg) translateY(3px); }
    }
    @keyframes pm-flow {
      from { stroke-dashoffset: 24; }
      to { stroke-dashoffset: 0; }
    }
    @keyframes pm-pulse-soft {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }
    @keyframes pm-flame {
      0%, 100% { transform: scaleY(1); opacity: 0.92; }
      50% { transform: scaleY(1.22); opacity: 1; }
    }
    @keyframes pm-wave-drift {
      0%, 100% { transform: translateX(0px); }
      50% { transform: translateX(-10px); }
    }
    .pm-shake { animation: pm-shake 0.48s ease-in-out; }
    .pm-float { animation: pm-float 3.2s ease-in-out infinite; }
    .pm-wobble { animation: pm-wobble 0.65s ease-in-out; }
    .pm-flow-dash { stroke-dasharray: 8 4; animation: pm-flow 0.7s linear infinite; }
    .pm-pulse-soft { animation: pm-pulse-soft 2s ease-in-out infinite; }
    .pm-flame { transform-origin: center top; animation: pm-flame 0.25s ease-in-out infinite; }
    .pm-wave-drift { animation: pm-wave-drift 4s ease-in-out infinite; }
  `}</style>
);

interface MiniHudProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  elapsedMs: number;
  statusLabel: string;
  progressPct: number;
  rightBadge?: React.ReactNode;
  onExit?: () => void;
}

const MiniGameHud: React.FC<MiniHudProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  elapsedMs,
  statusLabel,
  progressPct,
  rightBadge,
  onExit,
}) => {
  const avatar = getAvatarById(avatarId);

  return (
    <div className="rounded-2xl border border-[#111827]/12 bg-white p-3 sm:p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0">
            <ExplorerAvatarBadge
              avatarKey={avatar.svgKey}
              color={avatar.color}
              accent={avatar.accent}
              size={40}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="clay-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: game.accentColor }}
              >
                {MECHANIC_LABELS[game.mechanic]}
              </span>
              <span className="truncate text-xs sm:text-sm font-bold text-[#111827]">
                {studentName || 'Penjelajah'}
                {studentClass ? ` · ${studentClass}` : ''}
              </span>
            </div>
            <p className="truncate text-xs text-[#111827]/65">{game.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {rightBadge}
          <span className="inline-flex items-center gap-1 rounded-xl border border-[#111827]/10 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-semibold text-[#111827] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#111827]/60" />
            {formatElapsedMs(elapsedMs)}
          </span>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/12 bg-white px-3 py-1.5 text-xs font-semibold text-[#111827]/75 transition hover:bg-[#F7F8FA] hover:text-[#111827] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="shrink-0 text-xs font-bold text-[#111827]/70 tabular-nums">
          {statusLabel}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7F8FA] border border-[#111827]/10">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(4, Math.min(100, progressPct))}%`,
              backgroundColor: game.accentColor,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 1. RESCUE MISSION CINCIN API (lit-rescue / rescue_mission)
// ============================================================================

const VillageDefenseScene: React.FC<{
  threatType: RescueScenario['threatType'];
  health: number;
  feedbackState: 'idle' | 'saved' | 'damaged';
}> = ({ threatType, health, feedbackState }) => {
  const skyGradTop =
    feedbackState === 'damaged'
      ? '#FCA5A5'
      : threatType === 'vulkanik'
        ? '#FDE68A'
        : threatType === 'tsunami'
          ? '#7DD3FC'
          : '#93C5FD';
  const skyGradBottom =
    feedbackState === 'damaged' ? '#FEE2E2' : '#F7F8FA';

  const healthColor = health > 60 ? '#16A34A' : health > 30 ? '#D97706' : '#DC2626';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#111827]/12 bg-[#EDF6FC] shadow-inner ${
        feedbackState === 'damaged' || (feedbackState === 'idle' && threatType === 'gempa')
          ? 'pm-shake'
          : ''
      }`}
    >
      <svg
        viewBox="0 0 640 210"
        className="mx-auto block w-full h-auto max-h-[245px] sm:max-h-[260px] object-contain"
        role="img"
        aria-label="Ilustrasi desa pesisir dan gunung api Indonesia"
      >
        <defs>
          <linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyGradTop} />
            <stop offset="100%" stopColor={skyGradBottom} />
          </linearGradient>
          <linearGradient id="rm-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={threatType === 'tsunami' ? '#0E7490' : '#0EA5E9'} />
            <stop offset="100%" stopColor="#0C4A6E" />
          </linearGradient>
          <linearGradient id="rm-shield" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#16A34A" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="640" height="210" fill="url(#rm-sky)" />

        {/* Sun / soft atmospheric disc */}
        <circle cx="520" cy="42" r="22" fill="#FFFBEB" fillOpacity="0.9" />

        {/* Far clouds */}
        <g fill="#FFFFFF" fillOpacity="0.85">
          <ellipse cx="320" cy="40" rx="34" ry="12" />
          <ellipse cx="342" cy="36" rx="22" ry="10" />
          <ellipse cx="560" cy="64" rx="28" ry="9" />
        </g>

        {/* Volcano silhouette */}
        <path d="M25 162 L138 48 L178 48 L295 162 Z" fill="#57534E" />
        <path d="M138 48 L155 82 L166 64 L178 48 Z" fill="#78716C" />
        {/* Crater glow */}
        <ellipse cx="158" cy="49" rx="18" ry="5" fill={threatType === 'vulkanik' ? '#EA580C' : '#F59E0B'} />

        {/* Volcanic threat plume */}
        {threatType === 'vulkanik' && (
          <g>
            <circle cx="158" cy="32" r="18" fill="#44403C" fillOpacity="0.82" className="pm-pulse-soft" />
            <circle cx="182" cy="24" r="22" fill="#57534E" fillOpacity="0.72" className="pm-pulse-soft" />
            <circle cx="208" cy="46" r="16" fill="#78716C" fillOpacity="0.75" />
            <path d="M168 50 Q215 88 262 128" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" fill="none" strokeDasharray="8 6" />
          </g>
        )}

        {/* Normal gentle smoke */}
        {threatType !== 'vulkanik' && (
          <g fill="#FFFFFF" fillOpacity="0.6">
            <circle cx="162" cy="34" r="9" />
            <circle cx="176" cy="24" r="12" />
          </g>
        )}

        {/* Green hills */}
        <path d="M0 162 Q100 120 210 156 T430 160 L430 210 L0 210 Z" fill="#65A30D" />
        <path d="M190 166 Q300 132 420 162 L440 210 L190 210 Z" fill="#4D7C0F" />

        {/* Landslide rocks */}
        {threatType === 'longsor' && (
          <g>
            <circle cx="218" cy="118" r="8" fill="#78350F" />
            <circle cx="236" cy="134" r="10" fill="#92400E" />
            <circle cx="256" cy="146" r="7" fill="#78350F" />
            <path d="M204 108 L268 152" stroke="#D97706" strokeWidth="3" strokeDasharray="6 4" fill="none" />
          </g>
        )}

        {/* Ocean on the right */}
        <rect x="412" y="156" width="228" height="54" fill="url(#rm-sea)" />
        <g className="pm-wave-drift">
          <path
            d={
              threatType === 'tsunami'
                ? 'M412 158 Q462 126 510 134 Q560 98 640 120 L640 170 L412 170 Z'
                : 'M412 158 Q450 150 488 158 T564 158 T640 158 L640 172 L412 172 Z'
            }
            fill={threatType === 'tsunami' ? '#0284C7' : '#38BDF8'}
            fillOpacity="0.92"
          />
          {threatType === 'tsunami' && (
            <path
              d="M460 130 Q502 108 548 118"
              stroke="#E0F2FE"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </g>

        {/* Ground base strip */}
        <path d="M0 162 L428 162 L440 210 L0 210 Z" fill="#A16207" />
        <path d="M0 162 L428 162 L431 172 L0 172 Z" fill="#4D7C0F" />

        {/* Fault line crack (sesar / gempa) */}
        {(threatType === 'sesar' || threatType === 'gempa') && (
          <path
            d="M312 162 L322 176 L310 188 L328 206"
            stroke="#DC2626"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            className="pm-pulse-soft"
          />
        )}

        {/* Seismic ripples */}
        {threatType === 'gempa' && (
          <g fill="none" stroke="#EF4444" strokeWidth="2" strokeOpacity="0.65" className="pm-pulse-soft">
            <circle cx="318" cy="176" r="24" />
            <circle cx="318" cy="176" r="44" />
          </g>
        )}

        {/* Liquefaction muddy puddles */}
        {threatType === 'likuefaksi' && (
          <g fill="#78716C" fillOpacity="0.85">
            <ellipse cx="290" cy="168" rx="28" ry="6" />
            <ellipse cx="352" cy="170" rx="24" ry="5" />
            <path d="M278 165 Q292 154 306 165" stroke="#BAE6FD" strokeWidth="2.5" fill="none" />
          </g>
        )}

        {/* Evacuation shelter on left high ground */}
        <g transform="translate(48, 128)">
          <rect x="0" y="10" width="44" height="24" rx="3" fill="#FFFFFF" stroke="#111827" strokeWidth="1.5" />
          <path d="M-4 12 L22 -4 L48 12 Z" fill="#16A34A" />
          <rect x="16" y="20" width="12" height="14" fill="#15803D" />
          <rect x="-5" y="-21" width="54" height="14" rx="4" fill="#FFFFFF" fillOpacity="0.94" stroke="#15803D" strokeWidth="1" />
          <text x="22" y="-11" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#14532D">
            SHELTER
          </text>
        </g>

        {/* Coastal village houses */}
        <g transform="translate(260, 134)">
          <rect x="0" y="12" width="32" height="22" rx="2" fill="#FFF7ED" stroke="#111827" strokeWidth="1.2" />
          <path d="M-4 13 L16 -1 L36 13 Z" fill="#C84B31" />
          <rect x="12" y="22" width="8" height="12" fill="#7C2D12" />
        </g>
        <g transform="translate(308, 130)">
          <rect x="0" y="12" width="36" height="26" rx="2" fill="#FFFFFF" stroke="#111827" strokeWidth="1.2" />
          <path d="M-4 13 L18 -3 L40 13 Z" fill="#B45309" />
          <rect x="14" y="24" width="9" height="14" fill="#78350F" />
          <rect x="5" y="19" width="6" height="6" fill="#BAE6FD" />
        </g>
        <g transform="translate(360, 138)">
          <rect x="0" y="10" width="28" height="19" rx="2" fill="#FFF7ED" stroke="#111827" strokeWidth="1.2" />
          <path d="M-3 11 L14 -1 L31 11 Z" fill="#C84B31" />
          <rect x="10" y="18" width="7" height="11" fill="#7C2D12" />
        </g>

        {/* Shield dome when village is saved */}
        {feedbackState === 'saved' && (
          <path
            d="M236 168 A92 78 0 0 1 404 168 Z"
            fill="url(#rm-shield)"
            stroke="#16A34A"
            strokeWidth="3"
          />
        )}

        {/* Damage flash overlay */}
        {feedbackState === 'damaged' && (
          <rect width="640" height="210" fill="#DC2626" fillOpacity="0.16" />
        )}
      </svg>

      {/* Bottom floating integrity meter strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111827]/10 bg-white/95 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Heart className="h-4 w-4 shrink-0" style={{ color: healthColor }} fill={healthColor} />
          <span className="font-bold text-[#111827] shrink-0">Ketahanan Desa</span>
          <div className="h-2.5 flex-1 max-w-[180px] overflow-hidden rounded-full bg-[#F7F8FA] border border-[#111827]/10">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${health}%`, backgroundColor: healthColor }}
            />
          </div>
          <span className="font-extrabold tabular-nums" style={{ color: healthColor }}>
            {health}%
          </span>
        </div>
        {feedbackState === 'saved' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#15803D]">
            <Shield className="h-3.5 w-3.5" /> Perisai Aktif!
          </span>
        )}
        {feedbackState === 'damaged' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-bold text-[#B91C1C]">
            <ShieldAlert className="h-3.5 w-3.5" /> Desa Terdampak
          </span>
        )}
      </div>
    </div>
  );
};

export const RescueMissionGame: React.FC<PlayableMiniGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const scenarios = useMemo(() => game.rescueScenarios ?? [], [game.rescueScenarios]);
  const [index, setIndex] = useState(0);
  const [health, setHealth] = useState(100);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answersReview, setAnswersReview] = useState<AnswerReviewItem[]>([]);
  const [finished, setFinished] = useState(false);

  const current = scenarios[index];
  const waveLimit = current?.timeLimitSec ?? game.timePerQuestionSec ?? 40;
  const [timeLeft, setTimeLeft] = useState(waveLimit);

  const { elapsedMs } = useElapsedTimer(!finished);
  const isAnswered = selectedOrigIdx !== null || timedOut;

  // Fisher-Yates shuffle every scenario's options once per mount/playthrough
  const shuffledByScenario = useMemo(
    () => scenarios.map((sc) => fisherYatesShuffleOptions(sc.options)),
    [scenarios],
  );
  const shuffledOptions = shuffledByScenario[index] ?? [];

  // Reset countdown when moving to a new wave
  useEffect(() => {
    setTimeLeft(waveLimit);
  }, [index, waveLimit]);

  const commitOutcome = useCallback(
    (chosenOrig: number | null, wasTimeout: boolean) => {
      if (!current || isAnswered) return;
      const isCorrect = !wasTimeout && chosenOrig === current.correctIndex;

      if (wasTimeout) {
        setTimedOut(true);
      } else {
        setSelectedOrigIdx(chosenOrig);
      }

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongCount((w) => w + 1);
        setHealth((h) => Math.max(0, h - current.damageOnWrong));
      }

      setAnswersReview((prev) => [
        ...prev,
        {
          questionId: current.id,
          prompt: `${current.threatLabel}: ${current.prompt}`,
          userAnswer: wasTimeout
            ? 'Waktu habis (tidak sempat memilih)'
            : current.options[chosenOrig ?? 0] ?? '-',
          correctAnswer: current.options[current.correctIndex] ?? '-',
          isCorrect,
          explanation: current.explanation,
        },
      ]);
    },
    [current, isAnswered],
  );

  // Wave countdown timer
  useEffect(() => {
    if (!current || isAnswered || finished) return undefined;
    if (timeLeft <= 0) {
      commitOutcome(null, true);
      return undefined;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [commitOutcome, current, finished, isAnswered, timeLeft]);

  const handleNext = () => {
    if (finished) return;
    if (index + 1 >= scenarios.length) {
      setFinished(true);
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs,
        answersReview,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOrigIdx(null);
    setTimedOut(false);
  };

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#111827]/70">
        Data skenario Rescue Mission belum tersedia.
      </div>
    );
  }

  const isCorrectCurrent = !timedOut && selectedOrigIdx === current.correctIndex;
  const feedbackState: 'idle' | 'saved' | 'damaged' = !isAnswered
    ? 'idle'
    : isCorrectCurrent
      ? 'saved'
      : 'damaged';

  const timerPct = waveLimit > 0 ? Math.max(0, Math.round((timeLeft / waveLimit) * 100)) : 0;

  return (
    <div className="space-y-4">
      <MiniGameKeyframes />
      <MiniGameHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        elapsedMs={elapsedMs}
        statusLabel={`Soal ${index + 1}/${scenarios.length} · Gelombang ${index + 1}`}
        progressPct={((index + (isAnswered ? 1 : 0)) / Math.max(1, scenarios.length)) * 100}
        rightBadge={
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {correctCount}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                timeLeft <= 6
                  ? 'border-[#DC2626]/30 bg-[#FEE2E2] text-[#B91C1C]'
                  : 'border-[#111827]/10 bg-[#F7F8FA] text-[#111827]'
              }`}
            >
              {timeLeft <= 6 ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {timeLeft}d
            </span>
          </div>
        }
        onExit={onExit}
      />

      <VillageDefenseScene
        threatType={current.threatType}
        health={health}
        feedbackState={feedbackState}
      />

      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF1EE] border border-[#F3CFC6] px-3 py-1 text-xs font-bold text-[#C84B31]">
            <AlertTriangle className="h-3.5 w-3.5" />
            Gelombang {current.waveNumber}: {current.threatLabel}
          </span>
          <div className="w-28 sm:w-36 h-2 overflow-hidden rounded-full bg-[#F7F8FA] border border-[#111827]/10">
            <div
              className="h-full rounded-full transition-all duration-1000 linear"
              style={{
                width: `${timerPct}%`,
                backgroundColor: timeLeft <= 6 ? '#DC2626' : '#C84B31',
              }}
            />
          </div>
        </div>

        <p className="rounded-xl border border-[#111827]/10 bg-[#F7F8FA] px-3.5 py-2.5 text-xs sm:text-sm text-[#111827]/80">
          {current.villageStatus}
        </p>

        <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#111827]">
          {current.prompt}
        </h3>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {shuffledOptions.map((opt, idx) => {
            const style = OPTION_STYLES[idx % OPTION_STYLES.length];
            const isSelected = selectedOrigIdx === opt.originalIndex;
            const isCorrectOpt = opt.originalIndex === current.correctIndex;

            let borderColor = style.border;
            let bgColor = style.bg;
            let textColor = '#111827';

            if (isAnswered) {
              if (isCorrectOpt) {
                borderColor = '#16A34A';
                bgColor = '#DCFCE7';
                textColor = '#14532D';
              } else if (isSelected) {
                borderColor = '#DC2626';
                bgColor = '#FEE2E2';
                textColor = '#7F1D1D';
              } else {
                bgColor = '#F7F8FA';
                borderColor = 'rgba(31,27,22,0.1)';
                textColor = 'rgba(31,27,22,0.55)';
              }
            }

            return (
              <button
                key={opt.originalIndex}
                type="button"
                disabled={isAnswered}
                onClick={() => commitOutcome(opt.originalIndex, false)}
                className="flex min-h-[56px] w-full items-start gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-default disabled:hover:translate-y-0"
                style={{ borderColor, backgroundColor: bgColor, color: textColor }}
              >
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                  style={{
                    backgroundColor:
                      isAnswered && isCorrectOpt
                        ? '#16A34A'
                        : isAnswered && isSelected
                          ? '#DC2626'
                          : style.accent,
                  }}
                >
                  {style.key}
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border p-4 space-y-3 ${
              isCorrectCurrent
                ? 'border-[#16A34A]/35 bg-[#DCFCE7]/55'
                : 'border-[#DC2626]/35 bg-[#FEE2E2]/55'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isCorrectCurrent ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-[#111827]">
                  {isCorrectCurrent
                    ? 'Evakuasi berhasil! Perisai desa aktif.'
                    : timedOut
                      ? `Waktu habis! Ketahanan desa berkurang −${current.damageOnWrong}%.`
                      : `Tindakan kurang tepat! Ketahanan desa berkurang −${current.damageOnWrong}%.`}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#111827]/85">
                  {current.explanation}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#111827] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#111827]/90"
              >
                {index + 1 >= scenarios.length ? 'Lihat Hasil Misi' : 'Gelombang Berikutnya'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. BALON UDARA KE GARIS KÁRMÁN (atm-balloon / balloon_ascent)
// ============================================================================

const AtmosphereAscentScene: React.FC<{
  stage: BalloonStage;
  stageIndex: number;
  totalStages: number;
  avatarId: string;
  feedbackState: 'idle' | 'boost' | 'drop';
}> = ({ stage, stageIndex, totalStages, avatarId, feedbackState }) => {
  const avatar = getAvatarById(avatarId);
  const alt = stage.altitudeKm;

  const skyPalette = useMemo(() => {
    if (alt >= 100) return { top: '#020617', mid: '#0F172A', bot: '#1E3A8A', text: '#F8FAFC' };
    if (alt >= 80) return { top: '#0F172A', mid: '#1E3A8A', bot: '#0284C7', text: '#F8FAFC' };
    if (alt >= 50) return { top: '#1E3A8A', mid: '#0369A1', bot: '#38BDF8', text: '#FFFFFF' };
    if (alt >= 25) return { top: '#0369A1', mid: '#0284C7', bot: '#7DD3FC', text: '#FFFFFF' };
    if (alt >= 12) return { top: '#0284C7', mid: '#38BDF8', bot: '#BAE6FD', text: '#0C4A6E' };
    return { top: '#38BDF8', mid: '#7DD3FC', bot: '#E0F2FE', text: '#0C4A6E' };
  }, [alt]);

  // Vertical position of balloon inside SVG (lower at 0km, higher at 100km)
  const ratio = totalStages > 1 ? stageIndex / (totalStages - 1) : 0;
  const balloonY = 148 - ratio * 76 + (feedbackState === 'drop' ? 14 : feedbackState === 'boost' ? -10 : 0);
  const markerY = 186 - Math.min(100, alt) * 1.48;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#111827]/12 shadow-inner"
      style={{
        background: `linear-gradient(180deg, ${skyPalette.top} 0%, ${skyPalette.mid} 55%, ${skyPalette.bot} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 640 220"
        className="mx-auto block w-full h-auto max-h-[250px] sm:max-h-[265px] object-contain transition-all duration-700"
        role="img"
        aria-label={`Balon udara di ketinggian ${alt} km`}
      >
        <defs>
          <linearGradient id="ba-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyPalette.top} />
            <stop offset="55%" stopColor={skyPalette.mid} />
            <stop offset="100%" stopColor={skyPalette.bot} />
          </linearGradient>
          <linearGradient id="ba-aurora" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
            <stop offset="50%" stopColor="#2DD4BF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="640" height="220" fill="url(#ba-sky)" />

        {/* Stars appear from 50 km upward */}
        {alt >= 50 && (
          <g fill="#FFFFFF">
            <circle cx="130" cy="30" r="1.5" opacity="0.85" />
            <circle cx="210" cy="52" r="2" opacity="0.7" />
            <circle cx="290" cy="24" r="1.3" opacity="0.9" />
            <circle cx="420" cy="36" r="1.8" opacity="0.8" />
            <circle cx="510" cy="22" r="2" opacity="0.95" />
            <circle cx="565" cy="60" r="1.4" opacity="0.7" />
            <circle cx="170" cy="86" r="1.2" opacity="0.65" />
          </g>
        )}

        {/* Aurora & Kármán dashed line at 100 km */}
        {alt >= 100 && (
          <g>
            <path d="M90 56 Q220 22 360 58 T600 40" stroke="url(#ba-aurora)" strokeWidth="22" fill="none" strokeLinecap="round" className="pm-pulse-soft" />
            <line x1="88" y1="78" x2="620" y2="78" stroke="#FBBF24" strokeWidth="2" strokeDasharray="8 6" />
            <text x="612" y="70" textAnchor="end" fontSize="11" fontWeight="800" fill="#FDE68A">
              GARIS KÁRMÁN · 100 km
            </text>
          </g>
        )}

        {/* Shooting meteor in Mesosfer (80 km) */}
        {alt >= 80 && alt < 100 && (
          <g>
            <line x1="560" y1="26" x2="450" y2="74" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" opacity="0.88" />
            <circle cx="448" cy="75" r="4" fill="#FFFBEB" />
          </g>
        )}

        {/* Ozone glowing belt at 25 km */}
        {alt >= 25 && alt < 80 && (
          <g>
            <rect x="0" y="138" width="640" height="20" fill="#38BDF8" fillOpacity="0.24" />
            <text x="616" y="152" textAnchor="end" fontSize="10" fontWeight="700" fill="#E0F2FE">
              Lapisan Ozon (O₃)
            </text>
          </g>
        )}

        {/* Earth curved horizon from high layers */}
        {alt >= 50 && (
          <path d="M0 198 Q320 156 640 198 L640 220 L0 220 Z" fill="#0EA5E9" fillOpacity="0.45" />
        )}

        {/* Clouds & hills at lower layers */}
        {alt <= 12 && (
          <g>
            <g fill="#FFFFFF" fillOpacity="0.88">
              <ellipse cx="190" cy="176" rx="46" ry="15" />
              <ellipse cx="222" cy="168" rx="30" ry="14" />
              <ellipse cx="470" cy="180" rx="52" ry="16" />
              <ellipse cx="508" cy="172" rx="34" ry="13" />
            </g>
            {alt === 0 && (
              <path d="M0 202 Q160 180 340 198 T640 196 L640 220 L0 220 Z" fill="#4D7C0F" />
            )}
          </g>
        )}

        {/* Left altitude gauge rail */}
        <g transform="translate(26, 18)">
          <rect x="0" y="0" width="52" height="184" rx="12" fill="#0F172A" fillOpacity="0.46" stroke="#FFFFFF" strokeOpacity="0.25" />
          <line x1="26" y1="22" x2="26" y2="156" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          <text x="26" y="14" textAnchor="middle" fontSize="8" fontWeight="700" fill="#FFFFFF">100km</text>
          <text x="28" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#FFFFFF">0km</text>
          <circle
            cx="26"
            cy={Math.max(24, Math.min(154, markerY - 22))}
            r="6"
            fill="#FBBF24"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </g>

        {/* Hot-air balloon / stratosphere capsule */}
        <g
          transform={`translate(320, ${balloonY})`}
          style={{ transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <g className={feedbackState === 'drop' ? 'pm-wobble' : 'pm-float'}>
            {/* Balloon envelope */}
            <path
              d="M-36 -28 C-36 -66, 36 -66, 36 -28 C36 -4, 14 14, 10 22 L-10 22 C-14 14, -36 -4, -36 -28 Z"
              fill={avatar.color}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {/* Stripes */}
            <path d="M-12 -56 C-18 -30, -14 -4, -5 22" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" fill="none" />
            <path d="M12 -56 C18 -30, 14 -4, 5 22" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" fill="none" />
            <circle cx="0" cy="-28" r="13" fill="#FFFFFF" fillOpacity="0.22" />

            {/* Ropes */}
            <line x1="-8" y1="22" x2="-10" y2="34" stroke="#F8FAFC" strokeWidth="1.8" />
            <line x1="8" y1="22" x2="10" y2="34" stroke="#F8FAFC" strokeWidth="1.8" />

            {/* Burner flame when boosted */}
            {feedbackState === 'boost' && (
              <g transform="translate(0, 22)" className="pm-flame">
                <path d="M-6 0 Q0 18 6 0 Z" fill="#F97316" />
                <path d="M-3 0 Q0 11 3 0 Z" fill="#FEF08A" />
              </g>
            )}

            {/* Capsule / gondola */}
            <rect x="-15" y="34" width="30" height="22" rx="6" fill="#FFFFFF" stroke="#111827" strokeWidth="1.5" />
            <text x="0" y="50" textAnchor="middle" fontSize="14">
              {avatar.emoji}
            </text>
          </g>
        </g>

        {/* Altitude info overlay moved to HTML below so long tempLabel text never overflows SVG box */}
      </svg>

      {/* Responsive HTML altitude overlay badge (never clips/overflows on mobile/tablet/desktop) */}
      <div className="pointer-events-none absolute top-2.5 right-2.5 max-w-[62%] sm:max-w-[46%] rounded-xl border border-white/25 bg-[#0F172A]/75 px-2.5 py-1.5 backdrop-blur-sm text-right">
        <div className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD]">
          Ketinggian
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-white leading-tight break-words tabular-nums">
          {alt} km · {stage.tempLabel}
        </div>
      </div>

      {/* Bottom strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111827]/10 bg-white px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#0B6FA4] min-w-0 break-words">
          <Wind className="h-3.5 w-3.5 shrink-0" />
          <span className="break-words">{stage.layerLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF6FC] px-2.5 py-0.5 text-xs font-bold text-[#0B6FA4] max-w-full break-words">
          <Thermometer className="h-3.5 w-3.5 shrink-0" />
          <span className="break-words">Suhu: {stage.tempLabel}</span>
        </span>
      </div>
    </div>
  );
};

export const BalloonAscentGame: React.FC<PlayableMiniGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const stages = useMemo(() => game.balloonStages ?? [], [game.balloonStages]);
  // Fisher-Yates shuffle every stage's options once per mount/playthrough
  const shuffledByStage = useMemo(
    () => stages.map((st) => fisherYatesShuffleOptions(st.options)),
    [stages],
  );

  const [index, setIndex] = useState(0);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answersReview, setAnswersReview] = useState<AnswerReviewItem[]>([]);
  const [finished, setFinished] = useState(false);

  const current = stages[index];
  const stageLimit = game.timePerQuestionSec ?? 40;
  const [timeLeft, setTimeLeft] = useState(stageLimit);

  const { elapsedMs } = useElapsedTimer(!finished);
  const isAnswered = selectedOrigIdx !== null || timedOut;
  const shuffledOptions = shuffledByStage[index] ?? [];

  useEffect(() => {
    setTimeLeft(stageLimit);
  }, [index, stageLimit]);

  const commitStageOutcome = useCallback(
    (origIdx: number | null, wasTimeout: boolean) => {
      if (!current || isAnswered) return;
      const isCorrect = !wasTimeout && origIdx === current.correctIndex;
      if (wasTimeout) {
        setTimedOut(true);
      } else {
        setSelectedOrigIdx(origIdx);
      }
      if (isCorrect) setCorrectCount((c) => c + 1);
      else setWrongCount((w) => w + 1);

      setAnswersReview((prev) => [
        ...prev,
        {
          questionId: current.id,
          prompt: `${current.layerLabel}: ${current.prompt}`,
          userAnswer: wasTimeout
            ? 'Waktu habis (tidak sempat memilih)'
            : current.options[origIdx ?? 0] ?? '-',
          correctAnswer: current.options[current.correctIndex] ?? '-',
          isCorrect,
          explanation: current.explanation,
        },
      ]);
    },
    [current, isAnswered],
  );

  useEffect(() => {
    if (!current || isAnswered || finished) return undefined;
    if (timeLeft <= 0) {
      commitStageOutcome(null, true);
      return undefined;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [commitStageOutcome, current, finished, isAnswered, timeLeft]);

  const handleNext = () => {
    if (finished) return;
    if (index + 1 >= stages.length) {
      setFinished(true);
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs,
        answersReview,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOrigIdx(null);
    setTimedOut(false);
  };

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#111827]/70">
        Data tahapan Balon Udara belum tersedia.
      </div>
    );
  }

  const isCorrectCurrent = !timedOut && selectedOrigIdx === current.correctIndex;
  const feedbackState: 'idle' | 'boost' | 'drop' = !isAnswered
    ? 'idle'
    : isCorrectCurrent
      ? 'boost'
      : 'drop';
  const timerPct = stageLimit > 0 ? Math.max(0, Math.round((timeLeft / stageLimit) * 100)) : 0;

  return (
    <div className="space-y-4">
      <MiniGameKeyframes />
      <MiniGameHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        elapsedMs={elapsedMs}
        statusLabel={`Soal ${index + 1}/${stages.length} · ${current.altitudeKm} km`}
        progressPct={((index + (isAnswered ? 1 : 0)) / Math.max(1, stages.length)) * 100}
        rightBadge={
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {correctCount}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                timeLeft <= 8
                  ? 'border-[#DC2626]/30 bg-[#FEE2E2] text-[#B91C1C]'
                  : 'border-[#111827]/10 bg-[#F7F8FA] text-[#111827]'
              }`}
            >
              {timeLeft <= 8 ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {timeLeft}d
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#0B6FA4]/20 bg-[#EDF6FC] px-2.5 py-1.5 text-xs font-bold text-[#0B6FA4] tabular-nums">
              <Flame className="h-3.5 w-3.5" />
              {current.altitudeKm} km
            </span>
          </div>
        }
        onExit={onExit}
      />

      <AtmosphereAscentScene
        stage={current}
        stageIndex={index}
        totalStages={stages.length}
        avatarId={avatarId}
        feedbackState={feedbackState}
      />

      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-5 shadow-sm space-y-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FC] border border-[#C3DFEF] px-3 py-1 text-xs font-bold text-[#0B6FA4] max-w-full break-words">
            {current.layerLabel}
          </span>
          <div className="w-28 sm:w-36 h-2 overflow-hidden rounded-full bg-[#F7F8FA] border border-[#111827]/10 shrink-0">
            <div
              className="h-full rounded-full transition-all duration-1000 linear"
              style={{
                width: `${timerPct}%`,
                backgroundColor: timeLeft <= 8 ? '#DC2626' : '#0B6FA4',
              }}
            />
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#111827] break-words">
          {current.prompt}
        </h3>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {shuffledOptions.map((opt, idx) => {
            const style = OPTION_STYLES[idx % OPTION_STYLES.length];
            const isSelected = selectedOrigIdx === opt.originalIndex;
            const isCorrectOpt = opt.originalIndex === current.correctIndex;

            let borderColor = style.border;
            let bgColor = style.bg;
            let textColor = '#111827';

            if (isAnswered) {
              if (isCorrectOpt) {
                borderColor = '#16A34A';
                bgColor = '#DCFCE7';
                textColor = '#14532D';
              } else if (isSelected) {
                borderColor = '#DC2626';
                bgColor = '#FEE2E2';
                textColor = '#7F1D1D';
              } else {
                bgColor = '#F7F8FA';
                borderColor = 'rgba(31,27,22,0.1)';
                textColor = 'rgba(31,27,22,0.55)';
              }
            }

            return (
              <button
                key={opt.originalIndex}
                type="button"
                disabled={isAnswered}
                onClick={() => commitStageOutcome(opt.originalIndex, false)}
                className="flex min-h-[56px] w-full min-w-0 max-w-full items-start gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-default disabled:hover:translate-y-0"
                style={{ borderColor, backgroundColor: bgColor, color: textColor }}
              >
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                  style={{
                    backgroundColor:
                      isAnswered && isCorrectOpt
                        ? '#16A34A'
                        : isAnswered && isSelected
                          ? '#DC2626'
                          : style.accent,
                  }}
                >
                  {style.key}
                </span>
                <span className="min-w-0 flex-1 text-xs sm:text-sm font-semibold leading-snug break-words">
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border p-4 space-y-3 ${
              isCorrectCurrent
                ? 'border-[#16A34A]/35 bg-[#DCFCE7]/55'
                : 'border-[#D97706]/35 bg-[#FEF3C7]/65'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isCorrectCurrent ? (
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
              )}
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-extrabold text-[#111827] break-words">
                  {isCorrectCurrent
                    ? 'Burner menyala! Balon naik ke lapisan berikutnya.'
                    : timedOut
                      ? 'Waktu habis! Simak pembahasannya sebelum melanjutkan pendakian.'
                      : 'Balon sedikit oleng! Pelajari pembahasannya sebelum melanjutkan.'}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#111827]/85 break-words">
                  {current.explanation}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B6FA4] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B6FA4]/90"
              >
                {index + 1 >= stages.length ? 'Selesai & Lihat Skor' : 'Lanjutkan Pendakian'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 3. PIPA AKUIFER & DAS (hid-pipe / pipe_puzzle)
// ============================================================================

interface FlowResult {
  connectedKeys: Set<string>;
  reachedSink: boolean;
  hitHazardKeys: Set<string>;
}

function evaluatePipeFlow(
  puzzle: PipePuzzleConfig,
  rotations: Record<string, 0 | 90 | 180 | 270>,
): FlowResult {
  const tileMap = new Map<string, PipePuzzleTileSpec>();
  let sourceTile: PipePuzzleTileSpec | undefined;

  for (const t of puzzle.tiles) {
    tileMap.set(`${t.row}-${t.col}`, t);
    if (t.kind === 'source') sourceTile = t;
  }

  const connectedKeys = new Set<string>();
  const hitHazardKeys = new Set<string>();
  let reachedSink = false;

  if (!sourceTile) return { connectedKeys, reachedSink, hitHazardKeys };

  const startKey = `${sourceTile.row}-${sourceTile.col}`;
  const queue: PipePuzzleTileSpec[] = [sourceTile];
  connectedKeys.add(startKey);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currKey = `${curr.row}-${curr.col}`;
    const currRot = rotations[currKey] ?? curr.initialRotation;
    const openings = getRotatedOpenings(curr.kind, currRot);

    for (const dir of openings) {
      const { dr, dc, opposite } = DIR_OFFSET[dir];
      const nextKey = `${curr.row + dr}-${curr.col + dc}`;
      const neighbor = tileMap.get(nextKey);
      if (!neighbor) continue;

      if (neighbor.kind === 'hazard') {
        hitHazardKeys.add(nextKey);
        continue;
      }
      if (neighbor.kind === 'rock') continue;

      const nextRot = rotations[nextKey] ?? neighbor.initialRotation;
      const nextOpenings = getRotatedOpenings(neighbor.kind, nextRot);
      if (!nextOpenings.includes(opposite)) continue;

      if (!connectedKeys.has(nextKey)) {
        connectedKeys.add(nextKey);
        if (neighbor.kind === 'sink') {
          reachedSink = true;
        }
        queue.push(neighbor);
      }
    }
  }

  return { connectedKeys, reachedSink, hitHazardKeys };
}

const PipeTileSvg: React.FC<{
  kind: PipePuzzleTileKind;
  rotation: number;
  flooded: boolean;
}> = ({ kind, rotation, flooded }) => {
  const pipeColor = flooded ? '#0284C7' : '#94A3B8';
  const innerFlow = flooded ? '#7DD3FC' : '#CBD5E1';

  return (
    <svg
      viewBox="0 0 80 80"
      className="h-full w-full transition-transform duration-200 ease-out"
      style={{ transform: `rotate(${rotation}deg)` }}
      aria-hidden="true"
    >
      {kind === 'source' && (
        <g>
          <path d="M40 40 L80 40" stroke={pipeColor} strokeWidth="22" strokeLinecap="butt" />
          <path
            d="M40 40 L80 40"
            stroke={innerFlow}
            strokeWidth="8"
            className={flooded ? 'pm-flow-dash' : ''}
          />
          <circle cx="34" cy="40" r="21" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M34 26 C34 26 24 38 24 44 C24 49.5 28.5 54 34 54 C39.5 54 44 49.5 44 44 C44 38 34 26 34 26 Z"
            fill="#FFFFFF"
          />
        </g>
      )}

      {kind === 'sink' && (
        <g>
          <path d="M0 40 L40 40" stroke={pipeColor} strokeWidth="22" strokeLinecap="butt" />
          <path
            d="M0 40 L40 40"
            stroke={innerFlow}
            strokeWidth="8"
            className={flooded ? 'pm-flow-dash' : ''}
          />
          <circle cx="46" cy="40" r="21" fill={flooded ? '#059669' : '#64748B'} stroke="#FFFFFF" strokeWidth="3" />
          <path d="M35 42 L46 31 L57 42 V52 H35 Z" fill="#FFFFFF" />
          <rect x="43" y="45" width="6" height="7" fill={flooded ? '#059669' : '#64748B'} />
        </g>
      )}

      {kind === 'straight' && (
        <g>
          <path d="M0 40 L80 40" stroke={pipeColor} strokeWidth="22" />
          <path
            d="M0 40 L80 40"
            stroke={innerFlow}
            strokeWidth="8"
            className={flooded ? 'pm-flow-dash' : ''}
          />
          <rect x="0" y="25" width="6" height="30" rx="2" fill={flooded ? '#0369A1' : '#64748B'} />
          <rect x="74" y="25" width="6" height="30" rx="2" fill={flooded ? '#0369A1' : '#64748B'} />
        </g>
      )}

      {kind === 'corner' && (
        <g>
          <path d="M40 80 L40 40 L80 40" stroke={pipeColor} strokeWidth="22" strokeLinejoin="round" fill="none" />
          <path
            d="M40 80 L40 40 L80 40"
            stroke={innerFlow}
            strokeWidth="8"
            strokeLinejoin="round"
            fill="none"
            className={flooded ? 'pm-flow-dash' : ''}
          />
          <rect x="25" y="74" width="30" height="6" rx="2" fill={flooded ? '#0369A1' : '#64748B'} />
          <rect x="74" y="25" width="6" height="30" rx="2" fill={flooded ? '#0369A1' : '#64748B'} />
        </g>
      )}

      {kind === 'tee' && (
        <g>
          <path d="M0 40 L80 40 M40 40 L40 80" stroke={pipeColor} strokeWidth="22" strokeLinejoin="round" fill="none" />
          <path
            d="M0 40 L80 40 M40 40 L40 80"
            stroke={innerFlow}
            strokeWidth="8"
            fill="none"
            className={flooded ? 'pm-flow-dash' : ''}
          />
        </g>
      )}
    </svg>
  );
};

export const PipeAquiferGame: React.FC<PlayableMiniGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const puzzle = game.pipePuzzle;
  const questions: ChoiceQuestion[] = useMemo(() => game.questions ?? [], [game.questions]);

  const initialRotations = useMemo(() => {
    const map: Record<string, 0 | 90 | 180 | 270> = {};
    if (!puzzle) return map;
    for (const tile of puzzle.tiles) {
      map[`${tile.row}-${tile.col}`] = tile.initialRotation;
    }
    return map;
  }, [puzzle]);

  const [phase, setPhase] = useState<'puzzle' | 'questions'>('puzzle');
  const [rotations, setRotations] = useState<Record<string, 0 | 90 | 180 | 270>>(initialRotations);
  const [showHint, setShowHint] = useState(false);
  const [testedMessage, setTestedMessage] = useState<string | null>(null);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [usedHint, setUsedHint] = useState(false);

  const [qIndex, setQIndex] = useState(0);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answersReview, setAnswersReview] = useState<AnswerReviewItem[]>([]);
  const [finished, setFinished] = useState(false);

  const { elapsedMs } = useElapsedTimer(!finished);

  const flow = useMemo(
    () => (puzzle ? evaluatePipeFlow(puzzle, rotations) : { connectedKeys: new Set<string>(), reachedSink: false, hitHazardKeys: new Set<string>() }),
    [puzzle, rotations],
  );

  useEffect(() => {
    if (flow.reachedSink && !puzzleSolved) {
      setPuzzleSolved(true);
      setTestedMessage('Aliran air bersih berhasil menembus seluruh lapisan tanah menuju Mata Air Desa!');
    }
  }, [flow.reachedSink, puzzleSolved]);

  const currentQuestion = questions[qIndex];
  const shuffledByQuestion = useMemo(
    () => questions.map((q) => fisherYatesShuffleOptions(q.options)),
    [questions],
  );
  const shuffledOptions = shuffledByQuestion[qIndex] ?? [];

  if (!puzzle) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#111827]/70">
        Konfigurasi puzzle pipa belum tersedia.
      </div>
    );
  }

  const rotateTile = (tile: PipePuzzleTileSpec) => {
    if (tile.locked || tile.kind === 'hazard' || tile.kind === 'rock') return;
    const key = `${tile.row}-${tile.col}`;
    setTestedMessage(null);
    setRotations((prev) => ({
      ...prev,
      [key]: normalizeRot((prev[key] ?? tile.initialRotation) + 90),
    }));
  };

  const handleResetPuzzle = () => {
    setRotations(initialRotations);
    setPuzzleSolved(false);
    setTestedMessage(null);
  };

  const handleTestFlow = () => {
    if (flow.reachedSink) {
      setTestedMessage('Mantap! Seluruh pipa tersambung sempurna tanpa menyentuh limbah.');
    } else if (flow.hitHazardKeys.size > 0) {
      setTestedMessage('Hati-hati! Ada bukaan pipa yang mengarah ke titik Polusi Limbah. Putar menjauh dari zona merah!');
    } else {
      setTestedMessage(
        `Air baru menjangkau ${flow.connectedKeys.size} petak. Teruskan sambungan hingga Mata Air Desa!`,
      );
    }
  };

  const handleStartQuestions = () => {
    const puzzleItem: AnswerReviewItem = {
      questionId: `${game.id}-puzzle`,
      prompt: 'Puzzle Pipa Akuifer & DAS: Sambungkan Hujan / Infiltrasi ke Mata Air Desa tanpa menyentuh limbah.',
      userAnswer: usedHint ? 'Tersambung (dengan petunjuk)' : 'Tersambung sempurna',
      correctAnswer: 'Jalur bersih: Topsoil → Perkolasi → Pasir Kasar → Artesis → Freatik → Filter Alami → Desa',
      isCorrect: true,
      explanation:
        'Air hujan harus melewati lapisan topsoil dan pasir-kerikil alami agar tersaring dengan baik, serta dijauhkan dari septic tank maupun limbah industri.',
    };
    setCorrectCount(1);
    setAnswersReview([puzzleItem]);
    if (questions.length === 0) {
      setFinished(true);
      onComplete({
        correctCount: 1,
        wrongCount: 0,
        elapsedMs,
        answersReview: [puzzleItem],
      });
      return;
    }
    setPhase('questions');
  };

  const handleSelectQuestionOpt = (origIdx: number) => {
    if (!currentQuestion || selectedOrigIdx !== null) return;
    setSelectedOrigIdx(origIdx);
    const isCorrect = origIdx === currentQuestion.correctIndex;
    if (isCorrect) setCorrectCount((c) => c + 1);
    else setWrongCount((w) => w + 1);

    setAnswersReview((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        userAnswer: currentQuestion.options[origIdx] ?? '-',
        correctAnswer: currentQuestion.options[currentQuestion.correctIndex] ?? '-',
        isCorrect,
        explanation: currentQuestion.explanation,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (finished) return;
    if (qIndex + 1 >= questions.length) {
      setFinished(true);
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs,
        answersReview,
      });
      return;
    }
    setQIndex((i) => i + 1);
    setSelectedOrigIdx(null);
  };

  const totalSteps = 1 + questions.length;
  const doneSteps = phase === 'puzzle' ? (puzzleSolved ? 1 : 0) : 1 + qIndex + (selectedOrigIdx !== null ? 1 : 0);

  return (
    <div className="space-y-4">
      <MiniGameKeyframes />
      <MiniGameHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        elapsedMs={elapsedMs}
        statusLabel={
          phase === 'puzzle'
            ? `Soal 1/${totalSteps} · Sambungkan Pipa Akuifer`
            : `Soal ${qIndex + 2}/${totalSteps} · Cek Pemahaman`
        }
        progressPct={(doneSteps / totalSteps) * 100}
        rightBadge={
          <span className="inline-flex items-center gap-1 rounded-xl border border-[#0D7A6F]/25 bg-[#ECF8F6] px-2.5 py-1.5 text-xs font-bold text-[#0D7A6F] tabular-nums">
            <Droplets className="h-3.5 w-3.5" />
            {flow.connectedKeys.size} petak teraliri
          </span>
        }
        onExit={onExit}
      />

      {phase === 'puzzle' ? (
        <div className="rounded-2xl border border-[#111827]/12 bg-white p-3.5 sm:p-5 shadow-sm space-y-4">
          {/* Legend strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2.5 py-1 font-bold text-[#0369A1]">
                💧 {puzzle.sourceLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 font-bold text-[#15803D]">
                🏡 {puzzle.sinkLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-1 font-bold text-[#B91C1C]">
                ⚠️ Hindari {puzzle.hazardLabel}
              </span>
            </div>
          </div>

          {/* 4x4 Interactive soil strata board */}
          <div className="mx-auto max-w-[440px] rounded-2xl border-2 border-[#78350F]/20 bg-[#EAE2D3] p-2.5 sm:p-3 shadow-inner">
            <div
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
            >
              {puzzle.tiles.map((tile) => {
                const key = `${tile.row}-${tile.col}`;
                const rot = rotations[key] ?? tile.initialRotation;
                const flooded = flow.connectedKeys.has(key);
                const hitHazard = flow.hitHazardKeys.has(key);
                const isRotatable = !tile.locked && tile.kind !== 'hazard' && tile.kind !== 'rock';
                const needsHintHighlight =
                  showHint &&
                  isRotatable &&
                  tile.targetRotation !== undefined &&
                  rot !== tile.targetRotation;

                const strataBg =
                  tile.kind === 'hazard'
                    ? hitHazard
                      ? '#FCA5A5'
                      : '#FEE2E2'
                    : tile.kind === 'rock'
                      ? '#A8A29E'
                      : flooded
                        ? '#E0F2FE'
                        : '#F6F1E7';

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!isRotatable}
                    onClick={() => rotateTile(tile)}
                    aria-label={`${tile.label ?? tile.kind}${isRotatable ? ', ketuk untuk memutar 90 derajat' : ''}`}
                    className={`relative aspect-square min-h-[60px] w-full overflow-hidden rounded-xl border-2 transition-all duration-150 ${
                      isRotatable
                        ? 'cursor-pointer hover:scale-[1.03] active:scale-[0.97]'
                        : 'cursor-default'
                    } ${needsHintHighlight ? 'ring-2 ring-[#F59E0B] ring-offset-1' : ''}`}
                    style={{
                      backgroundColor: strataBg,
                      borderColor:
                        tile.kind === 'hazard'
                          ? hitHazard
                            ? '#DC2626'
                            : '#F87171'
                          : flooded
                            ? '#0284C7'
                            : 'rgba(31,27,22,0.16)',
                    }}
                  >
                    {tile.kind === 'hazard' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-1 text-center">
                        <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-[#DC2626]" />
                        <span className="mt-1 text-xs font-extrabold leading-tight text-[#991B1B]">
                          {tile.label}
                        </span>
                      </div>
                    ) : tile.kind === 'rock' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-1 text-center bg-[#78716C]/25">
                        <span className="text-xs font-extrabold leading-tight text-[#292524]">
                          {tile.label}
                        </span>
                      </div>
                    ) : (
                      <>
                        <PipeTileSvg kind={tile.kind} rotation={rot} flooded={flooded} />
                        {tile.label && (
                          <span className="pointer-events-none absolute bottom-0.5 inset-x-0.5 truncate rounded bg-white/90 px-1 py-0.5 text-center text-xs font-bold leading-none text-[#111827]">
                            {tile.label}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleTestFlow}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0D7A6F] px-4 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-[#0D7A6F]/90"
            >
              <Droplets className="h-4 w-4" />
              Uji Aliran Air
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHint((h) => !h);
                setUsedHint(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D97706]/35 bg-[#FEF3C7] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#92400E] transition hover:bg-[#FDE68A]"
            >
              <HelpCircle className="h-4 w-4" />
              {showHint ? 'Tutup Petunjuk' : 'Petunjuk'}
            </button>
            <button
              type="button"
              onClick={handleResetPuzzle}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/15 bg-[#F7F8FA] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#111827]/80 transition hover:bg-[#EAECE4]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Pipa
            </button>
          </div>

          {showHint && (
            <p className="rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] px-3.5 py-2.5 text-xs sm:text-sm text-[#78350F]">
              <strong>Petunjuk:</strong> {puzzle.hintText} Petak berbingkai kuning perlu diputar!
            </p>
          )}

          {testedMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold ${
                puzzleSolved
                  ? 'border-[#16A34A]/35 bg-[#DCFCE7] text-[#14532D]'
                  : flow.hitHazardKeys.size > 0
                    ? 'border-[#DC2626]/35 bg-[#FEE2E2] text-[#991B1B]'
                    : 'border-[#0B6FA4]/30 bg-[#EDF6FC] text-[#0C4A6E]'
              }`}
            >
              {testedMessage}
            </div>
          )}

          {puzzleSolved && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={handleStartQuestions}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#111827] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#111827]/90"
              >
                Lanjut ke {questions.length} Soal Verifikasi
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        currentQuestion && (
          <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-5 shadow-sm space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF8F6] border border-[#BBE2DD] px-3 py-1 text-xs font-bold text-[#0D7A6F]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Pipa Tersambung · Soal Verifikasi {qIndex + 1} dari {questions.length}
            </span>

            <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#111827]">
              {currentQuestion.prompt}
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {shuffledOptions.map((opt, idx) => {
                const style = OPTION_STYLES[idx % OPTION_STYLES.length];
                const isSelected = selectedOrigIdx === opt.originalIndex;
                const isCorrectOpt = opt.originalIndex === currentQuestion.correctIndex;
                const isAnswered = selectedOrigIdx !== null;

                let borderColor = style.border;
                let bgColor = style.bg;
                let textColor = '#111827';

                if (isAnswered) {
                  if (isCorrectOpt) {
                    borderColor = '#16A34A';
                    bgColor = '#DCFCE7';
                    textColor = '#14532D';
                  } else if (isSelected) {
                    borderColor = '#DC2626';
                    bgColor = '#FEE2E2';
                    textColor = '#7F1D1D';
                  } else {
                    bgColor = '#F7F8FA';
                    borderColor = 'rgba(31,27,22,0.1)';
                    textColor = 'rgba(31,27,22,0.55)';
                  }
                }

                return (
                  <button
                    key={opt.originalIndex}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectQuestionOpt(opt.originalIndex)}
                    className="flex min-h-[56px] w-full items-start gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-default disabled:hover:translate-y-0"
                    style={{ borderColor, backgroundColor: bgColor, color: textColor }}
                  >
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                      style={{
                        backgroundColor:
                          isAnswered && isCorrectOpt
                            ? '#16A34A'
                            : isAnswered && isSelected
                              ? '#DC2626'
                              : style.accent,
                      }}
                    >
                      {style.key}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold leading-snug">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {selectedOrigIdx !== null && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 space-y-3 ${
                  selectedOrigIdx === currentQuestion.correctIndex
                    ? 'border-[#16A34A]/35 bg-[#DCFCE7]/55'
                    : 'border-[#DC2626]/35 bg-[#FEE2E2]/55'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {selectedOrigIdx === currentQuestion.correctIndex ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-extrabold text-[#111827]">
                      {selectedOrigIdx === currentQuestion.correctIndex
                        ? 'Tepat sekali!'
                        : 'Kurang tepat — simak pembahasannya:'}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#111827]/85">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D7A6F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0D7A6F]/90"
                  >
                    {qIndex + 1 >= questions.length ? 'Selesaikan & Lihat Hasil' : 'Soal Berikutnya'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

// ============================================================================
// UNIFIED DISPATCHER
// ============================================================================

export const PlayableMiniGame: React.FC<PlayableMiniGameProps> = (props) => {
  if (props.game.mechanic === 'rescue_mission') {
    return <RescueMissionGame {...props} />;
  }
  if (props.game.mechanic === 'balloon_ascent') {
    return <BalloonAscentGame {...props} />;
  }
  if (props.game.mechanic === 'pipe_puzzle') {
    return <PipeAquiferGame {...props} />;
  }
  return null;
};

export default PlayableMiniGame;
