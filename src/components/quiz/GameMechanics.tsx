import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flame,
  HelpCircle,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  AnswerReviewItem,
  ChoiceQuestion,
  getAvatarById,
  GroupSortBucket,
  GroupSortItem,
  MatchPair,
  MECHANIC_LABELS,
  PinpointDiagramKind,
  PinpointHotspot,
  QuizCompletionPayload,
  QuizGameItem,
  SequenceItem,
  SwipeStatement,
} from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';

export interface GameMechanicsProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  onComplete: (result: QuizCompletionPayload) => void;
  onExit?: () => void;
}

const MATCH_COLORS = [
  { bg: '#E0F2FE', border: '#0284C7', text: '#0C4A6E', badge: '#0284C7' },
  { bg: '#DCFCE7', border: '#16A34A', text: '#14532D', badge: '#16A34A' },
  { bg: '#FEF3C7', border: '#D97706', text: '#78350F', badge: '#D97706' },
  { bg: '#F3E8FF', border: '#7C3AED', text: '#4C1D95', badge: '#7C3AED' },
  { bg: '#FFE4E6', border: '#E11D48', text: '#881337', badge: '#E11D48' },
  { bg: '#CCFBF1', border: '#0D9488', text: '#134E4A', badge: '#0D9488' },
];

const OPTION_STYLES = [
  { key: 'A', bg: '#FDF1EE', border: '#E9B9AD', active: '#C84B31', labelBg: '#C84B31' },
  { key: 'B', bg: '#EDF6FC', border: '#AED3E9', active: '#0B6FA4', labelBg: '#0B6FA4' },
  { key: 'C', bg: '#ECF8F6', border: '#9FD8D1', active: '#0D7A6F', labelBg: '#0D7A6F' },
  { key: 'D', bg: '#FEF6E7', border: '#E9CB92', active: '#B06B00', labelBg: '#B06B00' },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ensureNotSortedSequence(items: SequenceItem[]): SequenceItem[] {
  if (items.length <= 1) return [...items];
  let shuffled = shuffleArray(items);
  const isAlreadySorted = shuffled.every((item, idx) => item.correctOrder === idx + 1);
  if (isAlreadySorted) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

interface GameHudProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  elapsedMs: number;
  currentStep: number;
  totalSteps: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  onExit?: () => void;
}

const GameHud: React.FC<GameHudProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  elapsedMs,
  currentStep,
  totalSteps,
  correctCount,
  wrongCount,
  streak,
  onExit,
}) => {
  const avatar = getAvatarById(avatarId);
  const progressPct = totalSteps > 0 ? Math.min(100, Math.round((currentStep / totalSteps) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-[#111827]/12 bg-white p-3 sm:p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg shadow-inner border border-black/10"
            style={{ backgroundColor: `${avatar.color}1F`, color: avatar.color }}
            title={`${avatar.name} · ${avatar.role}`}
          >
            <span role="img" aria-label={avatar.name}>
              {avatar.emoji}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="truncate text-sm font-semibold text-[#111827]">
                {studentName}
              </span>
              {studentClass ? (
                <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                  {studentClass}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span
                className="font-semibold"
                style={{ color: game.accentColor }}
              >
                {MECHANIC_LABELS[game.mechanic]}
              </span>
              <span>·</span>
              <span className="truncate">{game.shortTitle}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {streak >= 2 ? (
            <div className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-xs font-bold text-amber-800 gm-pop">
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
              <span>x{streak}</span>
            </div>
          ) : null}

          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>{correctCount}</span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-800 tabular-nums">
            <XCircle className="h-3.5 w-3.5 text-rose-600" />
            <span>{wrongCount}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8FA] border border-[#111827]/12 px-2.5 py-1 text-xs font-semibold text-[#111827] font-mono-data">
            <Clock className="h-3.5 w-3.5 text-[#4B5563]" />
            <span>{formatElapsedMs(elapsedMs)}</span>
          </div>

          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-white px-3 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827] transition-colors cursor-pointer"
              title="Keluar dari game"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
        <span className="text-xs font-semibold text-[#4B5563] font-mono-data shrink-0">
          Soal {Math.min(currentStep, totalSteps)}/{totalSteps}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F1F3F6]">
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%`, backgroundColor: game.accentColor }}
          />
        </div>
      </div>
    </div>
  );
};

// =====================================================================
// 1. PINPOINT DIAGRAM SVG
// =====================================================================
const DiagramArtwork: React.FC<{ kind: PinpointDiagramKind }> = ({ kind }) => {
  if (kind === 'earth_cross_section') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="w-full h-full block select-none"
        role="img"
        aria-label="Diagram Penampang Lapisan Bumi"
      >
        <defs>
          <linearGradient id="gmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCEEF8" />
            <stop offset="100%" stopColor="#F4F8FB" />
          </linearGradient>
          <linearGradient id="gmOcean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E7490" />
            <stop offset="100%" stopColor="#084C61" />
          </linearGradient>
          <linearGradient id="gmMantle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9683A" />
            <stop offset="55%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
          <radialGradient id="gmOuterCore" cx="50%" cy="68%" r="48%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
          <radialGradient id="gmInnerCore" cx="50%" cy="86%" r="22%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#FACC15" />
          </radialGradient>
        </defs>

        {/* Background sky */}
        <rect x="0" y="0" width="800" height="500" fill="url(#gmSky)" />

        {/* Subtle contour sky lines */}
        <path d="M0 44 Q200 28 400 44 T800 40" fill="none" stroke="#0B6FA4" strokeOpacity="0.12" strokeWidth="1.5" />
        <path d="M0 78 Q220 62 440 78 T800 72" fill="none" stroke="#0B6FA4" strokeOpacity="0.09" strokeWidth="1.2" />

        {/* Earth curved mantle wedge */}
        <path d="M 40 132 Q 400 104 760 132 L 760 500 L 40 500 Z" fill="url(#gmMantle)" />

        {/* Mantle convection subtle arcs */}
        <g fill="none" stroke="#FED7AA" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="8 6">
          <path d="M 150 220 C 120 270, 260 285, 290 225" />
          <path d="M 650 220 C 680 270, 540 285, 510 225" />
        </g>

        {/* Outer core curved band */}
        <path d="M 110 500 A 305 210 0 0 1 690 500 Z" fill="url(#gmOuterCore)" />

        {/* Inner core */}
        <path d="M 270 500 A 135 120 0 0 1 530 500 Z" fill="url(#gmInnerCore)" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2" />

        {/* Continental crust (Sial) left side */}
        <path
          d="M 40 132 L 40 94 L 135 90 L 210 98 L 285 88 L 350 96 L 395 102 L 415 130 L 380 156 L 40 150 Z"
          fill="#9C7A5B"
          stroke="#6F543D"
          strokeWidth="2"
        />
        {/* Lush land cap */}
        <path
          d="M 40 94 L 135 90 L 210 98 L 285 88 L 350 96 L 395 102 L 385 110 L 40 106 Z"
          fill="#5B8C5A"
        />

        {/* Ocean water right side */}
        <path d="M 425 110 Q 590 104 760 110 L 760 144 Q 590 140 425 144 Z" fill="url(#gmOcean)" />
        <path d="M 445 118 Q 520 114 595 119 T 745 116" fill="none" stroke="#E0F2FE" strokeOpacity="0.45" strokeWidth="2" />

        {/* Oceanic crust (Sima) right side */}
        <path
          d="M 415 138 L 760 136 L 760 162 L 415 162 Z"
          fill="#475569"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Stratovolcano + Magma Chamber */}
        <path d="M 332 104 L 382 40 L 400 40 L 448 104 Z" fill="#64574D" stroke="#3F352E" strokeWidth="2" />
        {/* Smoke puff */}
        <circle cx="392" cy="28" r="10" fill="#94A3B8" fillOpacity="0.55" />
        <circle cx="408" cy="22" r="13" fill="#CBD5E1" fillOpacity="0.5" />
        {/* Magma conduit & chamber */}
        <path
          d="M 386 41 L 396 41 L 402 90 C 425 96, 434 114, 412 126 C 398 134, 368 132, 362 114 C 357 98, 372 92, 382 88 Z"
          fill="#F97316"
          stroke="#FEF08A"
          strokeWidth="1.5"
        />

        {/* Subtle structural divider lines */}
        <path d="M 40 150 Q 400 170 760 162" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 5" />
        <text x="58" y="482" fill="#FFFFFF" fillOpacity="0.7" fontSize="13" fontWeight="600" fontFamily="system-ui, sans-serif">
          Penampang Bumi (skematik non-skala)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 500"
      className="w-full h-full block select-none"
      role="img"
      aria-label="Diagram Akuifer Air Tanah dan Zona Dasar Laut"
    >
      <defs>
        <linearGradient id="hidSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DFF2F6" />
          <stop offset="100%" stopColor="#F5FAFB" />
        </linearGradient>
        <linearGradient id="hidSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="28%" stopColor="#0D9488" />
          <stop offset="65%" stopColor="#0F4C5C" />
          <stop offset="100%" stopColor="#07222D" />
        </linearGradient>
        <linearGradient id="hidRock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A68A6D" />
          <stop offset="100%" stopColor="#5C4D42" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x="0" y="0" width="800" height="500" fill="url(#hidSky)" />

      {/* Sun + subtle rays */}
      <circle cx="505" cy="60" r="24" fill="#FBBF24" fillOpacity="0.85" />
      <g stroke="#FBBF24" strokeOpacity="0.3" strokeWidth="4">
        <line x1="485" y1="90" x2="450" y2="215" />
        <line x1="505" y1="94" x2="480" y2="230" />
        <line x1="528" y1="92" x2="520" y2="225" />
      </g>

      {/* Ocean water body */}
      <path d="M 355 162 L 800 162 L 800 500 L 355 500 Z" fill="url(#hidSea)" />
      {/* Surface wave */}
      <path d="M 355 162 Q 415 154 475 162 T 595 162 T 715 162 T 800 162" fill="none" stroke="#ECFEFF" strokeWidth="3" strokeOpacity="0.7" />

      {/* Depth guides */}
      <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="5 5">
        <line x1="400" y1="255" x2="800" y2="255" />
        <line x1="510" y1="365" x2="800" y2="365" />
      </g>

      {/* Land & Seafloor profile */}
      <path
        d="M 0 112 L 240 112 L 355 162 L 415 245 L 520 265 L 615 390 L 725 435 L 800 448 L 800 500 L 0 500 Z"
        fill="url(#hidRock)"
      />

      {/* Topsoil */}
      <path d="M 0 112 L 240 112 L 355 162 L 348 176 L 236 142 L 0 142 Z" fill="#65A30D" fillOpacity="0.88" />
      <path d="M 0 138 L 238 138 L 348 174 L 342 192 L 0 192 Z" fill="#92704D" />

      {/* Trees on land */}
      <g fill="#15803D">
        <circle cx="52" cy="95" r="16" />
        <circle cx="72" cy="100" r="12" />
        <circle cx="195" cy="98" r="14" />
      </g>
      <g fill="#713F12">
        <rect x="49" y="102" width="6" height="12" />
        <rect x="192" y="102" width="5" height="12" />
      </g>

      {/* Phreatic (unconfined) aquifer */}
      <path d="M 0 190 L 342 190 L 352 252 L 0 252 Z" fill="#38BDF8" fillOpacity="0.72" />
      <path d="M 20 218 Q 100 210 180 218 T 320 216" fill="none" stroke="#E0F2FE" strokeWidth="2" strokeOpacity="0.6" strokeDasharray="6 4" />

      {/* Impermeable clay layer */}
      <path d="M 0 252 L 352 252 L 378 318 L 0 318 Z" fill="#52525B" stroke="#3F3F46" strokeWidth="1.5" />

      {/* Artesian (confined) aquifer */}
      <path d="M 0 318 L 378 318 L 410 412 L 0 412 Z" fill="#0284C7" fillOpacity="0.82" />
      <path d="M 20 365 Q 110 356 200 366 T 370 362" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeOpacity="0.6" strokeDasharray="8 5" />

      {/* Bottom impermeable bedrock */}
      <path d="M 0 412 L 410 412 L 500 500 L 0 500 Z" fill="#334155" />

      {/* Subtle coral on shelf */}
      <g fill="#FB7185" fillOpacity="0.85">
        <circle cx="430" cy="244" r="6" />
        <circle cx="442" cy="248" r="5" />
        <circle cx="458" cy="252" r="7" />
      </g>

      {/* Subtle depth labels on right edge */}
      <text x="720" y="248" fill="#E0F2FE" fillOpacity="0.7" fontSize="11" fontWeight="600">0–200 m</text>
      <text x="702" y="356" fill="#BAE6FD" fillOpacity="0.65" fontSize="11" fontWeight="600">200–2.000 m</text>
      <text x="708" y="428" fill="#94A3B8" fillOpacity="0.75" fontSize="11" fontWeight="600">&gt;2.000 m</text>
    </svg>
  );
};

// =====================================================================
// MECHANIC 1: PINPOINT
// =====================================================================
const PinpointMechanic: React.FC<{
  game: QuizGameItem;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, onScoreChange, onFinish }) => {
  const pins = useMemo<PinpointHotspot[]>(() => game.pinpoints ?? [], [game.pinpoints]);
  const [idx, setIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    clickedPin: PinpointHotspot;
    targetPin: PinpointHotspot;
  } | null>(null);
  const [shakePinId, setShakePinId] = useState<string | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const targetPin = pins[idx];

  const handlePinClick = (pin: PinpointHotspot) => {
    if (!targetPin || feedback) return;

    const isCorrect = pin.id === targetPin.id;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    const nextWrong = wrongCount + (isCorrect ? 0 : 1);
    const nextStreak = isCorrect ? streak + 1 : 0;

    if (!isCorrect) {
      setShakePinId(pin.id);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => {
        shakeTimerRef.current = null;
        setShakePinId(null);
      }, 420);
    }

    const entry: AnswerReviewItem = {
      questionId: targetPin.id,
      prompt: targetPin.prompt,
      userAnswer: pin.label,
      correctAnswer: targetPin.label,
      isCorrect,
      explanation: targetPin.explanation,
    };

    const nextReview = [...review, entry];
    setReview(nextReview);
    setCorrectCount(nextCorrect);
    setWrongCount(nextWrong);
    setStreak(nextStreak);
    setSolvedIds((prev) => (prev.includes(targetPin.id) ? prev : [...prev, targetPin.id]));
    setFeedback({ isCorrect, clickedPin: pin, targetPin });
    onScoreChange(nextCorrect, nextWrong, nextStreak, idx + 1);
  };

  const handleNext = () => {
    if (idx + 1 >= pins.length) {
      onFinish(correctCount, wrongCount, review);
      return;
    }
    setFeedback(null);
    setIdx((prev) => prev + 1);
  };

  if (!targetPin) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Data diagram pinpoint belum tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: game.accentColor }}
          >
            <Target className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
              Target #{idx + 1} dari {pins.length}
            </p>
            <h3 className="mt-0.5 text-base sm:text-lg font-bold text-[#111827] leading-snug">
              {targetPin.prompt}
            </h3>
            <p className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#4B5563]">
              <HelpCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#6B7280]" />
              <span>Petunjuk: {targetPin.clue}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Interactive SVG Diagram with clickable pins */}
      <div className="relative w-full aspect-[16/10] overflow-hidden rounded-2xl border border-[#111827]/15 bg-[#DCEEF8] shadow-sm">
        <DiagramArtwork kind={game.diagramKind ?? 'earth_cross_section'} />

        {pins.map((pin, pinIdx) => {
          const isSolved = solvedIds.includes(pin.id);
          const isTargetReveal = Boolean(feedback && pin.id === feedback.targetPin.id);
          const isWrongClicked = Boolean(
            feedback && !feedback.isCorrect && pin.id === feedback.clickedPin.id
          );
          const isShaking = shakePinId === pin.id;

          let pinBg = '#FFFFFF';
          let pinBorder = game.accentColor;
          let pinText = '#111827';

          if (isTargetReveal) {
            pinBg = '#059669';
            pinBorder = '#FFFFFF';
            pinText = '#FFFFFF';
          } else if (isWrongClicked) {
            pinBg = '#E11D48';
            pinBorder = '#FFFFFF';
            pinText = '#FFFFFF';
          } else if (isSolved) {
            pinBg = '#10B981';
            pinBorder = '#FFFFFF';
            pinText = '#FFFFFF';
          }

          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => handlePinClick(pin)}
              disabled={Boolean(feedback)}
              aria-label={`Pin ${pinIdx + 1}: ${pin.shortLabel}`}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 font-bold text-xs sm:text-sm shadow-lg transition-transform duration-150 focus:outline-none focus:ring-4 focus:ring-white/70 ${
                feedback ? 'cursor-default' : 'cursor-pointer hover:scale-115 active:scale-95'
              } ${isShaking ? 'gm-shake' : ''}`}
              style={{
                left: `${pin.xPercent}%`,
                top: `${pin.yPercent}%`,
                backgroundColor: pinBg,
                borderColor: pinBorder,
                color: pinText,
              }}
            >
              {!isSolved && !feedback ? (
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-30 pointer-events-none"
                  style={{ backgroundColor: game.accentColor }}
                />
              ) : null}
              <span className="relative z-10">
                {isTargetReveal || isSolved ? (
                  <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                ) : isWrongClicked ? (
                  <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                ) : (
                  pinIdx + 1
                )}
              </span>

              {(isSolved || isTargetReveal) && (
                <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111827]/85 px-2 py-0.5 text-xs font-semibold text-white shadow">
                  {pin.shortLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Panel */}
      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-4 animate-panel-in ${
            feedback.isCorrect
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-bold text-sm">
                {feedback.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>Tepat! Itu adalah {feedback.targetPin.label}.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>
                      Kurang tepat (kamu pilih {feedback.clickedPin.shortLabel}). Jawaban benar:{' '}
                      <span className="underline">{feedback.targetPin.label}</span>.
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                {feedback.targetPin.explanation}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>{idx + 1 >= pins.length ? 'Lihat Hasil & Pembahasan' : 'Target Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-center text-xs text-[#6B7280]">
          Ketuk salah satu pin bernomor pada diagram di atas untuk menjawab.
        </p>
      )}
    </div>
  );
};

// =====================================================================
// 2. SEQUENCE ORDERING
// =====================================================================
const SequenceMechanic: React.FC<{
  game: QuizGameItem;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, onScoreChange, onFinish }) => {
  const sourceItems = useMemo<SequenceItem[]>(() => game.sequenceItems ?? [], [game.sequenceItems]);
  const [order, setOrder] = useState<SequenceItem[]>(() => ensureNotSortedSequence(sourceItems));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);
  const [resultCounts, setResultCounts] = useState<{ correct: number; wrong: number }>({
    correct: 0,
    wrong: 0,
  });

  const moveItem = (from: number, to: number) => {
    if (checked || to < 0 || to >= order.length || from === to) return;
    setOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setSelectedIdx(null);
  };

  const handleCardTap = (idx: number) => {
    if (checked) return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    setOrder((prev) => {
      const next = [...prev];
      [next[selectedIdx], next[idx]] = [next[idx], next[selectedIdx]];
      return next;
    });
    setSelectedIdx(null);
  };

  const handleCheck = () => {
    if (checked) return;
    const sortedByCorrect = [...sourceItems].sort((a, b) => a.correctOrder - b.correctOrder);
    let correct = 0;
    let wrong = 0;
    let curStreak = 0;
    let maxStreak = 0;

    const entries: AnswerReviewItem[] = order.map((item, positionIdx) => {
      const isCorrect = item.correctOrder === positionIdx + 1;
      const expectedItem = sortedByCorrect[positionIdx];
      if (isCorrect) {
        correct += 1;
        curStreak += 1;
        maxStreak = Math.max(maxStreak, curStreak);
      } else {
        wrong += 1;
        curStreak = 0;
      }
      return {
        questionId: item.id,
        prompt: `Posisi #${positionIdx + 1}: "${item.label}"`,
        userAnswer: `Urutan #${positionIdx + 1} (${item.label})`,
        correctAnswer: expectedItem
          ? `Urutan #${expectedItem.correctOrder}: ${expectedItem.label}`
          : `Urutan #${item.correctOrder}`,
        isCorrect,
        explanation: expectedItem?.explanation ?? item.explanation,
      };
    });

    setReview(entries);
    setResultCounts({ correct, wrong });
    setChecked(true);
    setSelectedIdx(null);
    onScoreChange(correct, wrong, maxStreak, sourceItems.length);
  };

  const handleReset = () => {
    if (checked) return;
    setOrder(ensureNotSortedSequence(sourceItems));
    setSelectedIdx(null);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#111827]">Susun Urutan yang Benar</h3>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-0.5">
            Ketuk tombol naik/turun, atau ketuk 2 kartu untuk bertukar posisi (dari #1 hingga #{order.length}).
          </p>
        </div>
        {!checked ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F1F3F6] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Acak Ulang
          </button>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {order.map((item, idx) => {
          const isSelected = selectedIdx === idx;
          const isCorrect = checked && item.correctOrder === idx + 1;
          const isWrong = checked && !isCorrect;

          return (
            <div
              key={item.id}
              onClick={() => handleCardTap(idx)}
              role="button"
              tabIndex={checked ? -1 : 0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardTap(idx);
                }
              }}
              className={`rounded-2xl border-2 p-3 sm:p-3.5 transition-all duration-150 ${
                checked ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
              } ${
                isCorrect
                  ? 'border-emerald-400 bg-emerald-50/80'
                  : isWrong
                  ? 'border-rose-300 bg-rose-50/80'
                  : isSelected
                  ? 'shadow-md -translate-y-0.5 bg-white'
                  : 'border-[#111827]/12 bg-white hover:border-[#111827]/25'
              }`}
              style={isSelected && !checked ? { borderColor: game.accentColor } : undefined}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-sm text-white font-mono-data"
                  style={{
                    backgroundColor: isCorrect
                      ? '#059669'
                      : isWrong
                      ? '#E11D48'
                      : game.accentColor,
                  }}
                >
                  {idx + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm sm:text-base text-[#111827]">
                      {item.label}
                    </span>
                    {checked ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? 'Tepat!' : `Seharusnya #${item.correctOrder}`}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#4B5563] leading-snug">
                    {item.detail}
                  </p>
                  {checked ? (
                    <p className="mt-1.5 rounded-lg bg-white/80 border border-black/8 px-2.5 py-1.5 text-xs text-[#3F3A34]">
                      {item.explanation}
                    </p>
                  ) : null}
                </div>

                {!checked ? (
                  <div
                    className="flex flex-col gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, idx - 1)}
                      aria-label={`Naikkan ${item.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#111827]/14 bg-[#F7F8FA] text-[#111827] hover:bg-[#F1F3F6] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === order.length - 1}
                      onClick={() => moveItem(idx, idx + 1)}
                      aria-label={`Turunkan ${item.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#111827]/14 bg-[#F7F8FA] text-[#111827] hover:bg-[#F1F3F6] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111827]/12 bg-white p-4 shadow-sm">
        {!checked ? (
          <>
            <p className="text-xs sm:text-sm text-[#4B5563]">
              Sudah yakin dengan urutan dari #1 sampai #{order.length}?
            </p>
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Periksa Urutan</span>
            </button>
          </>
        ) : (
          <>
            <div className="text-sm font-semibold text-[#111827]">
              Skor Urutan:{' '}
              <span className="text-emerald-700 font-bold">{resultCounts.correct} benar</span>
              {' · '}
              <span className="text-rose-700 font-bold">{resultCounts.wrong} meleset</span>
            </div>
            <button
              type="button"
              onClick={() => onFinish(resultCounts.correct, resultCounts.wrong, review)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>Lihat Hasil & Pembahasan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// =====================================================================
// 3. GROUP SORT (TAP ITEM -> TAP BUCKET)
// =====================================================================
const GroupSortMechanic: React.FC<{
  game: QuizGameItem;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, onScoreChange, onFinish }) => {
  const buckets = useMemo<GroupSortBucket[]>(() => game.groupBuckets ?? [], [game.groupBuckets]);
  const [queue] = useState<GroupSortItem[]>(() => shuffleArray(game.groupItems ?? []));
  const [placements, setPlacements] = useState<
    Record<string, { bucketId: string; isCorrect: boolean }>
  >({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(() => queue[0]?.id ?? null);
  const [lastFeedback, setLastFeedback] = useState<{
    item: GroupSortItem;
    isCorrect: boolean;
    chosenBucket: GroupSortBucket;
    correctBucket: GroupSortBucket;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);

  const remaining = queue.filter((item) => !placements[item.id]);
  const allPlaced = remaining.length === 0 && queue.length > 0;
  const activeItem =
    remaining.find((item) => item.id === selectedItemId) ?? remaining[0] ?? null;

  const handleBucketClick = (bucket: GroupSortBucket) => {
    if (!activeItem) return;
    const isCorrect = activeItem.correctBucketId === bucket.id;
    const correctBucket =
      buckets.find((b) => b.id === activeItem.correctBucketId) ?? bucket;

    const nextPlacements = {
      ...placements,
      [activeItem.id]: { bucketId: bucket.id, isCorrect },
    };
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    const nextWrong = wrongCount + (isCorrect ? 0 : 1);
    const nextStreak = isCorrect ? streak + 1 : 0;

    const entry: AnswerReviewItem = {
      questionId: activeItem.id,
      prompt: `Kelompokkan istilah: "${activeItem.label}"`,
      userAnswer: bucket.label,
      correctAnswer: correctBucket.label,
      isCorrect,
      explanation: activeItem.explanation,
    };

    const nextReview = [...review, entry];
    const nextRemaining = queue.filter((it) => !nextPlacements[it.id]);

    setPlacements(nextPlacements);
    setCorrectCount(nextCorrect);
    setWrongCount(nextWrong);
    setStreak(nextStreak);
    setReview(nextReview);
    setLastFeedback({ item: activeItem, isCorrect, chosenBucket: bucket, correctBucket });
    setSelectedItemId(nextRemaining[0]?.id ?? null);
    onScoreChange(nextCorrect, nextWrong, nextStreak, nextReview.length);
  };

  return (
    <div className="space-y-4">
      {/* Item Tray */}
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 shadow-sm">
        {!allPlaced ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
              Ketuk istilah lalu ketuk kategori tujuan ({remaining.length} tersisa)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {remaining.map((item) => {
                const isSelected = activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className={`rounded-xl border-2 px-3.5 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-md scale-[1.03]'
                        : 'border-[#111827]/14 bg-[#F7F8FA] text-[#111827] hover:border-[#111827]/30'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: game.accentColor, borderColor: game.accentColor }
                        : undefined
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#111827]">
                Semua istilah telah dikelompokkan!
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5563]">
                Benar {correctCount} dari {queue.length} kartu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onFinish(correctCount, wrongCount, review)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>Lihat Hasil & Pembahasan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Category Buckets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {buckets.map((bucket) => {
          const placedItems = queue.filter((it) => placements[it.id]?.bucketId === bucket.id);
          return (
            <button
              key={bucket.id}
              type="button"
              disabled={allPlaced}
              onClick={() => handleBucketClick(bucket)}
              className={`group rounded-2xl border-2 p-3.5 text-left transition-all duration-150 min-h-[120px] flex flex-col justify-between ${
                allPlaced
                  ? 'border-[#111827]/12 bg-white cursor-default'
                  : 'border-dashed bg-white hover:shadow-md active:scale-[0.99] cursor-pointer'
              }`}
              style={{ borderColor: allPlaced ? undefined : `${bucket.color}88` }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: bucket.color }}
                  >
                    {bucket.label}
                  </span>
                  <span className="text-xs font-semibold text-[#6B7280] font-mono-data">
                    {placedItems.length} item
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#6B7280]">{bucket.hint}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {placedItems.map((it) => {
                  const status = placements[it.id];
                  return (
                    <span
                      key={it.id}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                        status?.isCorrect
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {status?.isCorrect ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3 w-3 text-rose-600" />
                      )}
                      {it.label}
                    </span>
                  );
                })}
                {!allPlaced && placedItems.length === 0 ? (
                  <span className="text-xs italic text-[#9A9085]">
                    Ketuk untuk menaruh &ldquo;{activeItem?.label}&rdquo;
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {/* Instant explanation toast */}
      {lastFeedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-3.5 text-sm animate-panel-in ${
            lastFeedback.isCorrect
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          <p className="font-bold">
            {lastFeedback.isCorrect
              ? `✅ Benar! ${lastFeedback.item.label} → ${lastFeedback.correctBucket.label}`
              : `❌ Kurang tepat. ${lastFeedback.item.label} seharusnya di ${lastFeedback.correctBucket.label}.`}
          </p>
          <p className="mt-1 text-xs sm:text-sm opacity-90">{lastFeedback.item.explanation}</p>
        </div>
      ) : null}
    </div>
  );
};

// =====================================================================
// 4. MATCH-UP PAIRS (2-STRIKE RULE)
// =====================================================================
const MatchUpMechanic: React.FC<{
  game: QuizGameItem;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, onScoreChange, onFinish }) => {
  const pairs = useMemo<MatchPair[]>(() => game.matchPairs ?? [], [game.matchPairs]);
  const [rightList] = useState<MatchPair[]>(() => shuffleArray(pairs));
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, number>>({});
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const [wrongAttemptsMap, setWrongAttemptsMap] = useState<Record<string, number>>({});
  const [firstAttemptRecorded, setFirstAttemptRecorded] = useState<Record<string, boolean>>({});
  const [shakeRightId, setShakeRightId] = useState<string | null>(null);
  const shakeRightTimerRef = useRef<number | null>(null);
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'retry' | 'revealed';
    pair: MatchPair;
    strikes?: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (shakeRightTimerRef.current !== null) window.clearTimeout(shakeRightTimerRef.current);
    };
  }, []);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);

  const matchedCount = Object.keys(matchedMap).length;
  const failedCount = Object.keys(failedMap).length;
  const resolvedCount = matchedCount + failedCount;
  const allResolved = resolvedCount === pairs.length && pairs.length > 0;

  const handleRightClick = (rightPair: MatchPair) => {
    if (
      !selectedLeftId ||
      matchedMap[rightPair.id] !== undefined ||
      failedMap[rightPair.id]
    ) {
      return;
    }
    const leftPair = pairs.find((p) => p.id === selectedLeftId);
    if (!leftPair || failedMap[leftPair.id] || matchedMap[leftPair.id] !== undefined) return;

    const isCorrect = leftPair.id === rightPair.id;
    const alreadyRecorded = Boolean(firstAttemptRecorded[leftPair.id]);

    if (isCorrect) {
      const colorIdx = matchedCount % MATCH_COLORS.length;
      const nextMatched = { ...matchedMap, [leftPair.id]: colorIdx };
      const nextCorrect = alreadyRecorded ? correctCount : correctCount + 1;
      const nextStreak = alreadyRecorded ? streak : streak + 1;
      const nextReview = alreadyRecorded
        ? review
        : [
            ...review,
            {
              questionId: leftPair.id,
              prompt: `Pasangkan: "${leftPair.left}"`,
              userAnswer: rightPair.right,
              correctAnswer: leftPair.right,
              isCorrect: true,
              explanation: leftPair.explanation,
            },
          ];

      setMatchedMap(nextMatched);
      setFirstAttemptRecorded((prev) => ({ ...prev, [leftPair.id]: true }));
      setCorrectCount(nextCorrect);
      setStreak(nextStreak);
      setReview(nextReview);
      setSelectedLeftId(null);
      setFeedback({ status: 'correct', pair: leftPair });
      onScoreChange(
        nextCorrect,
        wrongCount,
        nextStreak,
        Object.keys(nextMatched).length + failedCount
      );
      return;
    }

    // Wrong guess — apply 2-strike rule per active left item
    setShakeRightId(rightPair.id);
    if (shakeRightTimerRef.current !== null) window.clearTimeout(shakeRightTimerRef.current);
    shakeRightTimerRef.current = window.setTimeout(() => {
      shakeRightTimerRef.current = null;
      setShakeRightId(null);
    }, 420);

    const nextStrikes = (wrongAttemptsMap[leftPair.id] ?? 0) + 1;
    setWrongAttemptsMap((prev) => ({ ...prev, [leftPair.id]: nextStrikes }));

    if (nextStrikes >= 2) {
      // 2 strikes: auto-mark SALAH, reveal true pair, lock, and advance
      const nextFailed = { ...failedMap, [leftPair.id]: true };
      const nextWrong = alreadyRecorded ? wrongCount : wrongCount + 1;
      const nextReview = alreadyRecorded
        ? review
        : [
            ...review,
            {
              questionId: leftPair.id,
              prompt: `Pasangkan: "${leftPair.left}"`,
              userAnswer: `${rightPair.right} (2x percobaan salah)`,
              correctAnswer: leftPair.right,
              isCorrect: false,
              explanation: leftPair.explanation,
            },
          ];

      setFailedMap(nextFailed);
      setFirstAttemptRecorded((prev) => ({ ...prev, [leftPair.id]: true }));
      setWrongCount(nextWrong);
      setStreak(0);
      setReview(nextReview);
      setSelectedLeftId(null);
      setFeedback({ status: 'revealed', pair: leftPair, strikes: nextStrikes });
      onScoreChange(
        correctCount,
        nextWrong,
        0,
        matchedCount + Object.keys(nextFailed).length
      );
    } else {
      // First wrong guess: record wrong strike on first attempt & let student try 1 more time
      const nextWrong = alreadyRecorded ? wrongCount : wrongCount + 1;
      const nextReview = alreadyRecorded
        ? review
        : [
            ...review,
            {
              questionId: leftPair.id,
              prompt: `Pasangkan: "${leftPair.left}"`,
              userAnswer: rightPair.right,
              correctAnswer: leftPair.right,
              isCorrect: false,
              explanation: leftPair.explanation,
            },
          ];

      setFirstAttemptRecorded((prev) => ({ ...prev, [leftPair.id]: true }));
      setWrongCount(nextWrong);
      setStreak(0);
      setReview(nextReview);
      setFeedback({ status: 'retry', pair: leftPair, strikes: nextStrikes });
      onScoreChange(correctCount, nextWrong, 0, resolvedCount);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-3.5 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm text-[#4B5563]">
          {allResolved
            ? 'Semua pasangan selesai! Lihat hasil dan pembahasan lengkap.'
            : '1. Ketuk konsep kiri → 2. Ketuk definisi kanan. Maksimal 2x salah per pasangan sebelum kunci dibuka otomatis.'}
        </p>
        {allResolved ? (
          <button
            type="button"
            onClick={() => onFinish(correctCount, wrongCount, review)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-sm cursor-pointer"
            style={{ backgroundColor: game.accentColor }}
          >
            <span>Lihat Hasil & Pembahasan</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Left column */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280] px-1">
            Istilah / Konsep
          </div>
          {pairs.map((pair, idx) => {
            const colorIdx = matchedMap[pair.id];
            const isMatched = colorIdx !== undefined;
            const isFailed = Boolean(failedMap[pair.id]);
            const isLocked = isMatched || isFailed;
            const isSelected = selectedLeftId === pair.id;
            const strikes = wrongAttemptsMap[pair.id] ?? 0;
            const palette = isMatched ? MATCH_COLORS[colorIdx] : null;

            return (
              <button
                key={pair.id}
                type="button"
                disabled={isLocked}
                onClick={() => setSelectedLeftId(isSelected ? null : pair.id)}
                className={`w-full rounded-2xl border-2 p-3 text-left transition-all duration-150 min-h-[56px] flex items-center justify-between gap-2 ${
                  isLocked
                    ? 'cursor-default'
                    : isSelected
                    ? 'shadow-md -translate-y-0.5 bg-white cursor-pointer'
                    : 'border-[#111827]/12 bg-white hover:border-[#111827]/28 cursor-pointer'
                } ${isFailed ? 'border-amber-400 bg-amber-50 text-amber-950' : ''}`}
                style={
                  palette
                    ? { backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }
                    : isSelected && !isFailed
                    ? { borderColor: game.accentColor }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white font-mono-data"
                    style={{
                      backgroundColor: isFailed
                        ? '#D97706'
                        : palette
                        ? palette.badge
                        : game.accentColor,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-sm leading-snug block break-words">{pair.left}</span>
                    {!isLocked && strikes === 1 ? (
                      <span className="text-xs font-semibold text-amber-700">
                        Sisa 1 kesempatan
                      </span>
                    ) : null}
                    {isFailed ? (
                      <span className="text-xs font-semibold text-amber-800">
                        Kunci dibuka (Salah 2x)
                      </span>
                    ) : null}
                  </div>
                </div>
                {isMatched ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                {isFailed ? <XCircle className="h-4 w-4 shrink-0 text-amber-600" /> : null}
              </button>
            );
          })}
        </div>

        {/* Right column */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280] px-1">
            Penjelasan / Ciri
          </div>
          {rightList.map((pair) => {
            const colorIdx = matchedMap[pair.id];
            const isMatched = colorIdx !== undefined;
            const isFailed = Boolean(failedMap[pair.id]);
            const isLocked = isMatched || isFailed;
            const palette = isMatched ? MATCH_COLORS[colorIdx] : null;
            const isShaking = shakeRightId === pair.id;
            const pairNumber = pairs.findIndex((p) => p.id === pair.id) + 1;

            return (
              <button
                key={pair.id}
                type="button"
                disabled={isLocked || !selectedLeftId}
                onClick={() => handleRightClick(pair)}
                className={`w-full rounded-2xl border-2 p-3 text-left transition-all duration-150 min-h-[56px] flex items-center justify-between gap-2 ${
                  isFailed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950 cursor-default'
                    : isMatched
                    ? 'cursor-default'
                    : selectedLeftId
                    ? 'border-[#111827]/20 bg-white hover:border-[#111827]/45 cursor-pointer active:scale-[0.99]'
                    : 'border-[#111827]/10 bg-[#F9FAF7] text-[#4B5563] cursor-not-allowed'
                } ${isShaking ? 'gm-shake border-rose-400 bg-rose-50' : ''}`}
                style={
                  palette
                    ? { backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }
                    : undefined
                }
              >
                <span className="text-xs sm:text-sm leading-snug font-medium break-words">
                  {pair.right}
                </span>
                {isMatched ? (
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: palette?.badge }}
                  >
                    ✓
                  </span>
                ) : isFailed ? (
                  <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                    #{pairNumber}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-3.5 text-sm animate-panel-in ${
            feedback.status === 'correct'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : feedback.status === 'revealed'
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          {feedback.status === 'correct' ? (
            <>
              <p className="font-bold">✅ Cocok! {feedback.pair.left}</p>
              <p className="mt-1 text-xs sm:text-sm opacity-90">{feedback.pair.explanation}</p>
            </>
          ) : feedback.status === 'revealed' ? (
            <>
              <p className="font-bold">
                ⚠️ Salah 2x — Kunci untuk &ldquo;{feedback.pair.left}&rdquo; dibuka:
              </p>
              <p className="mt-1 text-xs sm:text-sm font-semibold text-emerald-900">
                Pasangan benar: {feedback.pair.right}
              </p>
              <p className="mt-1 text-xs sm:text-sm opacity-90">{feedback.pair.explanation}</p>
            </>
          ) : (
            <p className="font-semibold">
              ❌ Belum tepat (Percobaan 1/2). Sisa 1 kesempatan untuk &ldquo;{feedback.pair.left}&rdquo;!
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
};

// =====================================================================
// 5 & 7. SPEED QUIZ & CASE SPRINT (40s TIMER + FISHER-YATES SHUFFLE)
// =====================================================================
const ChoiceQuizMechanic: React.FC<{
  game: QuizGameItem;
  timed: boolean;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, timed, onScoreChange, onFinish }) => {
  const questions = useMemo<ChoiceQuestion[]>(() => game.questions ?? [], [game.questions]);
  // Fisher-Yates shuffle every question's options once per playthrough while tracking true original index
  const shuffledByQuestion = useMemo(
    () =>
      questions.map((q) =>
        shuffleArray(q.options.map((text, originalIndex) => ({ text, originalIndex })))
      ),
    [questions]
  );

  const [idx, setIdx] = useState(0);
  const current = questions[idx];
  const currentOptions = shuffledByQuestion[idx] ?? [];
  const limitSec = current?.timeLimitSec ?? game.timePerQuestionSec ?? 40;

  const [remainingMs, setRemainingMs] = useState(limitSec * 1000);
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);
  const answered = selectedOrigIdx !== null || timedOut;

  useEffect(() => {
    setRemainingMs((current?.timeLimitSec ?? game.timePerQuestionSec ?? 40) * 1000);
    setSelectedOrigIdx(null);
    setTimedOut(false);
  }, [idx, current?.timeLimitSec, game.timePerQuestionSec]);

  const recordAnswer = useCallback(
    (chosenOrigIndex: number | null, isTimeout: boolean) => {
      if (!current) return;
      const isCorrect = !isTimeout && chosenOrigIndex === current.correctIndex;
      const nextCorrect = correctCount + (isCorrect ? 1 : 0);
      const nextWrong = wrongCount + (isCorrect ? 0 : 1);
      const nextStreak = isCorrect ? streak + 1 : 0;

      const entry: AnswerReviewItem = {
        questionId: current.id,
        prompt: current.prompt,
        userAnswer: isTimeout
          ? 'Waktu habis'
          : chosenOrigIndex !== null
          ? current.options[chosenOrigIndex] ?? '-'
          : '-',
        correctAnswer: current.options[current.correctIndex] ?? '-',
        isCorrect,
        explanation: current.explanation,
      };

      setSelectedOrigIdx(chosenOrigIndex);
      setTimedOut(isTimeout);
      setCorrectCount(nextCorrect);
      setWrongCount(nextWrong);
      setStreak(nextStreak);
      setReview((prev) => [...prev, entry]);
      onScoreChange(nextCorrect, nextWrong, nextStreak, idx + 1);
    },
    [current, correctCount, wrongCount, streak, idx, onScoreChange]
  );

  useEffect(() => {
    if (!timed || answered || !current) return;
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
  }, [timed, answered, current]);

  useEffect(() => {
    if (timed && !answered && remainingMs === 0 && current) {
      recordAnswer(null, true);
    }
  }, [timed, answered, remainingMs, current, recordAnswer]);

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      onFinish(correctCount, wrongCount, review);
      return;
    }
    setIdx((prev) => prev + 1);
  };

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Soal belum tersedia.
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

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-5 shadow-sm">
        {timed ? (
          <div className="mb-3.5">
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
        ) : (
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Kasus {idx + 1} dari {questions.length}
          </div>
        )}

        <h3 className="text-base sm:text-xl font-bold text-[#111827] leading-snug break-words">
          {current.prompt}
        </h3>

        {current.contextBox ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs sm:text-sm text-amber-950">
            <Compass className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span className="break-words">{current.contextBox}</span>
          </div>
        ) : null}
      </div>

      {/* Big touch-friendly 2x2 buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {currentOptions.map((opt, displayIdx) => {
          const style = OPTION_STYLES[displayIdx % OPTION_STYLES.length];
          const isCorrectOption = opt.originalIndex === current.correctIndex;
          const isSelectedWrong =
            answered && selectedOrigIdx === opt.originalIndex && !isCorrectOption;
          const showCorrect = answered && isCorrectOption;

          return (
            <button
              key={`${current.id}-${opt.originalIndex}`}
              type="button"
              disabled={answered}
              onClick={() => recordAnswer(opt.originalIndex, false)}
              className={`min-h-[64px] rounded-2xl border-2 p-3.5 text-left transition-all duration-150 flex items-center gap-3 min-w-0 ${
                answered
                  ? 'cursor-default'
                  : 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]'
              } ${isSelectedWrong ? 'gm-shake' : ''}`}
              style={{
                backgroundColor: showCorrect
                  ? '#ECFDF5'
                  : isSelectedWrong
                  ? '#FFF1F2'
                  : answered
                  ? '#F9FAF7'
                  : style.bg,
                borderColor: showCorrect
                  ? '#10B981'
                  : isSelectedWrong
                  ? '#F43F5E'
                  : answered
                  ? 'rgba(31,27,22,0.1)'
                  : style.border,
                opacity: answered && !showCorrect && !isSelectedWrong ? 0.6 : 1,
              }}
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                style={{
                  backgroundColor: showCorrect
                    ? '#059669'
                    : isSelectedWrong
                    ? '#E11D48'
                    : style.labelBg,
                }}
              >
                {style.key}
              </span>
              <span className="text-sm sm:text-[15px] font-semibold text-[#111827] leading-snug break-words min-w-0">
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-4 animate-panel-in ${
            selectedOrigIdx === current.correctIndex && !timedOut
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold text-sm flex items-center gap-1.5">
                {selectedOrigIdx === current.correctIndex && !timedOut ? (
                  <>
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    <span>
                      Benar!{streak >= 2 ? ` Streak x${streak} menyala!` : ''}
                    </span>
                  </>
                ) : timedOut ? (
                  <>
                    <Clock className="h-4 w-4 text-rose-600" />
                    <span>Waktu habis! Kunci: {correctKey}.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-600" />
                    <span>Kurang tepat. Kunci: {correctKey}.</span>
                  </>
                )}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90 break-words">{current.explanation}</p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer shrink-0 hover:scale-[1.02] active:scale-[0.98]"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>{idx + 1 >= questions.length ? 'Lihat Hasil & Pembahasan' : 'Soal Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// =====================================================================
// 6. SWIPE VERIFY (FAKTA VS HOAKS)
// =====================================================================
const SwipeVerifyMechanic: React.FC<{
  game: QuizGameItem;
  onScoreChange: (correct: number, wrong: number, streak: number, step: number) => void;
  onFinish: (correct: number, wrong: number, review: AnswerReviewItem[]) => void;
}> = ({ game, onScoreChange, onFinish }) => {
  // Fisher-Yates shuffle on every playthrough so statements never alternate Hoaks-Fakta-Hoaks-Fakta
  const [cards] = useState<SwipeStatement[]>(() => shuffleArray(game.swipeStatements ?? []));
  const [idx, setIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);

  const current = cards[idx];

  const handleVerdict = (claimedFact: boolean) => {
    if (!current || choice !== null) return;
    const isCorrect = claimedFact === current.isFact;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    const nextWrong = wrongCount + (isCorrect ? 0 : 1);
    const nextStreak = isCorrect ? streak + 1 : 0;

    const entry: AnswerReviewItem = {
      questionId: current.id,
      prompt: current.statement,
      userAnswer: claimedFact ? 'FAKTA RESMI' : 'HOAKS / MITOS',
      correctAnswer: current.isFact ? 'FAKTA RESMI' : 'HOAKS / MITOS',
      isCorrect,
      explanation: current.explanation,
    };

    setChoice(claimedFact);
    setDragX(0);
    setCorrectCount(nextCorrect);
    setWrongCount(nextWrong);
    setStreak(nextStreak);
    setReview((prev) => [...prev, entry]);
    onScoreChange(nextCorrect, nextWrong, nextStreak, idx + 1);
  };

  const handleNext = () => {
    if (idx + 1 >= cards.length) {
      onFinish(correctCount, wrongCount, review);
      return;
    }
    setChoice(null);
    setDragX(0);
    setIdx((prev) => prev + 1);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (choice !== null) return;
    draggingRef.current = true;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || choice !== null) return;
    setDragX(Math.max(-140, Math.min(140, e.clientX - startXRef.current)));
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragX > 75) {
      handleVerdict(true);
    } else if (dragX < -75) {
      handleVerdict(false);
    } else {
      setDragX(0);
    }
  };

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Kartu pernyataan belum tersedia.
      </div>
    );
  }

  const swipeHint = dragX > 35 ? 'fact' : dragX < -35 ? 'hoax' : null;
  const isCorrectChoice = choice !== null && choice === current.isFact;

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="relative pt-2">
        {/* Stacked card back shadow */}
        {idx + 1 < cards.length ? (
          <div className="absolute inset-x-4 top-0 bottom-2 rounded-3xl border border-[#111827]/10 bg-[#F1F3F6] -z-10" />
        ) : null}

        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`relative rounded-3xl border-2 bg-white p-6 sm:p-7 shadow-md select-none touch-pan-y transition-transform ${
            draggingRef.current ? 'duration-0 cursor-grabbing' : 'duration-200 cursor-grab'
          } ${
            choice !== null
              ? isCorrectChoice
                ? 'border-emerald-400'
                : 'border-rose-400 gm-shake'
              : swipeHint === 'fact'
              ? 'border-emerald-400'
              : swipeHint === 'hoax'
              ? 'border-amber-400'
              : 'border-[#111827]/12'
          }`}
          style={{
            transform:
              choice === null
                ? `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`
                : undefined,
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <span
              className="rounded-full px-3 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: game.accentColor }}
            >
              {current.sourceBadge}
            </span>
            <span className="text-xs font-semibold text-[#6B7280] font-mono-data">
              Kartu {idx + 1}/{cards.length}
            </span>
          </div>

          <p className="text-base sm:text-xl font-bold text-[#111827] leading-relaxed min-h-[112px] flex items-center">
            &ldquo;{current.statement}&rdquo;
          </p>

          {swipeHint === 'fact' ? (
            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              Geser kanan → FAKTA RESMI
            </div>
          ) : swipeHint === 'hoax' ? (
            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              Geser kiri → HOAKS / MITOS
            </div>
          ) : choice === null ? (
            <p className="mt-4 text-center text-xs text-[#6B7280]">
              Geser kartu kiri/kanan atau ketuk tombol verifikasi di bawah.
            </p>
          ) : null}
        </div>
      </div>

      {choice === null ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleVerdict(false)}
            className="min-h-[58px] rounded-2xl border-2 border-amber-300 bg-amber-50 px-3 py-3 text-sm sm:text-base font-bold text-amber-900 shadow-sm hover:bg-amber-100 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span aria-hidden="true">⚠️</span>
            <span>HOAKS / MITOS</span>
          </button>
          <button
            type="button"
            onClick={() => handleVerdict(true)}
            className="min-h-[58px] rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-3 py-3 text-sm sm:text-base font-bold text-emerald-900 shadow-sm hover:bg-emerald-100 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span aria-hidden="true">✅</span>
            <span>FAKTA RESMI</span>
          </button>
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-4 animate-panel-in ${
            isCorrectChoice
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold text-sm">
                {isCorrectChoice ? '✅ Tepat! ' : '❌ Kurang tepat. '}
                Klasifikasi ilmiah:{' '}
                <span className="underline">
                  {current.isFact ? 'FAKTA RESMI' : 'HOAKS / MITOS'}
                </span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90">{current.explanation}</p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer shrink-0 hover:scale-[1.02] active:scale-[0.98]"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>{idx + 1 >= cards.length ? 'Lihat Hasil & Pembahasan' : 'Kartu Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =====================================================================
// MAIN EXPORTED COMPONENT
// =====================================================================
export const GameMechanics: React.FC<GameMechanicsProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const startTimeRef = useRef<number>(Date.now());
  const completedRef = useRef<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [hudStats, setHudStats] = useState({
    correct: 0,
    wrong: 0,
    streak: 0,
    step: 0,
  });

  useEffect(() => {
    startTimeRef.current = Date.now();
    completedRef.current = false;
    setElapsedMs(0);
    setHudStats({ correct: 0, wrong: 0, streak: 0, step: 0 });

    const timer = window.setInterval(() => {
      if (!completedRef.current) {
        setElapsedMs(Date.now() - startTimeRef.current);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [game.id]);

  const handleScoreChange = useCallback(
    (correct: number, wrong: number, streak: number, step: number) => {
      setHudStats({ correct, wrong, streak, step });
    },
    []
  );

  const handleFinish = useCallback(
    (correctCount: number, wrongCount: number, answersReview: AnswerReviewItem[]) => {
      if (completedRef.current) return;
      completedRef.current = true;
      const finalElapsed = Math.max(0, Date.now() - startTimeRef.current);
      setElapsedMs(finalElapsed);
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs: finalElapsed,
        answersReview,
      });
    },
    [onComplete]
  );

  return (
    <div className="space-y-4 animate-panel-in">
      <style>{`
        @keyframes gmShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .gm-shake { animation: gmShake 0.38s ease-in-out; }
        @keyframes gmPop {
          0% { transform: scale(0.9); }
          50% { transform: scale(1.08); }
          100% { transform: scale(1); }
        }
        .gm-pop { animation: gmPop 0.28s ease-out; }
      `}</style>

      <GameHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        elapsedMs={elapsedMs}
        currentStep={hudStats.step}
        totalSteps={game.questionCount}
        correctCount={hudStats.correct}
        wrongCount={hudStats.wrong}
        streak={hudStats.streak}
        onExit={onExit}
      />

      {game.mechanic === 'pinpoint' ? (
        <PinpointMechanic
          key={game.id}
          game={game}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : game.mechanic === 'sequence' ? (
        <SequenceMechanic
          key={game.id}
          game={game}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : game.mechanic === 'group_sort' ? (
        <GroupSortMechanic
          key={game.id}
          game={game}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : game.mechanic === 'match_up' ? (
        <MatchUpMechanic
          key={game.id}
          game={game}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : game.mechanic === 'swipe_verify' ? (
        <SwipeVerifyMechanic
          key={game.id}
          game={game}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : game.mechanic === 'case_sprint' ? (
        <ChoiceQuizMechanic
          key={game.id}
          game={game}
          timed={false}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      ) : (
        <ChoiceQuizMechanic
          key={game.id}
          game={game}
          timed={true}
          onScoreChange={handleScoreChange}
          onFinish={handleFinish}
        />
      )}
    </div>
  );
};

export default GameMechanics;
