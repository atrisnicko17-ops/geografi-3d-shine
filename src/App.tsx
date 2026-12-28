import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Globe2,
  Layers,
  Lock,
  Sparkles,
  Unlock,
  Waves,
  Wind,
  BookOpen,
  ClipboardCheck,
} from 'lucide-react';
import type { GeosferSubLayer, SphereId } from './types/geosfer';
import {
  ATMOSFER_MODULE,
  HIDROSFER_MODULE,
  LITOSFER_MODULE,
  SPHERE_MODULES,
} from './data';
import { NavbarObservatory } from './components/ui/NavbarObservatory';
import { LayerInspectorDrawer } from './components/ui/LayerInspectorDrawer';
import { DeepCurriculumSection } from './components/ui/DeepCurriculumSection';
import { GeosferCanvasStage } from './components/three/GeosferCanvasStage';
import { StudentTaskSection } from './components/tasks/StudentTaskSection';
import { AdminControlModal } from './components/tasks/AdminControlModal';

export default function App() {
  const [activeSphere, setActiveSphere] = useState<SphereId>('overview');
  const [selectedLayerBySphere, setSelectedLayerBySphere] = useState<
    Record<Exclude<SphereId, 'overview'>, string>
  >({
    litosfer: LITOSFER_MODULE.layers[0]?.id ?? '',
    atmosfer: ATMOSFER_MODULE.layers[0]?.id ?? '',
    hidrosfer: HIDROSFER_MODULE.layers[0]?.id ?? '',
  });
  const [curriculumTabInOverview, setCurriculumTabInOverview] =
    useState<Exclude<SphereId, 'overview'>>('litosfer');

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

  const stageSectionRef = useRef<HTMLElement | null>(null);
  const deepMaterialRef = useRef<HTMLElement | null>(null);
  const tasksSectionRef = useRef<HTMLElement | null>(null);

  const activeModule = useMemo(() => {
    if (activeSphere === 'overview') {
      return null;
    }
    return SPHERE_MODULES[activeSphere];
  }, [activeSphere]);

  const activeLayers = useMemo<GeosferSubLayer[]>(() => {
    if (!activeModule) {
      return [];
    }
    return activeModule.layers;
  }, [activeModule]);

  const selectedLayer = useMemo<GeosferSubLayer | null>(() => {
    if (activeSphere === 'overview' || !activeModule) {
      return null;
    }
    const targetId = selectedLayerBySphere[activeSphere];
    return (
      activeModule.layers.find((item) => item.id === targetId) ??
      activeModule.layers[0] ??
      null
    );
  }, [activeModule, activeSphere, selectedLayerBySphere]);

  // Sinkronkan tab materi mendalam saat pengguna berpindah Bab 3D
  useEffect(() => {
    if (activeSphere !== 'overview') {
      setCurriculumTabInOverview(activeSphere);
    }
  }, [activeSphere]);

  const handleSelectSphere = useCallback((sphere: SphereId) => {
    setActiveSphere(sphere);
    if (sphere !== 'overview') {
      setCurriculumTabInOverview(sphere);
    }
  }, []);

  const handleSelectLayer = useCallback((layer: GeosferSubLayer) => {
    setActiveSphere(layer.sphere);
    setSelectedLayerBySphere((prev) => ({
      ...prev,
      [layer.sphere]: layer.id,
    }));
  }, []);

  const handleJumpToSphereStage = useCallback(
    (sphere: Exclude<SphereId, 'overview'>) => {
      setActiveSphere(sphere);
      setCurriculumTabInOverview(sphere);
      stageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    []
  );

  const handleJumpToTasks = useCallback(() => {
    tasksSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleJumpToDeepMaterial = useCallback(() => {
    deepMaterialRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handlePortalStateChangedByAdmin = useCallback(() => {
    setPortalRefreshTrigger((prev) => prev + 1);
  }, []);

  const curriculumModuleToRender =
    activeModule ?? SPHERE_MODULES[curriculumTabInOverview];

  return (
    <div className="min-h-screen bg-[#071018] text-[#EEF5FA] flex flex-col">
      {/* Navigasi Utama Observatorium */}
      <NavbarObservatory
        activeSphere={activeSphere}
        onSelectSphere={handleSelectSphere}
        isTaskPortalOpen={portalLiveBadge.hasAccessibleTask}
        openTaskCount={portalLiveBadge.openAssignmentsCount}
        onJumpToTasks={handleJumpToTasks}
        onOpenAdminPanel={() => setIsAdminModalOpen(true)}
      />

      {/* Pita Pengantar Kontekstual & Pemilihan Cepat 3 Geosfer */}
      <section
        ref={stageSectionRef}
        className="w-full max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8"
      >
        <div className="mb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[#1D334A] pb-4">
          <div className="max-w-3xl space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7DD3FC] bg-[#0E1F30] border border-[#1D3A56] px-3 py-1 rounded-full">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>
                Laboratorium Spasial 3D &amp; Visual Kasat Mata — IPS Geografi SMA Kelas 10 (Fase E)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#EEF5FA]">
              {activeModule
                ? `${activeModule.babLabel}: ${activeModule.title}`
                : 'Eksplorasi Tiga Dimensi & Wujud Nyata Geosfer Bumi'}
            </h1>
            <p className="text-sm sm:text-base text-[#9EB5C9] leading-relaxed">
              {activeModule
                ? activeModule.heroTagline
                : 'Putar planet Bumi 360°, belah penampang lapisan dalam, dan klik setiap titik untuk mengamati keterkaitan teori ilmiah dengan wujud kasat mata nyata di alam Indonesia.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleJumpToDeepMaterial}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0E1A26] hover:bg-[#152638] border border-[#1D334A] text-sm font-medium text-[#EEF5FA] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#38BDF8]" />
              <span>Pendalaman Materi &amp; Latihan</span>
            </button>
            <button
              type="button"
              onClick={handleJumpToTasks}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                portalLiveBadge.hasAccessibleTask
                  ? 'bg-[#0A2A22] hover:bg-[#0F3A2F] border-[#14B8A6]/60 text-[#A7F3D0]'
                  : 'bg-[#13202E] hover:bg-[#1A2B3D] border-[#25405C] text-[#CBD5E1]'
              }`}
            >
              {portalLiveBadge.hasAccessibleTask ? (
                <Unlock className="w-4 h-4 text-[#14B8A6]" />
              ) : (
                <Lock className="w-4 h-4 text-[#94A3B8]" />
              )}
              <span>
                {portalLiveBadge.hasAccessibleTask
                  ? `Misi Dibuka (${portalLiveBadge.openAssignmentsCount})`
                  : 'Misi & Tugas (Terkunci)'}
              </span>
            </button>
          </div>
        </div>

        {/* Kartu Pemilihan Cepat 3 Bab Utama Geosfer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {(
            [
              {
                id: 'litosfer' as const,
                bab: 'Bab 4 · Litosfer',
                title: 'Batuan, Tektonik, Vulkanisme & Tanah',
                desc: '7 lapisan 3D dari kerak benua, dapur magma gunung api, patahan gempa, hingga inti kristal besi-nikel.',
                accent: '#E06D3B',
                bgActive: 'bg-[#21130E] border-[#E06D3B]',
                Icon: Layers,
              },
              {
                id: 'atmosfer' as const,
                bab: 'Bab 5 · Atmosfer',
                title: 'Lapisan Udara, Cuaca, Iklim & Ozon',
                desc: '6 kolom vertikal 3D dari awan Cumulonimbus troposfer, perisai ozon, meteor mesosfer, aurora, hingga orbit satelit.',
                accent: '#38BDF8',
                bgActive: 'bg-[#0B2033] border-[#38BDF8]',
                Icon: Wind,
              },
              {
                id: 'hidrosfer' as const,
                bab: 'Bab 6 · Hidrosfer',
                title: 'Siklus Air, DAS, Akuifer & Dasar Samudra',
                desc: '7 bentang 3D dari kondensasi pegunungan, sungai DAS, air tanah karst, terumbu neritik, hingga palung abisal.',
                accent: '#14B8A6',
                bgActive: 'bg-[#092424] border-[#14B8A6]',
                Icon: Waves,
              },
            ] as const
          ).map((card) => {
            const isCurrent = activeSphere === card.id;
            const CardIcon = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectSphere(card.id)}
                className={`min-h-[88px] text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  isCurrent
                    ? `${card.bgActive} shadow-lg`
                    : 'bg-[#0E1A26] hover:bg-[#132334] border-[#1D334A]'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `${card.accent}18`,
                    borderColor: `${card.accent}50`,
                    color: card.accent,
                  }}
                >
                  <CardIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: card.accent }}
                    >
                      {card.bab}
                    </span>
                    {isCurrent && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white">
                        Sedang Dieksplorasi
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm sm:text-base font-semibold text-[#EEF5FA] mt-0.5">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#9EB5C9] mt-1 line-clamp-2 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Workspace Utama: Panggung 3D Interaktif (Kiri) + Inspektur Wujud Nyata & Teori (Kanan) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Panggung WebGL 3D */}
          <div className="xl:col-span-7 2xl:col-span-7 rounded-2xl border border-[#1D334A] bg-[#09141E] overflow-hidden shadow-2xl">
            <div className="h-[520px] sm:h-[600px] lg:h-[660px] w-full relative">
              <GeosferCanvasStage
                activeSphere={activeSphere}
                layers={activeLayers}
                selectedLayerId={selectedLayer?.id ?? null}
                onSelectLayer={handleSelectLayer}
                onSelectSphereFromOverview={handleSelectSphere}
              />
            </div>
            <div className="px-4 py-3 bg-[#0C1824] border-t border-[#1D334A] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9EB5C9]">
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>
                  Tip Interaksi: Drag untuk memutar 360°, scroll/cubit untuk zoom detail, dan klik pin berlabel pada model 3D. Setiap keterangan bergerak terkunci mengikuti bagiannya.
                </span>
              </div>
              {activeSphere !== 'overview' && (
                <button
                  type="button"
                  onClick={() => handleSelectSphere('overview')}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-[#132334] hover:bg-[#1B3148] text-[#EEF5FA] font-medium transition-colors cursor-pointer"
                >
                  Lihat Bumi Utuh
                </button>
              )}
            </div>
          </div>

          {/* Panel Inspektur Terstruktur: Wujud Kasat Mata Nyata + Konsep + Data Indonesia */}
          <div className="xl:col-span-5 2xl:col-span-5">
            <LayerInspectorDrawer
              layers={activeLayers}
              selectedLayer={selectedLayer}
              onSelectLayer={handleSelectLayer}
              activeSphere={activeSphere}
              babLabel={activeModule?.babLabel}
              sphereTitle={activeModule?.title}
              onSelectSphere={handleSelectSphere}
            />
          </div>
        </div>
      </section>

      {/* Bagian 2: Pendalaman Materi Kurikulum Kelas 10 Fase E, Studi Kasus Indonesia, Latihan Mandiri & Glosarium */}
      <section
        ref={deepMaterialRef}
        className="w-full border-t border-[#1D334A] bg-[#09131D] py-12"
      >
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#38BDF8] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Eksplorasi Konsep Mendalam &amp; Latihan Mandiri Kelas 10</span>
              </div>
              <h2 className="text-2xl font-bold text-[#EEF5FA]">
                Perkaya Pemahaman Sebelum Misi Evaluasi Dibuka
              </h2>
            </div>

            {/* Pemilih Modul Materi jika siswa sedang di mode Bumi Utuh atau ingin membaca bab lain */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'litosfer' as const, label: 'Bab 4 · Litosfer', accent: '#E06D3B' },
                  { id: 'atmosfer' as const, label: 'Bab 5 · Atmosfer', accent: '#38BDF8' },
                  { id: 'hidrosfer' as const, label: 'Bab 6 · Hidrosfer', accent: '#14B8A6' },
                ] as const
              ).map((tab) => {
                const isSelected = curriculumModuleToRender.id === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCurriculumTabInOverview(tab.id);
                      if (activeSphere !== 'overview') {
                        setActiveSphere(tab.id);
                      }
                    }}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-md'
                        : 'bg-[#0E1A26] hover:bg-[#132334] text-[#9EB5C9] border-[#1D334A]'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: `${tab.accent}26`,
                            borderColor: tab.accent,
                            color: '#EEF5FA',
                          }
                        : undefined
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <DeepCurriculumSection module={curriculumModuleToRender} />
        </div>
      </section>

      {/* Bagian 3: Misi & Evaluasi Resmi Kelas 10 (Terkunci Default, Dibuka oleh Guru/Admin) */}
      <section
        ref={tasksSectionRef}
        className="w-full border-t border-[#1D334A] bg-[#071018] py-12"
      >
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <StudentTaskSection
            activeSphere={activeSphere}
            refreshTrigger={portalRefreshTrigger}
            onJumpToSphere={handleJumpToSphereStage}
            onPortalStatusChange={setPortalLiveBadge}
            onOpenAdminPanel={() => setIsAdminModalOpen(true)}
          />
        </div>
      </section>

      {/* Footer Observatorium */}
      <footer className="mt-auto border-t border-[#1D334A] bg-[#060D14] py-6">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9EB5C9]">
          <div className="flex items-center gap-2.5">
            <Globe2 className="w-4 h-4 text-[#38BDF8]" />
            <span>
              <strong className="text-[#EEF5FA]">Observatorium Geosfer 3D</strong> · Media Pembelajaran Interaktif Geografi SMA Kelas 10 (Fase E)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span>Litosfer · Atmosfer · Hidrosfer</span>
            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#0E1A26] hover:bg-[#152638] border border-[#1D334A] text-[#EEF5FA] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Akses Guru / Admin</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modal Kontrol Guru / Admin */}
      <AdminControlModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onPortalStateChanged={handlePortalStateChangedByAdmin}
      />
    </div>
  );
}
