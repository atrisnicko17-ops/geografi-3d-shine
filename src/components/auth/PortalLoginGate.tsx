import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Globe2,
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

const TURNSTILE_SITE_KEY =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '0x4AAAAAAHMbSJKrd9PsJzS_';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface PortalLoginGateProps {
  onStudentLoggedIn: (profile: StudentAccountProfile) => void;
  onTeacherLoggedIn: (session: AdminSessionInfo) => void;
}

export const PortalLoginGate: React.FC<PortalLoginGateProps> = ({
  onStudentLoggedIn,
  onTeacherLoggedIn,
}) => {
  const [roleTab, setRoleTab] = useState<'siswa' | 'guru'>('siswa');
  const [nisn, setNisn] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState('');
  const widgetContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load Cloudflare Turnstile script lazily on login gate
  useEffect(() => {
    let cancelled = false;
    const renderWidget = () => {
      if (cancelled || !widgetContainerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
      }
      widgetIdRef.current = window.turnstile.render(widgetContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        size: 'flexible',
        callback: (tok: string) => setTurnstileToken(tok),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const existing = document.querySelector('script[data-turnstile="true"]');
      if (!existing) {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.defer = true;
        s.dataset.turnstile = 'true';
        s.onload = renderWidget;
        document.head.appendChild(s);
      } else {
        existing.addEventListener('load', renderWidget);
      }
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [roleTab]);

  const resetWidget = () => {
    setTurnstileToken('');
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanNisn = nisn.replace(/\D/g, '').trim();
    const cleanPin = pin.replace(/\D/g, '').trim();
    if (cleanNisn.length < 4) {
      setErrorMsg('Masukkan NISN yang valid.');
      return;
    }
    if (cleanPin.length < 4 || cleanPin.length > 10) {
      setErrorMsg('PIN harus terdiri dari 4–10 digit angka.');
      return;
    }
    if (!turnstileToken) {
      setErrorMsg('Selesaikan verifikasi keamanan terlebih dahulu.');
      return;
    }
    setBusy(true);
    try {
      const res = await loginStudent({ nisn: cleanNisn, pin: cleanPin, turnstileToken });
      if (!res.ok) {
        setErrorMsg(res.error);
        resetWidget();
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
    if (!turnstileToken) {
      setErrorMsg('Selesaikan verifikasi keamanan terlebih dahulu.');
      return;
    }
    setBusy(true);
    try {
      const session = await signInAdmin(email.trim(), password, turnstileToken);
      setPassword('');
      onTeacherLoggedIn(session);
    } catch (err) {
      setErrorMsg(formatTaskServiceError(err, 'Email atau kata sandi Guru tidak sesuai.'));
      resetWidget();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] text-[#111827] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[400px] space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white">
            <Globe2 className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            AntroGeoPKN10
          </h1>
          <p className="text-xs text-[#6B7280]">
            SMA Shine High School · Kelas X
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-5">
          <div
            role="tablist"
            aria-label="Pilih peran"
            className="grid grid-cols-2 gap-1 rounded-lg bg-[#F1F3F6] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'siswa'}
              onClick={() => {
                setRoleTab('siswa');
                setErrorMsg(null);
              }}
              className={`flex min-h-[38px] items-center justify-center gap-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                roleTab === 'siswa'
                  ? 'bg-white text-[#111827] border border-[#E4E7EC]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <User className="h-3.5 w-3.5" strokeWidth={1.6} />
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
              className={`flex min-h-[38px] items-center justify-center gap-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                roleTab === 'guru'
                  ? 'bg-white text-[#111827] border border-[#E4E7EC]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Guru</span>
            </button>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
            >
              {errorMsg}
            </div>
          ) : null}

          {roleTab === 'siswa' ? (
            <form onSubmit={(e) => void handleStudentSubmit(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="login-nisn"
                  className="block text-xs font-medium text-[#374151] mb-1.5"
                >
                  NISN
                </label>
                <input
                  id="login-nisn"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="username"
                  value={nisn}
                  onChange={(e) => setNisn(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  placeholder="0081234567"
                  className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#111827] tabular-nums focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-pin"
                  className="block text-xs font-medium text-[#374151] mb-1.5"
                >
                  PIN (4–10 digit)
                </label>
                <div className="relative">
                  <input
                    id="login-pin"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    required
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Masukkan PIN"
                    className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] bg-white px-3 pr-10 text-sm text-[#111827] tabular-nums focus:border-[#111827] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-label={showPin ? 'Sembunyikan PIN' : 'Lihat PIN'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div ref={widgetContainerRef} className="min-h-[65px] flex items-center justify-center" />

              <button
                type="submit"
                disabled={busy}
                className="flex w-full min-h-[44px] items-center justify-center rounded-lg bg-[#111827] px-4 text-sm font-medium text-white hover:bg-[#1F2937] transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleTeacherSubmit(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="login-guru-email"
                  className="block text-xs font-medium text-[#374151] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="login-guru-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.belajar.id"
                  className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-guru-pwd"
                  className="block text-xs font-medium text-[#374151] mb-1.5"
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
                    placeholder="Kata sandi"
                    className="w-full min-h-[42px] rounded-lg border border-[#E4E7EC] bg-white px-3 pr-10 text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div ref={widgetContainerRef} className="min-h-[65px] flex items-center justify-center" />

              <button
                type="submit"
                disabled={busy}
                className="flex w-full min-h-[44px] items-center justify-center rounded-lg bg-[#111827] px-4 text-sm font-medium text-white hover:bg-[#1F2937] transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 text-[11px] text-[#6B7280]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" /> Geografi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B45309]" /> Antropologi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#BE123C]" /> PKN
          </span>
        </div>
      </div>
    </div>
  );
};
