import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Compass,
  Flag,
  LogOut,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getAvatarById,
  type AnswerReviewItem,
  type ExplorerRoomTheme,
  type ExplorerStation,
  type QuizCompletionPayload,
  type QuizGameItem,
} from '../../data/quizGamesData';
import { ExplorerAvatarBadge } from './AvatarSelectModal';

export interface ExplorerRoomGameProps {
  game: QuizGameItem;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  onComplete: (payload: QuizCompletionPayload) => void;
  onExit?: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface RectObstacle {
  x: number; // left (%)
  y: number; // top (%)
  w: number; // width (%)
  h: number; // height (%)
  label: string;
  kind: 'console' | 'magma' | 'radar' | 'barometer' | 'water' | 'tank';
}

interface StationResult {
  stationId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

const ROOM_OBSTACLES: Record<ExplorerRoomTheme, RectObstacle[]> = {
  vulkan_seismik: [
    { x: 25, y: 42, w: 17, h: 16, label: 'Alur Magma', kind: 'magma' },
    { x: 58, y: 42, w: 17, h: 16, label: 'Meja Seismik', kind: 'console' },
  ],
  observatorium_cuaca: [
    { x: 25, y: 42, w: 17, h: 16, label: 'Dek Barometer', kind: 'barometer' },
    { x: 58, y: 42, w: 17, h: 16, label: 'Kubah Radar', kind: 'radar' },
  ],
  lab_pesisir_das: [
    { x: 25, y: 42, w: 17, h: 16, label: 'Kanal Terumbu', kind: 'water' },
    { x: 58, y: 42, w: 17, h: 16, label: 'Tangki Akuifer', kind: 'tank' },
  ],
};

const ROOM_META: Record<
  ExplorerRoomTheme,
  {
    name: string;
    floorBg: string;
    gridColor: string;
    wallBorder: string;
    accentGlow: string;
    stationColor: string;
  }
> = {
  vulkan_seismik: {
    name: 'Laboratorium Vulkan & Seismik',
    floorBg: '#2F2623',
    gridColor: 'rgba(245, 184, 65, 0.12)',
    wallBorder: '#6E3B2E',
    accentGlow: '#F59E0B',
    stationColor: '#E06D3B',
  },
  observatorium_cuaca: {
    name: 'Stasiun Observatorium Cuaca & Stratosphere Deck',
    floorBg: '#172E44',
    gridColor: 'rgba(56, 189, 248, 0.16)',
    wallBorder: '#0B6FA4',
    accentGlow: '#38BDF8',
    stationColor: '#0EA5E9',
  },
  lab_pesisir_das: {
    name: 'Laboratorium Pesisir & Akuifer',
    floorBg: '#113A38',
    gridColor: 'rgba(45, 212, 191, 0.16)',
    wallBorder: '#0D7A6F',
    accentGlow: '#2DD4BF',
    stationColor: '#14B8A6',
  },
};

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function resolveTheme(game: QuizGameItem): ExplorerRoomTheme {
  if (game.roomTheme) return game.roomTheme;
  if (game.sphere === 'atmosfer') return 'observatorium_cuaca';
  if (game.sphere === 'hidrosfer') return 'lab_pesisir_das';
  return 'vulkan_seismik';
}

const PLAYER_MIN_X = 6;
const PLAYER_MAX_X = 94;
const PLAYER_MIN_Y = 9;
const PLAYER_MAX_Y = 91;
const PLAYER_SPEED = 32; // % of room per second
const PLAYER_RADIUS_X = 2.8;
const PLAYER_RADIUS_Y = 4.2;
const STATION_TRIGGER_DIST = 10.2;

function collidesWithObstacle(x: number, y: number, obstacles: RectObstacle[]): boolean {
  return obstacles.some(
    (obs) =>
      x + PLAYER_RADIUS_X > obs.x &&
      x - PLAYER_RADIUS_X < obs.x + obs.w &&
      y + PLAYER_RADIUS_Y > obs.y &&
      y - PLAYER_RADIUS_Y < obs.y + obs.h
  );
}

export const ExplorerRoomGame: React.FC<ExplorerRoomGameProps> = ({
  game,
  studentName,
  studentClass,
  avatarId,
  onComplete,
  onExit,
}) => {
  const avatar = useMemo(() => getAvatarById(avatarId), [avatarId]);
  const themeKey = resolveTheme(game);
  const theme = ROOM_META[themeKey];
  const obstacles = ROOM_OBSTACLES[themeKey];
  const stations = useMemo<ExplorerStation[]>(() => game.stations ?? [], [game.stations]);

  const [playerPos, setPlayerPos] = useState<Point>({ x: 50, y: 50 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [walkTarget, setWalkTarget] = useState<Point | null>(null);
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [pendingOption, setPendingOption] = useState<number | null>(null);
  const [results, setResults] = useState<Record<string, StationResult>>({});
  const [elapsedMs, setElapsedMs] = useState(0);
  const [completed, setCompleted] = useState(false);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const keysRef = useRef<Set<string>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const playerPosRef = useRef<Point>({ x: 50, y: 50 });
  const walkTargetRef = useRef<Point | null>(null);
  const pendingStationClickRef = useRef<string | null>(null);
  const dismissedStationRef = useRef<{ id: string; until: number } | null>(null);
  const resultsRef = useRef<Record<string, StationResult>>({});
  const activeStationIdRef = useRef<string | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    playerPosRef.current = playerPos;
  }, [playerPos]);

  useEffect(() => {
    walkTargetRef.current = walkTarget;
  }, [walkTarget]);

  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  useEffect(() => {
    activeStationIdRef.current = activeStationId;
  }, [activeStationId]);

  useEffect(() => {
    completedRef.current = completed;
  }, [completed]);

  const openStation = useCallback((stationId: string) => {
    if (completedRef.current) return;
    setActiveStationId(stationId);
    setWalkTarget(null);
    pendingStationClickRef.current = null;
    const existing = resultsRef.current[stationId];
    setPendingOption(existing ? existing.selectedIndex : null);
  }, []);

  // Timer tick
  useEffect(() => {
    if (completed) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [completed]);

  // Keyboard handlers
  useEffect(() => {
    const moveKeys = new Set([
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'w',
      'a',
      's',
      'd',
      'W',
      'A',
      'S',
      'D',
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (activeStationIdRef.current) {
        if (e.key === 'Escape') {
          const cur = activeStationIdRef.current;
          dismissedStationRef.current = { id: cur, until: Date.now() + 2400 };
          setActiveStationId(null);
          setPendingOption(null);
        }
        return;
      }
      if (moveKeys.has(e.key)) {
        e.preventDefault();
        keysRef.current.add(e.key.toLowerCase());
        setWalkTarget(null);
        pendingStationClickRef.current = null;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      keysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Smooth movement loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (!activeStationIdRef.current && !completedRef.current) {
        let dx = touchDirRef.current.dx;
        let dy = touchDirRef.current.dy;
        const keys = keysRef.current;

        if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
        if (keys.has('arrowright') || keys.has('d')) dx += 1;
        if (keys.has('arrowup') || keys.has('w')) dy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) dy += 1;

        let cur = playerPosRef.current;
        let moved = false;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;
          const nextX = clamp(cur.x + dx * PLAYER_SPEED * dt, PLAYER_MIN_X, PLAYER_MAX_X);
          const nextY = clamp(cur.y + dy * PLAYER_SPEED * dt, PLAYER_MIN_Y, PLAYER_MAX_Y);
          const resolvedX = collidesWithObstacle(nextX, cur.y, obstacles) ? cur.x : nextX;
          const resolvedY = collidesWithObstacle(resolvedX, nextY, obstacles) ? cur.y : nextY;
          if (Math.abs(resolvedX - cur.x) > 0.001 || Math.abs(resolvedY - cur.y) > 0.001) {
            cur = { x: resolvedX, y: resolvedY };
            moved = true;
            if (dx < -0.1) setFacingLeft(true);
            else if (dx > 0.1) setFacingLeft(false);
          }
        } else if (walkTargetRef.current) {
          const target = walkTargetRef.current;
          const tdx = target.x - cur.x;
          const tdy = target.y - cur.y;
          const dist = Math.hypot(tdx, tdy);
          if (dist < 1.2) {
            setWalkTarget(null);
            if (pendingStationClickRef.current) {
              openStation(pendingStationClickRef.current);
            }
          } else {
            const stepLen = Math.min(dist, PLAYER_SPEED * 1.15 * dt);
            const nx = (tdx / dist) * stepLen;
            const ny = (tdy / dist) * stepLen;
            const nextX = clamp(cur.x + nx, PLAYER_MIN_X, PLAYER_MAX_X);
            const nextY = clamp(cur.y + ny, PLAYER_MIN_Y, PLAYER_MAX_Y);
            const resolvedX = collidesWithObstacle(nextX, cur.y, obstacles) ? cur.x : nextX;
            const resolvedY = collidesWithObstacle(resolvedX, nextY, obstacles) ? cur.y : nextY;
            if (Math.abs(resolvedX - cur.x) < 0.02 && Math.abs(resolvedY - cur.y) < 0.02) {
              // Blocked by obstacle
              setWalkTarget(null);
              if (pendingStationClickRef.current) {
                const st = stations.find((s) => s.id === pendingStationClickRef.current);
                if (st && Math.hypot(st.xPercent - cur.x, st.yPercent - cur.y) < 22) {
                  openStation(st.id);
                }
                pendingStationClickRef.current = null;
              }
            } else {
              cur = { x: resolvedX, y: resolvedY };
              moved = true;
              if (nx < -0.05) setFacingLeft(true);
              else if (nx > 0.05) setFacingLeft(false);
            }
          }
        }

        if (moved) {
          playerPosRef.current = cur;
          setPlayerPos(cur);
        }
        setIsMoving(moved);

        // Proximity trigger for unanswered stations
        const now = Date.now();
        for (const st of stations) {
          if (resultsRef.current[st.id]) continue;
          if (
            dismissedStationRef.current &&
            dismissedStationRef.current.id === st.id &&
            now < dismissedStationRef.current.until
          ) {
            continue;
          }
          const dist = Math.hypot(st.xPercent - cur.x, st.yPercent - cur.y);
          if (dist <= STATION_TRIGGER_DIST) {
            openStation(st.id);
            break;
          }
        }
      } else {
        setIsMoving(false);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [obstacles, openStation, stations]);

  const handleFloorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeStationId || completed) return;
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = clamp(((e.clientX - rect.left) / rect.width) * 100, PLAYER_MIN_X, PLAYER_MAX_X);
    const yPct = clamp(((e.clientY - rect.top) / rect.height) * 100, PLAYER_MIN_Y, PLAYER_MAX_Y);
    pendingStationClickRef.current = null;
    setWalkTarget({ x: xPct, y: yPct });
  };

  const handleStationClick = (e: React.MouseEvent, station: ExplorerStation) => {
    e.stopPropagation();
    if (completed) return;
    const dist = Math.hypot(station.xPercent - playerPos.x, station.yPercent - playerPos.y);
    if (dist <= 18 || results[station.id]) {
      openStation(station.id);
    } else {
      pendingStationClickRef.current = station.id;
      setWalkTarget({ x: station.xPercent, y: station.yPercent });
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!activeStationId) return;
    const station = stations.find((s) => s.id === activeStationId);
    if (!station) return;
    if (results[station.id]) return;

    const isCorrect = optionIndex === station.correctIndex;
    setPendingOption(optionIndex);
    setResults((prev) => ({
      ...prev,
      [station.id]: { stationId: station.id, selectedIndex: optionIndex, isCorrect },
    }));
  };

  const finishMission = () => {
    if (completed) return;
    const finalElapsed = Date.now() - startTimeRef.current;
    setElapsedMs(finalElapsed);
    setCompleted(true);
    setActiveStationId(null);

    const answersReview: AnswerReviewItem[] = stations.map((st) => {
      const res = resultsRef.current[st.id];
      const userAnswer =
        res !== undefined ? st.options[res.selectedIndex] ?? '—' : 'Tidak dijawab';
      const correctAnswer = st.options[st.correctIndex] ?? '—';
      return {
        questionId: st.id,
        prompt: `${st.label}: ${st.prompt}`,
        userAnswer,
        correctAnswer,
        isCorrect: Boolean(res?.isCorrect),
        explanation: st.explanation,
      };
    });

    const correctCount = answersReview.filter((r) => r.isCorrect).length;
    const wrongCount = answersReview.length - correctCount;

    onComplete({
      correctCount,
      wrongCount,
      elapsedMs: finalElapsed,
      answersReview,
    });
  };

  const handleContinueFromPopup = () => {
    if (!activeStationId) return;
    const answeredAll = stations.every((s) => Boolean(resultsRef.current[s.id]));
    if (answeredAll && stations.length > 0) {
      finishMission();
      return;
    }
    dismissedStationRef.current = { id: activeStationId, until: Date.now() + 2400 };
    setActiveStationId(null);
    setPendingOption(null);
  };

  const setTouchDir = (dx: number, dy: number) => {
    touchDirRef.current = { dx, dy };
    if (dx !== 0 || dy !== 0) {
      setWalkTarget(null);
      pendingStationClickRef.current = null;
    }
  };

  const activeStation = stations.find((s) => s.id === activeStationId) ?? null;
  const activeResult = activeStation ? results[activeStation.id] : undefined;
  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.isCorrect).length;
  const allAnswered = stations.length > 0 && answeredCount === stations.length;

  return (
    <div className="w-full space-y-2.5 sm:space-y-3">
      {/* Top HUD Bar */}
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#1F1B16]/12 shadow-sm p-3 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <ExplorerAvatarBadge
              avatarKey={avatar.svgKey}
              color={avatar.color}
              accent={avatar.accent}
              size={38}
              className="shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#1F1B16] truncate">
                {studentName}
                {studentClass ? (
                  <span className="font-normal text-[#6E655A]"> · {studentClass}</span>
                ) : null}
              </div>
              <div className="text-xs text-[#5A5248] flex items-center gap-1.5 truncate">
                <Compass className="h-3.5 w-3.5 shrink-0" style={{ color: theme.stationColor }} />
                <span className="truncate">{theme.name}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            {/* Score badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Benar {correctCount}</span>
            </div>

            {/* Live timer */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/10 text-xs font-mono-data font-semibold text-[#1F1B16]">
              <Clock className="h-3.5 w-3.5 text-[#5A5248]" />
              {formatElapsed(elapsedMs)}
            </div>

            {onExit && (
              <button
                type="button"
                onClick={onExit}
                title="Keluar dari ruang eksplorasi"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-[#1F1B16]/12 text-xs font-semibold text-[#5A5248] hover:text-[#1F1B16] hover:bg-[#ECEEE8] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>

        {/* Unified Progress Bar */}
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 shrink-0 text-xs font-semibold text-[#5A5248] tabular-nums">
            <Flag className="h-3.5 w-3.5" style={{ color: theme.stationColor }} />
            Soal {answeredCount}/{stations.length}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#ECEEE8]">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${stations.length ? (answeredCount / stations.length) * 100 : 0}%`,
                backgroundColor: theme.stationColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* Playable 2D Top-Down Room Arena */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border-4" style={{ borderColor: theme.wallBorder }}>
        <div
          ref={arenaRef}
          onClick={handleFloorClick}
          role="application"
          aria-label={`Ruang eksplorasi ${theme.name}. Gunakan WASD, tombol panah, atau ketuk lantai untuk berjalan.`}
          className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] max-h-[430px] lg:max-h-[460px] select-none cursor-crosshair overflow-hidden touch-none"
          style={{
            backgroundColor: theme.floorBg,
            backgroundImage: `
              linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px),
              linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)
            `,
            backgroundSize: '8.333% 11.111%',
          }}
        >
          {/* Ambient theme floor decorations */}
          {themeKey === 'vulkan_seismik' && (
            <>
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-14 opacity-40"
                style={{ background: 'linear-gradient(180deg, rgba(224,109,59,0.45), transparent)' }}
              />
              {/* Basalt floor cracks */}
              <svg className="pointer-events-none absolute inset-0 w-full h-full opacity-20" viewBox="0 0 100 60" preserveAspectRatio="none">
                <path d="M8 55 L18 46 L26 49 M86 8 L78 18 L84 26 M48 6 L51 15 M46 58 L54 50" stroke="#F5B841" strokeWidth="0.4" fill="none" />
              </svg>
            </>
          )}

          {themeKey === 'observatorium_cuaca' && (
            <>
              {/* Concentric radar deck rings */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[38%] aspect-square rounded-full border border-[#38BDF8]/20" />
                <div className="absolute w-[62%] aspect-square rounded-full border border-[#38BDF8]/12" />
                <div className="absolute w-[84%] aspect-square rounded-full border border-dashed border-[#38BDF8]/15" />
                <div
                  className="absolute w-[38%] aspect-square rounded-full animate-spin opacity-30"
                  style={{
                    animationDuration: '9s',
                    background: 'conic-gradient(from 0deg, rgba(56,189,248,0.45), transparent 70deg)',
                  }}
                />
              </div>
            </>
          )}

          {themeKey === 'lab_pesisir_das' && (
            <>
              {/* Subtle water sheen channel along top/bottom borders */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-35"
                style={{ background: 'linear-gradient(0deg, rgba(45,212,191,0.5), transparent)' }}
              />
              {/* Mangrove leaf silhouettes in corners */}
              <svg className="pointer-events-none absolute inset-0 w-full h-full opacity-35" viewBox="0 0 100 60" preserveAspectRatio="none">
                <circle cx="4" cy="4" r="7" fill="#047857" />
                <circle cx="96" cy="5" r="6.5" fill="#047857" />
                <circle cx="4" cy="56" r="7" fill="#065F46" />
                <circle cx="96" cy="56" r="6.5" fill="#065F46" />
              </svg>
            </>
          )}

          {/* Central spawn plaza marker */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full border border-dashed border-white/25 flex items-center justify-center"
            style={{ left: '50%', top: '50%' }}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-white/30" />
          </div>

          {/* Room Obstacles / Themed Lab Props */}
          {obstacles.map((obs) => (
            <div
              key={obs.label}
              className="pointer-events-none absolute rounded-xl border flex flex-col items-center justify-center text-center shadow-inner overflow-hidden"
              style={{
                left: `${obs.x}%`,
                top: `${obs.y}%`,
                width: `${obs.w}%`,
                height: `${obs.h}%`,
                borderColor:
                  obs.kind === 'magma'
                    ? 'rgba(245, 158, 11, 0.7)'
                    : obs.kind === 'water' || obs.kind === 'tank'
                      ? 'rgba(45, 212, 191, 0.6)'
                      : 'rgba(147, 197, 253, 0.5)',
                background:
                  obs.kind === 'magma'
                    ? 'linear-gradient(135deg, #7C2D12, #EA580C 55%, #F59E0B)'
                    : obs.kind === 'console'
                      ? 'linear-gradient(135deg, #27272A, #3F3F46)'
                      : obs.kind === 'radar'
                        ? 'radial-gradient(circle, rgba(14,165,233,0.45), #0F2942 75%)'
                        : obs.kind === 'barometer'
                          ? 'linear-gradient(135deg, #1E3A5F, #0B6FA4)'
                          : obs.kind === 'water'
                            ? 'linear-gradient(135deg, #0F766E, #14B8A6 55%, #2DD4BF)'
                            : 'linear-gradient(135deg, #0E4D4A, #0D7A6F)',
              }}
            >
              {obs.kind === 'console' && (
                <svg className="w-4/5 h-5 opacity-90" viewBox="0 0 80 20">
                  <path d="M2 10H18L22 4L26 16L31 2L36 18L41 7L45 13L50 10H78" stroke="#FDE68A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                </svg>
              )}
              {obs.kind === 'radar' && (
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-[#7DD3FC]/70 flex items-center justify-center mb-0.5">
                  <div className="w-2 h-2 rounded-full bg-[#7DD3FC] animate-ping" />
                </div>
              )}
              {obs.kind === 'magma' && (
                <div className="w-full h-full absolute inset-0 opacity-30 animate-pulse bg-[radial-gradient(circle_at_30%_40%,#FEF08A,transparent_60%)]" />
              )}
              <span className="relative z-10 text-xs font-bold uppercase tracking-wider text-white/95 drop-shadow px-1 leading-tight">
                {obs.label}
              </span>
            </div>
          ))}

          {/* Tap-to-walk target indicator */}
          {walkTarget && !activeStation && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-white/80 animate-ping"
              style={{ left: `${walkTarget.x}%`, top: `${walkTarget.y}%` }}
            />
          )}

          {/* Stations (Pos Soal) */}
          {stations.map((station, idx) => {
            const res = results[station.id];
            const isAnswered = Boolean(res);
            const isCorrect = res?.isCorrect === true;

            return (
              <button
                key={station.id}
                type="button"
                onClick={(e) => handleStationClick(e, station)}
                style={{
                  left: `${station.xPercent}%`,
                  top: `${station.yPercent}%`,
                }}
                aria-label={`${station.label}${isAnswered ? (isCorrect ? ' (Benar)' : ' (Salah)') : ' (Belum dijawab)'}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none cursor-pointer z-10"
              >
                {/* Glow halo for unanswered */}
                {!isAnswered && (
                  <span
                    className="absolute -inset-2 rounded-full opacity-55 animate-ping"
                    style={{ backgroundColor: theme.accentGlow, animationDuration: '2.2s' }}
                  />
                )}

                <span
                  className="relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-white shadow-lg transition-transform duration-150 group-hover:scale-110"
                  style={{
                    backgroundColor: isAnswered
                      ? isCorrect
                        ? '#059669'
                        : '#D97706'
                      : theme.stationColor,
                  }}
                >
                  {isAnswered ? (
                    isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-white" />
                    )
                  ) : (
                    <span className="text-xs sm:text-sm font-extrabold text-white tabular-nums">
                      {idx + 1}
                    </span>
                  )}
                </span>

                <span className="mt-1 px-2 py-0.5 rounded-md bg-[#1F1B16]/85 backdrop-blur-sm text-xs font-semibold text-white whitespace-nowrap shadow border border-white/15">
                  {station.badge}
                </span>
              </button>
            );
          })}

          {/* Player Avatar */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-20 will-change-transform"
            style={{
              left: `${playerPos.x}%`,
              top: `${playerPos.y}%`,
            }}
          >
            {/* Ground shadow */}
            <div className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-8 h-2.5 rounded-full bg-black/45 blur-[2px]" />
            <div
              className={`relative rounded-full p-0.5 ring-2 ring-white shadow-xl transition-transform duration-100 ${
                isMoving ? 'scale-105 -translate-y-0.5' : ''
              }`}
              style={{
                backgroundColor: avatar.color,
                transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
              }}
            >
              <ExplorerAvatarBadge
                avatarKey={avatar.svgKey}
                color={avatar.color}
                accent={avatar.accent}
                size={38}
                className="w-8 h-8 sm:w-10 sm:h-10"
              />
            </div>
            <div className="mt-0.5 px-2 py-0.5 rounded-full bg-white text-[#1F1B16] text-xs font-bold shadow text-center max-w-[96px] truncate mx-auto">
              {studentName.split(' ')[0]}
            </div>
          </div>

          {/* Question Pop-up Overlay inside room */}
          {activeStation && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="explorer-station-title"
              className="absolute inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-[#1F1B16]/60 backdrop-blur-[2px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full max-w-lg max-h-full overflow-y-auto rounded-2xl bg-[#FFFFFF] border border-[#1F1B16]/15 shadow-2xl animate-panel-in">
                <div
                  className="px-4 py-3 border-b border-[#1F1B16]/10 flex items-center justify-between gap-2"
                  style={{ borderTop: `4px solid ${theme.stationColor}` }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide text-white shrink-0"
                      style={{ backgroundColor: theme.stationColor }}
                    >
                      <MapPin className="h-3 w-3" />
                      {activeStation.badge}
                    </span>
                    <h3 id="explorer-station-title" className="text-xs sm:text-sm font-bold text-[#1F1B16] truncate">
                      {activeStation.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueFromPopup}
                    aria-label="Tutup pos soal"
                    className="h-11 w-11 rounded-full flex items-center justify-center text-[#5A5248] hover:bg-[#ECEEE8] transition-colors cursor-pointer shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  {activeStation.contextBox && (
                    <div className="px-3 py-2 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/10 text-xs text-[#5A5248] leading-relaxed">
                      <strong className="text-[#1F1B16]">Data Pos:</strong> {activeStation.contextBox}
                    </div>
                  )}

                  <p className="text-xs sm:text-sm font-semibold text-[#1F1B16] leading-relaxed">
                    {activeStation.prompt}
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {activeStation.options.map((opt, idx) => {
                      const isAnswered = Boolean(activeResult);
                      const isChosen = pendingOption === idx || activeResult?.selectedIndex === idx;
                      const isCorrectOpt = idx === activeStation.correctIndex;

                      let btnStyle =
                        'bg-[#F6F7F2] border-[#1F1B16]/12 text-[#1F1B16] hover:bg-[#ECEEE8] hover:border-[#1F1B16]/30';
                      if (isAnswered) {
                        if (isCorrectOpt) {
                          btnStyle = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                        } else if (isChosen) {
                          btnStyle = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B] font-semibold';
                        } else {
                          btnStyle = 'bg-[#F6F7F2] border-[#1F1B16]/10 text-[#6E655A] opacity-75';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-2.5 ${btnStyle} ${
                            isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                          }`}
                        >
                          <span className="shrink-0 w-6 h-6 rounded-md bg-white/85 border border-[#1F1B16]/15 flex items-center justify-center text-xs font-bold text-[#1F1B16] mt-0.5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant feedback */}
                  {activeResult && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1 animate-panel-in ${
                        activeResult.isCorrect
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                          : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        {activeResult.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            Tepat sekali! Pos berhasil diamankan.
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            Kurang tepat. Pelajari pembahasannya:
                          </>
                        )}
                      </div>
                      <p className="text-[#1F1B16]/85">{activeStation.explanation}</p>
                    </div>
                  )}

                  {activeResult && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleContinueFromPopup}
                        className="min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
                        style={{ backgroundColor: theme.stationColor }}
                      >
                        {allAnswered ? (
                          <>
                            <Sparkles className="h-4 w-4" />
                            Lihat Hasil &amp; Pembahasan
                          </>
                        ) : (
                          <>
                            Lanjutkan Eksplorasi
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls Bar + Mobile Touch D-Pad */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-[#FFFFFF] border border-[#1F1B16]/12">
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="text-xs font-bold text-[#1F1B16]">
            Kontrol Karakter: <span className="font-mono-data font-semibold text-[#5A5248]">WASD / Panah</span> atau <span className="text-[#5A5248]">Ketuk Lantai / Pos</span>
          </div>
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
            {stations.map((st, idx) => {
              const res = results[st.id];
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => openStation(st.id)}
                  className={`min-h-[36px] px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    res
                      ? res.isCorrect
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                      : 'bg-[#F6F7F2] border-[#1F1B16]/12 text-[#5A5248] hover:border-[#1F1B16]/30'
                  }`}
                >
                  {idx + 1}. {st.badge}
                </button>
              );
            })}
          </div>
        </div>

        {/* Touch D-Pad (great on phone & tablet, compact on desktop) */}
        <div className="grid grid-cols-3 gap-1.5 shrink-0" aria-label="Tombol arah sentuh">
          <div />
          <button
            type="button"
            aria-label="Jalan ke atas"
            onPointerDown={() => setTouchDir(0, -1)}
            onPointerUp={() => setTouchDir(0, 0)}
            onPointerLeave={() => setTouchDir(0, 0)}
            onPointerCancel={() => setTouchDir(0, 0)}
            className="h-11 w-11 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/15 flex items-center justify-center text-[#1F1B16] active:bg-[#ECEEE8] active:scale-95 transition-all touch-none cursor-pointer"
          >
            <ArrowUp className="h-4.5 w-4.5" />
          </button>
          <div />
          <button
            type="button"
            aria-label="Jalan ke kiri"
            onPointerDown={() => setTouchDir(-1, 0)}
            onPointerUp={() => setTouchDir(0, 0)}
            onPointerLeave={() => setTouchDir(0, 0)}
            onPointerCancel={() => setTouchDir(0, 0)}
            className="h-11 w-11 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/15 flex items-center justify-center text-[#1F1B16] active:bg-[#ECEEE8] active:scale-95 transition-all touch-none cursor-pointer"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            aria-label="Jalan ke bawah"
            onPointerDown={() => setTouchDir(0, 1)}
            onPointerUp={() => setTouchDir(0, 0)}
            onPointerLeave={() => setTouchDir(0, 0)}
            onPointerCancel={() => setTouchDir(0, 0)}
            className="h-11 w-11 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/15 flex items-center justify-center text-[#1F1B16] active:bg-[#ECEEE8] active:scale-95 transition-all touch-none cursor-pointer"
          >
            <ArrowDown className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            aria-label="Jalan ke kanan"
            onPointerDown={() => setTouchDir(1, 0)}
            onPointerUp={() => setTouchDir(0, 0)}
            onPointerLeave={() => setTouchDir(0, 0)}
            onPointerCancel={() => setTouchDir(0, 0)}
            className="h-11 w-11 rounded-xl bg-[#F6F7F2] border border-[#1F1B16]/15 flex items-center justify-center text-[#1F1B16] active:bg-[#ECEEE8] active:scale-95 transition-all touch-none cursor-pointer"
          >
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExplorerRoomGame;
