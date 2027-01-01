import React, { useState } from 'react';
import { KeyRound, LogOut } from 'lucide-react';
import { updateStudentPin } from '../../services/portalService';
import type { StudentAccountProfile } from '../../types/portal';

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
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    setBusy(true);
    try {
      const res = await updateStudentPin({ currentPin: cur, newPin: next });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onPinUpdated();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1F3F6] text-[#111827]">
            <KeyRound className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <div>
            <h1 className="text-base font-semibold text-[#111827]">Ganti PIN awal</h1>
            <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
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
            <label className="block text-xs font-medium text-[#374151] mb-1">
              PIN awal saat ini
            </label>
            <input
              type="password"
              inputMode="numeric"
              required
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="PIN dari Guru"
              className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              PIN baru (4–10 digit)
            </label>
            <input
              type="password"
              inputMode="numeric"
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Buat PIN baru"
              className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Konfirmasi PIN baru
            </label>
            <input
              type="password"
              inputMode="numeric"
              required
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Ulangi PIN baru"
              className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] px-3 text-sm tabular-nums focus:border-[#111827] focus:outline-none"
            />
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
          className="flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-[#6B7280] hover:bg-[#F7F8FA] hover:text-[#111827] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
};
