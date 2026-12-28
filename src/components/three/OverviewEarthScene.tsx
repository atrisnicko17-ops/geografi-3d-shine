import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { SphereId } from '../../types/geosfer';

export interface EarthPBRTextures {
  dayMap: THREE.Texture;
  bumpMap: THREE.Texture;
  specularMap: THREE.Texture;
  cloudsMap: THREE.Texture;
}

/**
 * Deterministic 2D value-noise + FBM helper so our synchronous procedural fallback Earth
 * looks genuinely realistic (oceans, continents, Indonesian archipelago, mountain ridges, clouds)
 * while `/assets/textures/earth-*.webp` loads asynchronously — guaranteeing ZERO black screens or crashes.
 */
function hash2D(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

/**
 * Approximate continental mask centered on real-world latitude/longitude regions
 * so even the instant fallback globe displays recognizable continents & Maritime Southeast Asia.
 */
function evaluateContinentElevation(lonDeg: number, latDeg: number): number {
  const blobs: Array<[number, number, number, number, number]> = [
    // Eurasia
    [55, 48, 62, 24, 0.72],
    [102, 36, 34, 18, 0.68],
    [18, 50, 24, 15, 0.58],
    // Maritime Southeast Asia / Indonesia Archipelago
    [104, -1, 11, 6, 0.54],
    [115, -2, 10, 6, 0.56],
    [126, -4, 12, 5, 0.52],
    [138, -5, 9, 5, 0.54],
    // Africa
    [20, 8, 25, 28, 0.68],
    [28, -16, 15, 18, 0.62],
    // Australia
    [134, -25, 18, 12, 0.64],
    // North America
    [-102, 46, 34, 22, 0.68],
    [-86, 24, 14, 12, 0.52],
    // South America
    [-60, -14, 18, 26, 0.66],
    [-68, -38, 9, 16, 0.56],
    // Antarctica
    [0, -82, 180, 12, 0.78],
    // Greenland
    [-42, 73, 18, 9, 0.64],
  ];

  let mask = 0;
  for (const [clon, clat, rlon, rlat, weight] of blobs) {
    const dx = (lonDeg - clon) / rlon;
    const dy = (latDeg - clat) / rlat;
    const d2 = dx * dx + dy * dy;
    if (d2 < 1.8) {
      mask = Math.max(mask, weight * Math.exp(-d2 * 1.65));
    }
  }

  const detail = fbm2D((lonDeg + 180) * 0.045, (latDeg + 90) * 0.045, 5);
  return mask * 0.78 + detail * 0.52 - 0.42;
}

function createProceduralEarthTextures(): EarthPBRTextures {
  const width = 512;
  const height = 256;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const dayCtx = dayCanvas.getContext('2d')!;
  const dayImg = dayCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);

  const specCanvas = document.createElement('canvas');
  specCanvas.width = width;
  specCanvas.height = height;
  const specCtx = specCanvas.getContext('2d')!;
  const specImg = specCtx.createImageData(width, height);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const latDeg = 90 - v * 180;
    const absLat = Math.abs(latDeg);

    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const lonDeg = u * 360 - 180;
      const idx = (y * width + x) * 4;

      const elev = evaluateContinentElevation(lonDeg, latDeg);
      const ridge = fbm2D(u * 26 + 3.1, v * 14 + 7.4, 4);

      if (absLat > 76 + (ridge - 0.5) * 10) {
        // Polar ice sheet
        dayImg.data[idx] = 228;
        dayImg.data[idx + 1] = 238;
        dayImg.data[idx + 2] = 246;
        dayImg.data[idx + 3] = 255;

        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = 170;
        bumpImg.data[idx + 3] = 255;

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 45;
        specImg.data[idx + 3] = 255;
      } else if (elev > 0) {
        // Landmasses: coastal green, tropical forest, arid ochre belt, mountain granite & snow
        const aridity = Math.exp(-Math.pow((absLat - 24) / 11, 2)) * (0.4 + ridge * 0.7);
        const mtn = Math.min(1, elev * 1.9 + ridge * 0.35);

        let r = 34 + aridity * 138 + mtn * 48;
        let g = 88 + aridity * 62 + mtn * 32;
        let b = 42 + aridity * 22 + mtn * 28;

        if (mtn > 0.78) {
          r = 165 + (mtn - 0.78) * 320;
          g = 162 + (mtn - 0.78) * 320;
          b = 158 + (mtn - 0.78) * 330;
        }

        dayImg.data[idx] = Math.min(255, Math.round(r));
        dayImg.data[idx + 1] = Math.min(255, Math.round(g));
        dayImg.data[idx + 2] = Math.min(255, Math.round(b));
        dayImg.data[idx + 3] = 255;

        const bumpVal = Math.min(255, Math.round(125 + mtn * 130));
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = bumpVal;
        bumpImg.data[idx + 3] = 255;

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 18;
        specImg.data[idx + 3] = 255;
      } else {
        // Ocean bathymetry: turquoise continental shelf -> deep sapphire abyss
        const shelf = Math.max(0, 1 + elev * 5.2);
        const r = Math.round(7 + shelf * 22);
        const g = Math.round(28 + shelf * 78);
        const b = Math.round(68 + shelf * 92);

        dayImg.data[idx] = r;
        dayImg.data[idx + 1] = g;
        dayImg.data[idx + 2] = b;
        dayImg.data[idx + 3] = 255;

        const oceanBump = Math.max(10, Math.round(95 + elev * 80));
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = oceanBump;
        bumpImg.data[idx + 3] = 255;

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 215;
        specImg.data[idx + 3] = 255;
      }

      // Cloud bands (ITCZ equatorial belt + mid-latitude swirling fronts)
      const swirl = fbm2D(u * 11 + Math.sin(v * 8) * 0.7, v * 9, 5);
      const itcz = Math.exp(-Math.pow(latDeg / 14, 2)) * 0.22;
      const midLat = Math.exp(-Math.pow((absLat - 46) / 16, 2)) * 0.18;
      const cloudVal = Math.max(0, Math.min(1, (swirl + itcz + midLat - 0.5) * 2.5));
      const cByte = Math.round(cloudVal * 255);

      cloudImg.data[idx] = 248;
      cloudImg.data[idx + 1] = 252;
      cloudImg.data[idx + 2] = 255;
      cloudImg.data[idx + 3] = cByte;
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  dayMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const specularMap = new THREE.CanvasTexture(specCanvas);
  specularMap.wrapS = THREE.RepeatWrapping;

  const cloudsMap = new THREE.CanvasTexture(cloudCanvas);
  cloudsMap.wrapS = THREE.RepeatWrapping;

  return { dayMap, bumpMap, specularMap, cloudsMap };
}

let cachedFallbackTextures: EarthPBRTextures | null = null;

function getSharedFallbackEarthTextures(): EarthPBRTextures {
  if (!cachedFallbackTextures) {
    cachedFallbackTextures = createProceduralEarthTextures();
  }
  return cachedFallbackTextures;
}

/**
 * Loads real NASA/PBR Earth textures from `/assets/textures/earth-*.webp` (with automatic `.jpg`/`.png`
 * secondary fallback) while immediately returning high-detail procedural CanvasTextures so the 3D scene
 * never stalls, flashes black, or throws unhandled loader errors.
 */
export function useEarthTextures(): EarthPBRTextures {
  const fallback = useMemo(() => getSharedFallbackEarthTextures(), []);
  const [textures, setTextures] = useState<EarthPBRTextures>(fallback);

  useEffect(() => {
    let isMounted = true;
    const loader = new THREE.TextureLoader();
    const loadedToDispose: THREE.Texture[] = [];

    const loadWithFallbackCandidates = (
      candidates: string[],
      isColor: boolean,
      onReady: (tex: THREE.Texture) => void
    ) => {
      const tryIndex = (idx: number) => {
        if (idx >= candidates.length || !isMounted) return;
        loader.load(
          candidates[idx],
          (tex) => {
            if (!isMounted) {
              tex.dispose();
              return;
            }
            if (isColor) {
              tex.colorSpace = THREE.SRGBColorSpace;
            }
            tex.anisotropy = 8;
            loadedToDispose.push(tex);
            onReady(tex);
          },
          undefined,
          () => {
            tryIndex(idx + 1);
          }
        );
      };
      tryIndex(0);
    };

    loadWithFallbackCandidates(
      ['/assets/textures/earth-day.webp', '/assets/textures/earth-day.jpg'],
      true,
      (tex) => setTextures((prev) => ({ ...prev, dayMap: tex }))
    );

    loadWithFallbackCandidates(
      ['/assets/textures/earth-bump.webp', '/assets/textures/earth-bump.jpg'],
      false,
      (tex) => setTextures((prev) => ({ ...prev, bumpMap: tex }))
    );

    loadWithFallbackCandidates(
      ['/assets/textures/earth-specular.webp', '/assets/textures/earth-specular.jpg'],
      false,
      (tex) => setTextures((prev) => ({ ...prev, specularMap: tex }))
    );

    loadWithFallbackCandidates(
      ['/assets/textures/earth-clouds.webp', '/assets/textures/earth-clouds.png'],
      false,
      (tex) => setTextures((prev) => ({ ...prev, cloudsMap: tex }))
    );

    return () => {
      isMounted = false;
      for (const tex of loadedToDispose) {
        tex.dispose();
      }
    };
  }, []);

  return textures;
}

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDirection;
  uniform vec3 uDayColor;
  uniform vec3 uTwilightColor;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 normal = normalize(vWorldNormal);

    // Fresnel limb scattering (Rayleigh atmospheric rim)
    float viewDot = dot(normal, viewDir);
    float fresnel = pow(clamp(1.0 - abs(viewDot), 0.0, 1.0), 3.1);

    // Day-to-terminator sun illumination factor
    float sunDot = dot(normal, normalize(uSunDirection));
    float dayFactor = smoothstep(-0.32, 0.55, sunDot);
    float twilightBand = exp(-pow((sunDot + 0.05) * 4.2, 2.0));

    vec3 scatterColor = mix(uTwilightColor, uDayColor, dayFactor);
    scatterColor = mix(scatterColor, vec3(0.45, 0.82, 1.0), dayFactor * 0.35);
    scatterColor += uTwilightColor * twilightBand * 0.25;

    float alpha = fresnel * (0.16 + 0.78 * smoothstep(-0.45, 0.4, sunDot));
    gl_FragColor = vec4(scatterColor, clamp(alpha, 0.0, 0.88));
  }
`;

interface OverviewGatewayDef {
  sphere: Exclude<SphereId, 'overview'>;
  bab: string;
  title: string;
  subtitle: string;
  accentColor: string;
  /** Local 3D position inside the rotating Earth group so it moves 1:1 with the planet */
  localPosition: [number, number, number];
}

const OVERVIEW_GATEWAYS: OverviewGatewayDef[] = [
  {
    sphere: 'litosfer',
    bab: 'Bab 4',
    title: 'Litosfer',
    subtitle: 'Kerak Bumi, Tektonik & Gunung Api',
    accentColor: '#E06D3B',
    localPosition: [-0.42, -0.18, 2.02],
  },
  {
    sphere: 'atmosfer',
    bab: 'Bab 5',
    title: 'Atmosfer',
    subtitle: 'Troposfer, Ozon, Aurora & Satelit',
    accentColor: '#38BDF8',
    localPosition: [0.62, 1.38, 1.65],
  },
  {
    sphere: 'hidrosfer',
    bab: 'Bab 6',
    title: 'Hidrosfer',
    subtitle: 'Siklus Air, DAS, Akuifer & Palung Laut',
    accentColor: '#14B8A6',
    localPosition: [1.15, -0.68, 1.58],
  },
];

interface GatewayPinProps {
  gateway: OverviewGatewayDef;
  showLabels: boolean;
  onSelect?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

const OverviewGatewayPin: React.FC<GatewayPinProps> = ({ gateway, showLabels, onSelect }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const htmlRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const worldQuat = useMemo(() => new THREE.Quaternion(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const normalVec = useMemo(() => new THREE.Vector3(), []);
  const localNormal = useMemo(
    () => new THREE.Vector3(...gateway.localPosition).normalize(),
    [gateway.localPosition]
  );
  const opacityRef = useRef(1);

  useFrame(({ camera, clock }) => {
    const group = groupRef.current;
    if (!group) return;

    if (pulseRef.current) {
      const s = (hovered ? 1.35 : 1.05) + Math.sin(clock.getElapsedTime() * 2.8) * 0.16;
      pulseRef.current.scale.setScalar(s);
    }

    group.getWorldPosition(worldPos);
    group.getWorldQuaternion(worldQuat);
    toCam.copy(camera.position).sub(worldPos).normalize();
    normalVec.copy(localNormal).applyQuaternion(worldQuat).normalize();

    const dot = normalVec.dot(toCam);
    const occluded = dot < -0.02;
    const targetOpacity = occluded
      ? 0.15
      : dot < 0.22
        ? THREE.MathUtils.mapLinear(dot, -0.02, 0.22, 0.15, 1)
        : 1;

    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, targetOpacity, 0.18);

    if (htmlRef.current) {
      htmlRef.current.style.opacity = opacityRef.current.toFixed(3);
      htmlRef.current.style.pointerEvents = occluded || !showLabels ? 'none' : 'auto';
    }
  });

  return (
    <group ref={groupRef} position={gateway.localPosition}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(gateway.sphere);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.064, 20, 20]} />
        <meshStandardMaterial
          color={gateway.accentColor}
          emissive={gateway.accentColor}
          emissiveIntensity={hovered ? 2.2 : 1.4}
        />
      </mesh>

      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial
          color={gateway.accentColor}
          transparent
          opacity={hovered ? 0.36 : 0.2}
          depthWrite={false}
        />
      </mesh>

      {showLabels && (
        <Html position={[0, 0, 0]} center zIndexRange={[20, 0]}>
          <div ref={htmlRef} className="select-none">
            <div className="flex flex-col items-center -translate-y-9">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(gateway.sphere);
                }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{
                  borderColor: hovered ? gateway.accentColor : '#1D334A',
                  boxShadow: hovered
                    ? `0 0 0 1px ${gateway.accentColor}, 0 12px 26px -6px rgba(0, 0, 0, 0.8)`
                    : '0 8px 20px -4px rgba(0, 0, 0, 0.72)',
                }}
                className="flex items-center gap-2.5 rounded-xl border bg-[#071018]/90 hover:bg-[#0E1A26]/95 px-3 py-2 min-h-[44px] backdrop-blur-md transition-colors cursor-pointer text-left whitespace-nowrap"
              >
                <span
                  style={{ backgroundColor: gateway.accentColor }}
                  className="h-2.5 w-2.5 rounded-full shrink-0 shadow-sm"
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ color: gateway.accentColor }}
                      className="text-[10px] font-semibold tracking-wide"
                    >
                      {gateway.bab}
                    </span>
                    <span className="text-xs font-bold text-[#EEF5FA]">{gateway.title}</span>
                  </div>
                  <p className="text-[10px] text-[#9EB5C9]">{gateway.subtitle}</p>
                </div>
              </button>
              <span
                style={{
                  background: `linear-gradient(to bottom, ${gateway.accentColor}, transparent)`,
                }}
                className="block h-4 w-[1.5px] opacity-85"
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export interface OverviewEarthSceneProps {
  showLabels: boolean;
  onSelectSphere?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

export const OverviewEarthScene: React.FC<OverviewEarthSceneProps> = ({
  showLabels,
  onSelectSphere,
}) => {
  const textures = useEarthTextures();
  const planetGroupRef = useRef<THREE.Group>(null);
  const cloudsMeshRef = useRef<THREE.Mesh>(null);

  // Subtle realistic space starfield around Earth
  const starField = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 18 + hash2D(i, 1) * 24;
      const theta = hash2D(i, 2) * Math.PI * 2;
      const phi = Math.acos(2 * hash2D(i, 3) - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Subtle star color temperature variations
      const tint = hash2D(i, 4);
      colors[i * 3] = tint > 0.7 ? 0.85 : 0.96;
      colors[i * 3 + 1] = 0.92;
      colors[i * 3 + 2] = tint < 0.3 ? 0.82 : 1.0;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geom;
  }, []);

  const atmosphereUniforms = useMemo(
    () => ({
      uSunDirection: { value: new THREE.Vector3(6.5, 3.2, 5.5).normalize() },
      uDayColor: { value: new THREE.Color('#38BDF8') },
      uTwilightColor: { value: new THREE.Color('#F97316') },
    }),
    []
  );

  useFrame((_, delta) => {
    if (planetGroupRef.current) {
      // Gentle real-time planetary rotation; gateway pins are children so they move 1:1
      planetGroupRef.current.rotation.y += delta * 0.045;
    }
    if (cloudsMeshRef.current) {
      // Clouds drift slightly faster over the surface due to atmospheric circulation
      cloudsMeshRef.current.rotation.y += delta * 0.016;
    }
  });

  return (
    <group>
      {/* Realistic Solar Lighting + Deep Space Earthshine Fill */}
      <ambientLight intensity={0.26} color="#93c5fd" />
      <directionalLight position={[6.5, 3.2, 5.5]} intensity={2.6} color="#fff8eb" />
      <directionalLight position={[-5.0, -2.0, -4.0]} intensity={0.28} color="#1e3a8a" />

      {/* Deep Space Starfield */}
      <points geometry={starField}>
        <pointsMaterial
          size={0.085}
          vertexColors
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Earth Axial Tilt (~23.4° converted to subtle visual tilt) */}
      <group rotation={[0.08, 0, -0.22]}>
        {/* Rotating Earth Group: Surface, Clouds, and 3 Domain Pins rotate together 1:1 */}
        <group ref={planetGroupRef} rotation={[0, -2.55, 0]}>
          {/* Photorealistic Earth Surface with Topography Bump & Ocean Specular Reflection */}
          <mesh>
            <sphereGeometry args={[2.04, 72, 72]} />
            <meshPhongMaterial
              map={textures.dayMap}
              bumpMap={textures.bumpMap}
              bumpScale={0.055}
              specularMap={textures.specularMap}
              specular={new THREE.Color('#56b4e9')}
              shininess={26}
            />
          </mesh>

          {/* Dynamic Atmospheric Cloud Layer floating above surface */}
          <mesh ref={cloudsMeshRef}>
            <sphereGeometry args={[2.072, 64, 64]} />
            <meshStandardMaterial
              map={textures.cloudsMap}
              alphaMap={textures.cloudsMap}
              transparent
              opacity={0.46}
              depthWrite={false}
              roughness={0.9}
            />
          </mesh>

          {/* 3 Main Interactive Geosfer Gateway Pins locked to Earth */}
          {OVERVIEW_GATEWAYS.map((gw) => (
            <OverviewGatewayPin
              key={gw.sphere}
              gateway={gw}
              showLabels={showLabels}
              onSelect={onSelectSphere}
            />
          ))}
        </group>

        {/* Fresnel Rayleigh Atmospheric Limb Glow Shader */}
        <mesh>
          <sphereGeometry args={[2.175, 64, 64]} />
          <shaderMaterial
            vertexShader={ATMOSPHERE_VERTEX_SHADER}
            fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
            uniforms={atmosphereUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            side={THREE.FrontSide}
            depthWrite={false}
          />
        </mesh>

        {/* Outer Soft Exospheric Rim Halo */}
        <mesh>
          <sphereGeometry args={[2.28, 48, 48]} />
          <shaderMaterial
            vertexShader={ATMOSPHERE_VERTEX_SHADER}
            fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
            uniforms={atmosphereUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>

        {/* Subtle Observatory Equatorial Orbital Reference Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.58, 2.595, 96]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
};
