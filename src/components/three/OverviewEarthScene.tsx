import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { SphereId } from '../../types/geosfer';

const EARTH_RADIUS = 2.04;
const MIN_OVERVIEW_DISTANCE = 2.72;
const MAX_OVERVIEW_DISTANCE = 11.5;

export interface EarthPBRTextures {
  dayMap: THREE.Texture;
  bumpMap: THREE.Texture;
  specularMap: THREE.Texture;
  cloudsMap: THREE.Texture;
}

/**
 * Converts real geographic coordinates (latitude/longitude in degrees)
 * to a 3D point on Three.js SphereGeometry (with 0° lon centered at u = 0.5).
 */
export function latLonToVector3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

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

function evaluateContinentElevation(lonDeg: number, latDeg: number): number {
  const blobs: Array<[number, number, number, number, number]> = [
    [55, 48, 62, 24, 0.72],
    [102, 36, 34, 18, 0.68],
    [18, 50, 24, 15, 0.58],
    [104, -1, 11, 6, 0.54],
    [115, -2, 10, 6, 0.56],
    [126, -4, 12, 5, 0.52],
    [138, -5, 9, 5, 0.54],
    [20, 8, 25, 28, 0.68],
    [28, -16, 15, 18, 0.62],
    [134, -25, 18, 12, 0.64],
    [-102, 46, 34, 22, 0.68],
    [-86, 24, 14, 12, 0.52],
    [-60, -14, 18, 26, 0.66],
    [-68, -38, 9, 16, 0.56],
    [0, -82, 180, 12, 0.78],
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
        dayImg.data[idx] = 228;
        dayImg.data[idx + 1] = 238;
        dayImg.data[idx + 2] = 246;
        dayImg.data[idx + 3] = 255;

        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = 170;
        bumpImg.data[idx + 3] = 255;

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 45;
        specImg.data[idx + 3] = 255;
      } else if (elev > 0) {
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
        const shelf = Math.max(0, 1 + elev * 5.2);
        dayImg.data[idx] = Math.round(7 + shelf * 22);
        dayImg.data[idx + 1] = Math.round(28 + shelf * 78);
        dayImg.data[idx + 2] = Math.round(68 + shelf * 92);
        dayImg.data[idx + 3] = 255;

        const oceanBump = Math.max(10, Math.round(95 + elev * 80));
        bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = oceanBump;
        bumpImg.data[idx + 3] = 255;

        specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = 215;
        specImg.data[idx + 3] = 255;
      }

      const swirl = fbm2D(u * 11 + Math.sin(v * 8) * 0.7, v * 9, 5);
      const itcz = Math.exp(-Math.pow(latDeg / 14, 2)) * 0.22;
      const midLat = Math.exp(-Math.pow((absLat - 46) / 16, 2)) * 0.18;
      const cloudVal = Math.max(0, Math.min(1, (swirl + itcz + midLat - 0.5) * 2.5));

      cloudImg.data[idx] = 248;
      cloudImg.data[idx + 1] = 252;
      cloudImg.data[idx + 2] = 255;
      cloudImg.data[idx + 3] = Math.round(cloudVal * 255);
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  dayMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.wrapS = THREE.RepeatWrapping;
  dayMap.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const specularMap = new THREE.CanvasTexture(specCanvas);
  specularMap.wrapS = THREE.RepeatWrapping;
  specularMap.wrapT = THREE.ClampToEdgeWrapping;

  const cloudsMap = new THREE.CanvasTexture(cloudCanvas);
  cloudsMap.wrapS = THREE.RepeatWrapping;
  cloudsMap.wrapT = THREE.ClampToEdgeWrapping;

  return { dayMap, bumpMap, specularMap, cloudsMap };
}

let cachedFallbackTextures: EarthPBRTextures | null = null;

function getSharedFallbackEarthTextures(): EarthPBRTextures {
  if (!cachedFallbackTextures) {
    cachedFallbackTextures = createProceduralEarthTextures();
  }
  return cachedFallbackTextures;
}

function configureCrispTexture(
  tex: THREE.Texture,
  isColor: boolean,
  maxAnisotropy: number
): THREE.Texture {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads crisp 4K Earth day texture (`/assets/earth/earth-day-4k.webp`) and 2K PBR maps
 * with full hardware anisotropic filtering + trilinear mipmaps so zooming stays sharp.
 */
export function useEarthTextures(): EarthPBRTextures {
  const { gl } = useThree();
  const fallback = useMemo(() => getSharedFallbackEarthTextures(), []);
  const [textures, setTextures] = useState<EarthPBRTextures>(fallback);

  useEffect(() => {
    let isMounted = true;
    const loader = new THREE.TextureLoader();
    const loadedToDispose: THREE.Texture[] = [];
    const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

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
            configureCrispTexture(tex, isColor, maxAnisotropy);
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
      [
        '/assets/earth/earth-day-4k.webp',
        '/assets/textures/earth-day.webp',
        '/assets/textures/earth-day.jpg',
      ],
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
  }, [gl]);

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

    float viewDot = dot(normal, viewDir);
    float fresnel = pow(clamp(1.0 - abs(viewDot), 0.0, 1.0), 3.1);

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

interface StaticLayerCalloutDef {
  sphere: Exclude<SphereId, 'overview'>;
  bab: string;
  title: string;
  subtitle: string;
  accentColor: string;
  /** Anchor touching the physical rim edge (OUTSIDE planetGroupRef so it NEVER rotates) */
  anchor: [number, number, number];
  /** Static badge position connected by a crisp leader line */
  labelPos: [number, number, number];
  align: 'center' | 'left' | 'right';
}

const STATIC_LAYER_CALLOUTS: StaticLayerCalloutDef[] = [
  {
    sphere: 'atmosfer',
    bab: 'Bab 5',
    title: 'Atmosfer',
    subtitle: 'Lapisan udara & ozon',
    accentColor: '#38BDF8',
    anchor: [0.05, 2.18, 0.14],
    labelPos: [0.05, 2.48, 0.14],
    align: 'center',
  },
  {
    sphere: 'litosfer',
    bab: 'Bab 4',
    title: 'Litosfer',
    subtitle: 'Kerak & lempeng tektonik',
    accentColor: '#E06D3B',
    anchor: [-2.03, 0.24, 0.18],
    labelPos: [-2.42, 0.28, 0.18],
    align: 'right',
  },
  {
    sphere: 'hidrosfer',
    bab: 'Bab 6',
    title: 'Hidrosfer',
    subtitle: 'Laut, arus & palung',
    accentColor: '#14B8A6',
    anchor: [1.94, -0.62, 0.2],
    labelPos: [2.36, -0.66, 0.2],
    align: 'left',
  },
];

interface StaticLayerCalloutProps {
  callout: StaticLayerCalloutDef;
  showLabels: boolean;
  onSelect?: (sphere: Exclude<SphereId, 'overview'>) => void;
}

const StaticLayerCallout: React.FC<StaticLayerCalloutProps> = ({
  callout,
  showLabels,
  onSelect,
}) => {
  const [hovered, setHovered] = useState(false);
  const pulseRef = useRef<THREE.Mesh>(null);

  const linePoints = useMemo<[number, number, number][]>(
    () => [callout.anchor, callout.labelPos],
    [callout.anchor, callout.labelPos]
  );

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const s = (hovered ? 1.38 : 1.05) + Math.sin(clock.getElapsedTime() * 2.5) * 0.14;
      pulseRef.current.scale.setScalar(s);
    }
  });

  if (!showLabels) return null;

  return (
    <group>
      {/* Fixed anchor dot on the exact physical layer rim */}
      <mesh position={callout.anchor}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color={callout.accentColor} />
      </mesh>
      <mesh ref={pulseRef} position={callout.anchor}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial
          color={callout.accentColor}
          transparent
          opacity={hovered ? 0.42 : 0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp static leader line */}
      <Line
        points={linePoints}
        color={callout.accentColor}
        lineWidth={hovered ? 2 : 1.25}
        transparent
        opacity={hovered ? 0.98 : 0.78}
      />

      <Html position={callout.labelPos} center zIndexRange={[25, 0]}>
        <div
          className="select-none"
          style={{
            transform:
              callout.align === 'right'
                ? 'translateX(-24%)'
                : callout.align === 'left'
                  ? 'translateX(24%)'
                  : 'translateY(-6%)',
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(callout.sphere);
            }}
            onMouseEnter={() => {
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onMouseLeave={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
            style={{
              borderColor: hovered ? callout.accentColor : '#243B53',
              boxShadow: hovered
                ? `0 0 0 1px ${callout.accentColor}, 0 10px 24px -6px rgba(0,0,0,0.85)`
                : '0 8px 18px -4px rgba(0,0,0,0.72)',
            }}
            className="flex items-center gap-2 rounded-xl border bg-[#0B1219]/92 hover:bg-[#121D28]/96 px-2.5 py-1.5 backdrop-blur-md transition-all cursor-pointer text-left whitespace-nowrap"
          >
            <span
              style={{ backgroundColor: callout.accentColor }}
              className="h-2.5 w-2.5 rounded-full shrink-0"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span
                  style={{ color: callout.accentColor }}
                  className="text-[10px] font-bold tracking-wide"
                >
                  {callout.bab}
                </span>
                <span className="text-[11px] font-bold text-[#F1F5F9]">{callout.title}</span>
              </div>
              <p className="text-[9.5px] text-[#9EB5C9]">{callout.subtitle}</p>
            </div>
          </button>
        </div>
      </Html>
    </group>
  );
};

export interface MaterialLocationDef {
  id: string;
  name: string;
  shortLabel: string;
  lat: number;
  lon: number;
  coordLabel: string;
  sphere: Exclude<SphereId, 'overview'>;
  babLabel: string;
  topicTag: string;
  accentColor: string;
  summary: string;
}

export const MATERIAL_LOCATIONS: MaterialLocationDef[] = [
  {
    id: 'merapi',
    name: 'Gunung Merapi & Cincin Api Jawa',
    shortLabel: 'Merapi',
    lat: -7.54,
    lon: 110.45,
    coordLabel: '7,54° LS · 110,45° BT',
    sphere: 'litosfer',
    babLabel: 'Bab 4 · Litosfer',
    topicTag: 'Vulkanisme & Subduksi',
    accentColor: '#E06D3B',
    summary:
      'Stratovolcano paling aktif di Indonesia yang terbentuk akibat subduksi Lempeng Indo-Australia menujam di bawah Lempeng Eurasia di selatan Jawa.',
  },
  {
    id: 'sorong',
    name: 'Sesar Sorong, Papua Barat Daya',
    shortLabel: 'Sesar Sorong',
    lat: -0.88,
    lon: 131.26,
    coordLabel: '0,88° LS · 131,26° BT',
    sphere: 'litosfer',
    babLabel: 'Bab 4 · Litosfer',
    topicTag: 'Patahan Geser Aktif',
    accentColor: '#0F766E',
    summary:
      'Sesar mendatar mengiri (transform) aktif sepanjang >1.000 km yang melintasi Kota Sorong akibat interaksi Lempeng Pasifik dan Indo-Australia; dasar kesiapsiagaan gempa dangkal (Drop, Cover, Hold On).',
  },
  {
    id: 'iklim-sorong',
    name: 'Iklim Tropis Basah Kota Sorong',
    shortLabel: 'Iklim Sorong',
    lat: -0.82,
    lon: 131.42,
    coordLabel: '0,82° LS · 131,42° BT',
    sphere: 'atmosfer',
    babLabel: 'Bab 5 · Atmosfer',
    topicTag: 'Tipe Af & Monsun',
    accentColor: '#0F766E',
    summary:
      'Beriklim hutan hujan tropis basah (Köppen Af) dengan kelembapan tinggi dan curah hujan sepanjang tahun akibat uap air Laut Banda & Pasifik; dipantau Stasiun Meteorologi BMKG DEO Sorong.',
  },
  {
    id: 'das-remu',
    name: 'DAS Sungai Remu, Kota Sorong',
    shortLabel: 'DAS Remu',
    lat: -0.94,
    lon: 131.34,
    coordLabel: '0,94° LS · 131,34° BT',
    sphere: 'hidrosfer',
    babLabel: 'Bab 6 · Hidrosfer',
    topicTag: 'DAS Perkotaan & Banjir',
    accentColor: '#0F766E',
    summary:
      'Daerah aliran sungai utama Kota Sorong yang menunjukkan kaitan langsung hulu–hilir: tutupan vegetasi perbukitan hulu, saluran drainase, dan pasang surut muara menentukan risiko genangan.',
  },
  {
    id: 'selat-sele',
    name: 'Pesisir Selat Sele – Raja Ampat',
    shortLabel: 'Selat Sele',
    lat: -1.05,
    lon: 130.82,
    coordLabel: '1,05° LS · 130,82° BT',
    sphere: 'hidrosfer',
    babLabel: 'Bab 6 · Hidrosfer',
    topicTag: 'Zona Neritik & Mangrove',
    accentColor: '#0F766E',
    summary:
      'Perairan dangkal zona neritik barat Papua Barat Daya yang kaya mangrove dan terumbu karang, menghubungkan Pelabuhan Sorong ke kepulauan Raja Ampat serta alur pelayaran ALKI III.',
  },
  {
    id: 'himalaya',
    name: 'Pegunungan Himalaya',
    shortLabel: 'Himalaya',
    lat: 27.99,
    lon: 86.93,
    coordLabel: '27,99° LU · 86,93° BT',
    sphere: 'litosfer',
    babLabel: 'Bab 4 · Litosfer',
    topicTag: 'Tumbukan Benua–Benua',
    accentColor: '#E06D3B',
    summary:
      'Barisan pegunungan lipatan tertinggi di Bumi (Puncak Everest 8.848 mdpl) hasil tumbukan konvergen lempeng benua India dan Eurasia.',
  },
  {
    id: 'mariana',
    name: 'Palung Mariana',
    shortLabel: 'Mariana',
    lat: 11.35,
    lon: 142.2,
    coordLabel: '11,35° LU · 142,20° BT',
    sphere: 'hidrosfer',
    babLabel: 'Bab 6 · Hidrosfer',
    topicTag: 'Zona Abisal & Subduksi',
    accentColor: '#14B8A6',
    summary:
      'Titik terdalam samudra Bumi (~10.984 m di Challenger Deep), contoh ekstrem relief dasar laut pada zona abisal akibat penunjaman Lempeng Pasifik.',
  },
  {
    id: 'arlindo',
    name: 'Arlindo / Selat Makassar',
    shortLabel: 'Arlindo',
    lat: -1.5,
    lon: 118.5,
    coordLabel: '1,50° LS · 118,50° BT',
    sphere: 'hidrosfer',
    babLabel: 'Bab 6 · Hidrosfer',
    topicTag: 'Arus Lintas Indonesia',
    accentColor: '#14B8A6',
    summary:
      'Jalur utama Arus Lintas Indonesia (ITF) yang mengalirkan air hangat bertekanan tinggi dari Samudra Pasifik menuju Samudra Hindia dan mengatur iklim regional.',
  },
  {
    id: 'mahakam',
    name: 'Delta Mahakam, Kalimantan',
    shortLabel: 'Delta Mahakam',
    lat: -0.58,
    lon: 117.45,
    coordLabel: '0,58° LS · 117,45° BT',
    sphere: 'hidrosfer',
    babLabel: 'Bab 6 · Hidrosfer',
    topicTag: 'Sedimentasi & Pesisir',
    accentColor: '#14B8A6',
    summary:
      'Delta pasang-surut berbentuk kipas yang terbentuk oleh endapan lumpur Sungai Mahakam, menjadi laboratorium nyata proses erosi, sedimentasi, dan ekosistem mangrove.',
  },
  {
    id: 'kutub-utara',
    name: 'Kutub Utara · Aurora & Ozon',
    shortLabel: 'Aurora & Ozon',
    lat: 74.0,
    lon: 15.0,
    coordLabel: '74,00° LU · 15,00° BT',
    sphere: 'atmosfer',
    babLabel: 'Bab 5 · Atmosfer',
    topicTag: 'Termosfer & Stratosfer',
    accentColor: '#38BDF8',
    summary:
      'Wilayah lintang tinggi tempat partikel matahari memicu aurora borealis di termosfer/ionosfer sekaligus zona pantauan utama ketebalan lapisan ozon stratosfer.',
  },
  {
    id: 'enso',
    name: 'Pasifik Tengah (ENSO)',
    shortLabel: 'ENSO Pasifik',
    lat: 0.0,
    lon: -145.0,
    coordLabel: '0,00° · 145,00° BB',
    sphere: 'atmosfer',
    babLabel: 'Bab 5 · Atmosfer',
    topicTag: 'El Niño & La Niña',
    accentColor: '#38BDF8',
    summary:
      'Pusat osilasi suhu muka laut Pasifik ekuatorial yang memicu El Niño (musim kemarau panjang di Indonesia) atau La Niña (curah hujan tinggi).',
  },
];

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const LOCATION_FOCUS_DISTANCE = 4.85;

interface LocationPinProps {
  location: MaterialLocationDef;
  isSelected: boolean;
  showLabels: boolean;
  onSelect: (loc: MaterialLocationDef) => void;
}

const SurfaceLocationPin: React.FC<LocationPinProps> = ({
  location,
  isSelected,
  showLabels,
  onSelect,
}) => {
  const pinRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const htmlRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  // Exact surface point on the 4K Earth sphere (matches Three.js equirectangular UVs 1:1)
  const localPos = useMemo(
    () => latLonToVector3(location.lat, location.lon, EARTH_RADIUS + 0.002),
    [location.lat, location.lon]
  );
  const localNormal = useMemo(() => localPos.clone().normalize(), [localPos]);
  // Align local +Y along outward surface normal so shaft & target rings sit perpendicular to Earth
  const alignQuat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(UP_AXIS, localNormal),
    [localNormal]
  );

  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const worldQuat = useMemo(() => new THREE.Quaternion(), []);
  const worldNormal = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, clock }) => {
    const group = pinRef.current;
    if (!group) return;

    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const base = isSelected ? 1.5 : hovered ? 1.3 : 1.0;
      const wave = Math.sin(t * (isSelected ? 4.4 : 2.6)) * 0.2;
      pulseRef.current.scale.setScalar(base + wave);
    }

    if (ringInnerRef.current) {
      const s = 1.0 + ((t * 0.9) % 1) * 1.65;
      ringInnerRef.current.scale.setScalar(s);
      const mat = ringInnerRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.85 * (1 - ((t * 0.9) % 1)));
    }
    if (ringOuterRef.current) {
      const phase = ((t * 0.9 + 0.5) % 1);
      const s = 1.0 + phase * 1.9;
      ringOuterRef.current.scale.setScalar(s);
      const mat = ringOuterRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.72 * (1 - phase));
    }

    group.getWorldPosition(worldPos);
    group.getWorldQuaternion(worldQuat);
    worldNormal.copy(UP_AXIS).applyQuaternion(worldQuat).normalize();
    toCam.copy(camera.position).sub(worldPos).normalize();

    const dot = worldNormal.dot(toCam);
    const visible = isSelected ? dot > -0.15 : dot > 0.12;
    const opacity = isSelected
      ? 1
      : visible
        ? THREE.MathUtils.clamp((dot - 0.12) / 0.28, 0, 1)
        : 0;

    if (htmlRef.current) {
      htmlRef.current.style.opacity = opacity.toFixed(3);
      htmlRef.current.style.pointerEvents = visible ? 'auto' : 'none';
      htmlRef.current.style.display = visible ? 'block' : 'none';
    }
  });

  // Shaft rises cleanly above the cloud layer (cloud shell r = 2.068, surface r = 2.04)
  const shaftHeight = isSelected ? 0.26 : hovered ? 0.14 : 0.09;
  const headRadius = isSelected ? 0.068 : hovered ? 0.052 : 0.042;
  const headY = shaftHeight + headRadius * 0.55;

  return (
    <group ref={pinRef} position={localPos} quaternion={alignQuat}>
      {/* Surface anchor dot right on the real geographic coordinate */}
      <mesh position={[0, 0.004, 0]}>
        <sphereGeometry args={[isSelected ? 0.028 : 0.018, 12, 12]} />
        <meshBasicMaterial color={isSelected ? '#FFFFFF' : location.accentColor} />
      </mesh>

      {/* Vertical pin shaft piercing above the cloud layer */}
      <mesh position={[0, shaftHeight * 0.5, 0]}>
        <cylinderGeometry args={[isSelected ? 0.012 : 0.007, isSelected ? 0.006 : 0.004, shaftHeight, 10]} />
        <meshStandardMaterial
          color={isSelected ? '#FFFFFF' : location.accentColor}
          emissive={location.accentColor}
          emissiveIntensity={isSelected ? 1.8 : 0.9}
        />
      </mesh>

      {/* High-visibility glowing pin head ABOVE clouds */}
      <mesh
        position={[0, headY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(location);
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
        <sphereGeometry args={[headRadius, 20, 20]} />
        <meshStandardMaterial
          color={isSelected ? '#FFFFFF' : location.accentColor}
          emissive={location.accentColor}
          emissiveIntensity={isSelected ? 2.6 : hovered ? 2.0 : 1.35}
        />
      </mesh>

      {/* Soft halo pulse around pin head */}
      <mesh ref={pulseRef} position={[0, headY, 0]}>
        <sphereGeometry args={[headRadius * 1.45, 16, 16]} />
        <meshBasicMaterial
          color={location.accentColor}
          transparent
          opacity={isSelected ? 0.48 : hovered ? 0.34 : 0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Double Pulsing Target Beacon Rings flat on the globe surface when selected */}
      {isSelected && (
        <group position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[0.075, 0.1, 36]} />
            <meshBasicMaterial
              color="#FFFFFF"
              side={THREE.DoubleSide}
              transparent
              opacity={0.95}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={ringInnerRef}>
            <ringGeometry args={[0.08, 0.115, 36]} />
            <meshBasicMaterial
              color={location.accentColor}
              side={THREE.DoubleSide}
              transparent
              opacity={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={ringOuterRef}>
            <ringGeometry args={[0.085, 0.118, 36]} />
            <meshBasicMaterial
              color="#FFFFFF"
              side={THREE.DoubleSide}
              transparent
              opacity={0.72}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Compact Google-Maps-style floating marker label anchored right above pin head */}
      {(showLabels || isSelected || hovered) && (
        <Html position={[0, headY + headRadius + 0.06, 0]} center zIndexRange={[isSelected ? 35 : 18, 0]}>
          <div ref={htmlRef} className="select-none flex flex-col items-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(location);
              }}
              onMouseEnter={() => {
                setHovered(true);
                document.body.style.cursor = 'pointer';
              }}
              onMouseLeave={() => {
                setHovered(false);
                document.body.style.cursor = 'auto';
              }}
              style={{
                borderColor: isSelected || hovered ? location.accentColor : 'rgba(255,255,255,0.22)',
                boxShadow: isSelected
                  ? `0 0 0 2px ${location.accentColor}, 0 10px 24px -4px rgba(0,0,0,0.85)`
                  : undefined,
              }}
              className={`flex items-center gap-1.5 rounded-full border whitespace-nowrap backdrop-blur-md transition-colors cursor-pointer shadow-lg ${
                isSelected
                  ? 'bg-[#FFFFFF] text-[#0F172A] px-2.5 py-1 text-[11px] font-bold'
                  : 'bg-[#091119]/88 text-[#F1F5F9] hover:bg-[#13202E]/95 px-2 py-0.5 text-[10px] font-semibold'
              }`}
            >
              <span
                style={{ backgroundColor: location.accentColor }}
                className={`${isSelected ? 'h-2 w-2' : 'h-1.5 w-1.5'} rounded-full shrink-0`}
              />
              <span>{location.shortLabel}</span>
            </button>
            {isSelected && (
              <span
                style={{ borderTopColor: location.accentColor }}
                className="h-0 w-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent"
              />
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

export interface OverviewEarthSceneProps {
  showLabels: boolean;
  isRotating?: boolean;
  onSelectSphere?: (sphere: Exclude<SphereId, 'overview'>) => void;
  selectedLocId?: string | null;
  onSelectLocation?: (loc: MaterialLocationDef | null) => void;
  userInteractingRef?: React.MutableRefObject<boolean>;
}

export const OverviewEarthScene: React.FC<OverviewEarthSceneProps> = ({
  showLabels,
  isRotating = true,
  onSelectSphere,
  selectedLocId,
  onSelectLocation,
  userInteractingRef,
}) => {
  const { camera, controls } = useThree();
  const textures = useEarthTextures();
  const planetGroupRef = useRef<THREE.Group>(null);
  const cloudsMeshRef = useRef<THREE.Mesh>(null);
  const [internalSelectedLoc, setInternalSelectedLoc] = useState<MaterialLocationDef | null>(null);
  const cameraGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const cameraGoalTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const tmpWorldPos = useMemo(() => new THREE.Vector3(), []);

  const selectedLoc = useMemo(() => {
    if (selectedLocId !== undefined) {
      return MATERIAL_LOCATIONS.find((l) => l.id === selectedLocId) ?? null;
    }
    return internalSelectedLoc;
  }, [selectedLocId, internalSelectedLoc]);

  // Starfield around Earth
  const starField = useMemo(() => {
    const count = 1000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 18 + hash2D(i, 1) * 24;
      const theta = hash2D(i, 2) * Math.PI * 2;
      const phi = Math.acos(2 * hash2D(i, 3) - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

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

  // Move camera smoothly along the selected pin's TRUE world-space outward normal
  // (works accurately for ANY latitude including Kutub Utara 74° LU & Himalaya 28° LU!)
  const queueCameraFocusForLocation = (loc: MaterialLocationDef) => {
    const planet = planetGroupRef.current;
    if (!planet) return;
    planet.updateWorldMatrix(true, false);
    const localPt = latLonToVector3(loc.lat, loc.lon, 1);
    tmpWorldPos.copy(localPt).applyMatrix4(planet.matrixWorld).normalize();
    const desiredDist = Math.min(LOCATION_FOCUS_DISTANCE, Math.max(MIN_OVERVIEW_DISTANCE + 1.2, camera.position.length()));
    cameraGoalPosRef.current = tmpWorldPos.clone().multiplyScalar(desiredDist);
    if (userInteractingRef) {
      userInteractingRef.current = false;
    }
  };

  const focusLocation = (loc: MaterialLocationDef) => {
    if (onSelectLocation) {
      onSelectLocation(loc);
    } else {
      setInternalSelectedLoc(loc);
    }
    queueCameraFocusForLocation(loc);
  };

  useEffect(() => {
    if (!selectedLocId) {
      cameraGoalPosRef.current = null;
      return;
    }
    const loc = MATERIAL_LOCATIONS.find((l) => l.id === selectedLocId);
    if (!loc) return;
    queueCameraFocusForLocation(loc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocId]);

  useFrame((_, delta) => {
    // Prevent camera from clipping inside the globe surface (blurry pixels / backface)
    const dist = camera.position.length();
    if (dist > 0.001 && dist < MIN_OVERVIEW_DISTANCE) {
      camera.position.setLength(MIN_OVERVIEW_DISTANCE);
    } else if (dist > MAX_OVERVIEW_DISTANCE) {
      camera.position.setLength(MAX_OVERVIEW_DISTANCE);
    }

    // Cancel camera glide immediately when user drags or zooms manually
    if (userInteractingRef?.current) {
      cameraGoalPosRef.current = null;
    }

    // One-shot smooth camera glide directly over the selected pin's exact world position
    const goal = cameraGoalPosRef.current;
    if (goal) {
      const step = Math.min(1, delta * 5.2);
      // Spherical-feeling lerp: interpolate then keep crisp radius so camera never clips through Earth
      const currentLen = camera.position.length();
      const targetLen = goal.length();
      camera.position.lerp(goal, step);
      camera.position.setLength(THREE.MathUtils.lerp(currentLen, targetLen, step));

      const orbit = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
      if (orbit) {
        orbit.target.lerp(cameraGoalTarget, step);
        orbit.update();
      } else {
        camera.lookAt(cameraGoalTarget);
      }

      if (camera.position.distanceTo(goal) < 0.035) {
        camera.position.copy(goal);
        if (orbit) {
          orbit.target.copy(cameraGoalTarget);
          orbit.update();
        }
        cameraGoalPosRef.current = null;
      }
      return;
    }

    const planet = planetGroupRef.current;
    if (!planet) return;

    // Gentle planetary spin & cloud drift; pauses completely when user stops "Putar" OR inspects a pin
    if (!isRotating || selectedLoc) return;
    planet.rotation.y += delta * 0.042;
    if (cloudsMeshRef.current) {
      cloudsMeshRef.current.rotation.y += delta * 0.015;
    }
  });

  // Initial Y rotation faces Maritime Southeast Asia / Indonesia (~115°E) directly toward camera
  const initialIndonesiaRotY = 2.71;

  return (
    <group>
      {/* Solar Key Light + Soft Earthshine Fill */}
      <ambientLight intensity={0.32} color="#a5d8ff" />
      <directionalLight position={[6.5, 3.2, 5.5]} intensity={2.7} color="#fff9ef" />
      <directionalLight position={[-5.0, -2.0, -4.0]} intensity={0.32} color="#1e3a8a" />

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

      {/* Subtle Earth Axial Tilt */}
      <group rotation={[0.08, 0, -0.22]}>
        {/* Rotating Earth Group: Surface, Clouds & 8 Geographic Location Pins */}
        <group ref={planetGroupRef} rotation={[0, initialIndonesiaRotY, 0]}>
          {/* High-res 4K Earth Surface with smooth 128×96 sphere segments */}
          <mesh>
            <sphereGeometry args={[EARTH_RADIUS, 128, 96]} />
            <meshPhongMaterial
              map={textures.dayMap}
              bumpMap={textures.bumpMap}
              bumpScale={0.048}
              specularMap={textures.specularMap}
              specular={new THREE.Color('#56b4e9')}
              shininess={22}
            />
          </mesh>

          {/* Dynamic Atmospheric Cloud Layer */}
          <mesh ref={cloudsMeshRef}>
            <sphereGeometry args={[2.068, 96, 72]} />
            <meshStandardMaterial
              map={textures.cloudsMap}
              alphaMap={textures.cloudsMap}
              transparent
              opacity={0.36}
              depthWrite={false}
              roughness={0.92}
            />
          </mesh>

          {/* 8 Accurate Lat/Lon Educational Material Location Pins locked to Geography */}
          {MATERIAL_LOCATIONS.map((loc) => (
            <SurfaceLocationPin
              key={loc.id}
              location={loc}
              isSelected={selectedLoc?.id === loc.id}
              showLabels={showLabels}
              onSelect={focusLocation}
            />
          ))}
        </group>

        {/* Fresnel Rayleigh Atmospheric Limb Glow Shader */}
        <mesh>
          <sphereGeometry args={[2.175, 96, 72]} />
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
          <sphereGeometry args={[2.28, 64, 48]} />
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

        {/* Equatorial Orbital Reference Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.58, 2.592, 96]} />
          <meshBasicMaterial
            color="#EFE9DE"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 3 STATIC Layer Overview Pins OUTSIDE planetGroupRef (NEVER move when Earth rotates!) */}
      {STATIC_LAYER_CALLOUTS.map((callout) => (
        <StaticLayerCallout
          key={callout.sphere}
          callout={callout}
          showLabels={showLabels}
          onSelect={onSelectSphere}
        />
      ))}
    </group>
  );
};
