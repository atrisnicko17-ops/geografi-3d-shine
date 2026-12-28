import React from 'react';
import { Globe2, Layers, Wind, Waves, Lock, LockOpen, ShieldCheck } from 'lucide-react';
import type { SphereId } from '../../types/geosfer';

export interface NavbarObservatoryProps {
  activeSphere: SphereId;
  onSelectSphere: (sphere: SphereId) => void;
  /** Live status whether the teacher has opened the assignment portal */
  isTaskPortalOpen?: boolean;
  /** Optional number of individual assignments currently open */
  openTaskCount?: number;
  /** Navigates or scrolls to the Misi & Tugas section */
  onJumpToTasks?: () => void;
  /** Opens the Teacher/Admin control modal */
  onOpenAdminPanel: () => void;
}

interface SphereTabItem {
  id: SphereId;
  label: string;
  shortLabel: string;
  accentHex: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SPHERE_TABS: SphereTabItem[] = [
  {
    id: 'overview',
    label: 'Bumi Utuh',
    shortLabel: 'Bumi Utuh',
    accentHex: '#7DD3FC',
    Icon: Globe2,
  },
  {
    id: 'litosfer',
    label: 'Bab 4 · Litosfer',
    shortLabel: 'Bab 4 · Litosfer',
    accentHex: '#E06D3B',
    Icon: Layers,
  },
  {
    id: 'atmosfer',
    label: 'Bab 5 · Atmosfer',
    shortLabel: 'Bab 5 · Atmosfer',
    accentHex: '#38BDF8',
    Icon: Wind,
  },
  {
    id: 'hidrosfer',
    label: 'Bab 6 · Hidrosfer',
    shortLabel: 'Bab 6 · Hidrosfer',
    accentHex: '#14B8A6',
    Icon: Waves,
  },
];

export const NavbarObservatory: React.FC<NavbarObservatoryProps> = ({
  activeSphere,
  onSelectSphere,
  isTaskPortalOpen = false,
  openTaskCount,
  onJumpToTasks,
  onOpenAdminPanel,
}) => {
  const handleJumpToTasks = () => {
    if (onJumpToTasks) {
      onJumpToTasks();
      return;
    }
    const target =
      document.getElementById('misi-tugas') ??
      document.getElementById('portal-tugas') ??
      document.getElementById('student-task-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const statusLabel = isTaskPortalOpen
    ? typeof openTaskCount === 'number' && openTaskCount > 0
      ? `Dibuka Guru (${openTaskCount})`
      : 'Dibuka Guru'
    : 'Terkunci';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1D334A] bg-[#071018]/95 backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Baris Utama: Identitas Situs + Navigasi Ruang (Desktop) + Aksi Misi & Guru */}
        <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-3 py-2.5">
          {/* Identitas Observatorium */}
          <button
            type="button"
            onClick={() => onSelectSphere('overview')}
            className="group flex min-h-[44px] items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[#0E1A26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            aria-label="Kembali ke tampilan Bumi Utuh Observatorium Geosfer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1D334A] bg-[#0E1A26] text-[#38BDF8] transition-colors group-hover:border-[#38BDF8]/60">
              <Globe2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="font-display text-base font-semibold tracking-tight text-[#EEF5FA] sm:text-lg">
                Observatorium Geosfer
              </span>
              <span className="text-xs text-[#9EB5C9]">
                Geografi Kelas 10 · Fase E
              </span>
            </span>
          </button>

          {/* Tab Pemilih Ruang 3D (Tampil sebaris di layar lebar) */}
          <nav
            aria-label="Pemilih ruang eksplorasi 3D"
            className="hidden xl:flex xl:items-center xl:gap-2"
          >
            {SPHERE_TABS.map((tab) => {
              const isActive = activeSphere === tab.id;
              const IconComponent = tab.Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectSphere(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  style={
                    isActive
                      ? {
                          borderColor: tab.accentHex,
                          boxShadow: `inset 0 -2px 0 0 ${tab.accentHex}`,
                        }
                      : undefined
                  }
                  className={`relative flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                    isActive
                      ? 'bg-[#132334] text-[#EEF5FA]'
                      : 'border-[#1D334A] bg-[#0E1A26]/70 text-[#9EB5C9] hover:border-[#2C4C6E] hover:bg-[#132334]/70 hover:text-[#EEF5FA]'
                  }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: tab.accentHex }}
                    aria-hidden="true"
                  />
                  <IconComponent className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Kanan: Misi & Tugas (Live Status) + Panel Guru */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleJumpToTasks}
              className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                isTaskPortalOpen
                  ? 'border-[#14B8A6]/70 bg-[#132334] text-[#EEF5FA] hover:bg-[#182E42]'
                  : 'border-[#1D334A] bg-[#0E1A26] text-[#EEF5FA] hover:border-[#2C4C6E] hover:bg-[#132334]'
              }`}
              aria-label={`Buka bagian Misi dan Tugas, status saat ini: ${statusLabel}`}
            >
              {isTaskPortalOpen ? (
                <LockOpen className="h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4 shrink-0 text-[#9EB5C9]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Misi &amp; Tugas</span>
              <span className="sm:hidden">Tugas</span>
              <span
                className={`inline-flex min-h-[24px] items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${
                  isTaskPortalOpen
                    ? 'border-[#14B8A6]/50 bg-[#14B8A6]/15 text-[#5EEAD4]'
                    : 'border-[#1D334A] bg-[#071018] text-[#9EB5C9]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isTaskPortalOpen ? 'bg-[#2DD4BF]' : 'bg-[#9EB5C9]'
                  }`}
                  aria-hidden="true"
                />
                <span>{statusLabel}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1D334A] bg-[#0E1A26] px-3.5 py-2 text-sm font-medium text-[#EEF5FA] transition-colors hover:border-[#38BDF8]/60 hover:bg-[#132334] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
              aria-label="Buka Panel Kontrol Guru"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <span>Panel Guru</span>
            </button>
          </div>
        </div>

        {/* Baris Kedua (Mobile & Tablet < xl): Rel Pemilih Ruang 3D */}
        <nav
          aria-label="Pemilih ruang eksplorasi 3D seluler"
          className="flex items-center gap-2 overflow-x-auto border-t border-[#1D334A]/80 py-2.5 xl:hidden"
        >
          {SPHERE_TABS.map((tab) => {
            const isActive = activeSphere === tab.id;
            const IconComponent = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSphere(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                style={
                  isActive
                    ? {
                        borderColor: tab.accentHex,
                        boxShadow: `inset 0 -2px 0 0 ${tab.accentHex}`,
                      }
                    : undefined
                }
                className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                  isActive
                    ? 'bg-[#132334] text-[#EEF5FA]'
                    : 'border-[#1D334A] bg-[#0E1A26]/80 text-[#9EB5C9] hover:bg-[#132334]/60 hover:text-[#EEF5FA]'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: tab.accentHex }}
                  aria-hidden="true"
                />
                <IconComponent className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default NavbarObservatory;
