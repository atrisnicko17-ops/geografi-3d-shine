import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Film,
  Gamepad2,
  Globe2,
  Landmark,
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
  | 'video'
  | 'sejarah'
  | 'regulasi'
  | 'referensi'
  | 'kuis'
  | 'tugas';

export interface SidebarSubItem {
  id: string;
  label: string;
}

export interface ObservatorySidebarProps {
  activeView: AppViewId;
  activeSubId: string;
  onSelectRoute: (view: AppViewId, subId?: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isTaskPortalOpen: boolean;
  openTaskCount: number;
  onOpenAdminPanel: () => void;
}

interface NavGroupItem {
  id: AppViewId;
  label: string;
  accent: string;
  activeBg: string;
  Icon: LucideIcon;
  subItems?: SidebarSubItem[];
}

const EXPLORE_ITEMS: NavGroupItem[] = [
  {
    id: 'overview',
    label: 'Bumi Utuh',
    accent: '#1F1B16',
    activeBg: '#FFFFFF',
    Icon: Globe2,
  },
  {
    id: 'litosfer',
    label: 'Litosfer',
    accent: '#C84B31',
    activeBg: '#FDF1EE',
    Icon: Layers,
    subItems: [
      { id: 'nyata', label: '3D & Foto nyata' },
      { id: 'teori', label: 'Teori & proses' },
      { id: 'data', label: 'Data & contoh RI' },
      { id: 'topik', label: 'Topik & kuis' },
    ],
  },
  {
    id: 'atmosfer',
    label: 'Atmosfer',
    accent: '#0B6FA4',
    activeBg: '#EAF5FC',
    Icon: Wind,
    subItems: [
      { id: 'nyata', label: 'Kolom 3D & foto' },
      { id: 'teori', label: 'Cuaca & lapisan' },
      { id: 'data', label: 'Data & contoh RI' },
      { id: 'topik', label: 'Topik & kuis' },
    ],
  },
  {
    id: 'hidrosfer',
    label: 'Hidrosfer',
    accent: '#0D7A6F',
    activeBg: '#E9F7F5',
    Icon: Waves,
    subItems: [
      { id: 'nyata', label: 'Siklus 3D & laut' },
      { id: 'teori', label: 'Teori & DAS' },
      { id: 'data', label: 'Data & contoh RI' },
      { id: 'topik', label: 'Topik & kuis' },
    ],
  },
];

const KNOWLEDGE_ITEMS: NavGroupItem[] = [
  {
    id: 'video',
    label: 'Video Pembelajaran',
    accent: '#9A3412',
    activeBg: '#FFF3ED',
    Icon: Film,
    subItems: [
      { id: 'litosfer', label: 'Bab 4 · Litosfer (07:00)' },
      { id: 'atmosfer', label: 'Bab 5 · Atmosfer (06:45)' },
      { id: 'hidrosfer', label: 'Bab 6 · Hidrosfer (06:28)' },
    ],
  },
  {
    id: 'sejarah',
    label: 'Sejarah & Fakta',
    accent: '#B06B00',
    activeBg: '#FDF5E6',
    Icon: Clock,
    subItems: [
      { id: 'timeline', label: 'Timeline Bumi' },
      { id: 'litosfer', label: 'Fakta litosfer (8)' },
      { id: 'atmosfer', label: 'Fakta atmosfer (8)' },
      { id: 'hidrosfer', label: 'Fakta hidrosfer (8)' },
    ],
  },
  {
    id: 'regulasi',
    label: 'Regulasi & Lembaga RI',
    accent: '#166534',
    activeBg: '#ECF7F0',
    Icon: Landmark,
    subItems: [
      { id: 'struktur', label: 'Struktur lembaga' },
      { id: 'regulasi', label: 'UU & aturan' },
      { id: 'lembaga', label: 'Tautan resmi' },
    ],
  },
  {
    id: 'referensi',
    label: 'Referensi Web',
    accent: '#4338CA',
    activeBg: '#EEF2FF',
    Icon: BookOpen,
    subItems: [
      { id: 'terpadu', label: 'Terpadu & sejarah (9)' },
      { id: 'litosfer', label: 'Litosfer (9)' },
      { id: 'atmosfer', label: 'Atmosfer (9)' },
      { id: 'hidrosfer', label: 'Hidrosfer (9)' },
    ],
  },
];

const QUIZ_ITEM: NavGroupItem = {
  id: 'kuis',
  label: 'Kuis Interaktif',
  accent: '#B06B00',
  activeBg: '#FDF5E6',
  Icon: Gamepad2,
  subItems: [
    { id: 'litosfer', label: 'Litosfer (6 game)' },
    { id: 'atmosfer', label: 'Atmosfer (6 game)' },
    { id: 'hidrosfer', label: 'Hidrosfer (6 game)' },
  ],
};

export const ObservatorySidebar: React.FC<ObservatorySidebarProps> = ({
  activeView,
  activeSubId,
  onSelectRoute,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isTaskPortalOpen,
  openTaskCount,
  onOpenAdminPanel,
}) => {
  const [expandedMenu, setExpandedMenu] = useState<AppViewId | null>(activeView);

  const handleParentClick = (item: NavGroupItem, isCompact: boolean) => {
    const firstSub = item.subItems?.[0]?.id;
    if (isCompact || !item.subItems) {
      onSelectRoute(item.id, firstSub);
      onCloseMobile();
      return;
    }

    if (activeView === item.id) {
      setExpandedMenu((prev) => (prev === item.id ? null : item.id));
    } else {
      setExpandedMenu(item.id);
      onSelectRoute(item.id, firstSub);
    }
  };

  const handleSubClick = (view: AppViewId, subId: string) => {
    onSelectRoute(view, subId);
    onCloseMobile();
  };

  const renderGroupItem = (item: NavGroupItem, isCompact: boolean) => {
    const isActive = activeView === item.id;
    const isExpanded = !isCompact && item.subItems && expandedMenu === item.id;
    const Icon = item.Icon;

    return (
      <div key={item.id} className="space-y-1">
        <button
          type="button"
          onClick={() => handleParentClick(item, isCompact)}
          aria-current={isActive ? 'page' : undefined}
          aria-expanded={item.subItems && !isCompact ? Boolean(isExpanded) : undefined}
          title={isCompact ? item.label : undefined}
          style={
            isActive
              ? { backgroundColor: item.activeBg, color: item.accent, borderColor: `${item.accent}35` }
              : undefined
          }
          className={`group flex w-full items-center rounded-xl border text-sm transition-all duration-150 cursor-pointer min-h-[40px] ${
            isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
          } ${
            isActive
              ? 'font-semibold shadow-[0_1px_2px_rgba(31,27,22,0.05)]'
              : 'border-transparent text-[#4F473E] hover:bg-[#FFFFFF]/80 hover:text-[#1F1B16] hover:translate-x-0.5'
          }`}
        >
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
            <Icon className="h-[17px] w-[17px]" strokeWidth={1.7} />
            {isCompact && item.id !== 'overview' && (
              <span
                style={{ backgroundColor: item.accent }}
                className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-[#ECEEE8]"
              />
            )}
          </span>

          {!isCompact && (
            <>
              <span className="flex-1 truncate text-left">{item.label}</span>
              {item.subItems ? (
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 opacity-65 transition-transform duration-150 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              ) : null}
            </>
          )}
        </button>

        {/* Nested Sub-Menus */}
        {isExpanded && item.subItems && (
          <div className="ml-4 border-l border-[#1F1B16]/12 pl-3 py-0.5 space-y-0.5">
            {item.subItems.map((sub) => {
              const subActive = activeView === item.id && activeSubId === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubClick(item.id, sub.id)}
                  style={subActive ? { color: item.accent, backgroundColor: `${item.accent}12` } : undefined}
                  className={`flex w-full items-center rounded-lg px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                    subActive
                      ? 'font-semibold'
                      : 'text-[#5A5248] hover:bg-[#FFFFFF]/70 hover:text-[#1F1B16] hover:translate-x-0.5'
                  }`}
                >
                  <span className="truncate">{sub.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#ECEEE8] border-r border-[#1F1B16]/10">
        {/* Brand Header */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[#1F1B16]/10 ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!isCompact && (
            <button
              type="button"
              onClick={() => {
                onSelectRoute('overview');
                onCloseMobile();
              }}
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer group"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F1B16] text-[#F6F7F2] transition-transform group-hover:scale-105">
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
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5A5248] hover:bg-[#FFFFFF] hover:text-[#1F1B16] cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCompact ? 'Perluas panel samping' : 'Kecilkan panel samping'}
              title={isCompact ? 'Perluas panel samping' : 'Kecilkan panel samping'}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5A5248] hover:bg-[#FFFFFF] hover:text-[#1F1B16] transition-colors cursor-pointer"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.7} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.7} />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Navigasi utama Atlas Geosfer"
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
        >
          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[11px] font-medium text-[#6E655A]">
                Eksplorasi 3D
              </p>
            )}
            <div className="space-y-1">
              {EXPLORE_ITEMS.map((item) => renderGroupItem(item, isCompact))}
            </div>
          </div>

          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[11px] font-medium text-[#6E655A]">
                Pengetahuan &amp; Regulasi
              </p>
            )}
            <div className="space-y-1">
              {KNOWLEDGE_ITEMS.map((item) => renderGroupItem(item, isCompact))}
            </div>
          </div>

          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[11px] font-medium text-[#6E655A]">
                Evaluasi
              </p>
            )}
            <div className="space-y-1">
              {renderGroupItem(QUIZ_ITEM, isCompact)}
              <button
                type="button"
                onClick={() => {
                  onSelectRoute('tugas');
                  onCloseMobile();
                }}
                aria-current={activeView === 'tugas' ? 'page' : undefined}
                title={isCompact ? 'Misi & Tugas' : undefined}
                className={`group flex w-full items-center rounded-xl border text-sm transition-all cursor-pointer min-h-[40px] ${
                  isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
                } ${
                  activeView === 'tugas'
                    ? 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] font-semibold shadow-sm'
                    : 'border-transparent text-[#4F473E] hover:bg-[#FFFFFF]/80 hover:text-[#1F1B16] hover:translate-x-0.5'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  <ClipboardCheck className="h-[17px] w-[17px]" strokeWidth={1.7} />
                </span>
                {!isCompact && (
                  <>
                    <span className="flex-1 truncate text-left">Misi &amp; Tugas</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                        isTaskPortalOpen
                          ? 'bg-[#0D7A6F]/12 text-[#0D7A6F]'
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
            className={`flex w-full items-center rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF] hover:bg-[#1F1B16] hover:text-[#F6F7F2] text-sm font-medium text-[#1F1B16] transition-colors cursor-pointer min-h-[40px] ${
              isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
            }`}
          >
            <ShieldCheck className="h-[17px] w-[17px] shrink-0" strokeWidth={1.7} />
            {!isCompact && <span className="truncate">Panel Guru</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[258px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#1F1B16]/35 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[274px] max-w-[84vw] shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
