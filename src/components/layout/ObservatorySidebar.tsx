import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Compass,
  Film,
  Gamepad2,
  Globe2,
  Home,
  Landmark,
  Layers,
  Lock,
  LogOut,
  type LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  User,
  Users,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import type { StudentAccountProfile, SubjectId } from '../../types/portal';

export type AppViewId =
  | 'beranda'
  | 'jadwal'
  | 'kalender'
  | 'profil'
  | 'pengaturan'
  | 'overview'
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'video'
  | 'sejarah'
  | 'regulasi'
  | 'referensi'
  | 'kuis'
  | 'tugas'
  | 'ant-eksplorasi'
  | 'ant-sejarah'
  | 'ant-regulasi'
  | 'ant-referensi'
  | 'pkn-eksplorasi'
  | 'pkn-sejarah'
  | 'pkn-regulasi'
  | 'pkn-referensi';

export interface ObservatorySidebarProps {
  activeView: AppViewId;
  activeSubId: string;
  activeSubject: SubjectId;
  onSelectRoute: (view: AppViewId, subId?: string, subject?: SubjectId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isTaskPortalOpen: boolean;
  openTaskCount: number;
  studentProfile: StudentAccountProfile | null;
  isTeacher: boolean;
  teacherEmail?: string | null;
  onLogout: () => void;
}

interface SubjectChildItem {
  key: string;
  view: AppViewId;
  subId?: string;
  subject: SubjectId;
  label: string;
  Icon: LucideIcon;
  subTabs?: Array<{ id: string; label: string }>;
  isTaskLink?: boolean;
}

interface SubjectAccordionGroup {
  id: SubjectId;
  label: string;
  chapters: string;
  accent: string;
  softBg: string;
  Icon: LucideIcon;
  items: SubjectChildItem[];
}

const SUBJECT_GROUPS: SubjectAccordionGroup[] = [
  {
    id: 'geografi',
    label: 'Geografi X',
    chapters: 'Bab 4, 5 & 6',
    accent: '#C84B31',
    softBg: '#FDF1EE',
    Icon: Globe2,
    items: [
      { key: 'geo-overview', view: 'overview', subject: 'geografi', label: 'Bumi Utuh 3D', Icon: Globe2 },
      {
        key: 'geo-litosfer',
        view: 'litosfer',
        subId: 'nyata',
        subject: 'geografi',
        label: 'Bab 4 · Litosfer',
        Icon: Layers,
        subTabs: [
          { id: 'nyata', label: '3D & Foto' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data RI' },
          { id: 'topik', label: 'Topik' },
        ],
      },
      {
        key: 'geo-atmosfer',
        view: 'atmosfer',
        subId: 'nyata',
        subject: 'geografi',
        label: 'Bab 5 · Atmosfer',
        Icon: Wind,
        subTabs: [
          { id: 'nyata', label: 'Kolom 3D' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data RI' },
          { id: 'topik', label: 'Topik' },
        ],
      },
      {
        key: 'geo-hidrosfer',
        view: 'hidrosfer',
        subId: 'nyata',
        subject: 'geografi',
        label: 'Bab 6 · Hidrosfer',
        Icon: Waves,
        subTabs: [
          { id: 'nyata', label: 'Siklus 3D' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data RI' },
          { id: 'topik', label: 'Topik' },
        ],
      },
      { key: 'geo-video', view: 'video', subId: 'litosfer', subject: 'geografi', label: 'Video (3)', Icon: Film },
      { key: 'geo-sejarah', view: 'sejarah', subId: 'timeline', subject: 'geografi', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'geo-regulasi', view: 'regulasi', subId: 'struktur', subject: 'geografi', label: 'Regulasi & Lembaga', Icon: Landmark },
      { key: 'geo-referensi', view: 'referensi', subId: 'terpadu', subject: 'geografi', label: 'Referensi Web (36)', Icon: BookOpen },
      { key: 'geo-kuis', view: 'kuis', subId: 'litosfer', subject: 'geografi', label: 'Kuis Interaktif (18)', Icon: Gamepad2 },
      { key: 'geo-tugas', view: 'tugas', subId: 'geografi', subject: 'geografi', label: 'Blok Tes & Misi', Icon: ClipboardCheck, isTaskLink: true },
    ],
  },
  {
    id: 'antropologi',
    label: 'Antropologi X',
    chapters: 'Bab 2 & Bab 3',
    accent: '#9A6B16',
    softBg: '#FBF5E8',
    Icon: Users,
    items: [
      { key: 'ant-eksplorasi', view: 'ant-eksplorasi', subject: 'antropologi', label: 'Eksplorasi & Materi', Icon: Compass },
      { key: 'ant-video', view: 'video', subId: 'ant-bab2', subject: 'antropologi', label: 'Video (2)', Icon: Film },
      { key: 'ant-sejarah', view: 'ant-sejarah', subject: 'antropologi', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'ant-regulasi', view: 'ant-regulasi', subject: 'antropologi', label: 'Regulasi & Lembaga', Icon: Landmark },
      { key: 'ant-referensi', view: 'ant-referensi', subject: 'antropologi', label: 'Referensi Web', Icon: BookOpen },
      { key: 'ant-kuis', view: 'kuis', subId: 'ant-bab2', subject: 'antropologi', label: 'Kuis Interaktif (12)', Icon: Gamepad2 },
      { key: 'ant-tugas', view: 'tugas', subId: 'antropologi', subject: 'antropologi', label: 'Blok Tes & Misi', Icon: ClipboardCheck, isTaskLink: true },
    ],
  },
  {
    id: 'pkn',
    label: 'Pendidikan Pancasila X',
    chapters: 'Bab 3 & Bab 4',
    accent: '#B91C1C',
    softBg: '#FCEEEE',
    Icon: Shield,
    items: [
      { key: 'pkn-eksplorasi', view: 'pkn-eksplorasi', subject: 'pkn', label: 'Eksplorasi & Materi', Icon: Compass },
      { key: 'pkn-video', view: 'video', subId: 'pkn-bab3', subject: 'pkn', label: 'Video (2)', Icon: Film },
      { key: 'pkn-sejarah', view: 'pkn-sejarah', subject: 'pkn', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'pkn-regulasi', view: 'pkn-regulasi', subject: 'pkn', label: 'Regulasi & Lembaga', Icon: Landmark },
      { key: 'pkn-referensi', view: 'pkn-referensi', subject: 'pkn', label: 'Referensi Web', Icon: BookOpen },
      { key: 'pkn-kuis', view: 'kuis', subId: 'pkn-bab3', subject: 'pkn', label: 'Kuis Interaktif (12)', Icon: Gamepad2 },
      { key: 'pkn-tugas', view: 'tugas', subId: 'pkn', subject: 'pkn', label: 'Blok Tes & Misi', Icon: ClipboardCheck, isTaskLink: true },
    ],
  },
];

export const ObservatorySidebar: React.FC<ObservatorySidebarProps> = ({
  activeView,
  activeSubId,
  activeSubject,
  onSelectRoute,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isTaskPortalOpen,
  openTaskCount,
  studentProfile,
  isTeacher,
  teacherEmail,
  onLogout,
}) => {
  const [expandedSubject, setExpandedSubject] = useState<SubjectId | null>(activeSubject);

  useEffect(() => {
    const isSubjectView =
      activeView !== 'beranda' &&
      activeView !== 'jadwal' &&
      activeView !== 'kalender' &&
      activeView !== 'profil' &&
      activeView !== 'pengaturan';
    if (isSubjectView) {
      setExpandedSubject(activeSubject);
    }
  }, [activeSubject, activeView]);

  const isItemActive = (item: SubjectChildItem): boolean => {
    if (activeView !== item.view) return false;
    if (item.view === 'video' || item.view === 'kuis' || item.view === 'tugas') {
      return activeSubject === item.subject;
    }
    return true;
  };

  const handleSubjectHeaderClick = (group: SubjectAccordionGroup, isCompact: boolean) => {
    if (isCompact) {
      const first = group.items[0];
      onSelectRoute(first.view, first.subId, group.id);
      onCloseMobile();
      return;
    }
    setExpandedSubject((prev) => (prev === group.id ? null : group.id));
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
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
                onSelectRoute('beranda');
                onCloseMobile();
              }}
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer group"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F1B16] text-[#F6F7F2] transition-transform group-hover:scale-105">
                <Globe2 className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold leading-tight text-[#1F1B16]">
                  AntroGeoPKN10
                </span>
                <span className="block truncate text-[11px] leading-tight text-[#6E655A]">
                  SMA Shine High School · Kelas X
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

        {/* Navigation */}
        <nav
          aria-label="Navigasi utama AntroGeoPKN10"
          className="flex-1 overflow-y-auto px-2.5 py-3.5 space-y-4"
        >
          {/* Top-level Portal Home */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectRoute('beranda');
                onCloseMobile();
              }}
              aria-current={activeView === 'beranda' ? 'page' : undefined}
              title={isCompact ? 'Beranda & Ringkasan' : undefined}
              className={`flex w-full items-center rounded-xl border text-sm transition-colors cursor-pointer min-h-[42px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
              } ${
                activeView === 'beranda'
                  ? 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] font-semibold shadow-[0_1px_2px_rgba(31,27,22,0.05)]'
                  : 'border-transparent text-[#4F473E] hover:bg-[#FFFFFF]/80 hover:text-[#1F1B16]'
              }`}
            >
              <Home className="h-[17px] w-[17px] shrink-0" strokeWidth={1.7} />
              {!isCompact && <span className="truncate">Beranda &amp; Ringkasan</span>}
            </button>

            {!isCompact && (
              <div className="grid grid-cols-2 gap-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute('jadwal');
                    onCloseMobile();
                  }}
                  aria-current={activeView === 'jadwal' ? 'page' : undefined}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors cursor-pointer min-h-[36px] ${
                    activeView === 'jadwal'
                      ? 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] font-semibold'
                      : 'border-transparent text-[#5A5248] hover:bg-[#FFFFFF]/70 hover:text-[#1F1B16]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Jadwal</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoute('kalender');
                    onCloseMobile();
                  }}
                  aria-current={activeView === 'kalender' ? 'page' : undefined}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors cursor-pointer min-h-[36px] ${
                    activeView === 'kalender'
                      ? 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] font-semibold'
                      : 'border-transparent text-[#5A5248] hover:bg-[#FFFFFF]/70 hover:text-[#1F1B16]'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Kalender</span>
                </button>
              </div>
            )}

            {/* Single Unified Settings Menu for Teacher ONLY */}
            {isTeacher && (
              <button
                type="button"
                onClick={() => {
                  onSelectRoute('pengaturan');
                  onCloseMobile();
                }}
                aria-current={activeView === 'pengaturan' ? 'page' : undefined}
                title={isCompact ? 'Pengaturan Portal' : undefined}
                className={`mt-1 flex w-full items-center rounded-xl border text-sm transition-colors cursor-pointer min-h-[42px] ${
                  isCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
                } ${
                  activeView === 'pengaturan'
                    ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F6F7F2] font-semibold shadow-sm'
                    : 'border-[#1F1B16]/15 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#1F1B16]/5'
                }`}
              >
                <SlidersHorizontal className="h-[17px] w-[17px] shrink-0" strokeWidth={1.7} />
                {!isCompact && <span className="truncate">Pengaturan Portal</span>}
              </button>
            )}
          </div>

          {/* 3-Subject Accordions */}
          <div className="space-y-1.5">
            {!isCompact && (
              <p className="px-3 text-[11px] font-medium text-[#6E655A]">
                Mata Pelajaran Kelas X
              </p>
            )}

            {SUBJECT_GROUPS.map((group) => {
              const GroupIcon = group.Icon;
              const isExpanded = !isCompact && expandedSubject === group.id;
              const hasActiveChild = group.items.some((item) => isItemActive(item));

              return (
                <div key={group.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleSubjectHeaderClick(group, isCompact)}
                    aria-expanded={!isCompact ? isExpanded : undefined}
                    title={isCompact ? `${group.label} (${group.chapters})` : undefined}
                    style={
                      hasActiveChild || isExpanded
                        ? {
                            backgroundColor: group.softBg,
                            borderColor: `${group.accent}35`,
                            color: group.accent,
                          }
                        : undefined
                    }
                    className={`flex w-full items-center rounded-xl border text-left transition-colors cursor-pointer min-h-[44px] ${
                      isCompact ? 'justify-center px-0' : 'gap-2.5 px-3 py-1.5'
                    } ${
                      hasActiveChild || isExpanded
                        ? 'font-semibold'
                        : 'border-transparent text-[#3F3831] hover:bg-[#FFFFFF]/80 hover:text-[#1F1B16]'
                    }`}
                  >
                    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                      <GroupIcon className="h-[17px] w-[17px]" strokeWidth={1.7} />
                      {isCompact && (
                        <span
                          style={{ backgroundColor: group.accent }}
                          className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-[#ECEEE8]"
                        />
                      )}
                    </span>

                    {!isCompact && (
                      <>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] leading-tight">
                            {group.label}
                          </span>
                          <span className="block truncate text-[11px] font-normal text-[#6E655A]">
                            {group.chapters}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <div className="ml-3.5 border-l border-[#1F1B16]/12 pl-2.5 py-0.5 space-y-0.5">
                      {group.items.map((item) => {
                        const ItemIcon = item.Icon;
                        const active = isItemActive(item);
                        return (
                          <div key={item.key} className="space-y-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectRoute(item.view, item.subId, item.subject);
                                onCloseMobile();
                              }}
                              aria-current={active ? 'page' : undefined}
                              style={
                                active
                                  ? { color: group.accent, backgroundColor: `${group.accent}12` }
                                  : undefined
                              }
                              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors cursor-pointer min-h-[36px] ${
                                active
                                  ? 'font-semibold'
                                  : 'text-[#5A5248] hover:bg-[#FFFFFF]/80 hover:text-[#1F1B16]'
                              }`}
                            >
                              <ItemIcon className="h-3.5 w-3.5 shrink-0 opacity-85" strokeWidth={1.7} />
                              <span className="flex-1 truncate text-left">{item.label}</span>
                              {item.isTaskLink && (
                                <span
                                  className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                                    isTaskPortalOpen
                                      ? 'bg-[#0D7A6F]/12 text-[#0D7A6F]'
                                      : 'bg-[#1F1B16]/8 text-[#6E655A]'
                                  }`}
                                >
                                  {isTaskPortalOpen ? (
                                    <>
                                      <Unlock className="h-2.5 w-2.5" />
                                      <span>{openTaskCount}</span>
                                    </>
                                  ) : (
                                    <Lock className="h-2.5 w-2.5" />
                                  )}
                                </span>
                              )}
                            </button>

                            {active && item.subTabs && (
                              <div className="ml-5 flex flex-wrap gap-1 pb-1">
                                {item.subTabs.map((tab) => {
                                  const tabActive = activeSubId === tab.id;
                                  return (
                                    <button
                                      key={tab.id}
                                      type="button"
                                      onClick={() => {
                                        onSelectRoute(item.view, tab.id, item.subject);
                                        onCloseMobile();
                                      }}
                                      style={
                                        tabActive
                                          ? { backgroundColor: group.accent, color: '#FFFFFF' }
                                          : undefined
                                      }
                                      className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                                        tabActive
                                          ? ''
                                          : 'bg-[#FFFFFF]/80 text-[#5A5248] hover:bg-[#FFFFFF] hover:text-[#1F1B16]'
                                      }`}
                                    >
                                      {tab.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Footer — Strict Role Separation (No Teacher link in Student UI) */}
        <div className="shrink-0 border-t border-[#1F1B16]/10 p-2.5 space-y-2">
          {isTeacher ? (
            <div
              className={`flex items-center rounded-xl border border-[#1F1B16]/12 bg-[#FFFFFF] ${
                isCompact ? 'justify-center p-2' : 'gap-2.5 px-3 py-2'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F1B16] text-[#F6F7F2]">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.7} />
              </span>
              {!isCompact && (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold leading-tight text-[#1F1B16]">
                    Akun Guru
                  </span>
                  <span className="block truncate text-[10.5px] leading-tight text-[#6E655A]">
                    {teacherEmail ?? 'Admin'}
                  </span>
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSelectRoute('profil');
                onCloseMobile();
              }}
              aria-current={activeView === 'profil' ? 'page' : undefined}
              title={
                isCompact && studentProfile
                  ? `${studentProfile.fullName} (${studentProfile.nisn})`
                  : undefined
              }
              className={`flex w-full items-center rounded-xl border text-left transition-colors cursor-pointer min-h-[44px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-3 py-2'
              } ${
                activeView === 'profil'
                  ? 'border-[#1F1B16]/25 bg-[#FFFFFF] text-[#1F1B16] shadow-sm'
                  : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:border-[#1F1B16]/25'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECEEE8] text-[#1F1B16]">
                <User className="h-4 w-4" strokeWidth={1.7} />
              </span>
              {!isCompact && studentProfile && (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold leading-tight">
                    {studentProfile.fullName}
                  </span>
                  <span className="block truncate text-[11px] leading-tight text-[#6E655A] tabular-nums">
                    NISN {studentProfile.nisn} · {studentProfile.className}
                  </span>
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            title={isCompact ? 'Keluar' : undefined}
            className={`flex w-full items-center rounded-lg text-[11.5px] font-medium text-[#6E655A] hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer min-h-[34px] ${
              isCompact ? 'justify-center px-0' : 'gap-2 px-3'
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            {!isCompact && <span className="truncate">Keluar</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[266px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#1F1B16]/35 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[282px] max-w-[85vw] shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
