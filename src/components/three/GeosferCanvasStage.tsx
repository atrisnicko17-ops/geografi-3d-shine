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
  overview: { position: [0, 1.1, 6.0], target: [0, 0, 0] },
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
  const [showLabels, setShowLabels] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const [autoRotate, setAutoRotate] = useState(activeSphere === 'overview');
  const [resetSignal, setResetSignal] = useState(0);

  const [cutawayProgress, setCutawayProgress] = useState(0.32);
  const [litosferSubMode, setLitosferSubMode] = useState<'globe-cutaway' | 'terrain-tectonic'>(
    'globe-cutaway'
  );
  const [atmosferFilter, setAtmosferFilter] = useState<AtmosferPhenomenaFilter>('all');
  const [waterOpacity, setWaterOpacity] = useState(0.54);
  const [animateHydroCycle, setAnimateHydroCycle] = useState(true);

  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const userInteractingRef = useRef(false);

  // Stop auto-rotate when diving into focused sphere scenes so pins remain rock steady
  useEffect(() => {
    setAutoRotate(activeSphere === 'overview');
  }, [activeSphere]);

  const selectedLayer = useMemo(
    () => layers.find((item) => item.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  const meta = SPHERE_LABEL[activeSphere];

  const handleResetCamera = useCallback(() => {
    setResetSignal((prev) => prev + 1);
  }, []);

  const interruptCameraAnimation = useCallback(() => {
    userInteractingRef.current = true;
  }, []);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#1F1B16]/12 bg-[#161513]">
      {/* Dedicated WebGL Stage Area — zero floating toolbar overlap! */}
      <div
        onPointerDown={interruptCameraAnimation}
        onWheel={interruptCameraAnimation}
        className="relative flex-1 min-h-[320px] w-full overflow-hidden"
      >
        {/* Minimal corner indicator */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-2 rounded-md border border-white/12 bg-[#161513]/80 px-2.5 py-1 text-[11px] font-medium text-[#EFE9DE] backdrop-blur-sm">
          <span
            style={{ backgroundColor: meta.accent }}
            className="h-1.5 w-1.5 rounded-full shrink-0"
          />
          <span>{meta.label}</span>
        </div>

        <Canvas
          camera={{ position: [0, 1.1, 6.0], fov: 44, near: 0.1, far: 120 }}
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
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
            minDistance={1.6}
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
      </div>

      {/* Compact Color Legend Strip for 3D Cutaway Strata (Litosfer & Hidrosfer) */}
      {(activeSphere === 'litosfer' || activeSphere === 'hidrosfer') && (
        <div className="shrink-0 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#1F1B16]/10 bg-[#FFFFFF] px-3 py-1.5 text-[11px] text-[#5A5248]">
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
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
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
              <div className="flex items-center gap-2 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 min-h-[36px]">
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
                <span className="font-mono-data w-8 text-right text-[11px] text-[#5A5248]">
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
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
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
                    className={`min-h-[36px] rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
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
              <div className="flex items-center gap-2 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 min-h-[36px]">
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
                <span className="font-mono-data w-8 text-right text-[11px] text-[#5A5248]">
                  {Math.round((1 - waterOpacity) * 100)}%
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAnimateHydroCycle((prev) => !prev)}
                aria-pressed={animateHydroCycle}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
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
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowLabels((prev) => !prev)}
            aria-pressed={showLabels}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              showLabels
                ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]'
            }`}
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Label</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              autoRotate
                ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE]'
                : 'border-[#1F1B16]/12 bg-[#FFFFFF] text-[#5A5248] hover:text-[#1F1B16]'
            }`}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Putar</span>
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset kamera"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1F1B16]/12 bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1F1B16] hover:bg-[#EAE6DC] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#5A5248]" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
