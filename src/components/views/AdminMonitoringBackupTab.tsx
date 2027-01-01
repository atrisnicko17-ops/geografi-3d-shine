import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  adminDownloadBackup,
  adminGetMonitoring,
  type AdminMonitoringSnapshot,
} from '../../services/portalService';

export const LAST_BACKUP_STORAGE_KEY = 'antrogeopkn10_last_backup_at';
export const BACKUP_INTERVAL_DAYS = 14;

export function getBackupReminderState(): {
  lastBackupIso: string | null;
  daysSince: number | null;
  isOverdue: boolean;
  nextBackupDateLabel: string | null;
} {
  try {
    const raw = window.localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
    if (!raw) {
      return { lastBackupIso: null, daysSince: null, isOverdue: true, nextBackupDateLabel: null };
    }
    const lastMs = Date.parse(raw);
    if (!Number.isFinite(lastMs)) {
      return { lastBackupIso: null, daysSince: null, isOverdue: true, nextBackupDateLabel: null };
    }
    const daysSince = Math.max(0, Math.floor((Date.now() - lastMs) / 86_400_000));
    const nextDate = new Date(lastMs + BACKUP_INTERVAL_DAYS * 86_400_000);
    return {
      lastBackupIso: raw,
      daysSince,
      isOverdue: daysSince >= BACKUP_INTERVAL_DAYS,
      nextBackupDateLabel: nextDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };
  } catch {
    return { lastBackupIso: null, daysSince: null, isOverdue: true, nextBackupDateLabel: null };
  }
}

export interface AdminMonitoringBackupTabProps {
  teacherEmail?: string | null;
  onToast: (kind: 'ok' | 'err', text: string) => void;
  onBackupCompleted?: () => void;
}

export const AdminMonitoringBackupTab: React.FC<AdminMonitoringBackupTabProps> = ({
  teacherEmail,
  onToast,
  onBackupCompleted,
}) => {
  const [data, setData] = useState<AdminMonitoringSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [reminder, setReminder] = useState(() => getBackupReminderState());

  const loadMonitoring = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await adminGetMonitoring();
      setData(snap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMonitoring();
    setReminder(getBackupReminderState());
  }, [loadMonitoring]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const ok = await adminDownloadBackup();
      if (ok) {
        try {
          window.localStorage.setItem(LAST_BACKUP_STORAGE_KEY, new Date().toISOString());
        } catch {
          // ignore storage errors
        }
        setReminder(getBackupReminderState());
        onBackupCompleted?.();
        onToast('ok', 'Backup database berhasil diunduh.');
      } else {
        onToast('err', 'Gagal membuat backup.');
      }
    } finally {
      setDownloading(false);
    }
  };

  const mailtoSubject = encodeURIComponent(
    `Laporan Monitoring AntroGeoPKN10 — ${new Date().toLocaleDateString('id-ID')}`
  );
  const mailtoBody = encodeURIComponent(
    data
      ? `Ringkasan AntroGeoPKN10:\n- Siswa terdaftar: ${data.counts.students}\n- Aktivitas tonton/baca: ${data.counts.activities}\n- Percobaan kuis: ${data.counts.quizAttempts}\n- Pengumpulan Blok Tes: ${data.counts.submissions}\n- Error 24 jam: ${data.counts.errorLogs24h}\n- Verifikasi bot: ${data.features.turnstileEnabled ? 'Aktif' : 'Nonaktif'}\n- Penyimpanan video R2: ${data.features.r2Enabled ? 'Aktif' : 'Menunggu aktivasi'}\n`
      : 'Laporan AntroGeoPKN10'
  );
  const emailTarget = teacherEmail || 'atris.nicko17@admin.sma.belajar.id';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">Monitoring &amp; Backup</h2>
          <p className="text-xs text-[#6B7280]">
            Khusus Guru. Pantau kondisi sistem dan simpan cadangan data berkala.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadMonitoring()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat ulang</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
          <p className="text-xs text-[#6B7280]">Akun siswa</p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">
            {data?.counts.students ?? '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
          <p className="text-xs text-[#6B7280]">Log aktivitas belajar</p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">
            {data?.counts.activities ?? '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
          <p className="text-xs text-[#6B7280]">Riwayat kuis</p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#111827]">
            {data?.counts.quizAttempts ?? '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
          <p className="text-xs text-[#6B7280]">Error 24 jam</p>
          <p
            className={`mt-1.5 text-xl font-semibold tabular-nums ${
              (data?.counts.errorLogs24h ?? 0) > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {data?.counts.errorLogs24h ?? '—'}
          </p>
        </div>
      </div>

      {/* Protection & Storage Status */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[#111827]">Verifikasi Anti-Bot</p>
            <p className="text-xs text-[#6B7280]">
              {data?.features.turnstileEnabled ? 'Aktif pada login Siswa & Guru' : 'Belum aktif'}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Database className="h-4 w-4 text-[#111827] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[#111827]">Batas Salah Login</p>
            <p className="text-xs text-[#6B7280]">
              Maksimal {data?.features.maxLoginStrikes ?? 3} kali sebelum kunci 15 menit
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <HardDrive className="h-4 w-4 text-[#6B7280] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[#111827]">Penyimpanan Video</p>
            <p className="text-xs text-[#6B7280]">
              {data?.features.r2Enabled ? 'Bucket R2 aktif' : 'Mode CDN cadangan (R2 siap dihubungkan)'}
            </p>
          </div>
        </div>
      </section>

      {/* Backup & Email Actions */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-4">
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            reminder.isOverdue
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {reminder.isOverdue ? (
              <AlertTriangle className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
            )}
            <div>
              <p className="font-semibold">
                Pengingat Backup Berkala (Setiap {BACKUP_INTERVAL_DAYS} Hari)
              </p>
              <p className="mt-0.5 opacity-90">
                {reminder.lastBackupIso
                  ? reminder.isOverdue
                    ? `Backup terakhir ${reminder.daysSince} hari lalu. Unduh cadangan terbaru lalu simpan ke Google Drive Backup AntroGeoPKN10.`
                    : `Backup terakhir: ${new Date(reminder.lastBackupIso).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })} (${reminder.daysSince} hari lalu). Jadwal berikutnya: ${reminder.nextBackupDateLabel}.`
                  : 'Belum ada catatan backup dari browser ini. Disarankan mengunduh backup pertama lalu mengunggahnya ke Google Drive Backup AntroGeoPKN10.'}
              </p>
            </div>
          </div>
          {reminder.isOverdue ? (
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownload()}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-800 px-3 text-xs font-medium text-white hover:bg-amber-900 cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh Backup Sekarang</span>
            </button>
          ) : null}
        </div>

        <h3 className="text-sm font-semibold text-[#111827]">Cadangan &amp; Notifikasi Email</h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownload()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#111827] px-4 text-xs font-medium text-white hover:bg-[#1F2937] cursor-pointer disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Menyiapkan...' : 'Unduh backup JSON'}</span>
          </button>
          <a
            href={`mailto:${emailTarget}?subject=${mailtoSubject}&body=${mailtoBody}`}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-4 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA]"
          >
            <Mail className="h-4 w-4" />
            <span>Kirim ringkasan ke email</span>
          </a>
        </div>
        <p className="text-xs text-[#6B7280]">
          Simpan file backup JSON ke folder Google Drive <strong>Backup AntroGeoPKN10</strong> pada akun Google Anda.
        </p>
      </section>

      {/* Error Logs */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[#111827]">Catatan error sistem (30 terbaru)</h3>
        {!data || data.errorLogs.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Tidak ada error sistem tercatat.</span>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F3F6] max-h-[340px] overflow-y-auto">
            {data.errorLogs.map((err) => (
              <div key={err.id} className="py-2.5 text-xs flex flex-wrap justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-[#111827]">
                    {err.status_code} · {err.path}
                  </p>
                  <p className="text-[#6B7280] break-words">{err.message}</p>
                </div>
                <span className="shrink-0 tabular-nums text-[11px] text-[#6B7280]">
                  {new Date(err.created_at).toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
