import React, { useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, LogOut } from 'lucide-react';
import { updateStudentPin } from '../../services/portalService';
import type { StudentAccountProfile } from '../../types/portal';

function mapFriendlyNetworkError(raw: unknown, fallback: string): string {
  const text =
    typeof raw === 'string'
      ? raw
      : raw instanceof Error
        ? raw.message
        : String(raw ?? '');
  if (/failed to fetch|networkerror|load failed|network request failed|err_internet_disconnected/i.test(text)) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.';
  }
  return text.trim() || fallback;
}

export interface ForceChangePinModalProps {
  studentProfile: StudentAccountProfile;
  onPinUpdated: () => void;
  onLogout: () => void;
}

export const ForceChangePinModal: React.FC<ForceChangePinModalProps> = ({
  studentProfile,
  onPinUpdated,
  onLogout,
}) => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || busy) return;
    setErrorMsg(null);
    const cur = currentPin.replace(/\D/g, '').trim();
    const next = newPin.replace(/\D/g, '').trim();
    const conf = confirmPin.replace(/\D/g, '').trim();
    if (cur.length < 4 || cur.length > 10) {
      setErrorMsg('Masukkan PIN awal saat ini (4–10 digit).');
      return;
    }
    if (next.length < 4 || next.length > 10) {
      setErrorMsg('PIN baru harus 4–10 digit angka.');
      return;
    }
    if (cur === next) {
      setErrorMsg('PIN baru harus berbeda dari PIN awal.');
      return;
    }
    if (next !== conf) {
      setErrorMsg('Konfirmasi PIN baru tidak cocok.');
      return;
    }
    submittingRef.current = true;
    setBusy(true);
    try {
      const res = await updateStudentPin({ currentPin: cur, newPin: next });
      if (!res.ok) {
        setErrorMsg(mapFriendlyNetworkError(res.error, 'Gagal memperbarui PIN.'));
        return;
      }
      onPinUpdated();
    } catch (err) {
      setErrorMsg(mapFriendlyNetworkError(err, 'Gagal memperbarui PIN.'));
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex items-center justify-center px-4 py-10">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="force-pin-title"
        aria-describedby="force-pin-desc"
        className="w-full max-w-[420px] rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-5"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1F3F6] text-[#111827]">
            <KeyRound className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <div>
            <h1 id="force-pin-title" className="text-base font-semibold text-[#111827]">
              Ganti PIN awal
            </h1>
            <p id="force-pin-desc" className="mt-1 text-xs text-[#6B7280] leading-relaxed">
              Halo {studentProfile.fullName}. Buat PIN pribadi baru (4–10 digit angka) sebelum masuk ke portal.
            </p>
          </div>
        </div>

        {errorMsg ? (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div>
            <label htmlFor="force-current-pin" className="block text-xs font-medium text-[#374151] mb-1">
              PIN awal saat ini
            </label>
            <div className="relative">
              <input
                id="force-current-pin"
                type={showCurrent ? 'text' : 'password'}
                inputMode="numeric"
                required
                autoComplete="current-password"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="PIN dari Guru"
                className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] px-3 pr-12 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? 'Sembunyikan PIN awal' : 'Lihat PIN awal'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="force-new-pin" className="block text-xs font-medium text-[#374151] mb-1">
              PIN baru (4–10 digit)
            </label>
            <div className="relative">
              <input
                id="force-new-pin"
                type={showNew ? 'text' : 'password'}
                inputMode="numeric"
                required
                autoComplete="new-password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Buat PIN baru"
                className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] px-3 pr-12 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Sembunyikan PIN baru' : 'Lihat PIN baru'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="force-confirm-pin" className="block text-xs font-medium text-[#374151] mb-1">
              Konfirmasi PIN baru
            </label>
            <div className="relative">
              <input
                id="force-confirm-pin"
                type={showConfirm ? 'text' : 'password'}
                inputMode="numeric"
                required
                autoComplete="new-password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Ulangi PIN baru"
                className="w-full min-h-[44px] rounded-lg border border-[#E4E7EC] px-3 pr-12 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Sembunyikan konfirmasi PIN' : 'Lihat konfirmasi PIN'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] rounded-lg bg-[#111827] text-sm font-medium text-white hover:bg-[#1F2937] cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Menyimpan...' : 'Simpan dan lanjut'}
          </button>
        </form>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-[#6B7280] hover:bg-[#F7F8FA] hover:text-[#111827] cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
};
