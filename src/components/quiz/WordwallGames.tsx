import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Delete,
  GripVertical,
  Heart,
  Keyboard,
  LogOut,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  getAvatarById,
  MECHANIC_LABELS,
  type AnswerReviewItem,
  type CrosswordEntry,
  type DiagramDragPinItem,
  type DragMatchPair,
  type QuizCompletionPayload,
  type QuizGameItem,
  type VisualDiagramKind,
  type VisualQuizQuestion,
} from '../../data/quizGamesData';
import { formatElapsedMs } from '../../lib/quizStore';
import { ExplorerAvatarBadge } from './AvatarSelectModal';

export interface WordwallGameProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  onComplete: (payload: QuizCompletionPayload) => void;
  onExit?: () => void;
}

const OPTION_PALETTE = [
  { key: 'A', bg: '#FDF1EE', border: '#E9B9AD', badge: '#C84B31', text: '#6D2415' },
  { key: 'B', bg: '#EDF6FC', border: '#AED3E9', badge: '#0B6FA4', text: '#0B4364' },
  { key: 'C', bg: '#ECF8F6', border: '#9FD8D1', badge: '#0D7A6F', text: '#0A4E47' },
  { key: 'D', bg: '#FEF6E7', border: '#E9CB92', badge: '#B06B00', text: '#6C4200' },
];

const QWERTY_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface ShuffledOption {
  text: string;
  originalIndex: number;
}

function shuffleOptions(options: string[]): ShuffledOption[] {
  return shuffleArray(options.map((text, originalIndex) => ({ text, originalIndex })));
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function useCountUpTimer(running: boolean): number {
  const startedRef = useRef<number>(Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedRef.current);
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  return elapsedMs;
}

interface CommonHudProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  timerNode: React.ReactNode;
  statusLabel: string;
  progressPct: number;
  extraRight?: React.ReactNode;
  dark?: boolean;
  onExit?: () => void;
}

const WordwallHud: React.FC<CommonHudProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  timerNode,
  statusLabel,
  progressPct,
  extraRight,
  dark = false,
  onExit,
}) => {
  const avatar = getAvatarById(avatarId);

  return (
    <div
      className={`rounded-2xl border p-3 sm:p-4 shadow-sm ${
        dark
          ? 'border-white/15 bg-[#0F2442] text-white'
          : 'border-[#111827]/12 bg-white text-[#111827]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0">
            <ExplorerAvatarBadge
              avatarKey={avatar.svgKey}
              color={avatar.color}
              accent={avatar.accent}
              size={38}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="clay-badge inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: game.accentColor }}
              >
                {MECHANIC_LABELS[game.mechanic]}
              </span>
              <span className="truncate text-xs sm:text-sm font-bold">
                {studentName || 'Siswa'}
                {studentClass ? ` · ${studentClass}` : ''}
              </span>
            </div>
            <p className={`truncate text-xs ${dark ? 'text-slate-300' : 'text-[#6B7280]'}`}>
              {game.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {extraRight}
          {timerNode}
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                dark
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[#111827]/14 bg-white text-[#4B5563] hover:bg-[#F1F3F6] hover:text-[#111827]'
              }`}
              title="Keluar dari kuis"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
        <span
          className={`shrink-0 text-xs font-semibold tabular-nums ${
            dark ? 'text-slate-200' : 'text-[#4B5563]'
          }`}
        >
          {statusLabel}
        </span>
        <div
          className={`h-2 flex-1 overflow-hidden rounded-full ${
            dark ? 'bg-white/15' : 'bg-[#F1F3F6]'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${Math.max(0, Math.min(100, progressPct))}%`,
              backgroundColor: dark ? '#FBBF24' : game.accentColor,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// VISUAL QUIZ ARTWORK (Real Photos + Schematic SVGs without Answer Leakage)
// ============================================================================
const VisualDiagramSvg: React.FC<{ kind: VisualDiagramKind }> = ({ kind }) => {
  switch (kind) {
    case 'atmosfer_hujan_orografis':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram hujan di lereng pegunungan">
          <rect width="640" height="320" fill="#DCEEF8" />
          <path d="M0 245 Q120 238 190 245 L190 320 L0 320 Z" fill="#0284C7" />
          <path d="M170 260 L325 82 L475 260 L640 260 L640 320 L170 320 Z" fill="#78716C" />
          <path d="M170 260 L290 122 L325 82 L310 260 Z" fill="#5B8C5A" opacity="0.88" />
          <path d="M325 82 L475 260 L640 260 L640 278 L460 278 L325 110 Z" fill="#D6B588" />
          {/* Moist wind arrows rising */}
          <path d="M40 212 Q130 205 215 140" fill="none" stroke="#0369A1" strokeWidth="5" strokeLinecap="round" markerEnd="url(#arrBlue)" />
          {/* Cloud + rain on windward side */}
          <g fill="#64748B">
            <ellipse cx="220" cy="88" rx="44" ry="20" />
            <ellipse cx="255" cy="78" rx="36" ry="18" />
            <ellipse cx="282" cy="92" rx="30" ry="15" />
          </g>
          <g stroke="#0284C7" strokeWidth="3" strokeDasharray="5 5">
            <line x1="210" y1="112" x2="200" y2="178" />
            <line x1="236" y1="112" x2="226" y2="172" />
            <line x1="262" y1="112" x2="252" y2="154" />
          </g>
          {/* Dry descending warm wind */}
          <path d="M365 112 Q445 162 540 218" fill="none" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 6" strokeLinecap="round" />
          <text x="54" y="200" fontSize="14" fontWeight="700" fill="#0C4A6E">Udara lembap naik</text>
          <text x="190" y="50" fontSize="14" fontWeight="700" fill="#1E293B">?</text>
          <text x="415" y="142" fontSize="13" fontWeight="700" fill="#9A3412">Sisi kering (turun)</text>
          <text x="20" y="295" fontSize="13" fontWeight="600" fill="#FFFFFF">Laut</text>
          <text x="490" y="295" fontSize="13" fontWeight="600" fill="#57534E">Bayangan hujan</text>
        </svg>
      );

    case 'atmosfer_barometer':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Ilustrasi alat ukur tekanan udara">
          <rect width="640" height="320" fill="#EDF6FC" />
          <circle cx="320" cy="160" r="118" fill="#CBD5E1" stroke="#475569" strokeWidth="8" />
          <circle cx="320" cy="160" r="102" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          {/* Scale arcs */}
          <path d="M242 205 A90 90 0 1 1 398 205" fill="none" stroke="#0B6FA4" strokeWidth="6" strokeDasharray="6 6" />
          <text x="242" y="118" fontSize="13" fontWeight="700" fill="#475569">980</text>
          <text x="303" y="88" fontSize="14" fontWeight="700" fill="#0B6FA4">1013</text>
          <text x="372" y="118" fontSize="13" fontWeight="700" fill="#475569">1040</text>
          <text x="292" y="220" fontSize="18" fontWeight="800" fill="#0F172A">hPa / mb</text>
          {/* Needle */}
          <line x1="320" y1="160" x2="320" y2="96" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
          <circle cx="320" cy="160" r="10" fill="#1E293B" />
          <text x="16" y="34" fontSize="14" fontWeight="700" fill="#0C4A6E">Skala tekanan atmosfer permukaan laut</text>
        </svg>
      );

    case 'atmosfer_enso':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram pergeseran air hangat Samudra Pasifik">
          <rect width="640" height="320" fill="#E0F2FE" />
          {/* Ocean */}
          <rect x="0" y="175" width="640" height="145" fill="#0284C7" />
          {/* Warm pool shifted East */}
          <path d="M270 175 L640 175 L640 245 Q450 265 270 212 Z" fill="#F97316" opacity="0.88" />
          {/* Land West (Indonesia) */}
          <path d="M0 150 L130 155 L145 215 L0 215 Z" fill="#65A30D" />
          {/* Land East (South America) */}
          <path d="M540 140 L640 140 L640 225 L525 210 Z" fill="#A16207" />
          {/* Convection shifted east */}
          <g fill="#64748B">
            <ellipse cx="455" cy="90" rx="46" ry="22" />
            <ellipse cx="495" cy="80" rx="38" ry="20" />
            <ellipse cx="525" cy="95" rx="32" ry="15" />
          </g>
          <path d="M480 165 L480 116" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="6 4" />
          <path d="M180 198 Q330 185 450 198" stroke="#FEF08A" strokeWidth="5" fill="none" />
          <text x="16" y="195" fontSize="14" fontWeight="700" fill="#FFFFFF">Indonesia</text>
          <text x="18" y="128" fontSize="13" fontWeight="700" fill="#9A3412">Hujan berkurang / kering</text>
          <text x="546" y="196" fontSize="13" fontWeight="700" fill="#FFFFFF">Amerika S.</text>
          <text x="392" y="50" fontSize="13" fontWeight="700" fill="#1E293B">Pusat awan bergeser ke Timur</text>
          <text x="18" y="34" fontSize="14" fontWeight="700" fill="#0C4A6E">Anomali suhu muka laut Samudra Pasifik</text>
        </svg>
      );

    case 'atmosfer_koppen':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Grafik iklim suhu tinggi dan hujan merata sepanjang tahun">
          <rect width="640" height="320" fill="#FFFFFF" />
          <text x="24" y="32" fontSize="15" fontWeight="700" fill="#0F172A">Klimogram: Curah Hujan (mm) &amp; Suhu (°C)</text>
          {/* Grid */}
          {[70, 115, 160, 205, 250].map((y) => (
            <line key={y} x1="56" y1={y} x2="590" y2={y} stroke="#E2E8F0" strokeWidth="1" />
          ))}
          {/* High rainfall bars across all 12 months */}
          {[240, 225, 260, 235, 210, 190, 175, 180, 205, 235, 265, 270].map((val, i) => {
            const h = Math.round((val / 300) * 165);
            return (
              <rect key={i} x={68 + i * 42} y={250 - h} width={28} height={h} rx="4" fill="#0B6FA4" opacity="0.85" />
            );
          })}
          {/* Flat warm temp line ~27°C */}
          <polyline
            points="82,92 124,90 166,89 208,88 250,89 292,92 334,93 376,92 418,90 460,89 502,90 544,91"
            fill="none"
            stroke="#DC2626"
            strokeWidth="4"
          />
          {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => (
            <text key={i} x={78 + i * 42} y="274" fontSize="12" fontWeight="600" fill="#475569">
              {m}
            </text>
          ))}
          <text x="12" y="96" fontSize="12" fontWeight="700" fill="#DC2626">27°C</text>
          <text x="10" y="252" fontSize="12" fontWeight="600" fill="#0B6FA4">0 mm</text>
          <text x="58" y="302" fontSize="13" fontWeight="600" fill="#475569">Suhu tiap bulan &gt;18°C · Tanpa musim kering ekstrem</text>
        </svg>
      );

    case 'hidro_pola_dendritik':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram pola aliran sungai bercabang seperti pohon">
          <rect width="640" height="320" fill="#ECFDF5" />
          <g fill="none" stroke="#0284C7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M90 280 Q210 235 315 160 T560 45" strokeWidth="10" />
            <path d="M220 220 Q190 155 120 110" strokeWidth="6" />
            <path d="M180 152 Q185 110 215 80" strokeWidth="4" />
            <path d="M315 160 Q285 95 290 42" strokeWidth="6" />
            <path d="M370 130 Q435 165 510 190" strokeWidth="6" />
            <path d="M435 165 Q425 220 390 265" strokeWidth="4" />
            <path d="M450 96 Q490 120 555 118" strokeWidth="5" />
            <path d="M265 190 Q290 240 250 285" strokeWidth="5" />
          </g>
          <text x="24" y="34" fontSize="14" fontWeight="700" fill="#065F46">Tampak atas: Struktur batuan seragam (homogen)</text>
        </svg>
      );

    case 'hidro_pola_radial':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram pola aliran sungai menyebar dari puncak gunung">
          <rect width="640" height="320" fill="#F0FDF4" />
          {/* Contour rings */}
          <circle cx="320" cy="160" r="120" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="320" cy="160" r="78" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="320" cy="160" r="36" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <polygon points="320,136 338,172 302,172" fill="#78716C" />
          {/* Outward rivers */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 320 + Math.cos(rad) * 38;
            const y1 = 160 + Math.sin(rad) * 38;
            const x2 = 320 + Math.cos(rad) * 145;
            const y2 = 160 + Math.sin(rad) * 145;
            return (
              <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
            );
          })}
          <text x="24" y="34" fontSize="14" fontWeight="700" fill="#0F172A">Tampak atas: Aliran menyebar dari satu puncak tinggi</text>
        </svg>
      );

    case 'hidro_pola_trellis':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram pola aliran sungai sejajar dengan cabang tegak lurus">
          <rect width="640" height="320" fill="#F1F5F9" />
          {/* Parallel fold ridges */}
          {[55, 160, 265].map((x) => (
            <rect key={x} x={x} y="30" width="32" height="260" rx="14" fill="#CBD5E1" />
          ))}
          {/* Main parallel rivers + perpendicular tributaries */}
          <g fill="none" stroke="#0D7A6F" strokeLinecap="round">
            <line x1="122" y1="30" x2="122" y2="290" strokeWidth="8" />
            <line x1="228" y1="30" x2="228" y2="290" strokeWidth="8" />
            <line x1="340" y1="30" x2="340" y2="290" strokeWidth="8" />
            <line x1="450" y1="30" x2="450" y2="290" strokeWidth="8" />
            <line x1="122" y1="120" x2="450" y2="120" strokeWidth="9" />
            {[75, 175, 225].map((y) => (
              <React.Fragment key={y}>
                <line x1="90" y1={y} x2="122" y2={y} strokeWidth="4" />
                <line x1="196" y1={y} x2="228" y2={y} strokeWidth="4" />
                <line x1="340" y1={y} x2="380" y2={y} strokeWidth="4" />
                <line x1="450" y1={y} x2="495" y2={y} strokeWidth="4" />
              </React.Fragment>
            ))}
          </g>
          <text x="24" y="24" fontSize="14" fontWeight="700" fill="#0F172A">Tampak atas: Lembah lipatan paralel &amp; cabang tegak lurus</text>
        </svg>
      );

    case 'hidro_profil_sungai':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram profil memanjang sungai bagian A, B, dan C">
          <rect width="640" height="320" fill="#F0F9FF" />
          <path d="M0 70 L180 185 Q350 230 560 245 L640 248 L640 320 L0 320 Z" fill="#A8A29E" />
          <path d="M0 78 L180 192 Q350 236 560 250 L640 252" fill="none" stroke="#0284C7" strokeWidth="10" />
          <rect x="550" y="244" width="90" height="76" fill="#0E7490" />
          <g stroke="#0F172A" strokeDasharray="5 5" strokeWidth="1.5">
            <line x1="195" y1="40" x2="195" y2="290" />
            <line x1="410" y1="40" x2="410" y2="290" />
          </g>
          <circle cx="95" cy="110" r="22" fill="#C84B31" />
          <text x="89" y="116" fontSize="18" fontWeight="800" fill="#FFFFFF">A</text>
          <circle cx="300" cy="185" r="22" fill="#D97706" />
          <text x="294" y="191" fontSize="18" fontWeight="800" fill="#FFFFFF">B</text>
          <circle cx="505" cy="212" r="22" fill="#0D7A6F" />
          <text x="498" y="218" fontSize="18" fontWeight="800" fill="#FFFFFF">C</text>
          <text x="42" y="290" fontSize="12" fontWeight="700" fill="#FFFFFF">Lembah V</text>
          <text x="255" y="290" fontSize="12" fontWeight="700" fill="#FFFFFF">Lembah U</text>
          <text x="440" y="290" fontSize="12" fontWeight="700" fill="#FFFFFF">Meander &amp; Delta</text>
        </svg>
      );

    case 'hidro_siklus_jenis':
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram jenis siklus hidrologi">
          <rect width="640" height="320" fill="#E0F2FE" />
          <rect x="330" y="210" width="310" height="110" fill="#0284C7" />
          <path d="M0 165 L235 165 L330 210 L330 320 L0 320 Z" fill="#65A30D" />
          <g fill="#FFFFFF" stroke="#64748B" strokeWidth="2">
            <ellipse cx="470" cy="84" rx="46" ry="20" />
            <ellipse cx="505" cy="76" rx="34" ry="18" />
            <ellipse cx="170" cy="86" rx="48" ry="20" />
            <ellipse cx="206" cy="78" rx="34" ry="18" />
          </g>
          {/* Evaporation up */}
          <path d="M485 202 L485 112" stroke="#0369A1" strokeWidth="4" strokeDasharray="6 4" />
          {/* Advection left */}
          <path d="M420 82 L255 82" stroke="#EA580C" strokeWidth="5" />
          {/* Rain on land */}
          <g stroke="#0284C7" strokeWidth="3" strokeDasharray="4 4">
            <line x1="165" y1="112" x2="158" y2="160" />
            <line x1="190" y1="112" x2="183" y2="160" />
            <line x1="215" y1="112" x2="208" y2="160" />
          </g>
          {/* River back */}
          <path d="M190 174 Q260 185 330 214" stroke="#0E7490" strokeWidth="7" fill="none" />
          <text x="295" y="66" fontSize="13" fontWeight="700" fill="#9A3412">Angin membawa awan</text>
          <text x="415" y="268" fontSize="14" fontWeight="700" fill="#FFFFFF">Laut</text>
          <text x="38" y="248" fontSize="14" fontWeight="700" fill="#FFFFFF">Daratan (tanpa es/salju)</text>
        </svg>
      );

    case 'hidro_morfologi_laut':
    default:
      return (
        <svg viewBox="0 0 640 320" className="w-full h-full block" role="img" aria-label="Diagram morfologi dasar laut">
          <rect width="640" height="320" fill="#0C4A6E" />
          <rect width="640" height="72" fill="#E0F2FE" />
          <path d="M0 72 L640 72" stroke="#FFFFFF" strokeWidth="3" />
          {/* Seafloor profile with deep trench */}
          <path
            d="M0 55 L110 82 L210 105 L295 190 L420 198 L475 292 L530 198 L640 196 L640 320 L0 320 Z"
            fill="#475569"
          />
          <circle cx="475" cy="282" r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="469" y="287" fontSize="14" fontWeight="800" fill="#FFFFFF">?</text>
          <text x="425" y="245" fontSize="13" fontWeight="700" fill="#FEF08A">&gt;6.000 m</text>
          <text x="24" y="34" fontSize="14" fontWeight="700" fill="#0C4A6E">Penampang dasar samudra (zona subduksi)</text>
        </svg>
      );
  }
};

export const VisualQuizArtwork: React.FC<{ question: VisualQuizQuestion }> = ({ question }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [question.id, question.imageUrl]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#111827]/12 bg-[#EAF2F6] shadow-inner">
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {question.imageUrl && !imgFailed ? (
          <img
            src={question.imageUrl}
            alt={question.imageAlt ?? question.prompt}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : question.visualDiagram ? (
          <VisualDiagramSvg kind={question.visualDiagram} />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#DCEEF8] text-sm font-semibold text-[#0C4A6E] p-4 text-center">
            {question.imageAlt ?? 'Amati pertanyaan dan tentukan jawaban paling tepat.'}
          </div>
        )}
      </div>
      {question.imageCaption ? (
        <div className="border-t border-[#111827]/10 bg-white/90 px-3 py-1.5 text-xs font-medium text-[#4B5563]">
          {question.imageCaption}
        </div>
      ) : null}
    </div>
  );
};

// ============================================================================
// 1. DRAG & DROP KEYWORD-TO-DEFINITION (Wordwall 67116637)
// ============================================================================
const DragMatchGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const pairs = useMemo<DragMatchPair[]>(() => game.dragMatchPairs ?? [], [game.dragMatchPairs]);
  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(pairs.length / perPage));

  const [page, setPage] = useState(0);
  const [placements, setPlacements] = useState<Record<string, string>>({}); // defPairId -> keywordPairId
  const [selectedKeywordId, setSelectedKeywordId] = useState<string | null>(null);
  const [draggingKeywordId, setDraggingKeywordId] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [reviewCache, setReviewCache] = useState<AnswerReviewItem[]>([]);
  const [summary, setSummary] = useState<{ correct: number; wrong: number }>({ correct: 0, wrong: 0 });
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const elapsedMs = useCountUpTimer(!checked);

  const bankKeywords = useMemo<DragMatchPair[]>(() => shuffleArray(pairs), [pairs]);
  const byId = useMemo(() => new Map(pairs.map((p) => [p.id, p])), [pairs]);

  useEffect(() => {
    if (!selectedKeywordId) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedKeywordId(null);
        setLiveAnnouncement('Pilihan kata kunci dibatalkan.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedKeywordId]);

  const placedKeywordIds = useMemo(() => new Set(Object.values(placements)), [placements]);
  const unplacedKeywords = useMemo(
    () => bankKeywords.filter((p) => !placedKeywordIds.has(p.id)),
    [bankKeywords, placedKeywordIds]
  );

  const pagePairs = useMemo(
    () => pairs.slice(page * perPage, (page + 1) * perPage),
    [pairs, page]
  );

  const assignKeywordToSlot = useCallback((keywordId: string, slotPairId: string, slotNum?: number) => {
    if (checked) return;
    const kw = byId.get(keywordId);
    setPlacements((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (v !== keywordId && k !== slotPairId) {
          next[k] = v;
        }
      }
      next[slotPairId] = keywordId;
      return next;
    });
    setSelectedKeywordId(null);
    setDraggingKeywordId(null);
    setDragOverSlotId(null);
    if (kw) {
      setLiveAnnouncement(
        slotNum
          ? `Kata kunci "${kw.keyword}" dipasang pada slot #${slotNum}.`
          : `Kata kunci "${kw.keyword}" berhasil dipasang.`
      );
    }
  }, [checked, byId]);

  const clearSlot = useCallback((slotPairId: string, slotNum?: number) => {
    if (checked) return;
    const placedId = placements[slotPairId];
    const placedKw = placedId ? byId.get(placedId) : undefined;
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[slotPairId];
      return next;
    });
    if (placedKw) {
      setLiveAnnouncement(
        slotNum
          ? `Kata kunci "${placedKw.keyword}" dilepas dari slot #${slotNum}.`
          : `Kata kunci "${placedKw.keyword}" dilepas kembali ke baki.`
      );
    }
  }, [checked, placements, byId]);

  const handleSubmit = () => {
    if (checked) return;
    let correct = 0;
    let wrong = 0;
    const review: AnswerReviewItem[] = pairs.map((p) => {
      const placedId = placements[p.id];
      const placed = placedId ? byId.get(placedId) : undefined;
      const isCorrect = placedId === p.id;
      if (isCorrect) correct += 1;
      else wrong += 1;
      return {
        questionId: p.id,
        prompt: p.definition,
        userAnswer: placed ? placed.keyword : '(Belum terisi)',
        correctAnswer: p.keyword,
        isCorrect,
        explanation: p.explanation,
      };
    });
    setSummary({ correct, wrong });
    setReviewCache(review);
    setChecked(true);
    setLiveAnnouncement(`Jawaban diperiksa: ${correct} benar dan ${wrong} salah dari ${pairs.length} pasangan.`);
  };

  const filledCount = Object.keys(placements).length;
  const allFilled = pairs.length > 0 && filledCount === pairs.length;
  const selectedKeywordObj = selectedKeywordId ? byId.get(selectedKeywordId) : undefined;

  return (
    <div className="space-y-4">
      <div role="status" aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        statusLabel={`Soal ${filledCount}/${pairs.length} terpasang · Hal. ${page + 1}/${totalPages}`}
        progressPct={pairs.length ? (filledCount / pairs.length) * 100 : 0}
        extraRight={
          checked ? (
            <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {summary.correct}/{pairs.length}
            </span>
          ) : undefined
        }
        timerNode={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#111827]/12 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-semibold font-mono-data">
            <Clock className="h-3.5 w-3.5 text-[#4B5563]" />
            {formatElapsedMs(elapsedMs)}
          </span>
        }
        onExit={onExit}
      />

      {/* Instruction + Page Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#111827]/12 bg-white px-4 py-3">
        <p className="text-xs sm:text-sm text-[#374151]">
          <strong>Cara main:</strong> Seret kartu kata kunci ke kotak definisi, atau <strong>ketuk/tekan Enter</strong> pada kartu lalu ketuk slot tujuan.
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#111827]/14 bg-white text-[#111827] disabled:opacity-40 cursor-pointer"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 text-xs font-bold text-[#111827] tabular-nums">
            Halaman {page + 1} dari {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#111827]/14 bg-white text-[#111827] disabled:opacity-40 cursor-pointer"
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Top Keyword Bank Tray */}
      {!checked ? (
        <div className="rounded-2xl border border-[#111827]/12 bg-[#EFECE3] p-3 sm:p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[#4B5563]">
              Baki Kata Kunci ({unplacedKeywords.length} tersisa)
            </span>
            {selectedKeywordObj ? (
              <span className="text-xs font-semibold text-[#C84B31]">
                Terpilih: &ldquo;{selectedKeywordObj.keyword}&rdquo; — ketuk/Enter salah satu slot di bawah!
              </span>
            ) : null}
          </div>
          {unplacedKeywords.length === 0 ? (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              Semua kata kunci sudah terpasang! Kamu bisa memeriksa ulang lalu klik Kirim Jawaban.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {unplacedKeywords.map((item) => {
                const isSelected = selectedKeywordId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    aria-pressed={isSelected}
                    onDragStart={(e) => {
                      setDraggingKeywordId(item.id);
                      e.dataTransfer.setData('text/plain', item.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => {
                      setDraggingKeywordId(null);
                      setDragOverSlotId(null);
                    }}
                    onClick={() => {
                      setSelectedKeywordId((curr) => {
                        const next = curr === item.id ? null : item.id;
                        setLiveAnnouncement(
                          next
                            ? `Kata kunci "${item.keyword}" dipilih. Ketuk atau tekan Enter pada slot tujuan.`
                            : `Pilihan "${item.keyword}" dibatalkan.`
                        );
                        return next;
                      });
                    }}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs sm:text-sm font-bold shadow-sm transition cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'scale-[1.03] bg-[#FFFBEB] text-[#111827] shadow-md ring-2 ring-offset-1'
                        : 'border-[#111827]/16 bg-white text-[#111827] hover:border-[#111827]/40'
                    }`}
                    style={isSelected ? { borderColor: game.accentColor } : undefined}
                  >
                    <GripVertical className="h-3.5 w-3.5 opacity-50 shrink-0" />
                    <span>{item.keyword}</span>
                    {isSelected ? (
                      <span
                        className="rounded-md px-1.5 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: game.accentColor }}
                      >
                        Terpilih
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Definition Rows with Drop Zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {pagePairs.map((pair, idx) => {
          const placedId = placements[pair.id];
          const placedPair = placedId ? byId.get(placedId) : undefined;
          const isOver = dragOverSlotId === pair.id;
          const isCorrect = checked && placedId === pair.id;
          const isWrong = checked && placedId !== pair.id;
          const displayNum = page * perPage + idx + 1;

          return (
            <div
              key={pair.id}
              className={`flex flex-col sm:flex-row sm:items-stretch gap-2.5 rounded-2xl border-2 p-3 transition ${
                isCorrect
                  ? 'border-emerald-400 bg-emerald-50/70'
                  : isWrong
                  ? 'border-rose-300 bg-rose-50/70'
                  : 'border-[#111827]/12 bg-white'
              }`}
            >
              {/* Drop Zone Slot */}
              <div
                onDragOver={(e) => {
                  if (checked) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragOverSlotId(pair.id);
                }}
                onDragLeave={() => {
                  setDragOverSlotId((curr) => (curr === pair.id ? null : curr));
                }}
                onDrop={(e) => {
                  if (checked) return;
                  e.preventDefault();
                  const kwId = e.dataTransfer.getData('text/plain') || draggingKeywordId;
                  if (kwId) assignKeywordToSlot(kwId, pair.id, displayNum);
                }}
                onClick={() => {
                  if (checked) return;
                  if (selectedKeywordId) {
                    assignKeywordToSlot(selectedKeywordId, pair.id, displayNum);
                  } else if (placedPair) {
                    clearSlot(pair.id, displayNum);
                  }
                }}
                role="button"
                tabIndex={checked ? -1 : 0}
                aria-label={
                  placedPair
                    ? `Slot #${displayNum} berisi ${placedPair.keyword}. ${checked ? '' : 'Tekan Enter untuk melepas.'}`
                    : selectedKeywordObj
                    ? `Slot #${displayNum} kosong. Tekan Enter untuk memasang ${selectedKeywordObj.keyword}.`
                    : `Slot #${displayNum} kosong untuk definisi nomor ${displayNum}.`
                }
                onKeyDown={(e) => {
                  if (checked) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (selectedKeywordId) assignKeywordToSlot(selectedKeywordId, pair.id, displayNum);
                    else if (placedPair) clearSlot(pair.id, displayNum);
                  }
                }}
                className={`flex min-h-[56px] sm:w-[180px] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed px-2.5 py-2 text-center transition ${
                  checked ? 'cursor-default' : 'cursor-pointer'
                } ${
                  isOver
                    ? 'border-[#0B6FA4] bg-[#EDF6FC]'
                    : placedPair
                    ? isCorrect
                      ? 'border-solid border-emerald-500 bg-emerald-100 text-emerald-950'
                      : isWrong
                      ? 'border-solid border-rose-400 bg-rose-100 text-rose-950'
                      : 'border-solid border-[#111827]/25 bg-[#F7F8FA] text-[#111827]'
                    : selectedKeywordId
                    ? 'border-[#C84B31] bg-[#FDF1EE]/70 text-[#8D3B2C]'
                    : 'border-[#111827]/25 bg-[#F9F9F6] text-[#6B7280]'
                }`}
              >
                {placedPair ? (
                  <>
                    <span
                      draggable={!checked}
                      onDragStart={(e) => {
                        setDraggingKeywordId(placedPair.id);
                        e.dataTransfer.setData('text/plain', placedPair.id);
                      }}
                      className="text-xs sm:text-sm font-bold leading-tight"
                    >
                      {placedPair.keyword}
                    </span>
                    {!checked ? (
                      <span className="mt-0.5 text-xs font-medium text-[#6B7280]">
                        Ketuk untuk lepas
                      </span>
                    ) : isWrong ? (
                      <span className="mt-1 text-xs font-bold text-emerald-800">
                        Benar: {pair.keyword}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-xs font-semibold">
                    {selectedKeywordId ? 'Taruh di sini' : `Slot #${displayNum}`}
                  </span>
                )}
              </div>

              {/* Definition Text */}
              <div className="min-w-0 flex-1 flex flex-col justify-center">
                <p className="text-xs sm:text-sm text-[#111827] leading-snug">
                  <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#F1F3F6] text-xs font-bold text-[#4B5563] tabular-nums">
                    {displayNum}
                  </span>
                  {pair.definition}
                </p>
                {checked ? (
                  <p className="mt-1 text-xs text-[#374151]">{pair.explanation}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Submit / Complete */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111827]/12 bg-white px-4 py-3">
        {!checked ? (
          <>
            <button
              type="button"
              onClick={() => setPlacements({})}
              disabled={filledCount === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-[#F7F8FA] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#4B5563] disabled:opacity-45 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allFilled}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {allFilled
                  ? 'Kirim Jawaban'
                  : `Lengkapi ${pairs.length - filledCount} slot lagi`}
              </span>
            </button>
          </>
        ) : (
          <>
            <div className="text-sm font-bold text-[#111827]">
              Skor Drag &amp; Drop:{' '}
              <span className="text-emerald-700">{summary.correct} benar</span> ·{' '}
              <span className="text-rose-700">{summary.wrong} salah</span>
            </div>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  correctCount: summary.correct,
                  wrongCount: summary.wrong,
                  elapsedMs,
                  answersReview: reviewCache,
                })
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>Lihat Hasil &amp; Pembahasan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. INTERACTIVE CROSSWORD / TTS (Wordwall 56244814)
// ============================================================================
interface GridCellMeta {
  row: number;
  col: number;
  numbers: number[];
  entryIds: string[];
  answerLetter: string;
}

const CrosswordGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const config = game.crossword;
  const entries = useMemo<CrosswordEntry[]>(() => config?.entries ?? [], [config?.entries]);
  const rows = config?.rows ?? 14;
  const cols = config?.cols ?? 16;
  const initialSec = config?.timeLimitSec ?? 900;

  const [letters, setLetters] = useState<Record<string, string>>({}); // "r,c" -> "A"
  const [selectedEntryId, setSelectedEntryId] = useState<string>(() => entries[0]?.id ?? '');
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [showKeyboard, setShowKeyboard] = useState<boolean>(true);
  const [remainingSec, setRemainingSec] = useState<number>(initialSec);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const startedAtRef = useRef<number>(Date.now());

  const cellKey = (r: number, c: number) => `${r},${c}`;

  const cellMap = useMemo(() => {
    const map = new Map<string, GridCellMeta>();
    for (const entry of entries) {
      const dr = entry.direction === 'down' ? 1 : 0;
      const dc = entry.direction === 'across' ? 1 : 0;
      for (let i = 0; i < entry.answer.length; i += 1) {
        const r = entry.row + dr * i;
        const c = entry.col + dc * i;
        const k = cellKey(r, c);
        const existing = map.get(k);
        if (existing) {
          existing.entryIds.push(entry.id);
          if (i === 0 && !existing.numbers.includes(entry.number)) {
            existing.numbers.push(entry.number);
          }
        } else {
          map.set(k, {
            row: r,
            col: c,
            numbers: i === 0 ? [entry.number] : [],
            entryIds: [entry.id],
            answerLetter: entry.answer[i].toUpperCase(),
          });
        }
      }
    }
    return map;
  }, [entries]);

  const entryMap = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);
  const selectedEntry = entryMap.get(selectedEntryId) ?? entries[0];

  const getWordValue = useCallback(
    (entry: CrosswordEntry): string => {
      const dr = entry.direction === 'down' ? 1 : 0;
      const dc = entry.direction === 'across' ? 1 : 0;
      let out = '';
      for (let i = 0; i < entry.answer.length; i += 1) {
        out += letters[cellKey(entry.row + dr * i, entry.col + dc * i)] ?? '';
      }
      return out;
    },
    [letters]
  );

  const isEntryFilled = useCallback(
    (entry: CrosswordEntry): boolean => getWordValue(entry).length === entry.answer.length,
    [getWordValue]
  );

  const filledWordsCount = useMemo(
    () => entries.filter((e) => isEntryFilled(e)).length,
    [entries, isEntryFilled]
  );

  const activeCellCoords = useMemo(() => {
    if (!selectedEntry) return null;
    const dr = selectedEntry.direction === 'down' ? 1 : 0;
    const dc = selectedEntry.direction === 'across' ? 1 : 0;
    const safeIdx = Math.max(0, Math.min(selectedEntry.answer.length - 1, cursorIndex));
    return {
      row: selectedEntry.row + dr * safeIdx,
      col: selectedEntry.col + dc * safeIdx,
    };
  }, [selectedEntry, cursorIndex]);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    let correct = 0;
    let wrong = 0;
    const review: AnswerReviewItem[] = entries.map((entry) => {
      const dr = entry.direction === 'down' ? 1 : 0;
      const dc = entry.direction === 'across' ? 1 : 0;
      let raw = '';
      for (let i = 0; i < entry.answer.length; i += 1) {
        raw += letters[cellKey(entry.row + dr * i, entry.col + dc * i)] ?? '_';
      }
      const cleaned = raw.replace(/_/g, '');
      const isCorrect = raw.toUpperCase() === entry.answer.toUpperCase();
      if (isCorrect) correct += 1;
      else wrong += 1;
      return {
        questionId: entry.id,
        prompt: `#${entry.number} ${entry.direction === 'across' ? 'Mendatar' : 'Menurun'}: ${entry.clue}`,
        userAnswer: cleaned.length > 0 ? raw : '(Kosong)',
        correctAnswer: entry.answer.toUpperCase(),
        isCorrect,
        explanation: entry.explanation,
      };
    });
    const elapsedMs = Date.now() - startedAtRef.current;
    onComplete({
      correctCount: correct,
      wrongCount: wrong,
      elapsedMs,
      answersReview: review,
    });
  }, [submitted, entries, letters, onComplete]);

  // Countdown timer
  useEffect(() => {
    if (submitted) return undefined;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted]);

  useEffect(() => {
    if (remainingSec === 0 && !submitted) {
      handleSubmit();
    }
  }, [remainingSec, submitted, handleSubmit]);

  const inputLetter = useCallback(
    (char: string) => {
      if (!selectedEntry || submitted) return;
      const upper = char.toUpperCase();
      if (!/^[A-Z]$/.test(upper)) return;
      const dr = selectedEntry.direction === 'down' ? 1 : 0;
      const dc = selectedEntry.direction === 'across' ? 1 : 0;
      const idx = Math.max(0, Math.min(selectedEntry.answer.length - 1, cursorIndex));
      const r = selectedEntry.row + dr * idx;
      const c = selectedEntry.col + dc * idx;
      setLetters((prev) => ({ ...prev, [cellKey(r, c)]: upper }));
      if (idx + 1 < selectedEntry.answer.length) {
        setCursorIndex(idx + 1);
      }
    },
    [selectedEntry, submitted, cursorIndex]
  );

  const handleBackspace = useCallback(() => {
    if (!selectedEntry || submitted) return;
    const dr = selectedEntry.direction === 'down' ? 1 : 0;
    const dc = selectedEntry.direction === 'across' ? 1 : 0;
    const idx = Math.max(0, Math.min(selectedEntry.answer.length - 1, cursorIndex));
    const curKey = cellKey(selectedEntry.row + dr * idx, selectedEntry.col + dc * idx);
    if (letters[curKey]) {
      setLetters((prev) => {
        const next = { ...prev };
        delete next[curKey];
        return next;
      });
      return;
    }
    if (idx > 0) {
      const prevIdx = idx - 1;
      const prevKey = cellKey(selectedEntry.row + dr * prevIdx, selectedEntry.col + dc * prevIdx);
      setLetters((prev) => {
        const next = { ...prev };
        delete next[prevKey];
        return next;
      });
      setCursorIndex(prevIdx);
    }
  }, [selectedEntry, submitted, cursorIndex, letters]);

  // Physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submitted || !selectedEntry) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        inputLetter(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setCursorIndex((i) => Math.min(selectedEntry.answer.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCursorIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submitted, selectedEntry, inputLetter, handleBackspace]);

  const handleCellClick = (meta: GridCellMeta) => {
    if (submitted) return;
    let targetId = meta.entryIds[0];
    if (meta.entryIds.length > 1) {
      const currentIdx = meta.entryIds.indexOf(selectedEntryId);
      targetId = currentIdx >= 0 ? meta.entryIds[(currentIdx + 1) % meta.entryIds.length] : meta.entryIds[0];
    }
    const target = entryMap.get(targetId);
    if (!target) return;
    setSelectedEntryId(target.id);
    const offset =
      target.direction === 'across' ? meta.col - target.col : meta.row - target.row;
    setCursorIndex(Math.max(0, Math.min(target.answer.length - 1, offset)));
  };

  const selectEntry = (entry: CrosswordEntry) => {
    setSelectedEntryId(entry.id);
    const dr = entry.direction === 'down' ? 1 : 0;
    const dc = entry.direction === 'across' ? 1 : 0;
    let firstEmpty = 0;
    for (let i = 0; i < entry.answer.length; i += 1) {
      if (!letters[cellKey(entry.row + dr * i, entry.col + dc * i)]) {
        firstEmpty = i;
        break;
      }
    }
    setCursorIndex(firstEmpty);
  };

  const acrossEntries = useMemo(
    () => entries.filter((e) => e.direction === 'across').sort((a, b) => a.number - b.number),
    [entries]
  );
  const downEntries = useMemo(
    () => entries.filter((e) => e.direction === 'down').sort((a, b) => a.number - b.number),
    [entries]
  );

  if (!config || entries.length === 0) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Data teka-teki silang belum tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        statusLabel={`Soal ${filledWordsCount}/${entries.length} kata terisi`}
        progressPct={(filledWordsCount / entries.length) * 100}
        timerNode={
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold font-mono-data ${
              remainingSec <= 60
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-[#111827]/12 bg-[#F7F8FA] text-[#111827]'
            }`}
          >
            {remainingSec <= 60 ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {formatCountdown(remainingSec)}
          </span>
        }
        onExit={onExit}
      />

      {/* Focused Word Entry Strip (Ala Wordwall "Ketik Huruf") */}
      {selectedEntry ? (
        <div className="rounded-2xl border-2 bg-white p-4 shadow-sm space-y-3" style={{ borderColor: game.accentColor }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: game.accentColor }}
              >
                #{selectedEntry.number} · {selectedEntry.direction === 'across' ? 'Mendatar' : 'Menurun'}
              </span>
              <span className="text-xs font-semibold text-[#6B7280]">
                ({selectedEntry.answer.length} huruf)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowKeyboard((k) => !k)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#374151] cursor-pointer"
            >
              <Keyboard className="h-4 w-4" />
              {showKeyboard ? 'Sembunyikan Keyboard' : 'Tampilkan Keyboard'}
            </button>
          </div>

          <p className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
            {selectedEntry.clue}
          </p>

          {/* Zoomed Letter Boxes */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: selectedEntry.answer.length }).map((_, idx) => {
              const dr = selectedEntry.direction === 'down' ? 1 : 0;
              const dc = selectedEntry.direction === 'across' ? 1 : 0;
              const ch = letters[cellKey(selectedEntry.row + dr * idx, selectedEntry.col + dc * idx)] ?? '';
              const isActive = cursorIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCursorIndex(idx)}
                  className={`flex h-10 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-lg border-2 text-base font-extrabold uppercase transition cursor-pointer ${
                    isActive
                      ? 'border-[#0B6FA4] bg-[#EDF6FC] text-[#0B4364] ring-2 ring-[#0B6FA4]/25'
                      : ch
                      ? 'border-[#111827]/25 bg-white text-[#111827]'
                      : 'border-[#111827]/15 bg-[#F7F8FA] text-[#9A9185]'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>

          {/* Virtual On-Screen Keyboard */}
          {showKeyboard ? (
            <div className="space-y-1.5 pt-1 select-none">
              {QWERTY_ROWS.map((rowKeys, rIdx) => (
                <div key={rIdx} className="flex justify-center gap-1">
                  {rowKeys.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => inputLetter(k)}
                      className="flex h-9 min-w-[26px] flex-1 max-w-[40px] items-center justify-center rounded-lg border border-[#111827]/15 bg-[#F7F8FA] text-xs font-bold text-[#111827] active:scale-95 hover:bg-[#E7EAE2] cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                  {rIdx === 2 ? (
                    <button
                      type="button"
                      onClick={handleBackspace}
                      className="flex h-9 px-2.5 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 active:scale-95 cursor-pointer"
                      aria-label="Hapus huruf"
                    >
                      <Delete className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Main Split: Crossword Grid + Clue List */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        {/* Scrollable Proportional Grid */}
        <div className="rounded-2xl border border-[#111827]/12 bg-white p-3 sm:p-4 overflow-x-auto">
          <div
            className="mx-auto grid gap-[2px]"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(24px, 30px))`,
              width: 'max-content',
            }}
          >
            {Array.from({ length: rows * cols }).map((_, idx) => {
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              const meta = cellMap.get(cellKey(r, c));
              if (!meta) {
                return <div key={idx} className="h-[24px] w-[24px] sm:h-[30px] sm:w-[30px]" />;
              }
              const isSelectedWord = selectedEntry ? meta.entryIds.includes(selectedEntry.id) : false;
              const isActiveCell = activeCellCoords?.row === r && activeCellCoords?.col === c;
              const ch = letters[cellKey(r, c)] ?? '';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCellClick(meta)}
                  className={`relative flex h-[28px] w-[28px] sm:h-[32px] sm:w-[32px] items-center justify-center rounded-[4px] border text-xs font-extrabold uppercase transition cursor-pointer ${
                    isActiveCell
                      ? 'border-[#0B6FA4] bg-[#0B6FA4] text-white z-10'
                      : isSelectedWord
                      ? 'border-[#0B6FA4]/60 bg-[#EDF6FC] text-[#0B4364]'
                      : 'border-[#111827]/30 bg-white text-[#111827] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {meta.numbers.length > 0 ? (
                    <span
                      className={`absolute left-[2px] top-[1px] text-[7px] sm:text-[8px] font-bold leading-none ${
                        isActiveCell ? 'text-white/90' : 'text-[#6B7280]'
                      }`}
                    >
                      {meta.numbers[0]}
                    </span>
                  ) : null}
                  <span>{ch}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clickable Clues List */}
        <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 space-y-4">
          {[
            { title: 'Mendatar', items: acrossEntries },
            { title: 'Menurun', items: downEntries },
          ].map((group) => (
            <div key={group.title} className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                {group.title}
              </h4>
              <div className="space-y-1">
                {group.items.map((entry) => {
                  const isSel = selectedEntry?.id === entry.id;
                  const filled = isEntryFilled(entry);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => selectEntry(entry)}
                      className={`w-full rounded-xl border px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                        isSel
                          ? 'bg-[#EDF6FC] font-semibold text-[#0B4364]'
                          : filled
                          ? 'border-emerald-200 bg-emerald-50/60 text-[#111827]'
                          : 'border-[#111827]/10 bg-[#F9F9F6] text-[#374151] hover:bg-[#F0EFE9]'
                      }`}
                      style={isSel ? { borderColor: '#0B6FA4' } : undefined}
                    >
                      <span className="font-bold mr-1">#{entry.number}</span>
                      <span>{entry.clue}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111827]/12 bg-white px-4 py-3">
        <span className="text-xs text-[#4B5563]">
          {filledWordsCount} dari {entries.length} kata lengkap terisi.
        </span>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitted}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer disabled:opacity-50"
          style={{ backgroundColor: game.accentColor }}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Kirim &amp; Periksa TTS</span>
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 3. GAMESHOW VISUAL QUIZ WITH LIFELINES (Wordwall 87457267)
// ============================================================================
const GameshowVisualGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const questions = useMemo<VisualQuizQuestion[]>(
    () => game.visualQuestions ?? [],
    [game.visualQuestions]
  );
  const baseLimit = game.timePerQuestionSec ?? 40;

  const [idx, setIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(baseLimit);
  const [scorePoints, setScorePoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);
  const [answeredState, setAnsweredState] = useState<{
    pickedOrigIndex: number;
    isCorrect: boolean;
    earned: number;
  } | null>(null);

  // 3 single-use lifelines
  const [used5050, setUsed5050] = useState(false);
  const [usedDouble, setUsedDouble] = useState(false);
  const [usedExtraTime, setUsedExtraTime] = useState(false);
  const [doubleActiveThisQ, setDoubleActiveThisQ] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]); // originalIndex

  const startedAtRef = useRef<number>(Date.now());
  const q = questions[idx];

  const shuffledOpts = useMemo<ShuffledOption[]>(
    () => (q ? shuffleOptions(q.options) : []),
    [q]
  );

  // Per-question countdown
  useEffect(() => {
    if (!q || answeredState) return undefined;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [q, answeredState]);

  const handleSelectOption = useCallback(
    (origIndex: number, timedOut = false) => {
      if (!q || answeredState) return;
      const isCorrect = !timedOut && origIndex === q.correctIndex;
      const speedBonus = Math.round(remainingSec * 1.5);
      const rawEarned = isCorrect ? (100 + speedBonus) * (doubleActiveThisQ ? 2 : 1) : 0;

      const userAnswer = timedOut
        ? '(Waktu habis)'
        : q.options[origIndex] ?? '(Tidak terjawab)';

      setAnsweredState({ pickedOrigIndex: origIndex, isCorrect, earned: rawEarned });
      setScorePoints((s) => s + rawEarned);
      setCorrectCount((c) => c + (isCorrect ? 1 : 0));
      setWrongCount((w) => w + (isCorrect ? 0 : 1));
      setReview((prev) => [
        ...prev,
        {
          questionId: q.id,
          prompt: q.prompt,
          userAnswer,
          correctAnswer: q.options[q.correctIndex] ?? '',
          isCorrect,
          explanation: q.explanation,
        },
      ]);
    },
    [q, answeredState, remainingSec, doubleActiveThisQ]
  );

  useEffect(() => {
    if (remainingSec === 0 && !answeredState && q) {
      handleSelectOption(-1, true);
    }
  }, [remainingSec, answeredState, q, handleSelectOption]);

  const handleLifeline5050 = () => {
    if (!q || used5050 || answeredState) return;
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter((i) => i !== q.correctIndex);
    const removeTwo = shuffleArray(wrongIndices).slice(0, 2);
    setHiddenOptions(removeTwo);
    setUsed5050(true);
  };

  const handleLifelineDouble = () => {
    if (usedDouble || answeredState) return;
    setDoubleActiveThisQ(true);
    setUsedDouble(true);
  };

  const handleLifelineTime = () => {
    if (usedExtraTime || answeredState) return;
    setRemainingSec((s) => s + 15);
    setUsedExtraTime(true);
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs: Date.now() - startedAtRef.current,
        answersReview: review,
      });
      return;
    }
    setIdx((i) => i + 1);
    setRemainingSec(baseLimit);
    setAnsweredState(null);
    setHiddenOptions([]);
    setDoubleActiveThisQ(false);
  };

  if (!q) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Soal gameshow visual belum tersedia.
      </div>
    );
  }

  const timePct = Math.min(100, (remainingSec / Math.max(baseLimit, 40)) * 100);

  return (
    <div className="space-y-4">
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        dark
        statusLabel={`Soal ${idx + 1}/${questions.length}`}
        progressPct={((idx + (answeredState ? 1 : 0)) / questions.length) * 100}
        extraRight={
          <span className="inline-flex items-center gap-1 rounded-xl bg-amber-400/20 border border-amber-300/40 px-2.5 py-1.5 text-xs font-extrabold text-amber-200 tabular-nums">
            <Sparkles className="h-3.5 w-3.5" />
            {scorePoints} pts
          </span>
        }
        timerNode={
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold font-mono-data ${
              remainingSec <= 10
                ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                : 'border-sky-300/40 bg-sky-500/20 text-sky-100'
            }`}
          >
            {remainingSec <= 10 ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {formatCountdown(remainingSec)}
          </span>
        }
        onExit={onExit}
      />

      {/* Gameshow Stage */}
      <div className="rounded-2xl border border-[#1E3A5F] bg-[#0B1D35] p-4 sm:p-5 text-white shadow-lg space-y-4">
        {/* Depleting Time Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              remainingSec <= 10 ? 'bg-rose-400' : 'bg-amber-400'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>

        {/* Question Prompt */}
        <h3 className="text-base sm:text-xl font-bold leading-snug text-white">
          {q.prompt}
        </h3>

        {/* Main Grid: Image left, 2x2 Options + Lifelines right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-4 items-start">
          <VisualQuizArtwork question={q} />

          <div className="space-y-3">
            {/* 3 Lifelines */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleLifeline5050}
                disabled={used5050 || Boolean(answeredState)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-fuchsia-300/50 bg-fuchsia-600/80 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-fuchsia-500 disabled:opacity-35 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5" />
                50:50
              </button>
              <button
                type="button"
                onClick={handleLifelineDouble}
                disabled={usedDouble || Boolean(answeredState)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-35 ${
                  doubleActiveThisQ
                    ? 'border-amber-200 bg-amber-500 ring-2 ring-amber-300/70'
                    : 'border-amber-300/50 bg-amber-600/85 hover:bg-amber-500'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Skor ×2
              </button>
              <button
                type="button"
                onClick={handleLifelineTime}
                disabled={usedExtraTime || Boolean(answeredState)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-300/50 bg-cyan-600/85 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-cyan-500 disabled:opacity-35 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5" />
                +15 Detik
              </button>
            </div>

            {/* 2x2 Answer Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {shuffledOpts.map((opt, displayIdx) => {
                const isHidden = hiddenOptions.includes(opt.originalIndex);
                const isCorrectOpt = opt.originalIndex === q.correctIndex;
                const isPicked = answeredState?.pickedOrigIndex === opt.originalIndex;
                const letter = String.fromCharCode(65 + displayIdx);

                let styleCls =
                  'border-amber-300/60 bg-[#132E52] text-white hover:bg-[#1B3F6E] hover:border-amber-200';
                if (answeredState) {
                  if (isCorrectOpt) styleCls = 'border-emerald-300 bg-emerald-600 text-white';
                  else if (isPicked) styleCls = 'border-rose-300 bg-rose-600 text-white';
                  else styleCls = 'border-white/15 bg-white/5 text-slate-300 opacity-70';
                }

                return (
                  <button
                    key={opt.originalIndex}
                    type="button"
                    disabled={Boolean(answeredState) || isHidden}
                    onClick={() => handleSelectOption(opt.originalIndex)}
                    className={`flex min-h-[60px] items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer disabled:cursor-default ${
                      isHidden ? 'opacity-20 line-through pointer-events-none' : styleCls
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-xs font-extrabold text-[#0B1D35]">
                      {letter}
                    </span>
                    <span className="leading-snug">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback & Next */}
            {answeredState ? (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-xl border p-3.5 space-y-2.5 ${
                  answeredState.isCorrect
                    ? 'border-emerald-300/60 bg-emerald-950/60 text-emerald-50'
                    : 'border-rose-300/60 bg-rose-950/60 text-rose-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                    {answeredState.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                        Benar! +{answeredState.earned} poin
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-300" />
                        {answeredState.pickedOrigIndex === -1 ? 'Waktu habis!' : 'Kurang tepat.'}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-[#0B1D35] hover:bg-amber-300 cursor-pointer"
                  >
                    <span>{idx + 1 >= questions.length ? 'Lihat Hasil' : 'Soal Berikutnya'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{q.explanation}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. DIAGRAM DRAG-PIN LABELLING (Wordwall 68365359)
// ============================================================================
const HydroRoundSvg: React.FC<{ kind: 'hydro_cycle_surface' | 'hydro_aquifer_ocean' }> = ({ kind }) => {
  if (kind === 'hydro_cycle_surface') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full block select-none" role="img" aria-label="Diagram siklus air permukaan dan atmosfer">
        <defs>
          <linearGradient id="ddpSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CBE8F7" />
            <stop offset="100%" stopColor="#F0F9FF" />
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#ddpSky)" />
        {/* Sun */}
        <circle cx="675" cy="78" r="38" fill="#FBBF24" />
        {/* Ocean right */}
        <rect x="440" y="305" width="360" height="195" fill="#0284C7" />
        <path d="M440 305 Q490 295 540 305 T640 305 T740 305 T800 305" fill="none" stroke="#E0F2FE" strokeWidth="4" />
        {/* Land + Mountains left */}
        <path d="M0 195 L130 130 L265 215 L370 250 L440 305 L440 500 L0 500 Z" fill="#8D6E63" />
        <path d="M0 195 L130 130 L265 215 L370 250 L440 305 L440 326 L360 272 L255 240 L125 162 L0 218 Z" fill="#4D7C0F" />
        {/* Forest trees */}
        <g fill="#15803D">
          <circle cx="150" cy="260" r="24" />
          <circle cx="185" cy="252" r="28" />
          <circle cx="220" cy="268" r="22" />
        </g>
        <g fill="#713F12">
          <rect x="147" y="275" width="6" height="22" />
          <rect x="182" y="272" width="6" height="26" />
          <rect x="217" y="280" width="6" height="20" />
        </g>
        {/* Clouds */}
        <g fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2">
          <ellipse cx="545" cy="112" rx="68" ry="28" />
          <ellipse cx="585" cy="98" rx="46" ry="24" />
          <ellipse cx="215" cy="108" rx="76" ry="30" />
          <ellipse cx="255" cy="92" rx="48" ry="22" />
        </g>
        {/* Upward arrows from ocean & trees (no text!) */}
        <g stroke="#0369A1" strokeWidth="4" strokeDasharray="7 5" fill="none">
          <line x1="600" y1="295" x2="600" y2="155" />
          <line x1="640" y1="295" x2="640" y2="155" />
        </g>
        <g stroke="#16A34A" strokeWidth="3.5" strokeDasharray="6 4" fill="none">
          <line x1="175" y1="226" x2="175" y2="155" />
        </g>
        {/* Horizontal cloud movement arrow */}
        <path d="M465 106 L310 106" stroke="#EA580C" strokeWidth="5" />
        {/* Rain lines */}
        <g stroke="#0284C7" strokeWidth="3.5" strokeDasharray="5 5">
          <line x1="190" y1="142" x2="178" y2="215" />
          <line x1="215" y1="142" x2="203" y2="215" />
          <line x1="240" y1="142" x2="228" y2="205" />
        </g>
        {/* River */}
        <path d="M265 232 Q340 262 440 315" stroke="#0EA5E9" strokeWidth="10" fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 800 500" className="w-full h-full block select-none" role="img" aria-label="Diagram limpasan, akuifer, dan zona laut">
      <rect width="800" height="500" fill="#E0F2FE" />
      <path d="M355 162 L800 162 L800 500 L355 500 Z" fill="#0E7490" />
      <path d="M355 310 L800 310 L800 500 L355 500 Z" fill="#082F49" />
      <path d="M0 112 L240 112 L355 162 L415 245 L520 265 L615 390 L725 435 L800 448 L800 500 L0 500 Z" fill="#92704D" />
      {/* Topsoil */}
      <path d="M0 112 L240 112 L355 162 L348 176 L236 142 L0 142 Z" fill="#65A30D" />
      {/* Runoff stream */}
      <path d="M210 118 L345 162" stroke="#38BDF8" strokeWidth="8" />
      {/* Phreatic aquifer */}
      <path d="M0 190 L342 190 L352 252 L0 252 Z" fill="#38BDF8" opacity="0.82" />
      {/* Clay */}
      <path d="M0 252 L352 252 L378 318 L0 318 Z" fill="#52525B" />
      {/* Artesian */}
      <path d="M0 318 L378 318 L410 412 L0 412 Z" fill="#0284C7" opacity="0.86" />
      <path d="M0 412 L410 412 L500 500 L0 500 Z" fill="#334155" />
      {/* Infiltration arrow */}
      <path d="M128 118 L128 182" stroke="#16A34A" strokeWidth="4" strokeDasharray="6 4" />
      <g fill="#FB7185" opacity="0.88">
        <circle cx="430" cy="242" r="7" />
        <circle cx="445" cy="248" r="6" />
        <circle cx="462" cy="252" r="8" />
      </g>
    </svg>
  );
};

const DiagramDragPinGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const rounds = useMemo(() => game.diagramDragRounds ?? [], [game.diagramDragRounds]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [placements, setPlacements] = useState<Record<string, string>>({}); // socketId -> cardItemId
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [roundChecked, setRoundChecked] = useState(false);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);
  const [reviewAll, setReviewAll] = useState<AnswerReviewItem[]>([]);
  const [pinAnnouncement, setPinAnnouncement] = useState<string>('');
  const elapsedMs = useCountUpTimer(!(roundChecked && roundIdx + 1 >= rounds.length));

  const round = rounds[roundIdx];
  const cards = useMemo<DiagramDragPinItem[]>(
    () => (round ? shuffleArray(round.items) : []),
    [round]
  );

  useEffect(() => {
    if (!selectedCardId) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCardId(null);
        setPinAnnouncement('Pilihan pin dibatalkan.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCardId]);

  const assignCardToSocket = (cardId: string, socketId: string, socketNum?: number) => {
    if (roundChecked) return;
    const cardNum = cards.findIndex((c) => c.id === cardId) + 1;
    setPlacements((prev) => {
      const next: Record<string, string> = {};
      for (const [sock, cId] of Object.entries(prev)) {
        if (sock !== socketId && cId !== cardId) {
          next[sock] = cId;
        }
      }
      next[socketId] = cardId;
      return next;
    });
    setSelectedCardId(null);
    setDraggingCardId(null);
    setPinAnnouncement(
      socketNum
        ? `Pin #${cardNum} dipasang pada soket target #${socketNum}.`
        : `Pin #${cardNum} berhasil dipasang.`
    );
  };

  const handleCheckRound = () => {
    if (!round || roundChecked) return;
    const itemById = new Map(round.items.map((it) => [it.id, it]));
    let rCorrect = 0;
    let rWrong = 0;
    const rReview: AnswerReviewItem[] = round.items.map((socketItem) => {
      const placedCardId = placements[socketItem.id];
      const placedCard = placedCardId ? itemById.get(placedCardId) : undefined;
      const isCorrect = placedCardId === socketItem.id;
      if (isCorrect) rCorrect += 1;
      else rWrong += 1;
      return {
        questionId: socketItem.id,
        prompt: `${round.title} — ${socketItem.clue}`,
        userAnswer: placedCard ? placedCard.label : '(Belum terpasang)',
        correctAnswer: socketItem.label,
        isCorrect,
        explanation: socketItem.explanation,
      };
    });
    setTotalCorrect((c) => c + rCorrect);
    setTotalWrong((w) => w + rWrong);
    setReviewAll((prev) => [...prev, ...rReview]);
    setRoundChecked(true);
    setPinAnnouncement(`Ronde ${roundIdx + 1} diperiksa: ${rCorrect} benar dan ${rWrong} salah.`);
  };

  const handleAdvance = () => {
    if (roundIdx + 1 >= rounds.length) {
      onComplete({
        correctCount: totalCorrect,
        wrongCount: totalWrong,
        elapsedMs,
        answersReview: reviewAll,
      });
      return;
    }
    setRoundIdx((r) => r + 1);
    setPlacements({});
    setSelectedCardId(null);
    setDraggingCardId(null);
    setRoundChecked(false);
  };

  if (!round) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Data diagram berlabel belum tersedia.
      </div>
    );
  }

  const itemById = new Map(round.items.map((it) => [it.id, it]));
  const placedCount = Object.keys(placements).length;
  const allPlaced = placedCount === round.items.length;

  return (
    <div className="space-y-4">
      <div role="status" aria-live="polite" className="sr-only">
        {pinAnnouncement}
      </div>
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        statusLabel={`Soal ${placedCount}/${round.items.length} pin · Ronde ${roundIdx + 1}/${rounds.length}`}
        progressPct={((roundIdx * 5 + placedCount) / Math.max(1, rounds.length * 5)) * 100}
        extraRight={
          roundChecked ? (
            <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {totalCorrect} benar
            </span>
          ) : undefined
        }
        timerNode={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#111827]/12 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-semibold font-mono-data">
            <Clock className="h-3.5 w-3.5 text-[#4B5563]" />
            {formatElapsedMs(elapsedMs)}
          </span>
        }
        onExit={onExit}
      />

      <div className="rounded-2xl border border-[#111827]/12 bg-white px-4 py-3">
        <h3 className="text-base font-bold text-[#111827]">{round.title}</h3>
        <p className="text-xs sm:text-sm text-[#4B5563] mt-0.5">
          Seret kartu pin ke diagram, atau <strong>ketuk/tekan Enter</strong> pada kartu lalu ketuk soket bundar di diagram.
        </p>
      </div>

      {/* Central Diagram with Draggable Target Sockets */}
      <div className="relative mx-auto w-full max-w-[820px] aspect-[16/10] overflow-hidden rounded-2xl border-2 border-[#111827]/15 bg-[#E0F2FE] shadow-sm">
        <HydroRoundSvg kind={round.diagramKind} />

        {round.items.map((socketItem, sIdx) => {
          const placedCardId = placements[socketItem.id];
          const placedCard = placedCardId ? itemById.get(placedCardId) : undefined;
          const isCorrect = roundChecked && placedCardId === socketItem.id;
          const isWrong = roundChecked && placedCardId !== socketItem.id;
          const placedNum = placedCard ? cards.findIndex((c) => c.id === placedCard.id) + 1 : 0;

          return (
            <button
              key={socketItem.id}
              type="button"
              onDragOver={(e) => {
                if (roundChecked) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(e) => {
                if (roundChecked) return;
                e.preventDefault();
                const cId = e.dataTransfer.getData('text/plain') || draggingCardId;
                if (cId) assignCardToSocket(cId, socketItem.id, sIdx + 1);
              }}
              onClick={() => {
                if (roundChecked) return;
                if (selectedCardId) assignCardToSocket(selectedCardId, socketItem.id, sIdx + 1);
                else if (placedCard) {
                  setPlacements((prev) => {
                    const next = { ...prev };
                    delete next[socketItem.id];
                    return next;
                  });
                  setPinAnnouncement(`Pin #${placedNum} dilepas dari soket #${sIdx + 1}.`);
                }
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-[3px] shadow-lg transition hover:scale-110 cursor-pointer"
              style={{
                left: `${socketItem.xPercent}%`,
                top: `${socketItem.yPercent}%`,
                backgroundColor: placedCard ? placedCard.color : '#FFFFFF',
                borderColor: roundChecked
                  ? isCorrect
                    ? '#16A34A'
                    : '#DC2626'
                  : selectedCardId && !placedCard
                  ? '#111827'
                  : '#0F172A',
                color: placedCard ? '#FFFFFF' : '#0F172A',
              }}
              aria-label={
                placedCard
                  ? `Soket target #${sIdx + 1} berisi pin #${placedNum}. ${roundChecked ? '' : 'Tekan Enter untuk melepas.'}`
                  : selectedCardId
                  ? `Soket target #${sIdx + 1} kosong. Tekan Enter untuk memasang pin terpilih.`
                  : `Soket target #${sIdx + 1} kosong.`
              }
            >
              {roundChecked ? (
                isCorrect ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )
              ) : placedCard ? (
                <span className="text-xs font-extrabold">
                  {placedNum}
                </span>
              ) : (
                <span className="text-xs font-extrabold">{sIdx + 1}</span>
              )}

              {roundChecked ? (
                <span
                  className={`pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-bold text-white shadow ${
                    isCorrect ? 'bg-emerald-700' : 'bg-rose-700'
                  }`}
                >
                  {isWrong ? `Benar: ${socketItem.label}` : socketItem.label}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Color-Coded Draggable Pin Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {cards.map((card, cIdx) => {
          const isPlaced = Object.values(placements).includes(card.id);
          const isSelected = selectedCardId === card.id;

          return (
            <button
              key={card.id}
              type="button"
              draggable={!roundChecked}
              disabled={roundChecked}
              aria-pressed={isSelected}
              onDragStart={(e) => {
                setDraggingCardId(card.id);
                e.dataTransfer.setData('text/plain', card.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragEnd={() => setDraggingCardId(null)}
              onClick={() => {
                setSelectedCardId((curr) => {
                  const next = curr === card.id ? null : card.id;
                  setPinAnnouncement(
                    next
                      ? `Pin #${cIdx + 1} dipilih. Ketuk atau tekan Enter pada soket di diagram.`
                      : `Pilihan pin #${cIdx + 1} dibatalkan.`
                  );
                  return next;
                });
              }}
              className={`flex min-h-[44px] items-start gap-2.5 rounded-2xl border-2 bg-white p-3 text-left transition cursor-grab active:cursor-grabbing disabled:cursor-default ${
                isSelected ? 'ring-2 ring-offset-1 shadow-md' : 'shadow-sm'
              } ${isPlaced && !roundChecked ? 'opacity-65' : ''}`}
              style={{
                borderColor: card.color,
              }}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow"
                style={{ backgroundColor: card.color }}
              >
                {cIdx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#111827] leading-snug">{card.clue}</p>
                <span className="mt-1 inline-block text-xs font-bold" style={{ color: card.color }}>
                  {isPlaced ? 'Pin terpasang (ketuk soket untuk lepas)' : isSelected ? 'Terpilih — pilih soket di diagram →' : 'Seret pin / ketuk kartu'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Round Submit / Next */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111827]/12 bg-white px-4 py-3">
        {!roundChecked ? (
          <>
            <button
              type="button"
              onClick={() => setPlacements({})}
              disabled={placedCount === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#111827]/14 bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#4B5563] disabled:opacity-45 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Pin
            </button>
            <button
              type="button"
              onClick={handleCheckRound}
              disabled={!allPlaced}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {allPlaced
                  ? `Kirim Jawaban Ronde ${roundIdx + 1}`
                  : `Pasang ${round.items.length - placedCount} pin lagi`}
              </span>
            </button>
          </>
        ) : (
          <>
            <span className="text-sm font-bold text-[#111827]">
              Skor sementara: <span className="text-emerald-700">{totalCorrect} benar</span> ·{' '}
              <span className="text-rose-700">{totalWrong} salah</span>
            </span>
            <button
              type="button"
              onClick={handleAdvance}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>
                {roundIdx + 1 >= rounds.length ? 'Lihat Hasil & Pembahasan' : 'Lanjut ke Ronde 2'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5. LIVES VISUAL QUIZ (Wordwall 61196817)
// ============================================================================
const LivesVisualQuizGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const questions = useMemo<VisualQuizQuestion[]>(
    () => game.visualQuestions ?? [],
    [game.visualQuestions]
  );
  const initialLives = game.livesCount ?? 2;
  const initialSec = game.timePerQuestionSec ?? 300;

  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(initialLives);
  const [remainingSec, setRemainingSec] = useState(initialSec);
  const [answers, setAnswers] = useState<Record<string, { pickedIdx: number; isCorrect: boolean }>>({});
  const [finished, setFinished] = useState(false);
  const finishedRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const optionsByQid = useMemo(() => {
    const map: Record<string, ShuffledOption[]> = {};
    for (const q of questions) {
      map[q.id] = shuffleOptions(q.options);
    }
    return map;
  }, [questions]);

  const finishGame = useCallback(
    (finalAnswers: Record<string, { pickedIdx: number; isCorrect: boolean }>) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
      setFinished(true);
      let correct = 0;
      let wrong = 0;
      const review: AnswerReviewItem[] = questions.map((q) => {
        const rec = finalAnswers[q.id];
        const isCorrect = Boolean(rec?.isCorrect);
        if (isCorrect) correct += 1;
        else wrong += 1;
        return {
          questionId: q.id,
          prompt: q.prompt,
          userAnswer: rec ? q.options[rec.pickedIdx] ?? '(Belum terjawab)' : '(Belum terjawab)',
          correctAnswer: q.options[q.correctIndex] ?? '',
          isCorrect,
          explanation: q.explanation,
        };
      });
      onComplete({
        correctCount: correct,
        wrongCount: wrong,
        elapsedMs: Date.now() - startedAtRef.current,
        answersReview: review,
      });
    },
    [questions, onComplete]
  );

  useEffect(() => {
    if (finished) return undefined;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  useEffect(() => {
    if (remainingSec === 0 && !finished) {
      finishGame(answers);
    }
  }, [remainingSec, finished, answers, finishGame]);

  const q = questions[idx];
  const answeredCount = Object.keys(answers).length;
  const currentRecord = q ? answers[q.id] : undefined;

  const handlePick = (origIdx: number) => {
    if (!q || currentRecord || finished) return;
    const isCorrect = origIdx === q.correctIndex;
    const nextAnswers = {
      ...answers,
      [q.id]: { pickedIdx: origIdx, isCorrect },
    };
    const nextLives = isCorrect ? lives : Math.max(0, lives - 1);
    setAnswers(nextAnswers);
    setLives(nextLives);

    const allDone = Object.keys(nextAnswers).length === questions.length;
    if (nextLives === 0 || allDone) {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = window.setTimeout(() => {
        finishTimerRef.current = null;
        finishGame(nextAnswers);
      }, 750);
    }
  };

  if (!q) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Soal kuis visual belum tersedia.
      </div>
    );
  }

  const shuffledOpts = optionsByQid[q.id] ?? [];

  return (
    <div className="space-y-4">
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        statusLabel={`Soal ${answeredCount}/${questions.length} terjawab`}
        progressPct={(answeredCount / Math.max(1, questions.length)) * 100}
        extraRight={
          <div className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5" aria-label={`Sisa ${lives} dari ${initialLives} nyawa`}>
            {Array.from({ length: initialLives }).map((_, hIdx) => (
              <Heart
                key={hIdx}
                className={`h-4 w-4 transition ${
                  hIdx < lives
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-rose-200'
                }`}
              />
            ))}
          </div>
        }
        timerNode={
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold font-mono-data ${
              remainingSec <= 45
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-[#111827]/12 bg-[#F7F8FA] text-[#111827]'
            }`}
          >
            {remainingSec <= 45 ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {formatCountdown(remainingSec)}
          </span>
        }
        onExit={onExit}
      />

      {/* Warm Quiz Card */}
      <div className="rounded-2xl border border-[#F2D6A2] bg-[#FFFDF7] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-4 items-center">
          <VisualQuizArtwork question={q} />

          <div className="space-y-3">
            <span className="inline-flex items-center rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]">
              Soal #{idx + 1} dari {questions.length}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#111827] leading-snug">
              {q.prompt}
            </h3>

            <div className="space-y-2">
              {shuffledOpts.map((opt, displayIdx) => {
                const pal = OPTION_PALETTE[displayIdx % OPTION_PALETTE.length];
                const isPicked = currentRecord?.pickedIdx === opt.originalIndex;
                const isCorrectOpt = opt.originalIndex === q.correctIndex;

                let borderColor = pal.border;
                let bgColor = pal.bg;
                if (currentRecord) {
                  if (isCorrectOpt) {
                    borderColor = '#16A34A';
                    bgColor = '#DCFCE7';
                  } else if (isPicked) {
                    borderColor = '#DC2626';
                    bgColor = '#FEE2E2';
                  }
                }

                return (
                  <button
                    key={opt.originalIndex}
                    type="button"
                    disabled={Boolean(currentRecord) || finished}
                    onClick={() => handlePick(opt.originalIndex)}
                    className="flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold transition cursor-pointer disabled:cursor-default hover:brightness-95"
                    style={{ backgroundColor: bgColor, borderColor, color: pal.text }}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: pal.badge }}
                    >
                      {pal.key}
                    </span>
                    <span className="leading-snug">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {currentRecord ? (
              <p
                role="status"
                aria-live="polite"
                className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                  currentRecord.isCorrect
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <strong>{currentRecord.isCorrect ? 'Benar!' : 'Salah (−1 nyawa).'}</strong>{' '}
                {q.explanation}
              </p>
            ) : null}
          </div>
        </div>

        {/* Bottom Pager < 1 dari 10 > + Dot Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111827]/10 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {questions.map((item, qIdx) => {
              const rec = answers[item.id];
              const isCurr = qIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIdx(qIdx)}
                  className={`h-10 w-10 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    isCurr
                      ? 'border-[#0D7A6F] bg-[#0D7A6F] text-white'
                      : rec?.isCorrect
                      ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                      : rec && !rec.isCorrect
                      ? 'border-rose-300 bg-rose-100 text-rose-800'
                      : 'border-[#111827]/14 bg-white text-[#4B5563]'
                  }`}
                >
                  {qIdx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#111827]/14 bg-white text-[#111827] disabled:opacity-40 cursor-pointer"
              aria-label="Soal sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-[#111827] tabular-nums">
              {idx + 1} dari {questions.length}
            </span>
            <button
              type="button"
              onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
              disabled={idx >= questions.length - 1}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#111827]/14 bg-white text-[#111827] disabled:opacity-40 cursor-pointer"
              aria-label="Soal berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. SCENARIO DECISION GAME (Antropologi & PKN — iCivics / Case Studies)
// ============================================================================
const ScenarioDecisionGame: React.FC<WordwallGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const questions = useMemo(() => game.questions ?? [], [game.questions]);
  const timeLimit = game.timePerQuestionSec ?? 40;
  const [idx, setIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(timeLimit);
  const [pickedOrig, setPickedOrig] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [review, setReview] = useState<AnswerReviewItem[]>([]);
  const startedAtRef = useRef<number>(Date.now());

  const q = questions[idx];
  const shuffledOpts = useMemo<ShuffledOption[]>(
    () => (q ? shuffleOptions(q.options) : []),
    [q]
  );

  useEffect(() => {
    if (!q || pickedOrig !== null) return undefined;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [q, pickedOrig]);

  const handleChoose = useCallback(
    (origIdx: number, timedOut = false) => {
      if (!q || pickedOrig !== null) return;
      const isCorrect = !timedOut && origIdx === q.correctIndex;
      setPickedOrig(origIdx);
      setCorrectCount((c) => c + (isCorrect ? 1 : 0));
      setWrongCount((w) => w + (isCorrect ? 0 : 1));
      setReview((prev) => [
        ...prev,
        {
          questionId: q.id,
          prompt: q.prompt,
          userAnswer: timedOut ? '(Waktu habis)' : q.options[origIdx] ?? '(Tidak terjawab)',
          correctAnswer: q.options[q.correctIndex] ?? '',
          isCorrect,
          explanation: q.explanation,
        },
      ]);
    },
    [q, pickedOrig]
  );

  useEffect(() => {
    if (remainingSec === 0 && pickedOrig === null && q) {
      handleChoose(-1, true);
    }
  }, [remainingSec, pickedOrig, q, handleChoose]);

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      onComplete({
        correctCount,
        wrongCount,
        elapsedMs: Date.now() - startedAtRef.current,
        answersReview: review,
      });
      return;
    }
    setIdx((i) => i + 1);
    setPickedOrig(null);
    setRemainingSec(timeLimit);
  };

  if (!q) {
    return (
      <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
        Skenario kasus belum tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <WordwallHud
        game={game}
        studentName={studentName}
        studentClass={studentClass}
        avatarId={avatarId}
        statusLabel={`Soal ${idx + 1}/${questions.length}`}
        progressPct={((idx + (pickedOrig !== null ? 1 : 0)) / Math.max(1, questions.length)) * 100}
        extraRight={
          <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            {correctCount}
          </span>
        }
        timerNode={
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold font-mono-data ${
              remainingSec <= 10
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-[#111827]/12 bg-[#F7F8FA] text-[#111827]'
            }`}
          >
            {remainingSec <= 10 ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {formatCountdown(remainingSec)}
          </span>
        }
        onExit={onExit}
      />

      <div className="rounded-2xl border border-[#111827]/12 bg-white p-4 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: game.accentColor }}
          >
            Analisis Kasus #{idx + 1}
          </span>
          <span className="text-xs font-medium text-[#6B7280] tabular-nums">
            Benar: {correctCount} · Salah: {wrongCount}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-semibold text-[#111827] leading-snug">
          {q.prompt}
        </h3>

        <div className="grid grid-cols-1 gap-2.5">
          {shuffledOpts.map((opt, dIdx) => {
            const pal = OPTION_PALETTE[dIdx % OPTION_PALETTE.length];
            const isPicked = pickedOrig === opt.originalIndex;
            const isCorrect = opt.originalIndex === q.correctIndex;
            let bg = '#FFFFFF';
            let border = 'rgba(31,27,22,0.14)';
            let txt = '#111827';
            if (pickedOrig !== null) {
              if (isCorrect) {
                bg = '#ECFDF5';
                border = '#16A34A';
                txt = '#14532D';
              } else if (isPicked) {
                bg = '#FEF2F2';
                border = '#DC2626';
                txt = '#7F1D1D';
              } else {
                bg = '#F9F9F6';
                txt = '#6B7280';
              }
            }

            return (
              <button
                key={opt.originalIndex}
                type="button"
                disabled={pickedOrig !== null}
                onClick={() => handleChoose(opt.originalIndex)}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition hover:bg-[#F7F8FA] cursor-pointer disabled:cursor-default"
                style={{ backgroundColor: bg, borderColor: border, color: txt }}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{
                    backgroundColor:
                      pickedOrig !== null && isCorrect
                        ? '#16A34A'
                        : pickedOrig !== null && isPicked
                        ? '#DC2626'
                        : pal.badge,
                  }}
                >
                  {pal.key}
                </span>
                <span className="leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {pickedOrig !== null ? (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              pickedOrig === q.correctIndex
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-rose-200 bg-rose-50 text-rose-950'
            }`}
          >
            <p className="text-xs sm:text-sm leading-relaxed flex-1">
              <strong>
                {pickedOrig === q.correctIndex
                  ? 'Keputusan tepat.'
                  : pickedOrig === -1
                  ? 'Waktu habis.'
                  : 'Kurang tepat.'}
              </strong>{' '}
              {q.explanation}
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: game.accentColor }}
            >
              <span>{idx + 1 >= questions.length ? 'Lihat Hasil' : 'Kasus Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ============================================================================
// ROUTER
// ============================================================================
export const WordwallGameRouter: React.FC<WordwallGameProps> = (props) => {
  switch (props.game.mechanic) {
    case 'drag_match':
      return <DragMatchGame {...props} />;
    case 'crossword':
      return <CrosswordGame {...props} />;
    case 'gameshow_visual':
      return <GameshowVisualGame {...props} />;
    case 'diagram_drag_pin':
      return <DiagramDragPinGame {...props} />;
    case 'lives_visual_quiz':
      return <LivesVisualQuizGame {...props} />;
    case 'scenario_decision':
      return <ScenarioDecisionGame {...props} />;
    default:
      return (
        <div className="rounded-2xl border border-[#111827]/12 bg-white p-6 text-center text-sm text-[#4B5563]">
          Tipe game belum didukung oleh router Wordwall.
        </div>
      );
  }
};
