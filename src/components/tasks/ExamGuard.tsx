import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Lock,
  Maximize2,
  ShieldAlert,
} from 'lucide-react';
import type { ExamNotificationItem } from '../../services/taskService';

export interface ExamGuardProps {
  active: boolean;
  studentName: string;
  studentNisn: string;
  sessionStatus: 'IN_PROGRESS' | 'LOCKED' | 'SUBMITTED' | 'FORCE_SUBMITTED';
  lockedReason: string | null;
  violationCount: number;
  notifications: ExamNotificationItem[];
  onReportViolation: (payload: {
    eventType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    durationMs?: number;
    metadata?: Record<string, unknown>;
  }) => void;
  onAckNotification: (notificationId: string) => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
  children: React.ReactNode;
}

const GRACE_PERIOD_MS = 2000;

function supportsFullscreenApi(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  return Boolean(
    (document.fullscreenEnabled && typeof el.requestFullscreen === 'function') ||
      typeof el.webkitRequestFullscreen === 'function'
  );
}

function isCurrentlyFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function requestExamFullscreen(): Promise<void> {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (typeof el.requestFullscreen === 'function') {
      return el.requestFullscreen().catch(() => undefined);
    }
    if (typeof el.webkitRequestFullscreen === 'function') {
      return Promise.resolve(el.webkitRequestFullscreen()).catch(() => undefined);
    }
  } catch {
    // Ignore browser rejection when called without gesture
  }
  return Promise.resolve();
}

export const ExamGuard: React.FC<ExamGuardProps> = ({
  active,
  studentName,
  studentNisn,
  sessionStatus,
  lockedReason,
  violationCount,
  notifications,
  onReportViolation,
  onAckNotification,
  onFullscreenChange,
  children,
}) => {
  const canFullscreen = useMemo(() => supportsFullscreenApi(), []);
  const [inFullscreen, setInFullscreen] = useState<boolean>(() => isCurrentlyFullscreen());
  const [isSplitScreen, setIsSplitScreen] = useState<boolean>(false);
  const [privacyShield, setPrivacyShield] = useState<boolean>(false);
  const [guardToast, setGuardToast] = useState<string | null>(null);
  const [clockLabel, setClockLabel] = useState<string>(() =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  );

  const leftAtRef = useRef<number | null>(null);
  const graceTimerRef = useRef<number | null>(null);
  const reportedCurrentAwayRef = useRef<boolean>(false);
  const enteredFullscreenOnceRef = useRef<boolean>(false);
  const splitReportedRef = useRef<boolean>(false);
  const onViolationRef = useRef(onReportViolation);
  const onFsChangeRef = useRef(onFullscreenChange);

  useEffect(() => {
    onViolationRef.current = onReportViolation;
  }, [onReportViolation]);

  useEffect(() => {
    onFsChangeRef.current = onFullscreenChange;
  }, [onFullscreenChange]);

  const showToast = (msg: string) => {
    setGuardToast(msg);
    window.setTimeout(() => {
      setGuardToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  // Refresh dynamic watermark timestamp every 30s
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => {
      setClockLabel(
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
    }, 30000);
    return () => window.clearInterval(t);
  }, [active]);

  // Core client-side anti-cheat listeners
  useEffect(() => {
    if (!active || sessionStatus === 'SUBMITTED' || sessionStatus === 'FORCE_SUBMITTED') {
      return;
    }

    const triggerAwayStart = () => {
      if (leftAtRef.current !== null) return;
      leftAtRef.current = Date.now();
      reportedCurrentAwayRef.current = false;

      if (graceTimerRef.current !== null) {
        window.clearTimeout(graceTimerRef.current);
      }
      graceTimerRef.current = window.setTimeout(() => {
        if (leftAtRef.current !== null && !reportedCurrentAwayRef.current) {
          reportedCurrentAwayRef.current = true;
          const dur = Date.now() - leftAtRef.current;
          onViolationRef.current({
            eventType: 'TAB_SWITCH',
            severity: 'HIGH',
            durationMs: dur,
          });
          showToast('Peringatan: terdeteksi meninggalkan halaman ujian (> 2 detik).');
        }
      }, GRACE_PERIOD_MS + 200);
    };

    const triggerAwayReturn = () => {
      if (graceTimerRef.current !== null) {
        window.clearTimeout(graceTimerRef.current);
        graceTimerRef.current = null;
      }
      if (leftAtRef.current !== null) {
        const dur = Date.now() - leftAtRef.current;
        const alreadyReported = reportedCurrentAwayRef.current;
        leftAtRef.current = null;
        reportedCurrentAwayRef.current = false;
        if (!alreadyReported && dur >= GRACE_PERIOD_MS) {
          onViolationRef.current({
            eventType: 'TAB_SWITCH',
            severity: 'HIGH',
            durationMs: dur,
          });
          showToast(
            `Peringatan: Anda keluar dari layar ujian selama ${(dur / 1000).toFixed(1)} detik.`
          );
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) triggerAwayStart();
      else triggerAwayReturn();
    };
    const onBlur = () => triggerAwayStart();
    const onFocus = () => triggerAwayReturn();

    const onFsChange = () => {
      const nowFs = isCurrentlyFullscreen();
      setInFullscreen(nowFs);
      onFsChangeRef.current?.(nowFs);
      if (nowFs) {
        enteredFullscreenOnceRef.current = true;
      } else if (enteredFullscreenOnceRef.current) {
        onViolationRef.current({
          eventType: 'EXIT_FULLSCREEN',
          severity: 'HIGH',
        });
        showToast('Keluar dari layar penuh terdeteksi. Kembali ke mode layar penuh.');
      }
    };

    // Split-screen & floating window detection (skip height check while virtual keyboard is open)
    const onResize = () => {
      const screenW = window.screen?.width || window.innerWidth;
      const screenH = window.screen?.height || window.innerHeight;
      const widthRatio = screenW > 0 ? window.innerWidth / screenW : 1;
      const heightRatio = screenH > 0 ? window.innerHeight / screenH : 1;
      const activeTag = (document.activeElement?.tagName ?? '').toUpperCase();
      const keyboardLikelyOpen = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

      const looksSplit =
        (screenW >= 420 && widthRatio < 0.65) || (!keyboardLikelyOpen && heightRatio < 0.55);
      setIsSplitScreen(looksSplit);
      if (looksSplit && !splitReportedRef.current) {
        splitReportedRef.current = true;
        onViolationRef.current({
          eventType: 'WINDOW_RESIZE',
          severity: 'HIGH',
          metadata: {
            widthRatio: Number(widthRatio.toFixed(2)),
            heightRatio: Number(heightRatio.toFixed(2)),
          },
        });
      } else if (!looksSplit) {
        splitReportedRef.current = false;
      }
    };

    // Android / Browser Back button trap
    try {
      window.history.pushState({ examGuard: true }, '');
    } catch {
      // ignore sandbox history errors
    }
    const onPopState = () => {
      try {
        window.history.pushState({ examGuard: true }, '');
      } catch {
        // ignore
      }
      showToast('Tombol Kembali dikunci selama Blok Tes berlangsung.');
      onViolationRef.current({
        eventType: 'BACK_NAV_ATTEMPT',
        severity: 'MEDIUM',
      });
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const onClipboard = (e: Event) => {
      e.preventDefault();
      showToast('Salin, tempel, dan klik kanan dinonaktifkan selama ujian.');
      onViolationRef.current({
        eventType: 'COPY_ATTEMPT',
        severity: 'MEDIUM',
        metadata: { action: e.type },
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        setPrivacyShield(true);
        window.setTimeout(() => setPrivacyShield(false), 1200);
        showToast('Tangkapan layar terdeteksi dan dicatat ke log pengawas.');
        onViolationRef.current({
          eventType: 'SHORTCUT_BLOCKED',
          severity: 'MEDIUM',
          metadata: { key: 'PrintScreen' },
        });
        return;
      }
      const isDevTools =
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(k));
      const isBlockedCombo =
        (e.ctrlKey || e.metaKey) && ['c', 'x', 'v', 'a', 'p', 's', 'u'].includes(k);

      if (isDevTools || isBlockedCombo) {
        const tag = (document.activeElement?.tagName ?? '').toUpperCase();
        // Allow Ctrl+A inside student's own essay textarea for usability, still block copy/paste/devtools
        if (k === 'a' && !isDevTools && (tag === 'TEXTAREA' || tag === 'INPUT')) {
          return;
        }
        e.preventDefault();
        showToast(`Pintasan keyboard (${e.key}) dinonaktifkan selama ujian.`);
        onViolationRef.current({
          eventType: 'SHORTCUT_BLOCKED',
          severity: 'MEDIUM',
          metadata: { key: e.key, ctrl: e.ctrlKey, meta: e.metaKey, shift: e.shiftKey },
        });
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('contextmenu', onClipboard);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (graceTimerRef.current !== null) window.clearTimeout(graceTimerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('contextmenu', onClipboard);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, sessionStatus]);

  const watermarkText = `${studentName || 'Siswa'} · ${studentNisn || '-'} · ${clockLabel}`;
  const infoNotifs = notifications.filter((n) => n.type === 'INFO' && !n.requireAck);
  const blockingNotif = notifications.find(
    (n) => n.requireAck || n.type === 'WARNING' || n.type === 'URGENT'
  );

  const needsFullscreenGate =
    active && sessionStatus === 'IN_PROGRESS' && canFullscreen && !inFullscreen;

  const isLocked = active && sessionStatus === 'LOCKED';

  return (
    <div className="relative overscroll-none touch-pan-y select-none">
      {/* Dynamic Diagonal Watermark Overlay */}
      {active && sessionStatus !== 'SUBMITTED' && sessionStatus !== 'FORCE_SUBMITTED' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none opacity-[0.06]"
        >
          <div className="grid h-[140%] w-[140%] -translate-x-[15%] -translate-y-[15%] -rotate-24 grid-cols-3 gap-12 place-items-center">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="whitespace-nowrap font-mono text-sm font-semibold tracking-wider text-[#EEF5FA]"
              >
                {watermarkText}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Non-blocking INFO Teacher Notification Banner */}
      {active && infoNotifs.length > 0 && !isLocked && (
        <div className="fixed left-4 right-4 top-4 z-40 mx-auto max-w-xl space-y-2">
          {infoNotifs.map((n) => (
            <div
              key={n.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#38BDF8]/60 bg-[#0B253A]/95 px-4 py-3 text-xs text-[#E0F2FE] shadow-lg backdrop-blur-md"
            >
              <div className="flex items-start gap-2.5">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <div>
                  <p className="font-semibold text-white">Pesan dari Guru Pengawas</p>
                  <p className="mt-0.5 leading-relaxed">{n.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAckNotification(n.id)}
                className="shrink-0 rounded-lg border border-[#38BDF8]/40 bg-[#133A5A] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1A4B73] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Guard Warning Toast */}
      {active && guardToast && !isLocked && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-lg items-center gap-2.5 rounded-xl border border-[#F59E0B]/70 bg-[#451A03]/95 px-4 py-2.5 text-xs font-medium text-[#FEF3C7] shadow-lg"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#FBBF24]" />
          <span>{guardToast}</span>
        </div>
      )}

      {/* Main Protected Exam Content */}
      <div
        className={
          needsFullscreenGate || isLocked || isSplitScreen || privacyShield || blockingNotif
            ? 'pointer-events-none select-none blur-md opacity-25'
            : ''
        }
      >
        {children}
      </div>

      {/* Temporary PrintScreen Privacy Shield */}
      {active && privacyShield && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09131D]/98 text-center p-6">
          <div className="max-w-sm space-y-2">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#FBBF24]" />
            <p className="text-base font-semibold text-white">Tangkapan layar dibatasi</p>
            <p className="text-xs text-[#9EB5C9]">
              Aktivitas tercatat pada log pengawas ({watermarkText}).
            </p>
          </div>
        </div>
      )}

      {/* Mandatory Fullscreen Gate Overlay (Android Chrome & Desktop only; iPhone Safari skips) */}
      {needsFullscreenGate && !isLocked && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060D14]/92 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-[#1F537D] bg-[#0B1724] p-6 text-center space-y-4 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#132B43] border border-[#38BDF8]/40 text-[#38BDF8]">
              <Maximize2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#EEF5FA]">
                Mode Layar Penuh Wajib
              </h3>
              <p className="text-xs text-[#9EB5C9] leading-relaxed">
                Lembar soal disembunyikan hingga Anda kembali ke mode layar penuh. Pastikan mode{' '}
                <strong>Jangan Ganggu (Do Not Disturb)</strong> aktif agar notifikasi tidak memicu
                pelanggaran.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void requestExamFullscreen()}
              className="w-full min-h-[46px] rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#04131E] font-semibold text-sm transition-colors cursor-pointer"
            >
              Masuk Layar Penuh &amp; Lanjutkan
            </button>
          </div>
        </div>
      )}

      {/* Split-Screen / Floating Window Blocking Overlay */}
      {active && isSplitScreen && !isLocked && !needsFullscreenGate && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060D14]/94 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-[#F59E0B]/60 bg-[#231909] p-6 text-center space-y-3">
            <AlertTriangle className="mx-auto h-10 w-10 text-[#FBBF24]" />
            <h3 className="text-base font-semibold text-[#FEF3C7]">
              Layar Terbelah / Jendela Mengambang Terdeteksi
            </h3>
            <p className="text-xs text-[#FDE68A]/90 leading-relaxed">
              Kembalikan browser ke ukuran layar penuh untuk melanjutkan pengerjaan Blok Tes.
              Kejadian ini tercatat pada dasbor pengawas.
            </p>
          </div>
        </div>
      )}

      {/* Blocking WARNING / URGENT Teacher Notification Modal (requires Ack) */}
      {active && blockingNotif && !isLocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060D14]/90 p-4 backdrop-blur-md">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${
              blockingNotif.type === 'URGENT'
                ? 'border-[#BE123C] bg-[#2B0C14]'
                : 'border-[#F59E0B] bg-[#231909]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Bell
                className={`h-6 w-6 shrink-0 ${
                  blockingNotif.type === 'URGENT' ? 'text-[#FB7185]' : 'text-[#FBBF24]'
                }`}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                  {blockingNotif.type === 'URGENT'
                    ? 'Peringatan Penting dari Guru'
                    : 'Peringatan dari Guru Pengawas'}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#EEF5FA] leading-relaxed whitespace-pre-wrap">
              {blockingNotif.message}
            </p>
            <button
              type="button"
              onClick={() => onAckNotification(blockingNotif.id)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1F1B16] font-semibold text-sm hover:bg-[#F6F7F2] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Saya Mengerti</span>
            </button>
          </div>
        </div>
      )}

      {/* Server-Driven LOCKED Session Overlay */}
      {isLocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18070B]/96 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-[#BE123C]/70 bg-[#2B0C14] p-6 text-center space-y-4 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4C0519] border border-[#FB7185]/40 text-[#FDA4AF]">
              <Lock className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[#FFF1F2]">
                Sesi Ujian Dikunci
              </h3>
              <p className="text-xs font-semibold text-[#FDA4AF] tabular-nums">
                Pelanggaran tercatat: {violationCount} / 3
              </p>
              <p className="text-sm text-[#FFE4E6] leading-relaxed pt-1">
                {lockedReason ||
                  'Sesi dikunci. Temui Guru pengawas di kelas untuk klarifikasi dan pembukaan kunci.'}
              </p>
            </div>
            <p className="rounded-xl border border-[#FB7185]/25 bg-[#1C060B] px-3.5 py-2.5 text-xs text-[#FECDD3] leading-relaxed">
              Jawabanmu yang sudah terisi tersimpan aman di server. Layar soal akan terbuka kembali
              secara otomatis begitu Guru menekan tombol <strong>Buka Kunci</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
