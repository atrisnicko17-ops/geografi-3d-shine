import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GeosferSubLayer } from '../../types/geosfer';
import { SpatialPin3D } from './SpatialPin3D';

export interface HidrosferScene3DProps {
  layers: GeosferSubLayer[];
  selectedLayerId: string | null;
  showLabels: boolean;
  /** Student-controlled water opacity (0.15 .. 0.92) to inspect seafloor morphology */
  waterOpacity: number;
  /** Toggle hydrological cycle particle animations (evaporation, advection, rain, vents) */
  animateCycle: boolean;
  onSelectLayer: (layer: GeosferSubLayer) => void;
}

const SEA_LEVEL_Y = 0.56;
const BLOCK_BASE_Y = -1.78;
const X_MIN = -2.45;
const X_MAX = 2.5;
const Z_HALF = 1.32;

/**
 * Continuous mathematically aligned elevation & bathymetry profile from high mountains (x = -2.45)
 * across meandering watershed, continental shelf, bathyal slope, mid-ocean ridge, to hadal trench (x = +2.5).
 */
function evaluateHydroTerrain(x: number, z: number): number {
  const micro =
    Math.sin(x * 3.6 + z * 2.9) * 0.045 +
    Math.cos(x * 7.8 - z * 6.1) * 0.022;

  // River valley carving meandering from (-2.25, 0.1) -> (-1.5, 0.95) -> (-0.42, 0.65)
  let riverCarve = 0;
  if (x < -0.35 && x > -2.32) {
    const t = (x + 2.32) / 1.97; // 0 at headwater -> 1 at coast
    const riverCenterZ = Math.sin(t * Math.PI * 1.65) * 0.52 + 0.36;
    const distToRiver = Math.abs(z - riverCenterZ);
    riverCarve = Math.exp(-Math.pow(distToRiver / 0.17, 2)) * (0.13 - t * 0.04);
  }

  let baseH: number;
  if (x < -1.85) {
    // High Orographic Mountain Peaks (y ≈ 1.25 .. 1.68)
    const p = (-1.85 - x) / 0.6;
    const ridgePeak = Math.sin(z * 2.4 + 0.6) * 0.14;
    baseH = 1.12 + p * 0.48 + ridgePeak;
  } else if (x < -0.42) {
    // Watershed / DAS Sloping Valley down to Coastal Delta (y = 1.12 -> 0.56)
    const t = (x + 1.85) / 1.43; // 0 .. 1
    baseH = THREE.MathUtils.lerp(1.12, SEA_LEVEL_Y + 0.01, Math.pow(t, 0.86));
  } else if (x < 0.34) {
    // Zona Litoral & Neritik / Continental Shelf (0 - 200 m, y = 0.55 -> 0.34)
    const t = (x + 0.42) / 0.76;
    baseH = THREE.MathUtils.lerp(SEA_LEVEL_Y - 0.02, 0.34, t);
  } else if (x < 1.2) {
    // Lereng Benua / Zona Batial (200 - 2.000 m, steep plunge y = 0.34 -> -0.80)
    const t = (x - 0.34) / 0.86;
    const smooth = t * t * (3 - 2 * t);
    baseH = THREE.MathUtils.lerp(0.34, -0.8, smooth);
  } else if (x < 1.84) {
    // Punggung Tengah Samudra (Mid-Ocean Spreading Ridge peaking around x = 1.54 at y = -0.53)
    const ridgeBell = Math.exp(-Math.pow((x - 1.54) / 0.22, 2)) * 0.31;
    const axialRift = Math.exp(-Math.pow((x - 1.54) / 0.045, 2)) * 0.07;
    baseH = -0.82 + ridgeBell - axialRift;
  } else {
    // Palung Laut Dalam / Zona Abisal-Hadal (V-shaped subduction trench plunging to y = -1.52 at x = 2.15)
    const trenchDepth = Math.exp(-Math.pow((x - 2.15) / 0.21, 2)) * 0.72;
    baseH = -0.84 - trenchDepth;
  }

  return baseH - riverCarve + micro;
}

// Custom GLSL Ocean Wave & Fresnel Water Shader (supports student transparency slider 0.15..0.92)
const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    vLocalPos = position;
    vec3 pos = position;

    // Gentle Gerstner-like surface waves damped right at the shoreline (x ≈ -0.42)
    float shoreMask = smoothstep(-0.42, -0.05, pos.x);
    float w1 = sin(pos.x * 5.2 + uTime * 1.9 + pos.z * 2.1) * 0.022;
    float w2 = cos(pos.x * 9.4 - uTime * 2.4 - pos.z * 6.3) * 0.011;
    pos.y += (w1 + w2) * shoreMask;

    // Analytical wave normal perturbation
    float dx = (cos(pos.x * 5.2 + uTime * 1.9 + pos.z * 2.1) * 0.114) * shoreMask;
    float dz = (cos(pos.x * 5.2 + uTime * 1.9 + pos.z * 2.1) * 0.046) * shoreMask;
    vec3 n = normalize(vec3(-dx, 1.0, -dz));

    vNormal = normalize(mat3(modelMatrix) * n);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = normalize(vNormal);

    // Bathymetric color shift: bright turquoise over neritic shelf -> deep sapphire over abyssal trench
    float depthFactor = smoothstep(-0.35, 1.65, vLocalPos.x);
    vec3 shallowTurquoise = vec3(0.06, 0.72, 0.74);
    vec3 midOceanBlue = vec3(0.03, 0.38, 0.68);
    vec3 deepAbyssNavy = vec3(0.02, 0.17, 0.42);

    vec3 waterCol = mix(shallowTurquoise, midOceanBlue, smoothstep(0.0, 0.5, depthFactor));
    waterCol = mix(waterCol, deepAbyssNavy, smoothstep(0.45, 1.0, depthFactor));

    // Fresnel sky reflection & sun specular glint
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    vec3 sunDir = normalize(vec3(0.55, 0.78, 0.45));
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 72.0);

    // Subtle shoreline foam near coast (x = -0.42)
    float foamZone = 1.0 - smoothstep(-0.42, -0.22, vLocalPos.x);
    float foamRipple = sin(vLocalPos.z * 14.0 + uTime * 2.5) * 0.5 + 0.5;
    float foam = foamZone * (0.45 + 0.55 * foamRipple);

    vec3 finalCol = mix(waterCol, vec3(0.56, 0.85, 0.98), fresnel * 0.55);
    finalCol += vec3(1.0, 0.98, 0.92) * spec * 0.65;
    finalCol = mix(finalCol, vec3(0.92, 0.98, 1.0), foam * 0.65);

    float finalAlpha = clamp(uOpacity + fresnel * 0.12 + foam * 0.15, 0.12, 0.96);
    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`;

export const HidrosferScene3D: React.FC<HidrosferScene3DProps> = ({
  layers,
  selectedLayerId,
  showLabels,
  waterOpacity,
  animateCycle,
  onSelectLayer,
}) => {
  const cloudAdvectionRef = useRef<THREE.Group>(null);
  const evapPointsRef = useRef<THREE.Points>(null);
  const rainPointsRef = useRef<THREE.Points>(null);
  const smokerPointsRef = useRef<THREE.Points>(null);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: waterOpacity },
    }),
    []
  );

  // Update opacity uniform cleanly whenever slider moves
  waterUniforms.uOpacity.value = waterOpacity;

  // 1. Top Surface Terrain & Seafloor Bathymetry Mesh
  const topSurfaceGeo = useMemo(() => {
    const segX = 88;
    const segZ = 44;
    const width = X_MAX - X_MIN;
    const depth = Z_HALF * 2;

    const geom = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geom.rotateX(-Math.PI / 2);
    geom.translate((X_MAX + X_MIN) / 2, 0, 0);

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = evaluateHydroTerrain(x, z);
      pos.setY(i, y);

      let r: number;
      let g: number;
      let b: number;

      if (x < -0.41) {
        // Terrestrial Mountains & DAS Watershed
        if (y > 1.42) {
          r = 0.84;
          g = 0.87;
          b = 0.9;
        } else if (y > 1.15) {
          r = 0.44;
          g = 0.42;
          b = 0.39;
        } else if (y > 0.62) {
          r = 0.17;
          g = 0.49;
          b = 0.24;
        } else {
          // Alluvial coastal delta plain
          r = 0.72;
          g = 0.66;
          b = 0.46;
        }
      } else if (x < 0.35) {
        // Sunlit Continental Shelf (Sandy limestone & seagrass tint)
        r = 0.72;
        g = 0.68;
        b = 0.52;
      } else if (x < 1.2) {
        // Bathyal Continental Slope
        r = 0.31;
        g = 0.36;
        b = 0.44;
      } else if (x < 1.84) {
        // Mid-Ocean Volcanic Basalt Ridge
        const riftGlow = Math.exp(-Math.pow((x - 1.54) / 0.038, 2));
        r = 0.22 + riftGlow * 0.72;
        g = 0.23 + riftGlow * 0.25;
        b = 0.27;
      } else {
        // Dark Abyssal-Hadal Subduction Trench
        r = 0.1;
        g = 0.13;
        b = 0.2;
      }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // 2. Solid Front & Back Geological Cutaway Cross-Section Walls (from terrain down to BLOCK_BASE_Y)
  const { evapArcGeo, advectArcGeo } = useMemo(
    () => ({
      evapArcGeo: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.65, 0.72, 0.35),
          new THREE.Vector3(0.62, 1.35, 0.32),
          new THREE.Vector3(0.35, 1.82, 0.28),
        ]),
        24,
        0.018,
        8,
        false
      ),
      advectArcGeo: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.25, 1.88, 0.25),
          new THREE.Vector3(-0.75, 2.02, 0.22),
          new THREE.Vector3(-1.72, 1.84, 0.22),
        ]),
        24,
        0.018,
        8,
        false
      ),
    }),
    []
  );

  const { frontRockWallGeo, backRockWallGeo, frontWaterWallGeo, backWaterWallGeo } = useMemo(() => {
    const samples = 88;

    const buildProfileStrip = (
      zPos: number,
      xStart: number,
      xEnd: number,
      topFn: (x: number) => number,
      botFn: (x: number) => number,
      colorFn: (x: number, y: number, isTop: boolean) => [number, number, number],
      flipFacing: boolean
    ) => {
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = THREE.MathUtils.lerp(xStart, xEnd, u);
        const yTop = topFn(x);
        const yBot = Math.min(yTop, botFn(x));

        positions.push(x, yTop, zPos);
        const [rt, gt, bt] = colorFn(x, yTop, true);
        colors.push(rt, gt, bt);

        positions.push(x, yBot, zPos);
        const [rb, gb, bb] = colorFn(x, yBot, false);
        colors.push(rb, gb, bb);

        if (i < samples) {
          const a = i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          if (flipFacing) {
            indices.push(a, c, b, b, c, d);
          } else {
            indices.push(a, b, c, b, d, c);
          }
        }
      }

      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      return geom;
    };

    const rockColor = (x: number, _y: number, isTop: boolean): [number, number, number] => {
      if (isTop) {
        return x < -0.4 ? [0.36, 0.31, 0.25] : [0.22, 0.25, 0.31];
      }
      return [0.14, 0.15, 0.19];
    };

    const waterWallColor = (_x: number, y: number, isTop: boolean): [number, number, number] => {
      if (isTop) return [0.08, 0.65, 0.78];
      const depthNorm = THREE.MathUtils.clamp((SEA_LEVEL_Y - y) / 2.1, 0, 1);
      return [
        THREE.MathUtils.lerp(0.06, 0.01, depthNorm),
        THREE.MathUtils.lerp(0.55, 0.1, depthNorm),
        THREE.MathUtils.lerp(0.72, 0.28, depthNorm),
      ];
    };

    return {
      frontRockWallGeo: buildProfileStrip(
        Z_HALF,
        X_MIN,
        X_MAX,
        (x) => evaluateHydroTerrain(x, Z_HALF),
        () => BLOCK_BASE_Y,
        rockColor,
        false
      ),
      backRockWallGeo: buildProfileStrip(
        -Z_HALF,
        X_MIN,
        X_MAX,
        (x) => evaluateHydroTerrain(x, -Z_HALF),
        () => BLOCK_BASE_Y,
        rockColor,
        true
      ),
      frontWaterWallGeo: buildProfileStrip(
        Z_HALF - 0.004,
        -0.44,
        X_MAX,
        (x) => Math.max(SEA_LEVEL_Y, evaluateHydroTerrain(x, Z_HALF)),
        (x) => Math.min(SEA_LEVEL_Y, evaluateHydroTerrain(x, Z_HALF)),
        waterWallColor,
        false
      ),
      backWaterWallGeo: buildProfileStrip(
        -Z_HALF + 0.004,
        -0.44,
        X_MAX,
        (x) => Math.max(SEA_LEVEL_Y, evaluateHydroTerrain(x, -Z_HALF)),
        (x) => Math.min(SEA_LEVEL_Y, evaluateHydroTerrain(x, -Z_HALF)),
        waterWallColor,
        true
      ),
    };
  }, []);

  // 3. Winding Meandering 3D River Ribbon from Mountain Headwaters to Delta
  const riverTubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = THREE.MathUtils.lerp(-2.24, -0.4, t);
      const z = Math.sin(t * Math.PI * 1.65) * 0.52 + 0.36;
      const y = evaluateHydroTerrain(x, z) + 0.022;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 52, 0.052, 8, false);
  }, []);

  // 4. Top Wave-Animated Ocean Surface Geometry (x = -0.44 .. +2.50)
  const oceanTopGeo = useMemo(() => {
    const w = X_MAX - -0.44;
    const geom = new THREE.PlaneGeometry(w, Z_HALF * 2, 64, 36);
    geom.rotateX(-Math.PI / 2);
    geom.translate((-0.44 + X_MAX) / 2, SEA_LEVEL_Y, 0);
    return geom;
  }, []);

  // 5. Hydrological Cycle Particles: Evaporation, Mountain Rain, & Black Smoker Hydrothermal Plumes
  const evapData = useMemo(() => {
    const count = 64;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = (i * 0.618) % 1;
      positions[i * 3] = 0.05 + ((i * 29) % 100) * 0.021;
      positions[i * 3 + 1] = SEA_LEVEL_Y + seeds[i] * 1.18;
      positions[i * 3 + 2] = (((i * 43) % 100) / 100 - 0.5) * 1.9;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, seeds, count };
  }, []);

  const rainData = useMemo(() => {
    const count = 85;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = (i * 0.3819) % 1;
      positions[i * 3] = -2.28 + ((i * 31) % 100) * 0.0085;
      positions[i * 3 + 1] = 1.72 - seeds[i] * 0.62;
      positions[i * 3 + 2] = 0.15 + (((i * 57) % 100) / 100 - 0.5) * 1.2;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, seeds, count };
  }, []);

  const smokerData = useMemo(() => {
    const count = 52;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = i / count;
      positions[i * 3] = 0;
      positions[i * 3 + 1] = seeds[i] * 0.55;
      positions[i * 3 + 2] = 0;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, seeds, count };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    waterUniforms.uTime.value = animateCycle ? t : t * 0.15;

    if (!animateCycle) return;

    // Advection clouds gliding from ocean toward orographic mountain peak
    if (cloudAdvectionRef.current) {
      const drift = (t * 0.16) % 1;
      cloudAdvectionRef.current.position.x = THREE.MathUtils.lerp(1.25, -1.55, drift);
      cloudAdvectionRef.current.position.y = 1.82 + Math.sin(drift * Math.PI) * 0.08;
    }

    // Rising sea evaporation vapor
    if (evapPointsRef.current) {
      const posAttr = evapPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < evapData.count; i++) {
        const cycle = (evapData.seeds[i] + t * 0.28) % 1;
        const baseX = 0.05 + ((i * 29) % 100) * 0.021;
        posAttr.setX(i, baseX + Math.sin(t * 1.8 + i) * 0.045);
        posAttr.setY(i, SEA_LEVEL_Y + 0.04 + cycle * 1.15);
      }
      posAttr.needsUpdate = true;
    }

    // Falling mountain precipitation rain
    if (rainPointsRef.current) {
      const posAttr = rainPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < rainData.count; i++) {
        const cycle = (rainData.seeds[i] + t * 1.45) % 1;
        posAttr.setY(i, 1.76 - cycle * 0.65);
      }
      posAttr.needsUpdate = true;
    }

    // Rising warm mineral plume from Black Smoker Hydrothermal Vents
    if (smokerPointsRef.current) {
      const posAttr = smokerPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < smokerData.count; i++) {
        const cycle = (smokerData.seeds[i] + t * 0.48) % 1;
        const spread = 0.03 + cycle * 0.16;
        posAttr.setXYZ(
          i,
          Math.sin(i * 5.3 + t * 1.6) * spread,
          cycle * 0.56,
          Math.cos(i * 4.1 + t * 1.3) * spread
        );
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      {/* Sunlit Maritime & Underwater Observatory Lighting */}
      <ambientLight intensity={0.55} color="#e0f2fe" />
      <directionalLight position={[5.0, 7.5, 5.5]} intensity={2.15} color="#fffbeb" />
      <directionalLight position={[-5.0, 3.0, -3.0]} intensity={0.5} color="#2dd4bf" />

      {/* =====================================================================
          1. SOLID 3D GEOLOGICAL & SEAFLOOR BLOCK (Mountains -> Abyssal Trench)
          ===================================================================== */}
      <mesh geometry={topSurfaceGeo}>
        <meshStandardMaterial vertexColors roughness={0.85} metalness={0.05} />
      </mesh>

      <mesh geometry={frontRockWallGeo}>
        <meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} />
      </mesh>

      <mesh geometry={backRockWallGeo}>
        <meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} />
      </mesh>

      {/* Left Mountain Cutaway Wall (x = X_MIN) */}
      <mesh position={[X_MIN, -0.22, 0]}>
        <boxGeometry args={[0.02, 3.12, Z_HALF * 2]} />
        <meshStandardMaterial color="#3b332b" roughness={0.9} />
      </mesh>

      {/* Right Deep Ocean Cutaway Wall (x = X_MAX) */}
      <mesh position={[X_MAX, -1.35, 0]}>
        <boxGeometry args={[0.02, 0.86, Z_HALF * 2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>

      {/* Solid Base Floor */}
      <mesh position={[(X_MIN + X_MAX) / 2, BLOCK_BASE_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[X_MAX - X_MIN, Z_HALF * 2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* =====================================================================
          2. MEANDERING WATERSHED RIVER (DAS) & COASTAL ESTUARY DELTA
          ===================================================================== */}
      <mesh geometry={riverTubeGeo}>
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.35}
          roughness={0.18}
          metalness={0.2}
        />
      </mesh>

      {/* =====================================================================
          3. FRONT UNDERGROUND AQUIFER CROSS-SECTION (Freatik, Kedap Air, Artesis)
          ===================================================================== */}
      <group position={[0, 0, Z_HALF + 0.008]}>
        {/* Porous Topsoil & Alluvial Infiltration Horizon */}
        <mesh position={[-1.48, 0.52, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[1.82, 0.11, 0.014]} />
          <meshStandardMaterial color="#785c44" roughness={0.88} />
        </mesh>

        {/* Air Tanah Freatik (Shallow Unconfined Groundwater Table) */}
        <mesh position={[-1.46, 0.34, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[1.84, 0.12, 0.016]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.55}
            roughness={0.35}
          />
        </mesh>

        {/* Batuan Lempung Kedap Air (Impermeable Clay/Shale Aquiclude) */}
        <mesh position={[-1.46, 0.14, 0]} rotation={[0, 0, -0.15]}>
          <boxGeometry args={[1.88, 0.16, 0.016]} />
          <meshStandardMaterial color="#334155" roughness={0.92} />
        </mesh>

        {/* Akuifer Artesis Tertekan (Confined Pressurized Sandstone Aquifer at y ≈ -0.15) */}
        <mesh position={[-1.48, -0.12, 0]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[1.9, 0.22, 0.018]} />
          <meshStandardMaterial
            color="#06b6d4"
            emissive="#0891b2"
            emissiveIntensity={0.85}
            roughness={0.3}
          />
        </mesh>

        {/* Lower Impermeable Bedrock Basement Seal */}
        <mesh position={[-1.48, -0.36, 0]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[1.9, 0.14, 0.015]} />
          <meshStandardMaterial color="#1e293b" roughness={0.95} />
        </mesh>
      </group>

      {/* =====================================================================
          4. SEAFLOOR FEATURES: NERITIC CORAL REEFS & BLACK SMOKER VENTS
          ===================================================================== */}
      {/* Sunlit Neritic Coral Reef Accents (0 - 200 m) */}
      <group position={[-0.12, 0.44, 0.72]}>
        <mesh position={[0, 0, 0]}>
          <dodecahedronGeometry args={[0.065, 1]} />
          <meshStandardMaterial color="#f97316" roughness={0.7} />
        </mesh>
        <mesh position={[0.14, -0.02, -0.22]}>
          <dodecahedronGeometry args={[0.058, 1]} />
          <meshStandardMaterial color="#ec4899" roughness={0.7} />
        </mesh>
        <mesh position={[-0.11, 0.01, -0.38]}>
          <dodecahedronGeometry args={[0.062, 1]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.68} />
        </mesh>
        <mesh position={[0.09, -0.03, 0.24]}>
          <dodecahedronGeometry args={[0.052, 1]} />
          <meshStandardMaterial color="#eab308" roughness={0.7} />
        </mesh>
      </group>

      {/* Mid-Ocean Ridge Black Smoker Hydrothermal Vent Chimneys */}
      <group position={[1.55, -0.56, 0.68]}>
        <mesh position={[0, 0.08, 0]}>
          <coneGeometry args={[0.055, 0.22, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        <mesh position={[-0.12, 0.06, -0.18]}>
          <coneGeometry args={[0.045, 0.17, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh position={[0.11, 0.05, -0.32]}>
          <coneGeometry args={[0.042, 0.15, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Glowing Geothermally Heated Rift Vent Throat */}
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>
        {/* Rising Black Smoker Mineral Plume Particles */}
        <points ref={smokerPointsRef} geometry={smokerData.geom} position={[0, 0.19, 0]}>
          <pointsMaterial
            color="#475569"
            size={0.075}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </points>
      </group>

      {/* =====================================================================
          5. UPPER ATMOSPHERE HYDROLOGICAL CYCLE (Evaporation, Advection, Rain)
          ===================================================================== */}
      {/* Orographic Condensation Rain Cloud anchored over Mountain Peaks */}
      <group position={[-1.88, 1.86, 0.45]}>
        <mesh position={[0, 0, 0]}>
          <dodecahedronGeometry args={[0.24, 1]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} />
        </mesh>
        <mesh position={[0.22, -0.04, 0.05]}>
          <dodecahedronGeometry args={[0.19, 1]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
        </mesh>
        <mesh position={[-0.2, -0.03, -0.04]}>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#64748b" roughness={0.92} />
        </mesh>
        <mesh position={[0.04, 0.12, 0.02]}>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.88} />
        </mesh>
      </group>

      {/* Drifting Maritime Advection Cloud traveling from Sea to Mountain */}
      <group ref={cloudAdvectionRef} position={[0.6, 1.84, 0.15]}>
        <mesh position={[0, 0, 0]}>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[0.16, -0.03, 0.03]}>
          <dodecahedronGeometry args={[0.14, 1]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, -0.02, -0.02]}>
          <dodecahedronGeometry args={[0.14, 1]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
        </mesh>
      </group>

      {/* Rising Evaporation Water Vapor Particles over Ocean */}
      {animateCycle && (
        <>
          <points ref={evapPointsRef} geometry={evapData.geom}>
            <pointsMaterial
              color="#67e8f9"
              size={0.045}
              transparent
              opacity={0.58}
              depthWrite={false}
            />
          </points>

          {/* Falling Orographic Precipitation Rain Droplets onto Mountains */}
          <points ref={rainPointsRef} geometry={rainData.geom}>
            <pointsMaterial
              color="#7dd3fc"
              size={0.042}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </points>
        </>
      )}

      {/* =====================================================================
          6. TRANSPARENT GLSL WAVE & FRESNEL OCEAN BODY (Adjustable Opacity!)
          ===================================================================== */}
      {/* Animated Top Wave Surface */}
      <mesh geometry={oceanTopGeo} renderOrder={4}>
        <shaderMaterial
          vertexShader={WATER_VERTEX_SHADER}
          fragmentShader={WATER_FRAGMENT_SHADER}
          uniforms={waterUniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Matched Translucent Water Cutaway Side Walls */}
      <mesh geometry={frontWaterWallGeo} renderOrder={3}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={Math.min(0.76, waterOpacity * 0.68)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={backWaterWallGeo} renderOrder={3}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={Math.min(0.76, waterOpacity * 0.68)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Right Far Ocean End Water Face */}
      <mesh position={[X_MAX - 0.004, (SEA_LEVEL_Y + -0.95) / 2, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={3}>
        <planeGeometry args={[Z_HALF * 2, SEA_LEVEL_Y - -0.95]} />
        <meshBasicMaterial
          color="#075985"
          transparent
          opacity={Math.min(0.72, waterOpacity * 0.62)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* =====================================================================
          6B. HYDROLOGICAL CYCLE FLOW ARCS (Inspired by IWMI WASA Map)
          ===================================================================== */}
      {animateCycle && (
        <group>
          <mesh geometry={evapArcGeo}>
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.48} />
          </mesh>
          <mesh geometry={advectArcGeo}>
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.5} />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          7. SPATIAL 3D PINS LOCKED 1:1 TO HYDROSPHERE FEATURES
          ===================================================================== */}
      {layers.map((layer, index) => (
        <SpatialPin3D
          key={layer.id}
          layer={layer}
          index={index}
          isSelected={selectedLayerId === layer.id}
          showLabels={showLabels}
          onSelect={onSelectLayer}
          occlusionMode="front-block"
        />
      ))}
    </group>
  );
};
