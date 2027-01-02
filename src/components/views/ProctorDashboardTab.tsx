import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Lock,
  MessageSquare,
  Radio,
  RefreshCw,
  Send,
  ShieldAlert,
  Smartphone,
  StopCircle,
  Unlock,
  X,
} from 'lucide-react';
import {
  fetchProctorNotifications,
  fetchProctorSessionLogs,
  fetchProctorSessions,
  formatTaskServiceError,
  proctorForceSubmitSession,
  proctorLockSession,
  proctorSendNotification,
  proctorUnlockSession,
  type ExamSecurityLogItem,
  type ProctorKpiSummary,
  type ProctorNotificationRecord,
  type ProctorSessionRow,
} from '../../services/taskService';
import type { TaskAssignmentMeta } from '../../types/geosfer';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { formatFriendlyError } from '../../lib/errorMessages';

export interface ProctorDashboardTabProps {
  assignments: TaskAssignmentMeta[];
  onToast: (kind: 'ok' | 'err', text: string) => void;
}

const EVENT_LABELS: Record<string, string> = {
  SESSION_STARTED: 'Mulai ujian',
  TAB_SWITCH: 'Pindah tab / keluar layar',
  EXIT_FULLSCREEN: 'Keluar layar penuh',
  WINDOW_RESIZE: 'Layar terbelah / split-screen',
  BACK_NAV_ATTEMPT: 'Menekan tombol Kembali',
  COPY_ATTEMPT: 'Upaya salin / tempel / klik kanan',
  SHORTCUT_BLOCKED: 'Pintasan keyboard diblokir',
  DUPLICATE_LOGIN: 'Login perangkat ganda',
  DEVICE_REBOUND: 'Ganti perangkat (disetujui Guru)',
  LOCKED_BY_SYSTEM: 'Terkunci otomatis (3× pelanggaran)',
  LOCKED_BY_PROCTOR: 'Dikunci oleh Guru',
  UNLOCKED_BY_PROCTOR: 'Dibuka oleh Guru',
  FORCE_SUBMITTED_BY_PROCTOR: 'Diakhiri paksa oleh Guru',
  AUTO_SUBMITTED_TIMEOUT: 'Dikirim otomatis (waktu habis)',
};

const SEVERITY_BADGE: Record<string, string> = {
  LOW: 'bg-[#ECEEE8] text-[#5A5248]',
  MEDIUM: 'bg-[#FEF3C7] text-[#92400E]',
  HIGH: 'bg-[#FFEDD5] text-[#9A3412]',
  CRITICAL: 'bg-[#FEE2E2] text-[#991B1B]',
};

export const ProctorDashboardTab: React.FC<ProctorDashboardTabProps> = ({
  assignments,
  onToast,
}) => {
  const [selectedAsgId, setSelectedAsgId] = useState<string>(assignments[0]?.id ?? '');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [kpi, setKpi] = useState<ProctorKpiSummary>({
    total: 0,
    online: 0,
    offline: 0,
    warning: 0,
    locked: 0,
    submitted: 0,
  });
  const [sessions, setSessions] = useState<ProctorSessionRow[]>([]);
  const [recentNotifs, setRecentNotifs] = useState<ProctorNotificationRecord[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('-');

  // Audit Drawer
  const [drawerSession, setDrawerSession] = useState<ProctorSessionRow | null>(null);
  const drawerSessionIdRef = useRef<string | null>(null);
  drawerSessionIdRef.current = drawerSession?.id ?? null;
  const [drawerLogs, setDrawerLogs] = useState<ExamSecurityLogItem[]>([]);
  const [drawerNotifs, setDrawerNotifs] = useState<ProctorNotificationRecord[]>([]);
  const [drawerLoading, setDrawerLoading] = useState<boolean>(false);

  // Notification composer
  const [notifTargetId, setNotifTargetId] = useState<string>(''); // '' = broadcast
  const [notifType, setNotifType] = useState<'INFO' | 'WARNING' | 'URGENT'>('INFO');
  const [notifMessage, setNotifMessage] = useState<string>('');
  const [notifRequireAck, setNotifRequireAck] = useState<boolean>(false);
  const [notifSending, setNotifSending] = useState<boolean>(false);

  // Confirm dialogs (force submit & broadcast)
  const [confirmForceSession, setConfirmForceSession] = useState<ProctorSessionRow | null>(null);
  const [confirmBroadcastOpen, setConfirmBroadcastOpen] = useState<boolean>(false);

  // Sync default assignment when list arrives
  useEffect(() => {
    if (!selectedAsgId && assignments.length > 0) {
      setSelectedAsgId(assignments[0].id);
    }
  }, [assignments, selectedAsgId]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!selectedAsgId) return;
      if (!silent) setLoading(true);
      try {
        const [sessRes, notifsRes] = await Promise.all([
          fetchProctorSessions(selectedAsgId),
          fetchProctorNotifications(selectedAsgId),
        ]);
        setKpi(sessRes.kpi);
        setSessions(sessRes.sessions);
        setRecentNotifs(notifsRes);
        setLastUpdated(
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        if (drawerSessionIdRef.current) {
          const fresh = sessRes.sessions.find((s) => s.id === drawerSessionIdRef.current);
          if (fresh) setDrawerSession(fresh);
        }
      } catch (err) {
        if (!silent) {
          onToast('err', formatFriendlyError(err, formatTaskServiceError(err, 'Gagal memuat data pengawas.')));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [selectedAsgId, onToast]
  );

  useEffect(() => {
    void loadData(false);
  }, [selectedAsgId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smart Polling every 8s when enabled & tab visible (100% Free-Tier friendly)
  useEffect(() => {
    if (!autoRefresh || !selectedAsgId) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        void loadData(true);
      }
    }, 8000);
    return () => window.clearInterval(interval);
  }, [autoRefresh, selectedAsgId, loadData]);

  const openAuditDrawer = async (session: ProctorSessionRow) => {
    setDrawerSession(session);
    setDrawerLoading(true);
    try {
      const res = await fetchProctorSessionLogs(session.id);
      setDrawerLogs(res.logs);
      setDrawerNotifs(res.notifications);
    } catch (err) {
      onToast('err', formatTaskServiceError(err, 'Gagal memuat log audit siswa.'));
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleLock = async (session: ProctorSessionRow) => {
    try {
      await proctorLockSession(session.id);
      onToast('ok', `Sesi ${session.studentName} berhasil dikunci.`);
      await loadData(true);
      if (drawerSession?.id === session.id) await openAuditDrawer(session);
    } catch (err) {
      onToast('err', formatTaskServiceError(err, 'Gagal mengunci sesi.'));
    }
  };

  const handleUnlock = async (
    session: ProctorSessionRow,
    opts: { resetStrikes?: boolean; allowRebind?: boolean }
  ) => {
    try {
      await proctorUnlockSession(session.id, opts);
      onToast(
        'ok',
        opts.allowRebind
          ? `Reset perangkat diizinkan untuk ${session.studentName}.`
          : opts.resetStrikes
            ? `Sesi ${session.studentName} dibuka & pelanggaran direset.`
            : `Sesi ${session.studentName} dibuka kembali.`
      );
      await loadData(true);
      if (drawerSession?.id === session.id) await openAuditDrawer(session);
    } catch (err) {
      onToast('err', formatTaskServiceError(err, 'Gagal membuka kunci sesi.'));
    }
  };

  const handleForceSubmit = (session: ProctorSessionRow) => {
    setConfirmForceSession(session);
  };

  const executeForceSubmit = async () => {
    if (!confirmForceSession) return;
    const session = confirmForceSession;
    setConfirmForceSession(null);
    try {
      await proctorForceSubmitSession(session.id);
      onToast('ok', `Ujian ${session.studentName} berhasil diakhiri paksa.`);
      await loadData(true);
      if (drawerSession?.id === session.id) await openAuditDrawer(session);
    } catch (err) {
      onToast('err', formatFriendlyError(err, formatTaskServiceError(err, 'Gagal mengakhiri paksa ujian.')));
    }
  };

  const executeSendNotification = async () => {
    if (!selectedAsgId || !notifMessage.trim() || notifSending) return;
    setConfirmBroadcastOpen(false);
    setNotifSending(true);
    try {
      await proctorSendNotification({
        assignmentId: selectedAsgId,
        targetSessionId: notifTargetId || null,
        type: notifType,
        message: notifMessage.trim(),
        requireAck: notifRequireAck || notifType !== 'INFO',
      });
      setNotifMessage('');
      onToast(
        'ok',
        notifTargetId ? 'Pesan individu terkirim ke siswa.' : 'Pesan broadcast terkirim ke kelas.'
      );
      await loadData(true);
    } catch (err) {
      onToast('err', formatFriendlyError(err, formatTaskServiceError(err, 'Gagal mengirim pemberitahuan.')));
    } finally {
      setNotifSending(false);
    }
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsgId || !notifMessage.trim()) return;
    if (!notifTargetId) {
      setConfirmBroadcastOpen(true);
      return;
    }
    void executeSendNotification();
  };

  const statusDotAndLabel = useCallback((s: ProctorSessionRow) => {
    if (s.status === 'SUBMITTED' || s.status === 'FORCE_SUBMITTED') {
      return {
        dot: 'bg-[#2563EB]',
        label: s.status === 'FORCE_SUBMITTED' ? 'Diakhiri paksa' : 'Selesai',
      };
    }
    if (s.status === 'LOCKED') {
      return { dot: 'bg-[#DC2626]', label: 'Terkunci' };
    }
    if (!s.isOnline) {
      return { dot: 'bg-[#9CA3AF]', label: 'Terputus' };
    }
    if (s.violationCount > 0) {
      return { dot: 'bg-[#D97706]', label: 'Peringatan' };
    }
    return { dot: 'bg-[#16A34A]', label: 'Online' };
  }, []);

  const selectedAsg = useMemo(
    () => assignments.find((a) => a.id === selectedAsgId) ?? null,
    [assignments, selectedAsgId]
  );

  return (
    <section className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1F1B16]">Pengawas Live</h2>
          <p className="mt-1 text-sm text-[#6E655A]">
            Pantau progres, status koneksi, log keamanan, dan kirim pemberitahuan langsung (polling
            hemat kuota tiap 8 detik).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end flex-wrap gap-2.5">
          <div className="flex-1 min-w-[220px] max-w-md">
            <label
              htmlFor="proctor-assignment-select"
              className="block text-xs font-medium text-[#5A5248] mb-1"
            >
              Paket Blok Tes
            </label>
            <select
              id="proctor-assignment-select"
              aria-label="Pilih paket Blok Tes untuk diawasi"
              value={selectedAsgId}
              onChange={(e) => {
                setSelectedAsgId(e.target.value);
                setDrawerSession(null);
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#1F1B16]/15 bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#1F1B16]"
            >
              {assignments.length === 0 ? (
                <option value="">Belum ada paket Blok Tes</option>
              ) : (
                assignments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer ${
              autoRefresh
                ? 'border-[#15803D]/30 bg-[#F0FDF4] text-[#166534]'
                : 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#5A5248]'
            }`}
          >
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{autoRefresh ? 'Auto 8 dtk: Aktif' : 'Auto 8 dtk: Jeda'}</span>
          </button>

          <button
            type="button"
            onClick={() => void loadData(false)}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/15 bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#1F1B16] hover:bg-[#ECEEE8] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Muat ulang</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#6E655A]">Total peserta</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#1F1B16]">{kpi.total}</p>
        </div>
        <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#6E655A]">
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" /> Online
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#166534]">{kpi.online}</p>
        </div>
        <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#6E655A]">
            <span className="h-2 w-2 rounded-full bg-[#9CA3AF]" aria-hidden="true" /> Offline (&gt;30d)
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#5A5248]">{kpi.offline}</p>
        </div>
        <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#6E655A]">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" aria-hidden="true" /> Peringatan / Kunci
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#991B1B]">
            {kpi.warning + kpi.locked}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-4">
          <p className="flex items-center gap-1.5 text-xs text-[#6E655A]">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" aria-hidden="true" /> Selesai
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#1D4ED8]">
            {kpi.submitted}
          </p>
        </div>
      </div>

      {/* Monitoring Grid / Table */}
      <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F1B16]/10 bg-[#F6F7F2] px-4 py-2.5 text-xs text-[#5A5248]">
          <span className="font-medium">
            Daftar sesi · {selectedAsg?.title ?? 'Blok Tes'}
          </span>
          <span className="tabular-nums text-xs text-[#6E655A]">
            Pembaruan terakhir: {lastUpdated}
          </span>
        </div>

        {/* Mobile Stacked Cards (< md) */}
        <div className="md:hidden divide-y divide-[#1F1B16]/10">
          {sessions.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-[#6E655A]">
              Belum ada siswa yang memulai Blok Tes ini.
            </p>
          ) : (
            sessions.map((s) => {
              const st = statusDotAndLabel(s);
              const pct =
                s.totalQuestions > 0
                  ? Math.min(100, Math.round((s.answeredCount / s.totalQuestions) * 100))
                  : 0;
              const isActive = s.status === 'IN_PROGRESS' || s.status === 'LOCKED';
              return (
                <div key={s.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void openAuditDrawer(s)}
                      className="text-left cursor-pointer"
                    >
                      <p className="font-semibold text-[#1F1B16]">{s.studentName}</p>
                      <p className="text-xs text-[#6E655A] tabular-nums">
                        {s.studentClass} · {s.studentNisn}
                      </p>
                    </button>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1B16] shrink-0">
                      <span className={`h-2 w-2 rounded-full ${st.dot}`} aria-hidden="true" />
                      {st.label}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#5A5248] tabular-nums">
                      <span>Progres: Soal No. {s.currentQuestionNo}</span>
                      <span>
                        {s.answeredCount}/{s.totalQuestions} terjawab
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEE8]">
                      <div
                        className="h-full bg-[#1F1B16] transition-[width] duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium tabular-nums ${
                        s.status === 'LOCKED' || s.violationCount >= 3
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : s.violationCount > 0
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#F0FDF4] text-[#166534]'
                      }`}
                    >
                      {s.violationCount > 0 && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
                      {s.violationCount}/3 pelanggaran
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openAuditDrawer(s)}
                        className="min-h-[36px] rounded-lg border border-[#1F1B16]/15 px-2.5 text-xs font-medium text-[#1F1B16] cursor-pointer"
                      >
                        Audit
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotifTargetId(s.id)}
                        aria-label={`Kirim pesan ke ${s.studentName}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#1F1B16]/15 text-[#5A5248] cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                      {isActive && s.status === 'IN_PROGRESS' && (
                        <button
                          type="button"
                          onClick={() => void handleLock(s)}
                          aria-label={`Kunci sesi ${s.studentName}`}
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] text-[#991B1B] cursor-pointer"
                        >
                          <Lock className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {isActive && s.status === 'LOCKED' && (
                        <button
                          type="button"
                          onClick={() => void handleUnlock(s, { resetStrikes: false })}
                          aria-label={`Buka kunci sesi ${s.studentName}`}
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] text-[#166534] cursor-pointer"
                        >
                          <Unlock className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => handleForceSubmit(s)}
                          aria-label={`Akhiri paksa sesi ${s.studentName}`}
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#1F1B16]/15 text-[#991B1B] cursor-pointer"
                        >
                          <StopCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1F1B16]/8 text-[#6E655A]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Peserta</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Progres soal</th>
                <th className="px-4 py-2.5 font-medium">Keamanan</th>
                <th className="px-4 py-2.5 font-medium text-right">Aksi cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1B16]/8">
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#6E655A]">
                    Belum ada siswa yang memulai Blok Tes ini.
                  </td>
                </tr>
              ) : (
                sessions.map((s) => {
                  const st = statusDotAndLabel(s);
                  const pct =
                    s.totalQuestions > 0
                      ? Math.min(100, Math.round((s.answeredCount / s.totalQuestions) * 100))
                      : 0;
                  const isActive = s.status === 'IN_PROGRESS' || s.status === 'LOCKED';

                  return (
                    <tr key={s.id} className="hover:bg-[#F6F7F2]/60">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void openAuditDrawer(s)}
                          className="text-left cursor-pointer"
                        >
                          <p className="font-medium text-[#1F1B16] hover:underline">
                            {s.studentName}
                          </p>
                          <p className="text-xs text-[#6E655A] tabular-nums">
                            {s.studentClass} · {s.studentNisn}
                          </p>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1B16]">
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} aria-hidden="true" />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 min-w-[160px]">
                        <div className="flex items-center justify-between text-xs text-[#5A5248] tabular-nums">
                          <span>No. {s.currentQuestionNo}</span>
                          <span>
                            {s.answeredCount}/{s.totalQuestions}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEE8]">
                          <div
                            className="h-full bg-[#1F1B16] transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={`inline-flex w-fit items-center gap-1 rounded px-2 py-0.5 text-xs font-medium tabular-nums ${
                              s.status === 'LOCKED' || s.violationCount >= 3
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : s.violationCount > 0
                                  ? 'bg-[#FEF3C7] text-[#92400E]'
                                  : 'bg-[#F0FDF4] text-[#166534]'
                            }`}
                          >
                            {s.violationCount > 0 && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
                            {s.violationCount}/3 pelanggaran
                          </span>
                          {s.lastViolation && (
                            <span className="text-xs text-[#6E655A] truncate max-w-[200px]">
                              {EVENT_LABELS[s.lastViolation.eventType] ?? s.lastViolation.eventType}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void openAuditDrawer(s)}
                            title="Detail audit"
                            className="rounded-lg border border-[#1F1B16]/12 px-2.5 py-1.5 text-xs font-medium text-[#1F1B16] hover:bg-[#ECEEE8] cursor-pointer"
                          >
                            Audit
                          </button>
                          <button
                            type="button"
                            onClick={() => setNotifTargetId(s.id)}
                            title="Kirim pesan ke siswa"
                            aria-label={`Kirim pesan ke ${s.studentName}`}
                            className="rounded-lg border border-[#1F1B16]/12 p-1.5 text-[#5A5248] hover:text-[#1F1B16] cursor-pointer"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </button>
                          {isActive && s.status === 'IN_PROGRESS' && (
                            <button
                              type="button"
                              onClick={() => void handleLock(s)}
                              title="Kunci sesi"
                              aria-label={`Kunci sesi ${s.studentName}`}
                              className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] p-1.5 text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              <Lock className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {isActive && s.status === 'LOCKED' && (
                            <button
                              type="button"
                              onClick={() => void handleUnlock(s, { resetStrikes: false })}
                              title="Buka kunci sesi"
                              aria-label={`Buka kunci sesi ${s.studentName}`}
                              className="rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] p-1.5 text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
                            >
                              <Unlock className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {isActive && (
                            <button
                              type="button"
                              onClick={() => handleForceSubmit(s)}
                              title="Akhiri paksa"
                              aria-label={`Akhiri paksa sesi ${s.studentName}`}
                              className="rounded-lg border border-[#1F1B16]/12 p-1.5 text-[#5A5248] hover:text-[#991B1B] cursor-pointer"
                            >
                              <StopCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notification Composer & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSendNotification}
          className="lg:col-span-6 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#1F1B16]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#1F1B16]">
              Kirim pemberitahuan ke lembar ujian
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="proctor-notif-target"
                className="block text-xs font-medium text-[#5A5248] mb-1"
              >
                Target penerima
              </label>
              <select
                id="proctor-notif-target"
                aria-label="Target penerima pemberitahuan"
                value={notifTargetId}
                onChange={(e) => setNotifTargetId(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#1F1B16]/15 bg-[#F6F7F2] px-3 py-2 text-xs"
              >
                <option value="">Seluruh peserta (broadcast)</option>
                {sessions
                  .filter((s) => s.status === 'IN_PROGRESS' || s.status === 'LOCKED')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentName} ({s.studentClass})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="proctor-notif-type"
                className="block text-xs font-medium text-[#5A5248] mb-1"
              >
                Tingkat pesan
              </label>
              <select
                id="proctor-notif-type"
                aria-label="Tingkat pesan pemberitahuan"
                value={notifType}
                onChange={(e) => {
                  const val = e.target.value as 'INFO' | 'WARNING' | 'URGENT';
                  setNotifType(val);
                  if (val !== 'INFO') setNotifRequireAck(true);
                }}
                className="w-full min-h-[44px] rounded-lg border border-[#1F1B16]/15 bg-[#F6F7F2] px-3 py-2 text-xs"
              >
                <option value="INFO">Info (banner atas)</option>
                <option value="WARNING">Peringatan (wajib konfirmasi)</option>
                <option value="URGENT">Mendesak (wajib konfirmasi)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="proctor-notif-message"
              className="block text-xs font-medium text-[#5A5248] mb-1"
            >
              Isi pesan
            </label>
            <textarea
              id="proctor-notif-message"
              rows={3}
              required
              maxLength={500}
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              placeholder="Contoh: Sisa waktu 10 menit lagi, pastikan seluruh jawaban sudah terisi."
              className="w-full rounded-lg border border-[#1F1B16]/15 bg-[#F6F7F2] p-3 text-xs text-[#1F1B16]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-[#5A5248] cursor-pointer">
              <input
                type="checkbox"
                checked={notifRequireAck || notifType !== 'INFO'}
                disabled={notifType !== 'INFO'}
                onChange={(e) => setNotifRequireAck(e.target.checked)}
              />
              <span>Wajib tekan &ldquo;Saya Mengerti&rdquo;</span>
            </label>

            <button
              type="submit"
              disabled={notifSending || !notifMessage.trim()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1F1B16] px-4 py-2 text-xs font-medium text-white hover:bg-[#332E27] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{notifSending ? 'Mengirim...' : notifTargetId ? 'Kirim pesan' : 'Broadcast kelas'}</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 rounded-xl border border-[#1F1B16]/10 bg-[#FFFFFF] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1F1B16]">Riwayat pemberitahuan</h3>
          <div className="divide-y divide-[#1F1B16]/8 max-h-[260px] overflow-y-auto">
            {recentNotifs.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#6E655A]">
                Belum ada pesan yang dikirim untuk Blok Tes ini.
              </p>
            ) : (
              recentNotifs.map((n) => (
                <div key={n.id} className="py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#1F1B16]">
                      {n.targetStudentName ? `Ke ${n.targetStudentName}` : 'Broadcast kelas'}
                    </span>
                    <span className="text-xs text-[#6E655A] tabular-nums">
                      {n.type} · dibaca {n.readCount ?? 0}
                    </span>
                  </div>
                  <p className="text-[#5A5248] leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Audit Trail Slide-over Drawer */}
      {drawerSession && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1F1B16]/35 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#1F1B16]/10 p-5">
              <div>
                <h3 className="text-base font-semibold text-[#1F1B16]">
                  {drawerSession.studentName}
                </h3>
                <p className="text-xs text-[#6E655A] tabular-nums">
                  {drawerSession.studentClass} · NISN {drawerSession.studentNisn} ·{' '}
                  {drawerSession.violationCount}/3 pelanggaran
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerSession(null)}
                className="rounded-lg p-1.5 text-[#5A5248] hover:bg-[#ECEEE8] cursor-pointer"
                aria-label="Tutup panel audit"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Proctor Controls inside Drawer */}
            {(drawerSession.status === 'IN_PROGRESS' || drawerSession.status === 'LOCKED') && (
              <div className="grid grid-cols-2 gap-2 border-b border-[#1F1B16]/10 bg-[#F6F7F2] p-4">
                {drawerSession.status === 'IN_PROGRESS' ? (
                  <button
                    type="button"
                    onClick={() => void handleLock(drawerSession)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#991B1B] px-3 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Kunci sesi</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleUnlock(drawerSession, { resetStrikes: false })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#166534] px-3 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Buka kunci</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleUnlock(drawerSession, { resetStrikes: true })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F1B16]/15 bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#1F1B16] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reset strike</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleUnlock(drawerSession, { allowRebind: true })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F1B16]/15 bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#1F1B16] cursor-pointer"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Izinkan ganti HP</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleForceSubmit(drawerSession)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B] cursor-pointer"
                >
                  <StopCircle className="h-3.5 w-3.5" />
                  <span>Akhiri paksa</span>
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B16]">
                  <ShieldAlert className="h-4 w-4" /> Kronologi log keamanan
                </h4>
                {drawerLoading ? (
                  <p className="text-xs text-[#6E655A]">Memuat log...</p>
                ) : drawerLogs.length === 0 ? (
                  <p className="text-xs text-[#6E655A]">Belum ada log keamanan tercatat.</p>
                ) : (
                  <div className="divide-y divide-[#1F1B16]/8 rounded-xl border border-[#1F1B16]/10">
                    {drawerLogs.map((log) => (
                      <div key={log.id} className="p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#1F1B16]">
                            {EVENT_LABELS[log.eventType] ?? log.eventType}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-medium ${
                              SEVERITY_BADGE[log.severity] ?? SEVERITY_BADGE.LOW
                            }`}
                          >
                            {log.severity}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E655A] tabular-nums">
                          {new Date(log.createdAt).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                          {log.durationMs ? ` · durasi ${(log.durationMs / 1000).toFixed(1)} dtk` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {drawerNotifs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-[#1F1B16]">Pesan ke siswa ini</h4>
                  <div className="divide-y divide-[#1F1B16]/8 rounded-xl border border-[#1F1B16]/10">
                    {drawerNotifs.map((n) => (
                      <div key={n.id} className="p-3 text-xs space-y-1">
                        <p className="text-[#1F1B16]">{n.message}</p>
                        <p className="text-xs text-[#6E655A] tabular-nums">
                          {n.readAt
                            ? `Dibaca pada ${new Date(n.readAt).toLocaleTimeString('id-ID')}`
                            : 'Belum dibaca'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmForceSession)}
        title="Akhiri Paksa Ujian Siswa?"
        description={
          confirmForceSession
            ? `Akhiri paksa ujian ${confirmForceSession.studentName} (${confirmForceSession.studentClass})? Jawaban terakhir akan langsung dinilai dan disimpan.`
            : ''
        }
        confirmLabel="Ya, Akhiri Paksa"
        cancelLabel="Batal"
        destructive
        onConfirm={() => void executeForceSubmit()}
        onCancel={() => setConfirmForceSession(null)}
      />

      <ConfirmDialog
        open={confirmBroadcastOpen}
        title="Kirim Pesan ke Seluruh Peserta?"
        description={`Pesan ini akan ditampilkan langsung di layar ujian seluruh peserta aktif pada ${selectedAsg?.title ?? 'Blok Tes ini'}.`}
        confirmLabel="Ya, Broadcast Sekarang"
        cancelLabel="Batal"
        loading={notifSending}
        onConfirm={() => void executeSendNotification()}
        onCancel={() => setConfirmBroadcastOpen(false)}
      />
    </section>
  );
};
