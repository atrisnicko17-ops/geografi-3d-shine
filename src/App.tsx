import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, ShieldCheck, Lock, Unlock } from 'lucide-react';
import type { GeosferSubLayer, SphereId } from './types/geosfer';
import {
  ATMOSFER_MODULE,
  HIDROSFER_MODULE,
  LITOSFER_MODULE,
  SPHERE_MODULES,
} from './data';
import {
  ObservatorySidebar,
  type AppViewId,
} from './components/layout/ObservatorySidebar';
import { GeosferCanvasStage } from './components/three/GeosferCanvasStage';
import { LayerInspectorDrawer } from './components/ui/LayerInspectorDrawer';
import { HistoryFactsView } from './components/views/HistoryFactsView';
import { ReferencesView } from './components/views/ReferencesView';
import { StudentTaskSection } from './components/tasks/StudentTaskSection';
import { AdminControlModal } from './components/tasks/AdminControlModal';

const VIEW_TITLE: Record<AppViewId, { title: string; subtitle: string }> = {
  overview: { title: 'Bumi Utuh', subtitle: 'Atlas 3D sistem geosfer' },
  litosfer: { title: 'Litosfer', subtitle: 'Bab 4 · Struktur batuan, tektonik & vulkanisme' },
  atmosfer: { title: 'Atmosfer', subtitle: 'Bab 5 · Lapisan udara, cuaca, iklim & ozon' },
  hidrosfer: { title: 'Hidrosfer', subtitle: 'Bab 6 · Siklus air, DAS, akuifer & laut' },
  sejarah: { title: 'Sejarah & Fakta', subtitle: 'Pembentukan Bumi, Pangea & fakta ilmiah' },
  referensi: { title: 'Referensi', subtitle: 'Tautan belajar resmi tanpa PDF' },
  tugas: { title: 'Misi & Tugas', subtitle: 'Portal evaluasi terkunci oleh guru' },
};

export default function App() {
  const [activeView, setActiveView] = useState<AppViewId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [selectedLayerBySphere, setSelectedLayerBySphere] = useState<
    Record<Exclude<SphereId, 'overview'>, string>
  >({
    litosfer: LITOSFER_MODULE.layers[0]?.id ?? '',
    atmosfer: ATMOSFER_MODULE.layers[0]?.id ?? '',
    hidrosfer: HIDROSFER_MODULE.layers[0]?.id ?? '',
  });

  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [portalRefreshTrigger, setPortalRefreshTrigger] = useState<number>(0);
  const [portalLiveBadge, setPortalLiveBadge] = useState<{
    globalPortalOpen: boolean;
    openAssignmentsCount: number;
    hasAccessibleTask: boolean;
  }>({
    globalPortalOpen: false,
    openAssignmentsCount: 0,
    hasAccessibleTask: false,
  });

  const is3DView =
    activeView === 'overview' ||
    activeView === 'litosfer' ||
    activeView === 'atmosfer' ||
    activeView === 'hidrosfer';

  const activeSphere: SphereId = is3DView ? activeView : 'overview';

  const activeModule = useMemo(() => {
    if (activeSphere === 'overview') return null;
    return SPHERE_MODULES[activeSphere];
  }, [activeSphere]);

  const activeLayers = useMemo<GeosferSubLayer[]>(
    () => (activeModule ? activeModule.layers : []),
    [activeModule]
  );

  const selectedLayer = useMemo<GeosferSubLayer | null>(() => {
    if (activeSphere === 'overview' || !activeModule) return null;
    const id = selectedLayerBySphere[activeSphere];
    return activeModule.layers.find((l) => l.id === id) ?? activeModule.layers[0] ?? null;
  }, [activeModule, activeSphere, selectedLayerBySphere]);

  // Close mobile drawer on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectLayer = useCallback((layer: GeosferSubLayer) => {
    setActiveView(layer.sphere);
    setSelectedLayerBySphere((prev) => ({
      ...prev,
      [layer.sphere]: layer.id,
    }));
  }, []);

  const handleSelectSphere = useCallback((sphere: Exclude<SphereId, 'overview'>) => {
    setActiveView(sphere);
  }, []);

  const headerInfo = VIEW_TITLE[activeView];

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#F7F4EE] text-[#1F1B16] flex">
      {/* Collapsible Left Navigation Sidebar */}
      <ObservatorySidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isTaskPortalOpen={portalLiveBadge.hasAccessibleTask}
        openTaskCount={portalLiveBadge.openAssignmentsCount}
        onOpenAdminPanel={() => setIsAdminModalOpen(true)}
      />

      {/* Fluid Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        {/* Clean Compact Top Bar (56px) */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#1F1B16]/10 bg-[#F7F4EE]/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] text-[#1F1B16] hover:bg-[#EAE6DC] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-[15px] sm:text-base font-semibold leading-tight text-[#1F1B16]">
                {headerInfo.title}
              </h1>
              <p className="hidden sm:block truncate text-[12px] leading-tight text-[#6E655A]">
                {headerInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('tugas')}
              className={`hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                portalLiveBadge.hasAccessibleTask
                  ? 'border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E]'
                  : 'border-[#1F1B16]/12 bg-[#EFECE5] text-[#5A5248] hover:text-[#1F1B16]'
              }`}
            >
              {portalLiveBadge.hasAccessibleTask ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>
                {portalLiveBadge.hasAccessibleTask
                  ? `Tugas dibuka (${portalLiveBadge.openAssignmentsCount})`
                  : 'Tugas terkunci'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1F1B16] px-3 text-xs font-medium text-[#F7F4EE] hover:bg-[#332D26] transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Panel guru</span>
            </button>
          </div>
        </header>

        {/* Active View Content — Strictly Focused, Zero Endless Vertical Bloat */}
        <main className="flex-1 min-h-0 lg:overflow-hidden">
          {is3DView && (
            <div className="flex h-full flex-col lg:grid lg:grid-cols-12 gap-4 p-3 sm:p-4 lg:p-5 lg:overflow-hidden">
              {/* Focused 3D Stage */}
              <div
                className={`min-h-[390px] sm:min-h-[460px] lg:min-h-0 lg:h-full ${
                  activeSphere === 'overview' ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-7 xl:col-span-8'
                }`}
              >
                <GeosferCanvasStage
                  activeSphere={activeSphere}
                  layers={activeLayers}
                  selectedLayerId={selectedLayer?.id ?? null}
                  onSelectLayer={handleSelectLayer}
                  onSelectSphereFromOverview={handleSelectSphere}
                />
              </div>

              {/* Clean Warm Paper Side Inspector */}
              <div
                className={`lg:min-h-0 lg:h-full ${
                  activeSphere === 'overview' ? 'lg:col-span-4 xl:col-span-3' : 'lg:col-span-5 xl:col-span-4'
                }`}
              >
                <LayerInspectorDrawer
                  layers={activeLayers}
                  selectedLayer={selectedLayer}
                  onSelectLayer={handleSelectLayer}
                  activeSphere={activeSphere}
                  module={activeModule}
                  onSelectSphere={handleSelectSphere}
                />
              </div>
            </div>
          )}

          {activeView === 'sejarah' && <HistoryFactsView />}

          {activeView === 'referensi' && <ReferencesView />}

          {activeView === 'tugas' && (
            <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="mx-auto max-w-[1160px] rounded-2xl border border-[#1F1B16]/12 bg-[#161513] p-4 sm:p-6 text-[#EFE9DE]">
                <StudentTaskSection
                  activeSphere={activeSphere}
                  refreshTrigger={portalRefreshTrigger}
                  onJumpToSphere={handleSelectSphere}
                  onPortalStatusChange={setPortalLiveBadge}
                  onOpenAdminPanel={() => setIsAdminModalOpen(true)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Admin Control Modal */}
      <AdminControlModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onPortalStateChanged={() => setPortalRefreshTrigger((prev) => prev + 1)}
      />
    </div>
  );
}
