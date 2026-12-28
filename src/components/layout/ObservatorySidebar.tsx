import React from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Clock,
  Globe2,
  Layers,
  Lock,
  type LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Unlock,
  Waves,
  Wind,
  X,
} from 'lucide-react';

export type AppViewId =
  | 'overview'
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'sejarah'
  | 'referensi'
  | 'tugas';

export interface ObservatorySidebarProps {
  activeView: AppViewId;
  onSelectView: (view: AppViewId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isTaskPortalOpen: boolean;
  openTaskCount: number;
  onOpenAdminPanel: () => void;
}

interface NavItemConfig {
  id: AppViewId;
  label: string;
  dotColor?: string;
  Icon: LucideIcon;
}

const EXPLORE_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'Bumi Utuh', Icon: Globe2 },
  { id: 'litosfer', label: 'Litosfer', dotColor: '#B84A27', Icon: Layers },
  { id: 'atmosfer', label: 'Atmosfer', dotColor: '#1D6396', Icon: Wind },
  { id: 'hidrosfer', label: 'Hidrosfer', dotColor: '#0F766E', Icon: Waves },
];

const KNOWLEDGE_ITEMS: NavItemConfig[] = [
  { id: 'sejarah', label: 'Sejarah & Fakta', dotColor: '#7C5A1E', Icon: Clock },
  { id: 'referensi', label: 'Referensi', dotColor: '#3F6212', Icon: BookOpen },
];

export const ObservatorySidebar: React.FC<ObservatorySidebarProps> = ({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isTaskPortalOpen,
  openTaskCount,
  onOpenAdminPanel,
}) => {
  const handlePick = (view: AppViewId) => {
    onSelectView(view);
    onCloseMobile();
  };

  const renderNavRow = (item: NavItemConfig, isCompact: boolean) => {
    const isActive = activeView === item.id;
    const Icon = item.Icon;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handlePick(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={isCompact ? item.label : undefined}
        className={`group relative flex w-full items-center rounded-lg text-sm transition-colors cursor-pointer min-h-[40px] ${
          isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
        } ${
          isActive
            ? 'bg-[#FFFFFF] text-[#1F1B16] font-medium shadow-[0_1px_2px_rgba(31,27,22,0.06)] ring-1 ring-[#1F1B16]/10'
            : 'text-[#5A5248] hover:bg-[#EAE6DC]/80 hover:text-[#1F1B16]'
        }`}
      >
        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.6} />
          {item.dotColor && isCompact && (
            <span
              style={{ backgroundColor: item.dotColor }}
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-[#EFECE5]"
            />
          )}
        </span>

        {!isCompact && (
          <>
            <span className="flex-1 truncate text-left">{item.label}</span>
            {item.dotColor && (
              <span
                style={{ backgroundColor: item.dotColor }}
                className={`h-1.5 w-1.5 rounded-full shrink-0 transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
                }`}
              />
            )}
          </>
        )}
      </button>
    );
  };

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#EFECE5] border-r border-[#1F1B16]/10">
        {/* Brand Header */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[#1F1B16]/10 ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!isCompact && (
            <button
              type="button"
              onClick={() => handlePick('overview')}
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1F1B16] text-[#F7F4EE]">
                <Globe2 className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold leading-tight text-[#1F1B16]">
                  Atlas Geosfer
                </span>
                <span className="block truncate text-[11px] leading-tight text-[#6E655A]">
                  Geografi Kelas 10
                </span>
              </span>
            </button>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5A5248] hover:bg-[#EAE6DC] hover:text-[#1F1B16] cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCompact ? 'Perluas panel samping' : 'Kecilkan panel samping'}
              title={isCompact ? 'Perluas panel samping' : 'Kecilkan panel samping'}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A5248] hover:bg-[#EAE6DC] hover:text-[#1F1B16] transition-colors cursor-pointer"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Navigasi utama Atlas Geosfer"
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
        >
          {/* Section 1: Eksplorasi 3D */}
          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[12px] font-medium text-[#6E655A]">
                Eksplorasi 3D
              </p>
            )}
            <div className="space-y-1">
              {EXPLORE_ITEMS.map((item) => renderNavRow(item, isCompact))}
            </div>
          </div>

          {/* Section 2: Pengetahuan */}
          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[12px] font-medium text-[#6E655A]">
                Pengetahuan
              </p>
            )}
            <div className="space-y-1">
              {KNOWLEDGE_ITEMS.map((item) => renderNavRow(item, isCompact))}
            </div>
          </div>

          {/* Section 3: Evaluasi */}
          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[12px] font-medium text-[#6E655A]">
                Evaluasi
              </p>
            )}
            <button
              type="button"
              onClick={() => handlePick('tugas')}
              aria-current={activeView === 'tugas' ? 'page' : undefined}
              title={isCompact ? 'Misi & Tugas' : undefined}
              className={`group flex w-full items-center rounded-lg text-sm transition-colors cursor-pointer min-h-[40px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
              } ${
                activeView === 'tugas'
                  ? 'bg-[#FFFFFF] text-[#1F1B16] font-medium shadow-[0_1px_2px_rgba(31,27,22,0.06)] ring-1 ring-[#1F1B16]/10'
                  : 'text-[#5A5248] hover:bg-[#EAE6DC]/80 hover:text-[#1F1B16]'
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                <ClipboardCheck className="h-[17px] w-[17px]" strokeWidth={1.6} />
              </span>
              {!isCompact && (
                <>
                  <span className="flex-1 truncate text-left">Misi & Tugas</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                      isTaskPortalOpen
                        ? 'bg-[#0F766E]/12 text-[#0F766E]'
                        : 'bg-[#1F1B16]/8 text-[#6E655A]'
                    }`}
                  >
                    {isTaskPortalOpen ? (
                      <>
                        <Unlock className="h-3 w-3" />
                        <span>{openTaskCount}</span>
                      </>
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                  </span>
                </>
              )}
            </button>
          </div>
        </nav>

        {/* Bottom Teacher Control */}
        <div className="shrink-0 border-t border-[#1F1B16]/10 p-2.5">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenAdminPanel();
            }}
            title={isCompact ? 'Panel Guru' : undefined}
            className={`flex w-full items-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] hover:bg-[#EAE6DC]/60 text-sm font-medium text-[#1F1B16] transition-colors cursor-pointer min-h-[40px] ${
              isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
            }`}
          >
            <ShieldCheck className="h-[17px] w-[17px] shrink-0 text-[#5A5248]" strokeWidth={1.6} />
            {!isCompact && <span className="truncate">Panel Guru</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#1F1B16]/35 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
