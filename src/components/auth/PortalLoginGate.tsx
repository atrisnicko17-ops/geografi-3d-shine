import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { loginStudent } from '../../services/portalService';
import {
  formatTaskServiceError,
  signInAdmin,
  type AdminSessionInfo,
} from '../../services/taskService';
import type { StudentAccountProfile } from '../../types/portal';

export interface PortalLoginGateProps {
  onStudentLoggedIn: (profile: StudentAccountProfile) => void;
  onTeacherLoggedIn: (session: AdminSessionInfo) => void;
}

export const PortalLoginGate: React.FC<PortalLoginGateProps> = ({
  onStudentLoggedIn,
  onTeacherLoggedIn,
}) => {
  const [roleTab, setRoleTab] = useState<'siswa' | 'guru'>('siswa');

  // Student form state
  const [nisn, setNisn] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  // Teacher form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanNisn = nisn.replace(/\D/g, '').trim();
    const cleanPin = pin.replace(/\D/g, '').trim();
    if (cleanNisn.length < 4) {
      setErrorMsg('Masukkan NISN yang valid (angka).');
      return;
    }
    if (cleanPin.length < 4 || cleanPin.length > 6) {
      setErrorMsg('PIN terdiri dari 4–6 digit angka.');
      return;
    }
    setBusy(true);
    try {
      const res = await loginStudent({ nisn: cleanNisn, pin: cleanPin });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      onStudentLoggedIn(res.profile);
    } finally {
      setBusy(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const session = await signInAdmin(email.trim(), password);
      setPassword('');
      onTeacherLoggedIn(session);
    } catch (err) {
      setErrorMsg(formatTaskServiceError(err, 'Email atau kata sandi Guru tidak sesuai.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F6F7F2] text-[#1F1B16] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[440px] space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F1B16] text-[#F6F7F2]">
            <Globe2 className="h-6 w-6" strokeWidth={1.7} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1F1B16]">
            AntroGeoPKN10
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5248]">
            Portal belajar terpadu Geografi, Antropologi &amp; Pendidikan Pancasila — Kelas X SMA Shine High School
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-[#1F1B16]/12 bg-[#FFFFFF] p-6 sm:p-7 shadow-[0_1px_3px_rgba(31,27,22,0.04)] space-y-5">
          {/* Role Switcher */}
          <div
            role="tablist"
            aria-label="Pilih jenis akun"
            className="grid grid-cols-2 gap-1 rounded-xl bg-[#ECEEE8] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'siswa'}
              onClick={() => {
                setRoleTab('siswa');
                setErrorMsg(null);
              }}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                roleTab === 'siswa'
                  ? 'bg-[#FFFFFF] text-[#1F1B16] shadow-sm'
                  : 'text-[#5A5248] hover:text-[#1F1B16]'
              }`}
            >
              <User className="h-4 w-4" strokeWidth={1.7} />
              <span>Siswa</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'guru'}
              onClick={() => {
                setRoleTab('guru');
                setErrorMsg(null);
              }}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                roleTab === 'guru'
                  ? 'bg-[#FFFFFF] text-[#1F1B16] shadow-sm'
                  : 'text-[#5A5248] hover:text-[#1F1B16]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.7} />
              <span>Guru</span>
            </button>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              {errorMsg}
            </div>
          ) : null}

          {roleTab === 'siswa' ? (
            <form onSubmit={(e) => void handleStudentSubmit(e)} className="space-y-4">
              <div className="rounded-xl border border-[#1F1B16]/10 bg-[#F6F7F2] px-3.5 py-2.5 text-xs text-[#4F473E] flex items-start gap-2">
                <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#5A5248]" />
                <span>
                  Username menggunakan <strong>NISN</strong> dan <strong>PIN awal</strong> dibagikan oleh Guru. Pendaftaran mandiri ditutup.
                </span>
              </div>

              <div>
                <label
                  htmlFor="login-nisn"
                  className="block text-xs font-medium text-[#4F473E] mb-1.5"
                >
                  Username (NISN)
                </label>
                <input
                  id="login-nisn"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="username"
                  value={nisn}
                  onChange={(e) => setNisn(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  placeholder="Contoh: 0081234567"
                  className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 bg-[#FFFFFF] px-3.5 text-sm text-[#1F1B16] tabular-nums focus:border-[#1F1B16] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-pin"
                  className="block text-xs font-medium text-[#4F473E] mb-1.5"
                >
                  PIN (4–6 digit angka)
                </label>
                <div className="relative">
                  <input
                    id="login-pin"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    required
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Masukkan PIN"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 bg-[#FFFFFF] px-3.5 pr-11 text-sm text-[#1F1B16] tabular-nums focus:border-[#1F1B16] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-label={showPin ? 'Sembunyikan PIN' : 'Lihat PIN'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[#6E655A] hover:text-[#1F1B16] cursor-pointer"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1F1B16] px-4 text-sm font-semibold text-[#F6F7F2] hover:bg-[#332D26] transition-colors cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>{busy ? 'Memverifikasi...' : 'Masuk ke Portal'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleTeacherSubmit(e)} className="space-y-4">
              <div className="rounded-xl border border-[#1F1B16]/10 bg-[#F6F7F2] px-3.5 py-2.5 text-xs text-[#4F473E] flex items-start gap-2">
                <ShieldCheck className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#5A5248]" />
                <span>
                  Setelah masuk, Guru dapat langsung membuka seluruh materi 3 mapel serta menu <strong>Pengaturan Portal</strong> dalam satu sesi.
                </span>
              </div>

              <div>
                <label
                  htmlFor="login-guru-email"
                  className="block text-xs font-medium text-[#4F473E] mb-1.5"
                >
                  Email Guru
                </label>
                <input
                  id="login-guru-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.belajar.id"
                  className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 bg-[#FFFFFF] px-3.5 text-sm text-[#1F1B16] focus:border-[#1F1B16] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-guru-pwd"
                  className="block text-xs font-medium text-[#4F473E] mb-1.5"
                >
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    id="login-guru-pwd"
                    type={showPwd ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi Guru"
                    className="w-full min-h-[44px] rounded-xl border border-[#1F1B16]/15 bg-[#FFFFFF] px-3.5 pr-11 text-sm text-[#1F1B16] focus:border-[#1F1B16] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[#6E655A] hover:text-[#1F1B16] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1F1B16] px-4 text-sm font-semibold text-[#F6F7F2] hover:bg-[#332D26] transition-colors cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{busy ? 'Memverifikasi...' : 'Masuk sebagai Guru'}</span>
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-[#6E655A]">
          Lupa PIN siswa? Hubungi Guru mata pelajaran untuk mengacak ulang PIN akun Anda.
        </p>
      </div>
    </div>
  );
};
