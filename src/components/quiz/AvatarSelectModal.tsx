import React, { useEffect, useRef, useState } from 'react';
import { Check, Compass, Sparkles, User, X } from 'lucide-react';
import {
  EXPLORER_AVATARS,
  SPHERE_QUIZ_META,
  type AvatarSvgKey,
  type ExplorerAvatar,
  type SphereQuizCategory,
} from '../../data/quizGamesData';
import { getCachedStudentProfile } from '../../services/portalService';

const PROFILE_STORAGE_KEY = 'atlas_geosfer_student_profile_v1';

export interface StudentExplorerProfile {
  studentName: string;
  studentClass: string;
  avatarId: string;
}

export interface AvatarSelectModalProps {
  open: boolean;
  gameTitle: string;
  sphere: SphereQuizCategory;
  accentColor: string;
  initialProfile?: Partial<StudentExplorerProfile>;
  onClose: () => void;
  onConfirm: (profile: StudentExplorerProfile) => void;
}

function readSavedProfile(): StudentExplorerProfile {
  if (typeof window === 'undefined') {
    return { studentName: '', studentClass: '', avatarId: EXPLORER_AVATARS[0].id };
  }
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return { studentName: '', studentClass: '', avatarId: EXPLORER_AVATARS[0].id };
    }
    const parsed = JSON.parse(raw) as Partial<StudentExplorerProfile>;
    const validAvatar = EXPLORER_AVATARS.some((a) => a.id === parsed.avatarId)
      ? (parsed.avatarId as string)
      : EXPLORER_AVATARS[0].id;
    return {
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      studentClass: typeof parsed.studentClass === 'string' ? parsed.studentClass : '',
      avatarId: validAvatar,
    };
  } catch {
    return { studentName: '', studentClass: '', avatarId: EXPLORER_AVATARS[0].id };
  }
}

function saveProfile(profile: StudentExplorerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

/** Crisp custom inline SVG badge for each Explorer avatar preset. */
export const ExplorerAvatarBadge: React.FC<{
  avatarKey: AvatarSvgKey;
  color: string;
  accent: string;
  size?: number;
  className?: string;
}> = ({ avatarKey, color, accent, size = 48, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Badge outer base */}
      <circle cx="32" cy="32" r="30" fill={color} />
      <circle cx="32" cy="32" r="26" fill="#FFFFFF" fillOpacity="0.12" stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="1.5" />

      {/* Subtle compass ticks */}
      <path d="M32 4V9M32 55V60M4 32H9M55 32H60" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />

      {avatarKey === 'vulkan' && (
        <g>
          {/* Volcano silhouette */}
          <path d="M16 46L27 25H37L48 46H16Z" fill="#2A1D19" />
          <path d="M27 25L30 33L33 28L36 34L37 25H27Z" fill={accent} />
          {/* Lava plume */}
          <path d="M29 22C29 17 31 15 32 12C33 15 35 17 35 22H29Z" fill="#FFF3C4" />
          <circle cx="25" cy="18" r="2.2" fill={accent} />
          <circle cx="39" cy="16" r="1.8" fill="#FFF3C4" />
          {/* Glowing base */}
          <path d="M14 46H50" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {avatarKey === 'seismik' && (
        <g>
          {/* Monitor frame */}
          <rect x="14" y="18" width="36" height="28" rx="6" fill="#1F1B16" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
          {/* Grid lines */}
          <path d="M18 26H46M18 32H46M18 38H46" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
          {/* Seismic P & S waveform */}
          <path
            d="M17 32H22L24.5 27L26.5 36L29 21L32.5 42L36 24L38.5 35L41 30L43 32H47"
            stroke={accent}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="22" r="2.2" fill="#FFF3C4" />
        </g>
      )}

      {avatarKey === 'stratosfer' && (
        <g>
          {/* Ozone arc */}
          <path d="M14 39C19 25 45 25 50 39" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeOpacity="0.85" />
          {/* Stratosphere jet */}
          <path d="M18 36L32 16L46 36L32 31L18 36Z" fill="#FFFFFF" />
          <path d="M32 16L32 31L46 36L32 16Z" fill={accent} fillOpacity="0.65" />
          {/* Trail */}
          <path d="M27 38L23 48M37 38L41 48" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="46" cy="18" r="2" fill="#FFF3C4" />
        </g>
      )}

      {avatarKey === 'cuaca' && (
        <g>
          {/* Sun peeking */}
          <circle cx="40" cy="23" r="8" fill="#FDE68A" />
          <path d="M40 12V14M49 23H51M46.5 16.5L48 15" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
          {/* Crisp cloud */}
          <path
            d="M21 41H43C46.866 41 50 37.866 50 34C50 30.4 47.25 27.4 43.7 27.04C42.5 22.4 38.3 19 33.3 19C27.4 19 22.6 23.8 22.6 29.7C18.8 30.1 16 33.3 16 37.1C16 39.2 18.2 41 21 41Z"
            fill="#FFFFFF"
          />
          {/* Rain/radar drops */}
          <path d="M24 45L22.5 49M32 45L30.5 49M40 45L38.5 49" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {avatarKey === 'palung' && (
        <g>
          {/* Diving helmet / goggles */}
          <circle cx="32" cy="33" r="15" fill="#134E4A" stroke={accent} strokeWidth="2.5" />
          <rect x="20" y="27" width="24" height="12" rx="6" fill="#0F172A" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
          {/* Visor reflection */}
          <path d="M25 31C26.5 29.5 29 29.5 30.5 31" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" />
          <path d="M35 31C36.5 29.5 39 29.5 40.5 31" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" />
          {/* Bubbles */}
          <circle cx="22" cy="18" r="2.2" fill="#CCFBF1" fillOpacity="0.9" />
          <circle cx="27" cy="13" r="1.4" fill="#CCFBF1" fillOpacity="0.7" />
          <circle cx="43" cy="17" r="1.8" fill={accent} />
        </g>
      )}

      {avatarKey === 'das' && (
        <g>
          {/* Water wave */}
          <path
            d="M14 42C19 37 25 37 30 42C35 47 41 47 46 42C48 40 49.5 39.5 51 39.5"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Sprout leaf */}
          <path d="M32 39V22" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 28C23 28 19 22 20 16C26 16 32 20 32 28Z" fill="#A7F3D0" />
          <path d="M32 32C40 32 45 27 45 21C39 21 32 24 32 32Z" fill="#FFFFFF" />
          {/* Small river stone dots */}
          <circle cx="22" cy="48" r="2" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="42" cy="48" r="2" fill="#FFFFFF" fillOpacity="0.75" />
        </g>
      )}
    </svg>
  );
};

export const AvatarSelectModal: React.FC<AvatarSelectModalProps> = ({
  open,
  gameTitle,
  sphere,
  accentColor,
  initialProfile,
  onClose,
  onConfirm,
}) => {
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [avatarId, setAvatarId] = useState<string>(EXPLORER_AVATARS[0].id);
  const [errorMsg, setErrorMsg] = useState('');
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const portalProfile = getCachedStudentProfile();
    const saved = readSavedProfile();
    const resolvedName =
      portalProfile?.fullName?.trim() ||
      initialProfile?.studentName?.trim() ||
      saved.studentName;
    const resolvedClass =
      portalProfile?.className?.trim() ||
      initialProfile?.studentClass?.trim() ||
      saved.studentClass;
    const candidateAvatar =
      portalProfile?.avatarId || initialProfile?.avatarId || saved.avatarId;
    const resolvedAvatar = EXPLORER_AVATARS.some((a) => a.id === candidateAvatar)
      ? candidateAvatar
      : EXPLORER_AVATARS[0].id;

    setStudentName(resolvedName);
    setStudentClass(resolvedClass);
    setAvatarId(resolvedAvatar);
    setErrorMsg('');

    const focusTimer = window.setTimeout(() => {
      if (!resolvedName) {
        nameInputRef.current?.focus();
      }
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, initialProfile?.studentName, initialProfile?.studentClass, initialProfile?.avatarId]);

  if (!open) return null;

  const sphereMeta = SPHERE_QUIZ_META[sphere];
  const selectedAvatar: ExplorerAvatar =
    EXPLORER_AVATARS.find((a) => a.id === avatarId) ?? EXPLORER_AVATARS[0];
  const isNameValid = studentName.trim().length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Masukkan Nama Lengkap minimal 2 huruf sebelum mulai.');
      nameInputRef.current?.focus();
      return;
    }
    const profile: StudentExplorerProfile = {
      studentName: trimmedName,
      studentClass: studentClass.trim(),
      avatarId: selectedAvatar.id,
    };
    saveProfile(profile);
    setErrorMsg('');
    onConfirm(profile);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-[#F6F7F2] border border-[#1F1B16]/15 shadow-2xl animate-panel-in">
        {/* Header */}
        <div
          className="relative shrink-0 px-5 pt-4 pb-3 sm:px-6 bg-[#FFFFFF] border-b border-[#1F1B16]/10"
          style={{ borderTop: `4px solid ${accentColor}` }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pemilihan karakter"
            className="absolute top-3 right-3.5 h-11 w-11 rounded-full flex items-center justify-center text-[#5A5248] hover:bg-[#ECEEE8] hover:text-[#1F1B16] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 mb-1 pr-12">
            <span
              className="clay-badge inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide border"
              style={{
                color: sphereMeta.accent,
                backgroundColor: sphereMeta.softBg,
                borderColor: sphereMeta.border,
              }}
            >
              <Compass className="h-3.5 w-3.5" />
              {sphereMeta.babLabel} · {sphereMeta.label}
            </span>
          </div>
          <h2 id="avatar-modal-title" className="text-lg sm:text-xl font-bold text-[#1F1B16] leading-snug pr-10">
            Siap Memulai: {gameTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#5A5248] mt-0.5">
            Pastikan namamu benar dan pilih karakter Explorer untuk mencatat skor di perangkat ini.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-4 space-y-3.5">
          {/* Student inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#FFFFFF] p-3.5 rounded-xl border border-[#1F1B16]/10">
            <div className="sm:col-span-7">
              <label
                htmlFor="quiz-student-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#1F1B16] mb-1.5"
              >
                <User className="h-3.5 w-3.5 text-[#5A5248]" />
                Nama Lengkap <span className="text-[#C84B31]">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="quiz-student-name"
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (errorMsg && e.target.value.trim().length >= 2) {
                    setErrorMsg('');
                  }
                }}
                placeholder="Contoh: Bima Saputra"
                maxLength={60}
                autoComplete="name"
                className={`w-full h-11 px-3.5 rounded-lg bg-[#F6F7F2] text-sm text-[#1F1B16] placeholder:text-[#6E655A]/70 border focus:outline-none focus:ring-2 transition-all ${
                  errorMsg
                    ? 'border-[#C84B31] focus:ring-[#C84B31]/25'
                    : 'border-[#1F1B16]/15 focus:border-[#1F1B16]/40 focus:ring-[#1F1B16]/10'
                }`}
              />
              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[#C84B31] mt-1.5">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="quiz-student-class"
                className="block text-xs font-semibold text-[#1F1B16] mb-1.5"
              >
                Kelas / No. Absen <span className="text-[#6E655A] font-normal">(opsional)</span>
              </label>
              <input
                id="quiz-student-class"
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="Contoh: X-A / 12"
                maxLength={24}
                className="w-full h-11 px-3.5 rounded-lg bg-[#F6F7F2] text-sm text-[#1F1B16] placeholder:text-[#6E655A]/70 border border-[#1F1B16]/15 focus:outline-none focus:border-[#1F1B16]/40 focus:ring-2 focus:ring-[#1F1B16]/10 transition-all"
              />
            </div>
          </div>

          {/* Avatar grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A5248] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} />
                Pilih Karakter Explorer
              </h3>
              <span className="text-xs font-medium text-[#5A5248]">
                Terpilih: <strong className="text-[#1F1B16]">{selectedAvatar.name}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {EXPLORER_AVATARS.map((avatar) => {
                const isSelected = avatar.id === selectedAvatar.id;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setAvatarId(avatar.id)}
                    aria-pressed={isSelected}
                    className={`group relative flex flex-col items-center text-center p-3 rounded-xl border transition-all duration-200 cursor-pointer bg-[#FFFFFF] ${
                      isSelected
                        ? 'shadow-md -translate-y-0.5'
                        : 'border-[#1F1B16]/12 hover:border-[#1F1B16]/28 hover:shadow-sm'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: avatar.color,
                            boxShadow: `0 0 0 3px ${avatar.color}26, 0 8px 18px -10px ${avatar.color}66`,
                          }
                        : undefined
                    }
                  >
                    {isSelected && (
                      <span
                        className="absolute top-2 right-2 h-5 w-5 rounded-full flex items-center justify-center text-white shadow-sm animate-panel-in"
                        style={{ backgroundColor: avatar.color }}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}

                    <div
                      className={`mb-2 rounded-full p-1 transition-transform duration-200 ${
                        isSelected ? 'scale-105' : 'group-hover:scale-105'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: `${avatar.color}18` }
                          : undefined
                      }
                    >
                      <ExplorerAvatarBadge
                        avatarKey={avatar.svgKey}
                        color={avatar.color}
                        accent={avatar.accent}
                        size={52}
                      />
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#1F1B16] leading-tight">
                      {avatar.name}
                    </div>
                    <div
                      className="text-xs font-semibold mt-0.5"
                      style={{ color: avatar.color }}
                    >
                      {avatar.role}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#5A5248] mt-2 px-1">
              <strong className="text-[#1F1B16]">{selectedAvatar.name}:</strong> {selectedAvatar.bio}
            </p>
          </div>
          </div>

          {/* Actions (always visible sticky footer) */}
          <div className="shrink-0 flex flex-col gap-2 px-4 py-3 sm:px-6 border-t border-[#1F1B16]/10 bg-[#FFFFFF]">
            {!isNameValid && (
              <p
                id="avatar-submit-hint"
                className="text-xs font-medium text-[#9A5B00] text-center sm:text-right"
              >
                Isi Nama Lengkap minimal 2 huruf untuk mengaktifkan tombol Mulai.
              </p>
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-[#5A5248] hover:text-[#1F1B16] hover:bg-[#ECEEE8] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!isNameValid}
                aria-describedby={!isNameValid ? 'avatar-submit-hint' : undefined}
                className="min-h-[44px] px-6 rounded-xl text-sm font-bold text-white shadow-sm hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ backgroundColor: accentColor }}
              >
                Mulai Petualangan
                <Compass className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AvatarSelectModal;
