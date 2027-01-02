import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Droplets,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { GeosferSubLayer, SphereId } from '../../types/geosfer';
import {
  MATERIAL_LOCATIONS,
  OverviewEarthScene,
  type MaterialLocationDef,
} from './OverviewEarthScene';
import { LitosferScene3D } from './LitosferScene3D';
import { AtmosferScene3D, type AtmosferPhenomenaFilter } from './AtmosferScene3D';
import { HidrosferScene3D } from './HidrosferScene3D';

export interface GeosferCanvasStageProps {
  activeSphere: SphereId;
  layers: GeosferSubLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (layer: GeosferSubLayer) => void;
  onSelectSphereFromOverview?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

const DEFAULT_SPHERE_CAMERA: Record<SphereId, CameraPose> = {
  overview: { position: [0, 0.9, 6.9], target: [0, 0.05, 0] },
  litosfer: { position: [0.3, 1.85, 6.4], target: [0, 0.25, 0.2] },
  atmosfer: { position: [0.2, 0.35, 7.6], target: [0, 0.35, 0] },
  hidrosfer: { position: [0.1, 1.65, 6.5], target: [0.05, 0.1, 0.1] },
};

const SPHERE_LABEL: Record<SphereId, { label: string; accent: string }> = {
  overview: { label: 'Bumi utuh · Putar 360°', accent: '#6E655A' },
  litosfer: { label: 'Litosfer · Fokus struktur batuan & inti', accent: '#B84A27' },
  atmosfer: { label: 'Atmosfer · Fokus kolom lapisan udara', accent: '#1D6396' },
  hidrosfer: { label: 'Hidrosfer · Fokus siklus air & dasar laut', accent: '#0F766E' },
};

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface WebGLFallbackBoundaryProps {
  fallback: React.ReactNode;
  resetKey: string;
  children: React.ReactNode;
}

interface WebGLFallbackBoundaryState {
  hasError: boolean;
}

class WebGLCanvasErrorBoundary extends Component<
  WebGLFallbackBoundaryProps,
  WebGLFallbackBoundaryState
> {
  state: WebGLFallbackBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLFallbackBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: WebGLFallbackBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface OrbitControlsHandle {
  target: THREE.Vector3;
  update: () => void;
}

interface CameraRigProps {
  activeSphere: SphereId;
  selectedLayer: GeosferSubLayer | null;
  resetSignal: number;
  userInteractingRef: React.MutableRefObject<boolean>;
  controlsRef: React.MutableRefObject<OrbitControlsHandle | null>;
}

const CameraRig: React.FC<CameraRigProps> = ({
  activeSphere,
  selectedLayer,
  resetSignal,
  userInteractingRef,
  controlsRef,
}) => {
  const { camera } = useThree();
  const goalPosition = useMemo(() => new THREE.Vector3(0, 1.1, 6.0), []);
  const goalTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const isAnimatingRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (selectedLayer) {
      goalPosition.set(...selectedLayer.cameraFocus3D);
      goalTarget.set(...selectedLayer.cameraTarget3D);
    } else {
      const fallback = DEFAULT_SPHERE_CAMERA[activeSphere];
      goalPosition.set(...fallback.position);
      goalTarget.set(...fallback.target);
    }
    userInteractingRef.current = false;
    elapsedRef.current = 0;
    isAnimatingRef.current = true;
  }, [activeSphere, selectedLayer, goalPosition, goalTarget, userInteractingRef]);

  useEffect(() => {
    if (resetSignal === 0) return;
    const fallback = DEFAULT_SPHERE_CAMERA[activeSphere];
    goalPosition.set(...fallback.position);
    goalTarget.set(...fallback.target);
    userInteractingRef.current = false;
    elapsedRef.current = 0;
    isAnimatingRef.current = true;
  }, [resetSignal, activeSphere, goalPosition, goalTarget, userInteractingRef]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current) return;
    if (userInteractingRef.current) {
      isAnimatingRef.current = false;
      return;
    }

    elapsedRef.current += delta;
    const step = Math.min(1, delta * 5.6);

    camera.position.lerp(goalPosition, step);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.lerp(goalTarget, step);
      controls.update();
    } else {
      camera.lookAt(goalTarget);
    }

    const posDone = camera.position.distanceTo(goalPosition) < 0.025;
    const targetDone = controls ? controls.target.distanceTo(goalTarget) < 0.025 : true;
    if (elapsedRef.current >= 0.92 || (posDone && targetDone)) {
      isAnimatingRef.current = false;
    }
  });

  return null;
};

export const GeosferCanvasStage: React.FC<GeosferCanvasStageProps> = ({
  activeSphere,
  layers,
  selectedLayerId,
  onSelectLayer,
  onSelectSphereFromOverview,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [viewportBand, setViewportBand] = useState<'mobile' | 'tablet' | 'desktop'>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth < 768) return 'mobile';
    if (window.innerWidth < 1024) return 'tablet';
    return 'desktop';
  });
  const [showLabels, setShowLabels] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [autoRotate, setAutoRotate] = useState(
    () => activeSphere === 'overview' && !prefersReducedMotion
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [webglLost, setWebglLost] = useState<boolean>(false);
  const [canvasRetryKey, setCanvasRetryKey] = useState<number>(0);

  const [cutawayProgress, setCutawayProgress] = useState(0.32);
  const [litosferSubMode, setLitosferSubMode] = useState<'globe-cutaway' | 'terrain-tectonic'>(
    'globe-cutaway'
  );
  const [atmosferFilter, setAtmosferFilter] = useState<AtmosferPhenomenaFilter>('all');
  const [waterOpacity, setWaterOpacity] = useState(0.54);
  const [animateHydroCycle, setAnimateHydroCycle] = useState(() => !prefersReducedMotion);
  const [selectedOverviewLoc, setSelectedOverviewLoc] = useState<MaterialLocationDef | null>(null);

  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const userInteractingRef = useRef(false);

  // Respect prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setAutoRotate(false);
        setAnimateHydroCycle(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track viewport band to declutter 3D labels on mobile/tablet
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateBand = () => {
      const w = window.innerWidth;
      const next = w < 768 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
      setViewportBand(next);
    };
    window.addEventListener('resize', updateBand, { passive: true });
    return () => window.removeEventListener('resize', updateBand);
  }, []);

  // Stop auto-rotate when diving into focused sphere scenes or when reduced motion is preferred
  useEffect(() => {
    setAutoRotate(activeSphere === 'overview' && !prefersReducedMotion);
    if (activeSphere !== 'overview') {
      setSelectedOverviewLoc(null);
    }
  }, [activeSphere, prefersReducedMotion]);

  const selectedLayer = useMemo(
    () => layers.find((item) => item.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  // Declutter 3D labels on narrow screens: show only the active layer on mobile, max 3 on tablet
  const sceneLayers = useMemo(() => {
    if (layers.length <= 1 || viewportBand === 'desktop') return layers;
    const activeIdx = Math.max(
      0,
      layers.findIndex((item) => item.id === selectedLayerId)
    );
    if (viewportBand === 'mobile') {
      return [layers[activeIdx]];
    }
    const indices = new Set<number>([activeIdx]);
    if (activeIdx > 0) indices.add(activeIdx - 1);
    if (activeIdx < layers.length - 1) indices.add(activeIdx + 1);
    return layers.filter((_, i) => indices.has(i));
  }, [layers, selectedLayerId, viewportBand]);

  const meta = SPHERE_LABEL[activeSphere];

  const handleSelectOverviewLocation = useCallback((loc: MaterialLocationDef | null) => {
    setSelectedOverviewLoc(loc);
    if (loc) {
      setAutoRotate(false);
    }
  }, []);

  const handleResetCamera = useCallback(() => {
    setResetSignal((prev) => prev + 1);
  }, []);

  const interruptCameraAnimation = useCallback(() => {
    userInteractingRef.current = true;
  }, []);

  const handleRetryWebGL = useCallback(() => {
    setWebglLost(false);
    setCanvasRetryKey((k) => k + 1);
  }, []);

  const render2DFallbackCard = () => (
    <div
      role="region"
      aria-label="Ringkasan lapisan 2D pengganti 3D"
      className="flex h-full w-full flex-col justify-between gap-4 overflow-y-auto bg-[#1B1917] p-4 sm:p-5 text-[#F7F4EE]"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-100">
                Mode Ringkasan 2D Interaktif
              </p>
              <p className="text-xs leading-relaxed text-amber-100/85">
                {webglLost
                  ? 'Konteks grafis 3D (WebGL) sempat terputus di perangkat ini. Kamu tetap bisa memilih setiap lapisan di bawah untuk belajar.'
                  : 'Browser atau perangkat ini belum mendukung tampilan 3D (WebGL). Kamu tetap dapat mempelajari seluruh lapisan geosfer melalui daftar interaktif ini.'}
              </p>
            </div>
          </div>
          {webglSupported ? (
            <button
              type="button"
              onClick={handleRetryWebGL}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 text-xs font-semibold text-amber-100 hover:bg-amber-400/25 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Muat 3D</span>
            </button>
          ) : null}
        </div>

        {activeSphere === 'overview' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'litosfer' as const,
                  title: 'Litosfer',
                  desc: 'Kerak benua, samudra, mantel, hingga inti Bumi.',
                  color: '#B84A27',
                },
                {
                  id: 'atmosfer' as const,
                  title: 'Atmosfer',
                  desc: 'Troposfer, stratosfer (ozon), hingga eksosfer.',
                  color: '#1D6396',
                },
                {
                  id: 'hidrosfer' as const,
                  title: 'Hidrosfer',
                  desc: 'Siklus hidrologi, air tanah, hingga palung laut.',
                  color: '#0F766E',
                },
              ] as const
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSelectSphereFromOverview?.(sp.id)}
                className="flex min-h-[44px] flex-col justify-between gap-2 rounded-xl border border-white/12 bg-white/5 p-3.5 text-left hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{ backgroundColor: sp.color }}
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                  />
                  <span className="text-sm font-semibold text-white">{sp.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#D6D0C4]">{sp.desc}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {layers.map((layer, idx) => {
              const isSelected = layer.id === selectedLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => onSelectLayer(layer)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[44px] items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-white bg-white/15 text-white'
                      : 'border-white/12 bg-white/5 text-[#E7E2D8] hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: layer.accentColor || meta.accent }}
                        className="h-2 w-2 rounded-full shrink-0"
                      />
                      <span className="text-xs font-semibold truncate">
                        {idx + 1}. {layer.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#C7C0B4]">{layer.rangeLabel}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C7C0B4] mt-0.5" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#1F1B16]/12 bg-[#161513]">
      {/* Dedicated WebGL Stage Area — zero floating toolbar overlap! */}
      <div
        onPointerDown={interruptCameraAnimation}
        onWheel={interruptCameraAnimation}
        className="relative flex-1 min-h-[300px] sm:min-h-[320px] w-full overflow-hidden"
      >
        {/* Minimal corner indicator */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex max-w-[calc(100%-24px)] items-center gap-2 rounded-md border border-white/12 bg-[#161513]/85 px-2.5 py-1 text-xs font-medium text-[#EFE9DE] backdrop-blur-sm">
          <span
            style={{ backgroundColor: meta.accent }}
            className="h-2 w-2 rounded-full shrink-0"
          />
          <span className="truncate">
            {selectedLayer && viewportBand === 'mobile'
              ? `${selectedLayer.name} · ${selectedLayer.rangeLabel}`
              : meta.label}
          </span>
        </div>

        {!webglSupported || webglLost ? (
          render2DFallbackCard()
        ) : (
          <WebGLCanvasErrorBoundary
            resetKey={`${activeSphere}-${canvasRetryKey}`}
            fallback={render2DFallbackCard()}
          >
            <Canvas
              key={canvasRetryKey}
              camera={{ position: [0, 0.9, 6.9], fov: 44, near: 0.1, far: 120 }}
              dpr={[1, 2]}
              gl={{ antialias: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                const dom = gl.domElement;
                const handleLost = (e: Event) => {
                  e.preventDefault();
                  setWebglLost(true);
                };
                const handleRestored = () => {
                  setWebglLost(false);
                };
                dom.addEventListener('webglcontextlost', handleLost, false);
                dom.addEventListener('webglcontextrestored', handleRestored, false);
              }}
            >
              {/* Warm dark observatory charcoal backdrop (no navy blue slop) */}
              <color attach="background" args={['#161513']} />

              <OrbitControls
                ref={(instance) => {
                  controlsRef.current = instance as unknown as OrbitControlsHandle | null;
                }}
                makeDefault
                enableDamping
                dampingFactor={0.07}
                autoRotate={autoRotate}
                autoRotateSpeed={0.5}
                minDistance={activeSphere === 'overview' ? 2.72 : 1.6}
                maxDistance={13.5}
                enablePan
                onStart={interruptCameraAnimation}
              />

              <CameraRig
                activeSphere={activeSphere}
                selectedLayer={selectedLayer}
                resetSignal={resetSignal}
                userInteractingRef={userInteractingRef}
                controlsRef={controlsRef}
              />

              {activeSphere === 'overview' && (
                <OverviewEarthScene
                  showLabels={showLabels}
                  isRotating={autoRotate}
                  onSelectSphere={onSelectSphereFromOverview}
                  selectedLocId={selectedOverviewLoc?.id ?? null}
                  onSelectLocation={handleSelectOverviewLocation}
                  userInteractingRef={userInteractingRef}
                />
              )}

              {activeSphere === 'litosfer' && (
                <LitosferScene3D
                  layers={sceneLayers}
                  selectedLayerId={selectedLayerId}
                  showLabels={showLabels}
                  cutawayProgress={cutawayProgress}
                  subMode={litosferSubMode}
                  onSelectLayer={onSelectLayer}
                />
              )}

              {activeSphere === 'atmosfer' && (
                <AtmosferScene3D
                  layers={sceneLayers}
                  selectedLayerId={selectedLayerId}
                  showLabels={showLabels}
                  phenomenaFilter={atmosferFilter}
                  onSelectLayer={onSelectLayer}
                />
              )}

              {activeSphere === 'hidrosfer' && (
                <HidrosferScene3D
                  layers={sceneLayers}
                  selectedLayerId={selectedLayerId}
                  showLabels={showLabels}
                  waterOpacity={waterOpacity}
                  animateCycle={animateHydroCycle}
                  onSelectLayer={onSelectLayer}
                />
              )}
            </Canvas>
          </WebGLCanvasErrorBoundary>
        )}

        {/* Overview DOM Overlays (kept OUTSIDE <Canvas> so R3F never reconciles DOM tags) */}
        {activeSphere === 'overview' && webglSupported && !webglLost && (
          <>
            {/* Compact Real-World Location Chip Bar with fade-edge scroll cue */}
            <div className="pointer-events-none absolute inset-x-2 bottom-2.5 z-20 flex justify-center">
              <div className="pointer-events-auto relative max-w-full overflow-hidden rounded-full border border-white/15 bg-[#091119]/88 backdrop-blur-md shadow-xl">
                <div className="flex items-center gap-1 overflow-x-auto px-2 py-1 pr-6">
                  <span className="hidden sm:inline-flex items-center gap-1 pl-1.5 pr-1 text-xs font-semibold text-[#9EB5C9] shrink-0">
                    <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>Titik Materi</span>
                  </span>
                  {MATERIAL_LOCATIONS.map((loc) => {
                    const active = selectedOverviewLoc?.id === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => handleSelectOverviewLocation(loc)}
                        aria-pressed={active}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#FFFFFF] text-[#0F172A]'
                            : 'text-[#E2E8F0] hover:bg-white/12'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: loc.accentColor }}
                          className="h-2 w-2 rounded-full shrink-0"
                        />
                        <span>{loc.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#091119] to-transparent"
                />
              </div>
            </div>

            {/* Floating Kartu Lokasi Materi */}
            {selectedOverviewLoc && (
              <div className="absolute right-3 top-3 z-30 w-[min(300px,calc(100%-24px))] rounded-2xl border border-white/16 bg-[#0B1219]/94 p-3.5 text-[#F1F5F9] shadow-2xl backdrop-blur-lg">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                      <span
                        style={{ color: selectedOverviewLoc.accentColor }}
                        className="inline-flex items-center gap-1"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {selectedOverviewLoc.babLabel}
                      </span>
                    </div>
                    <h4 className="mt-0.5 text-sm font-bold leading-snug text-white">
                      {selectedOverviewLoc.name}
                    </h4>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup kartu lokasi"
                    onClick={() => setSelectedOverviewLoc(null)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[#CBD5E1]">
                    {selectedOverviewLoc.coordLabel}
                  </span>
                  <span
                    style={{
                      backgroundColor: `${selectedOverviewLoc.accentColor}22`,
                      color: selectedOverviewLoc.accentColor,
                      borderColor: `${selectedOverviewLoc.accentColor}55`,
                    }}
                    className="rounded-md border px-2 py-0.5 font-semibold"
                  >
                    {selectedOverviewLoc.topicTag}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#CBD5E1]">
                  {selectedOverviewLoc.summary}
                </p>

                {onSelectSphereFromOverview && (
                  <button
                    type="button"
                    onClick={() => onSelectSphereFromOverview(selectedOverviewLoc.sphere)}
                    style={{ backgroundColor: selectedOverviewLoc.accentColor }}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#091119] hover:brightness-110 transition-all cursor-pointer"
                  >
                    <span>Buka {selectedOverviewLoc.babLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Compact Color Legend Strip for 3D Cutaway Strata (Litosfer & Hidrosfer) */}
      {(activeSphere === 'litosfer' || activeSphere === 'hidrosfer') && (
        <div className="shrink-0 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#1F1B16]/10 bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#5A5248]">
          {activeSphere === 'litosfer' ? (
            <>
              <span className="font-semibold text-[#1F1B16]">Lapisan:</span>
              {[
                { label: 'Kerak benua (Sial)', color: '#78624D' },
                { label: 'Kerak samudra (Sima)', color: '#334155' },
                { label: 'Mantel / Astenosfer', color: '#EA580C' },
                { label: 'Inti luar cair', color: '#F59E0B' },
                { label: 'Inti dalam padat', color: '#FEF08A' },
              ].map((l) => (
                <span key={l.label} className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: l.color }}
                    className="h-2.5 w-2.5 rounded-sm border border-[#1F1B16]/20 shrink-0"
                  />
                  <span>{l.label}</span>
                </span>
              ))}
            </>
          ) : (
            <>
              <span className="font-semibold text-[#1F1B16]">Lapisan tanah:</span>
              {[
                { label: 'Topsoil (infiltrasi)', color: '#785C44' },
                { label: 'Air tanah freatik', color: '#38BDF8' },
                { label: 'Lempung kedap air', color: '#334155' },
                { label: 'Akuifer artesis', color: '#06B6D4' },
                { label: 'Batuan dasar (bedrock)', color: '#1E293B' },
              ].map((l) => (
                <span key={l.label} className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: l.color }}
                    className="h-2.5 w-2.5 rounded-sm border border-[#1F1B16]/20 shrink-0"
                  />
                  <span>{l.label}</span>
                </span>
              ))}
            </>
          )}
        </div>
      )}

      {/* Dedicated Control Bar BELOW the 3D Canvas — ZERO overlap with 3D pins on any screen size */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#1F1B16]/10 bg-[#EFECE5] px-3 py-2 text-[#1F1B16]">
        {/* Left: Contextual Domain Control */}
        <div className="flex flex-wrap items-center gap-2">
          {activeSphere === 'overview' && onSelectSphereFromOverview && (
            <>
              {(
                [
                  { id: 'litosfer', label: 'Litosfer', color: '#B84A27' },
                  { id: 'atmosfer', label: 'Atmosfer', color: '#1D6396' },
                  { id: 'hidrosfer', label: 'Hidrosfer', color: '#0F766E' },
                ] as const
              ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSphereFromOverview(item.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
                  >
                    <span
                      style={{ backgroundColor: item.color }}
                      className="h-2 w-2 rounded-full"
                    />
                    <span>Buka {item.label}</span>
                  </button>
              ))}
            </>
          )}

          {activeSphere === 'litosfer' && (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 min-h-[44px]">
                <Layers className="h-3.5 w-3.5 text-[#B84A27] shrink-0" />
                <label
                  htmlFor="litosfer-cutaway-slider"
                  className="text-xs font-medium text-[#1F1B16] whitespace-nowrap"
                >
                  Irisan
                </label>
                <input
                  id="litosfer-cutaway-slider"
                  name="litosfer-cutaway"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={cutawayProgress}
                  onChange={(e) => setCutawayProgress(parseFloat(e.target.value))}
                  className="w-20 sm:w-24 accent-[#B84A27] cursor-pointer"
                />
                <span className="font-mono-data w-9 text-right text-xs text-[#5A5248]">
                  {Math.round(cutawayProgress * 100)}%
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLitosferSubMode((prev) =>
                    prev === 'globe-cutaway' ? 'terrain-tectonic' : 'globe-cutaway'
                  );
                  handleResetCamera();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#5A5248]" />
                <span>
                  {litosferSubMode === 'globe-cutaway' ? 'Mode irisan' : 'Mode tektonik'}
                </span>
              </button>
            </>
          )}

          {activeSphere === 'atmosfer' && (
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'weather', label: 'Cuaca' },
                  { id: 'ozone-meteor', label: 'Ozon & meteor' },
                  { id: 'aurora-orbit', label: 'Aurora & orbit' },
                ] as const
              ).map((opt) => {
                const active = atmosferFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAtmosferFilter(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1F1B16] text-[#F7F4EE]'
                        : 'bg-[#FFFFFF] border border-[#1F1B16]/10 text-[#5A5248] hover:text-[#1F1B16]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {activeSphere === 'hidrosfer' && (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 min-h-[44px]">
                <Droplets className="h-3.5 w-3.5 text-[#0F766E] shrink-0" />
                <label
                  htmlFor="hidrosfer-water-slider"
                  className="text-xs font-medium text-[#1F1B16] whitespace-nowrap"
                >
                  Kejernihan
                </label>
                <input
                  id="hidrosfer-water-slider"
                  name="hidrosfer-water-opacity"
                  type="range"
                  min={0.15}
                  max={0.92}
                  step={0.01}
                  value={waterOpacity}
                  onChange={(e) => setWaterOpacity(parseFloat(e.target.value))}
                  className="w-20 sm:w-24 accent-[#0F766E] cursor-pointer"
                />
                <span className="font-mono-data w-9 text-right text-xs text-[#5A5248]">
                  {Math.round((1 - waterOpacity) * 100)}%
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAnimateHydroCycle((prev) => !prev)}
                aria-pressed={animateHydroCycle}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
              >
                {animateHydroCycle ? (
                  <Pause className="h-3.5 w-3.5 text-[#0F766E]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#5A5248]" />
                )}
                <span>{animateHydroCycle ? 'Siklus jalan' : 'Jeda'}</span>
              </button>
            </>
          )}
        </div>

        {/* Right: Universal Camera Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowLabels((prev) => !prev)}
            aria-pressed={showLabels}
            aria-label={showLabels ? 'Label: Aktif' : 'Label: Nonaktif'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
              showLabels
                ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]'
            }`}
          >
            {showLabels ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span>{showLabels ? 'Label: Aktif' : 'Label: Nonaktif'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            aria-label={autoRotate ? 'Jeda' : 'Putar'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
              autoRotate
                ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]'
            }`}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{autoRotate ? 'Jeda' : 'Putar'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            aria-label="Atur Ulang Tampilan"
            title="Atur Ulang Tampilan"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-[#5A5248]" />
            <span>Atur Ulang Tampilan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
