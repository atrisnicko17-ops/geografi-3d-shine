import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  Droplets,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { GeosferSubLayer, SphereId } from '../../types/geosfer';
import { OverviewEarthScene } from './OverviewEarthScene';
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
  overview: {
    position: [0, 1.4, 6.2],
    target: [0, 0, 0],
  },
  litosfer: {
    position: [0.2, 1.75, 5.9],
    target: [0, 0.25, 0.25],
  },
  atmosfer: {
    position: [0.15, 0.35, 6.8],
    target: [0, 0.25, 0],
  },
  hidrosfer: {
    position: [0.1, 1.65, 6.1],
    target: [0.05, 0.1, 0.1],
  },
};

const SPHERE_META: Record<
  SphereId,
  { badge: string; title: string; accent: string }
> = {
  overview: {
    badge: 'Observatorium Bumi Utuh',
    title: 'Sistem Geosfer Terpadu',
    accent: '#38BDF8',
  },
  litosfer: {
    badge: 'Bab 4 · Litosfer',
    title: 'Struktur Dalam Bumi, Tektonik & Vulkanisme',
    accent: '#E06D3B',
  },
  atmosfer: {
    badge: 'Bab 5 · Atmosfer',
    title: 'Kolom Vertikal Lapisan Udara & Fenomena Cuaca-Antariksa',
    accent: '#38BDF8',
  },
  hidrosfer: {
    badge: 'Bab 6 · Hidrosfer',
    title: 'Siklus Hidrologi, DAS, Akuifer & Morfologi Dasar Samudra',
    accent: '#14B8A6',
  },
};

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

/**
 * Smoothly flies camera & OrbitControls target via Vector3.lerp when `selectedLayer`, `activeSphere`,
 * or `resetSignal` changes, then releases the lock after ~0.9s (or immediately upon user drag/scroll)
 * so students have unrestricted 360° orbit and deep zoom freedom.
 */
const CameraRig: React.FC<CameraRigProps> = ({
  activeSphere,
  selectedLayer,
  resetSignal,
  userInteractingRef,
  controlsRef,
}) => {
  const { camera } = useThree();

  const goalPosition = useMemo(() => new THREE.Vector3(0, 1.4, 6.2), []);
  const goalTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const isAnimatingRef = useRef(false);
  const elapsedRef = useRef(0);

  // Trigger smooth camera glide whenever activeSphere or selectedLayer changes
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

  // Trigger explicit camera reset back to sphere overview pose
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

    // Immediately release lock if student begins dragging or scrolling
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

    // Release animation lock after ~0.9s or upon arrival so OrbitControls stays completely free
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
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  // Contextual scientific simulation states
  const [cutawayProgress, setCutawayProgress] = useState(0.28);
  const [litosferSubMode, setLitosferSubMode] = useState<'globe-cutaway' | 'terrain-tectonic'>(
    'globe-cutaway'
  );
  const [atmosferFilter, setAtmosferFilter] = useState<AtmosferPhenomenaFilter>('all');
  const [waterOpacity, setWaterOpacity] = useState(0.56);
  const [animateHydroCycle, setAnimateHydroCycle] = useState(true);

  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const userInteractingRef = useRef(false);

  const selectedLayer = useMemo(
    () => layers.find((item) => item.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  const meta = SPHERE_META[activeSphere];

  const handleResetCamera = useCallback(() => {
    setResetSignal((prev) => prev + 1);
  }, []);

  const interruptCameraAnimation = useCallback(() => {
    userInteractingRef.current = true;
  }, []);

  return (
    <div
      onPointerDown={interruptCameraAnimation}
      onWheel={interruptCameraAnimation}
      className="relative h-full min-h-[480px] sm:min-h-[560px] lg:min-h-[620px] w-full overflow-hidden rounded-2xl border border-[#1D334A] bg-[#071018] shadow-2xl"
    >
      {/* Subtle Top-Left Observatory Instrument Header */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-30 flex flex-col gap-1 max-w-[calc(100%-28px)] sm:max-w-md">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#1D334A] bg-[#0E1A26]/88 px-3 py-1 backdrop-blur-md">
          <span
            style={{ backgroundColor: meta.accent }}
            className="h-2 w-2 rounded-full shrink-0"
          />
          <span className="text-[11px] font-semibold tracking-tight text-[#EEF5FA]">
            {meta.badge}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#9EB5C9]">
            · Putar 360° &amp; Klik Pin Lapisan
          </span>
        </div>
      </div>

      {/* Main WebGL / Three.js 3D Stage */}
      <Canvas
        camera={{ position: [0, 1.4, 6.2], fov: 45, near: 0.1, far: 120 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#071018']} />

        <OrbitControls
          ref={(instance) => {
            controlsRef.current = instance as unknown as OrbitControlsHandle | null;
          }}
          makeDefault
          enableDamping
          dampingFactor={0.07}
          autoRotate={autoRotate}
          autoRotateSpeed={0.65}
          minDistance={1.55}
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
            onSelectSphere={onSelectSphereFromOverview}
          />
        )}

        {activeSphere === 'litosfer' && (
          <LitosferScene3D
            layers={layers}
            selectedLayerId={selectedLayerId}
            showLabels={showLabels}
            cutawayProgress={cutawayProgress}
            subMode={litosferSubMode}
            onSelectLayer={onSelectLayer}
          />
        )}

        {activeSphere === 'atmosfer' && (
          <AtmosferScene3D
            layers={layers}
            selectedLayerId={selectedLayerId}
            showLabels={showLabels}
            phenomenaFilter={atmosferFilter}
            onSelectLayer={onSelectLayer}
          />
        )}

        {activeSphere === 'hidrosfer' && (
          <HidrosferScene3D
            layers={layers}
            selectedLayerId={selectedLayerId}
            showLabels={showLabels}
            waterOpacity={waterOpacity}
            animateCycle={animateHydroCycle}
            onSelectLayer={onSelectLayer}
          />
        )}
      </Canvas>

      {/* Bottom Floating Observatory HUD Dock */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        className="absolute inset-x-3 bottom-3 z-30 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between pointer-events-none"
      >
        {/* Contextual Domain Simulation Controls (Left / Top row on mobile) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {activeSphere === 'overview' && onSelectSphereFromOverview && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#1D334A] bg-[#0E1A26]/92 p-1.5 backdrop-blur-md">
              {(
                [
                  { id: 'litosfer', label: 'Litosfer', color: '#E06D3B' },
                  { id: 'atmosfer', label: 'Atmosfer', color: '#38BDF8' },
                  { id: 'hidrosfer', label: 'Hidrosfer', color: '#14B8A6' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSphereFromOverview(item.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1D334A] bg-[#132334]/85 hover:bg-[#132334] px-3 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors cursor-pointer"
                >
                  <span
                    style={{ backgroundColor: item.color }}
                    className="h-2 w-2 rounded-full"
                  />
                  <span>Masuk {item.label}</span>
                </button>
              ))}
            </div>
          )}

          {activeSphere === 'litosfer' && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#1D334A] bg-[#0E1A26]/92 px-3 py-1.5 backdrop-blur-md">
              <div className="flex items-center gap-2 min-h-[44px]">
                <Layers className="h-4 w-4 text-[#E06D3B] shrink-0" />
                <label
                  htmlFor="litosfer-cutaway-slider"
                  className="text-xs font-semibold text-[#EEF5FA] whitespace-nowrap"
                >
                  Belah Lapisan Bumi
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
                  className="w-24 sm:w-28 accent-[#E06D3B] cursor-pointer"
                />
                <span className="w-9 text-right text-[11px] font-mono text-[#9EB5C9]">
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
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#132334] px-3 py-2 text-xs font-medium text-[#EEF5FA] hover:border-[#E06D3B]/60 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#E06D3B]" />
                <span>
                  {litosferSubMode === 'globe-cutaway' ? 'Irisan Planet' : 'Blok Tektonik'}
                </span>
              </button>
            </div>
          )}

          {activeSphere === 'atmosfer' && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#1D334A] bg-[#0E1A26]/92 p-1.5 backdrop-blur-md">
              {(
                [
                  { id: 'all', label: 'Semua Lapisan' },
                  { id: 'weather', label: 'Cuaca & Awan' },
                  { id: 'ozone-meteor', label: 'Ozon & Meteor' },
                  { id: 'aurora-orbit', label: 'Aurora & Satelit' },
                ] as const
              ).map((opt) => {
                const active = atmosferFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAtmosferFilter(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-[#EEF5FA]'
                        : 'border-transparent bg-transparent text-[#9EB5C9] hover:bg-[#132334] hover:text-[#EEF5FA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {activeSphere === 'hidrosfer' && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#1D334A] bg-[#0E1A26]/92 px-3 py-1.5 backdrop-blur-md">
              <div className="flex items-center gap-2 min-h-[44px]">
                <Droplets className="h-4 w-4 text-[#14B8A6] shrink-0" />
                <label
                  htmlFor="hidrosfer-water-slider"
                  className="text-xs font-semibold text-[#EEF5FA] whitespace-nowrap"
                >
                  Transparansi Air Laut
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
                  className="w-24 sm:w-28 accent-[#14B8A6] cursor-pointer"
                />
                <span className="w-9 text-right text-[11px] font-mono text-[#9EB5C9]">
                  {Math.round((1 - waterOpacity) * 100)}%
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAnimateHydroCycle((prev) => !prev)}
                aria-pressed={animateHydroCycle}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  animateHydroCycle
                    ? 'border-[#14B8A6]/70 bg-[#14B8A6]/15 text-[#EEF5FA]'
                    : 'border-[#1D334A] bg-[#132334] text-[#9EB5C9]'
                }`}
              >
                {animateHydroCycle ? (
                  <Pause className="h-3.5 w-3.5 text-[#14B8A6]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#14B8A6]" />
                )}
                <span>{animateHydroCycle ? 'Siklus Aktif' : 'Siklus Dijeda'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Universal Camera & Label Utility Bar (Right) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-[#1D334A] bg-[#0E1A26]/92 p-1.5 backdrop-blur-md w-fit">
          <button
            type="button"
            onClick={() => setShowLabels((prev) => !prev)}
            aria-pressed={showLabels}
            title={showLabels ? 'Sembunyikan Label 3D' : 'Tampilkan Label 3D'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              showLabels
                ? 'border-[#38BDF8]/60 bg-[#132334] text-[#EEF5FA]'
                : 'border-[#1D334A] bg-transparent text-[#9EB5C9] hover:bg-[#132334]'
            }`}
          >
            {showLabels ? (
              <Eye className="h-4 w-4 text-[#38BDF8]" />
            ) : (
              <EyeOff className="h-4 w-4 text-[#9EB5C9]" />
            )}
            <span>Label 3D</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            title="Putar Otomatis 360°"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              autoRotate
                ? 'border-[#14B8A6]/70 bg-[#14B8A6]/18 text-[#EEF5FA]'
                : 'border-[#1D334A] bg-transparent text-[#9EB5C9] hover:bg-[#132334]'
            }`}
          >
            {autoRotate ? (
              <Pause className="h-4 w-4 text-[#14B8A6]" />
            ) : (
              <Play className="h-4 w-4 text-[#9EB5C9]" />
            )}
            <span>Putar Otomatis</span>
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset Sudut Pandang Kamera"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D334A] bg-[#132334]/85 hover:bg-[#132334] px-3 py-2 text-xs font-semibold text-[#EEF5FA] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-[#9EB5C9]" />
            <span>Reset Kamera</span>
          </button>
        </div>
      </div>
    </div>
  );
};
