import React, { useEffect, useRef, useState } from 'react';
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
import { SUBJECT_META, type StudentAccountProfile, type SubjectId } from '../../types/portal';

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
  Icon: LucideIcon;
  items: SubjectChildItem[];
}

const SUBJECT_GROUPS: SubjectAccordionGroup[] = [
  {
    id: 'geografi',
    label: 'Geografi X',
    chapters: 'Bab 4–6',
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
          { id: 'nyata', label: '3D' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data' },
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
          { id: 'nyata', label: '3D' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data' },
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
          { id: 'nyata', label: '3D' },
          { id: 'teori', label: 'Teori' },
          { id: 'data', label: 'Data' },
          { id: 'topik', label: 'Topik' },
        ],
      },
      { key: 'geo-video', view: 'video', subId: 'litosfer', subject: 'geografi', label: 'Video', Icon: Film },
      { key: 'geo-sejarah', view: 'sejarah', subId: 'timeline', subject: 'geografi', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'geo-regulasi', view: 'regulasi', subId: 'struktur', subject: 'geografi', label: 'Lembaga RI', Icon: Landmark },
      { key: 'geo-referensi', view: 'referensi', subId: 'terpadu', subject: 'geografi', label: 'Referensi', Icon: BookOpen },
      { key: 'geo-kuis', view: 'kuis', subId: 'litosfer', subject: 'geografi', label: 'Kuis', Icon: Gamepad2 },
      { key: 'geo-tugas', view: 'tugas', subId: 'geografi', subject: 'geografi', label: 'Blok Tes', Icon: ClipboardCheck, isTaskLink: true },
    ],
  },
  {
    id: 'antropologi',
    label: 'Antropologi X',
    chapters: 'Bab 2–3',
    Icon: Users,
    items: [
      { key: 'ant-eksplorasi', view: 'ant-eksplorasi', subject: 'antropologi', label: 'Materi', Icon: Compass },
      { key: 'ant-video', view: 'video', subId: 'ant-bab2', subject: 'antropologi', label: 'Video', Icon: Film },
      { key: 'ant-sejarah', view: 'ant-sejarah', subject: 'antropologi', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'ant-regulasi', view: 'ant-regulasi', subject: 'antropologi', label: 'Lembaga RI', Icon: Landmark },
      { key: 'ant-referensi', view: 'ant-referensi', subject: 'antropologi', label: 'Referensi', Icon: BookOpen },
      { key: 'ant-kuis', view: 'kuis', subId: 'ant-bab2', subject: 'antropologi', label: 'Kuis', Icon: Gamepad2 },
      { key: 'ant-tugas', view: 'tugas', subId: 'antropologi', subject: 'antropologi', label: 'Blok Tes', Icon: ClipboardCheck, isTaskLink: true },
    ],
  },
  {
    id: 'pkn',
    label: 'Pendidikan Pancasila X',
    chapters: 'Bab 3–4',
    Icon: Shield,
    items: [
      { key: 'pkn-eksplorasi', view: 'pkn-eksplorasi', subject: 'pkn', label: 'Materi', Icon: Compass },
      { key: 'pkn-video', view: 'video', subId: 'pkn-bab3', subject: 'pkn', label: 'Video', Icon: Film },
      { key: 'pkn-sejarah', view: 'pkn-sejarah', subject: 'pkn', label: 'Sejarah & Fakta', Icon: Clock },
      { key: 'pkn-regulasi', view: 'pkn-regulasi', subject: 'pkn', label: 'Lembaga RI', Icon: Landmark },
      { key: 'pkn-referensi', view: 'pkn-referensi', subject: 'pkn', label: 'Referensi', Icon: BookOpen },
      { key: 'pkn-kuis', view: 'kuis', subId: 'pkn-bab3', subject: 'pkn', label: 'Kuis', Icon: Gamepad2 },
      { key: 'pkn-tugas', view: 'tugas', subId: 'pkn', subject: 'pkn', label: 'Blok Tes', Icon: ClipboardCheck, isTaskLink: true },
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
  const mobileDrawerRef = useRef<HTMLElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);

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

  // Lock page background scroll, handle Escape & focus management whenever mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      mobileCloseBtnRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobile();
        return;
      }
      if (e.key === 'Tab' && mobileDrawerRef.current) {
        const focusables = Array.from(
          mobileDrawerRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !mobileDrawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !mobileDrawerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      previouslyFocused?.focus?.();
    };
  }, [mobileOpen, onCloseMobile]);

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
      <div className="flex h-full flex-col bg-[#F1F3F6] border-r border-[#E4E7EC]">
        {/* Brand Header */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[#E4E7EC] ${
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
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-white">
                <Globe2 className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold leading-tight text-[#111827]">
                  AntroGeoPKN10
                </span>
                <span className="block truncate text-xs leading-tight text-[#6B7280]">
                  Kelas X · Shine High School
                </span>
              </span>
            </button>
          )}

          {isMobileDrawer ? (
            <button
              ref={mobileCloseBtnRef}
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[#4B5563] hover:bg-white hover:text-[#111827] cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCompact ? 'Perluas sidebar' : 'Kecilkan sidebar'}
              title={isCompact ? 'Perluas sidebar' : 'Kecilkan sidebar'}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[#6B7280] hover:bg-white hover:text-[#111827] transition-colors cursor-pointer"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
          )}
        </div>

        {/* Navigation — isolated scroll container */}
        <nav
          aria-label="Navigasi utama"
          className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-5"
        >
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectRoute('beranda');
                onCloseMobile();
              }}
              aria-current={activeView === 'beranda' ? 'page' : undefined}
              title={isCompact ? 'Beranda' : undefined}
              className={`flex w-full items-center rounded-lg text-[13px] transition-colors cursor-pointer min-h-[44px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              } ${
                activeView === 'beranda'
                  ? 'bg-white text-[#111827] font-medium border border-[#E4E7EC]'
                  : 'border border-transparent text-[#4B5563] hover:bg-white/70 hover:text-[#111827]'
              }`}
            >
              <Home className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              {!isCompact && <span className="truncate">Beranda</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectRoute('jadwal');
                onCloseMobile();
              }}
              aria-current={activeView === 'jadwal' ? 'page' : undefined}
              title={isCompact ? 'Jadwal' : undefined}
              className={`flex w-full items-center rounded-lg text-[13px] transition-colors cursor-pointer min-h-[44px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              } ${
                activeView === 'jadwal'
                  ? 'bg-white text-[#111827] font-medium border border-[#E4E7EC]'
                  : 'border border-transparent text-[#4B5563] hover:bg-white/70 hover:text-[#111827]'
              }`}
            >
              <Clock className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              {!isCompact && <span className="truncate">Jadwal</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectRoute('kalender');
                onCloseMobile();
              }}
              aria-current={activeView === 'kalender' ? 'page' : undefined}
              title={isCompact ? 'Kalender' : undefined}
              className={`flex w-full items-center rounded-lg text-[13px] transition-colors cursor-pointer min-h-[44px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              } ${
                activeView === 'kalender'
                  ? 'bg-white text-[#111827] font-medium border border-[#E4E7EC]'
                  : 'border border-transparent text-[#4B5563] hover:bg-white/70 hover:text-[#111827]'
              }`}
            >
              <Calendar className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              {!isCompact && <span className="truncate">Kalender</span>}
            </button>

            {isTeacher && (
              <button
                type="button"
                onClick={() => {
                  onSelectRoute('pengaturan');
                  onCloseMobile();
                }}
                aria-current={activeView === 'pengaturan' ? 'page' : undefined}
                title={isCompact ? 'Pengaturan Portal' : undefined}
                className={`mt-1 flex w-full items-center rounded-lg text-[13px] transition-colors cursor-pointer min-h-[44px] ${
                  isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                } ${
                  activeView === 'pengaturan'
                    ? 'bg-[#111827] text-white font-medium'
                    : 'border border-[#E4E7EC] bg-white text-[#111827] hover:bg-[#ECEFF3]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                {!isCompact && <span className="truncate">Pengaturan Portal</span>}
              </button>
            )}
          </div>

          {/* 3-Subject Accordions with distinct color markers */}
          <div className="space-y-1.5">
            {!isCompact && (
              <p className="px-2.5 text-xs font-medium text-[#6B7280]">
                Mata pelajaran
              </p>
            )}

            {SUBJECT_GROUPS.map((group) => {
              const meta = SUBJECT_META[group.id];
              const GroupIcon = group.Icon;
              const isExpanded = !isCompact && expandedSubject === group.id;
              const hasActiveChild = group.items.some((item) => isItemActive(item));

              return (
                <div key={group.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleSubjectHeaderClick(group, isCompact)}
                    aria-expanded={!isCompact ? isExpanded : undefined}
                    title={isCompact ? `${group.label} (${group.chapters})` : undefined}
                    style={
                      hasActiveChild || isExpanded
                        ? {
                            backgroundColor: meta.softBg,
                            borderColor: meta.border,
                            color: meta.ink,
                          }
                        : undefined
                    }
                    className={`flex w-full items-center rounded-lg border text-left transition-colors cursor-pointer min-h-[44px] ${
                      isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5 py-1.5'
                    } ${
                      hasActiveChild || isExpanded
                        ? 'font-medium'
                        : 'border-transparent text-[#374151] hover:bg-white/70 hover:text-[#111827]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.accent }}
                      aria-hidden="true"
                    />
                    {isCompact ? (
                      <GroupIcon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                    ) : (
                      <>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] leading-tight">
                            {group.label}
                          </span>
                          <span className="block truncate text-xs font-normal text-[#6B7280]">
                            {group.chapters}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <div
                      className="ml-3 border-l-2 pl-2.5 py-0.5 space-y-0.5"
                      style={{ borderColor: meta.border }}
                    >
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
                                  ? { color: meta.ink, backgroundColor: meta.softBg }
                                  : undefined
                              }
                              className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[13px] transition-colors cursor-pointer min-h-[44px] ${
                                active
                                  ? 'font-medium'
                                  : 'text-[#4B5563] hover:bg-white/80 hover:text-[#111827]'
                              }`}
                            >
                              <ItemIcon className="h-4 w-4 shrink-0 opacity-80" strokeWidth={1.6} />
                              <span className="flex-1 truncate text-left">{item.label}</span>
                              {item.isTaskLink && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium tabular-nums ${
                                    isTaskPortalOpen
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-[#E4E7EC]/70 text-[#6B7280]'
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
                              )}
                            </button>

                            {active && item.subTabs && (
                              <div className="ml-4 flex flex-wrap gap-1.5 pb-1">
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
                                          ? { backgroundColor: meta.accent, color: '#FFFFFF' }
                                          : undefined
                                      }
                                      className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                        tabActive
                                          ? ''
                                          : 'bg-white text-[#4B5563] border border-[#E4E7EC] hover:text-[#111827]'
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

        {/* Footer — Strict Role Separation */}
        <div className="shrink-0 border-t border-[#E4E7EC] p-3 space-y-1.5">
          {isTeacher ? (
            <div
              className={`flex items-center rounded-lg border border-[#E4E7EC] bg-white ${
                isCompact ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#111827] text-white">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              {!isCompact && (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium leading-tight text-[#111827]">
                    Akun Guru
                  </span>
                  <span className="block truncate text-xs leading-tight text-[#6B7280]">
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
              className={`flex w-full items-center rounded-lg border text-left transition-colors cursor-pointer min-h-[44px] ${
                isCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5 py-1.5'
              } ${
                activeView === 'profil'
                  ? 'border-[#CBD5E1] bg-white text-[#111827]'
                  : 'border-[#E4E7EC] bg-white text-[#111827] hover:border-[#CBD5E1]'
              }`}
            >
              {studentProfile?.photoDataUrl ? (
                <img
                  src={studentProfile.photoDataUrl}
                  alt={studentProfile.fullName}
                  width={28}
                  height={28}
                  decoding="async"
                  className="h-7 w-7 shrink-0 rounded-md object-cover border border-[#E4E7EC]"
                />
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#ECEFF3] text-[#4B5563]">
                  <User className="h-3.5 w-3.5" strokeWidth={1.6} />
                </span>
              )}
              {!isCompact && studentProfile && (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium leading-tight">
                    {studentProfile.fullName}
                  </span>
                  <span className="block truncate text-xs leading-tight text-[#6B7280] tabular-nums">
                    {studentProfile.nisn} · {studentProfile.className}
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
            className={`flex w-full items-center rounded-lg text-xs font-medium text-[#6B7280] hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer min-h-[44px] ${
              isCompact ? 'justify-center px-0' : 'gap-2 px-2.5'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            {!isCompact && <span className="truncate">Keluar</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`no-print hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-150 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#111827]/40 touch-none"
            aria-hidden="true"
          />
          <aside
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-lg overscroll-contain"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
