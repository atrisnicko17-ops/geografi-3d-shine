import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GeosferSubLayer } from '../../types/geosfer';
import { SpatialPin3D } from './SpatialPin3D';
import { useEarthTextures } from './OverviewEarthScene';

export interface LitosferScene3DProps {
  layers: GeosferSubLayer[];
  selectedLayerId: string | null;
  showLabels: boolean;
  /** Interactive 0..1 slice/explode slider value controlled by the student */
  cutawayProgress: number;
  /** Sub-mode toggle: planetary cutaway vs tectonic block cross-section */
  subMode?: 'globe-cutaway' | 'terrain-tectonic';
  onSelectLayer: (layer: GeosferSubLayer) => void;
}

// Custom GLSL Convection Magma Shader for Upper/Lower Mantle Asthenosphere
const MANTLE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MANTLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3D(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Rising thermal convection plumes inside the asthenosphere
    vec3 flowPos = vLocalPos * 2.1 + vec3(sin(uTime * 0.18) * 0.3, -uTime * 0.26, cos(uTime * 0.15) * 0.25);
    float n1 = fbm(flowPos);
    float n2 = fbm(flowPos * 1.8 + vec3(n1 * 1.6));
    float plume = smoothstep(0.28, 0.82, n2);

    vec3 darkPeridotite = vec3(0.24, 0.06, 0.02);
    vec3 crimsonMantle = vec3(0.76, 0.18, 0.05);
    vec3 incandescentMagma = vec3(1.0, 0.52, 0.10);
    vec3 hotCoreGlow = vec3(1.0, 0.86, 0.42);

    vec3 col = mix(darkPeridotite, crimsonMantle, smoothstep(0.15, 0.52, n2));
    col = mix(col, incandescentMagma, plume);
    col = mix(col, hotCoreGlow, pow(plume, 3.2) * 0.75);

    // Subtle rim lighting for 3D depth
    float light = 0.68 + 0.32 * max(dot(vNormal, normalize(vec3(0.4, 0.7, 0.8))), 0.0);
    gl_FragColor = vec4(col * light, 1.0);
  }
`;

// Custom GLSL Swirling Molten Iron-Nickel Shader for Liquid Outer Core
const OUTER_CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    float angle = atan(vLocalPos.z, vLocalPos.x);
    float swirl = sin(angle * 5.0 + vLocalPos.y * 6.5 - uTime * 1.1) * 0.5 + 0.5;
    float eddy = sin(vLocalPos.x * 9.0 - vLocalPos.y * 7.0 + uTime * 0.85) * 0.5 + 0.5;
    float band = clamp(swirl * 0.62 + eddy * 0.38, 0.0, 1.0);

    vec3 deepAmber = vec3(0.58, 0.24, 0.03);
    vec3 moltenGold = vec3(0.96, 0.62, 0.08);
    vec3 brightDynamo = vec3(1.0, 0.90, 0.52);

    vec3 col = mix(deepAmber, moltenGold, smoothstep(0.18, 0.72, band));
    col = mix(col, brightDynamo, pow(band, 3.0) * 0.7);

    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 1.6);
    col += vec3(0.25, 0.14, 0.02) * fresnel;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function terrainNoise(x: number, z: number): number {
  return (
    Math.sin(x * 2.7 + z * 1.9) * 0.14 +
    Math.cos(x * 5.3 - z * 4.1) * 0.07 +
    Math.sin(x * 9.5 + z * 8.2) * 0.03
  );
}

export const LitosferScene3D: React.FC<LitosferScene3DProps> = ({
  layers,
  selectedLayerId,
  showLabels,
  cutawayProgress,
  subMode = 'globe-cutaway',
  onSelectLayer,
}) => {
  const earthTextures = useEarthTextures();

  // Animated parent group refs — each holds BOTH its 3D geology meshes AND its SpatialPin3D!
  const continentalGroupRef = useRef<THREE.Group>(null);
  const oceanicGroupRef = useRef<THREE.Group>(null);
  const volcanoGroupRef = useRef<THREE.Group>(null);
  const faultGroupRef = useRef<THREE.Group>(null);
  const mantleGroupRef = useRef<THREE.Group>(null);
  const outerCoreGroupRef = useRef<THREE.Group>(null);
  const innerCoreGroupRef = useRef<THREE.Group>(null);

  const smokeParticlesRef = useRef<THREE.Points>(null);
  const seismicRing1Ref = useRef<THREE.Mesh>(null);
  const seismicRing2Ref = useRef<THREE.Mesh>(null);
  const seismicRing3Ref = useRef<THREE.Mesh>(null);

  const smoothedCutawayRef = useRef(cutawayProgress);

  const mantleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  const outerCoreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // 1. Procedural 3D Displaced Continental Mountain Terrain (Granite Peaks + Highland Valleys)
  const softSmokeTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(226, 232, 240, 0.92)');
      grad.addColorStop(0.5, 'rgba(148, 163, 184, 0.42)');
      grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const continentalTopGeo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(2.35, 2.05, 44, 38);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i); // -1.175 .. +1.175
      const lz = pos.getZ(i); // -1.025 .. +1.025
      const wx = lx - 1.25;

      // Folded mountain range peaking on the continental interior
      const ridge1 = Math.exp(-Math.pow((wx + 1.85) / 0.55, 2)) * 0.44;
      const ridge2 = Math.exp(-Math.pow((wx + 1.15) / 0.48, 2)) * 0.28;
      const coastalSlope = wx > -0.35 ? -(wx + 0.35) * 0.45 : 0;
      const detail = terrainNoise(wx, lz);
      const h = Math.max(-0.08, ridge1 + ridge2 + coastalSlope + detail);

      pos.setY(i, h);

      // Realistic elevation coloring: lowland green -> alpine forest -> granite rock -> snow ridge
      let r = 0.18;
      let g = 0.46;
      let b = 0.22;

      if (h > 0.44) {
        r = 0.86;
        g = 0.88;
        b = 0.91;
      } else if (h > 0.26) {
        r = 0.46;
        g = 0.44;
        b = 0.42;
      } else if (h > 0.12) {
        r = 0.22;
        g = 0.38;
        b = 0.19;
      }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // 2. Procedural 3D Stratovolcano Cone (Cutaway on +Z front quadrant to reveal internal magma conduit!)
  const volcanoConeGeo = useMemo(() => {
    // Open theta arc (255 degrees) so the front cutaway exposes the glowing conduit pipe
    const geom = new THREE.CylinderGeometry(0.13, 0.62, 0.72, 40, 14, false, Math.PI * 0.24, Math.PI * 1.52);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i); // -0.36 .. +0.36
      const vz = pos.getZ(i);
      const angle = Math.atan2(vz, vx);
      const radius = Math.sqrt(vx * vx + vz * vz);

      if (radius > 0.05) {
        // Radial erosion gullies on the stratovolcano flanks
        const ribs = Math.sin(angle * 11) * 0.025 * (1 - (vy + 0.36) / 0.78);
        pos.setX(i, vx + Math.cos(angle) * ribs);
        pos.setZ(i, vz + Math.sin(angle) * ribs);
      }

      const normH = (vy + 0.36) / 0.72;
      if (normH > 0.82) {
        // Scorched volcanic ash & glowing sulfur rim
        colors[i * 3] = 0.34;
        colors[i * 3 + 1] = 0.27;
        colors[i * 3 + 2] = 0.25;
      } else if (normH > 0.35) {
        // Andesite-basalt grey-brown slopes
        colors[i * 3] = 0.38;
        colors[i * 3 + 1] = 0.35;
        colors[i * 3 + 2] = 0.33;
      } else {
        // Fertile volcanic foot-slopes
        colors[i * 3] = 0.24;
        colors[i * 3 + 1] = 0.42;
        colors[i * 3 + 2] = 0.21;
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Volcanic smoke & incandescent ash particles rising from the crater
  const smokeData = useMemo(() => {
    const count = 65;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = i / count;
      const t = seeds[i];
      positions[i * 3] = (Math.sin(i * 7.3) * 0.5) * t * 0.45;
      positions[i * 3 + 1] = t * 0.85;
      positions[i * 3 + 2] = (Math.cos(i * 5.1) * 0.5) * t * 0.45;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, seeds, count };
  }, []);

  // Bucket incoming curriculum layers by ID so each pin attaches right inside its moving 3D structural group
  const layerMap = useMemo(() => {
    const byKey: Record<string, GeosferSubLayer & { orderIndex: number }> = {};
    const extras: Array<GeosferSubLayer & { orderIndex: number }> = [];

    layers.forEach((layer, idx) => {
      const enriched = { ...layer, orderIndex: idx };
      if (
        layer.id === 'kerak-benua' ||
        layer.id === 'kerak-samudra' ||
        layer.id === 'gunung-api-vulkanisme' ||
        layer.id === 'tektonisme-seisme' ||
        layer.id === 'mantel-astenosfer' ||
        layer.id === 'inti-luar' ||
        layer.id === 'inti-dalam'
      ) {
        byKey[layer.id] = enriched;
      } else {
        extras.push(enriched);
      }
    });

    return { byKey, extras };
  }, [layers]);

  useFrame(({ clock }, delta) => {
    const elapsed = clock.getElapsedTime();
    mantleUniforms.uTime.value = elapsed;
    outerCoreUniforms.uTime.value = elapsed;

    // Smoothly damp cutaway slider transitions; pins move 1:1 because they live inside these groups!
    smoothedCutawayRef.current = THREE.MathUtils.lerp(
      smoothedCutawayRef.current,
      cutawayProgress,
      Math.min(1, delta * 7.5)
    );
    const t = smoothedCutawayRef.current;

    if (continentalGroupRef.current) {
      continentalGroupRef.current.position.set(-t * 0.36, t * 0.16, 0);
    }
    if (oceanicGroupRef.current) {
      oceanicGroupRef.current.position.set(t * 0.36, t * 0.08, 0);
    }
    if (volcanoGroupRef.current) {
      volcanoGroupRef.current.position.set(0, t * 0.24, t * 0.12);
    }
    if (faultGroupRef.current) {
      faultGroupRef.current.position.set(t * 0.08, t * 0.1, t * 0.2);
    }
    if (mantleGroupRef.current) {
      mantleGroupRef.current.position.set(0, 0, t * 0.12);
    }
    if (outerCoreGroupRef.current) {
      outerCoreGroupRef.current.position.set(-t * 0.22, -t * 0.14, t * 0.26);
    }
    if (innerCoreGroupRef.current) {
      innerCoreGroupRef.current.position.set(0, -t * 0.26, t * 0.44);
    }

    // Animate volcanic crater smoke plume
    if (smokeParticlesRef.current) {
      const posAttr = smokeParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < smokeData.count; i++) {
        const cycle = (smokeData.seeds[i] + elapsed * 0.28) % 1;
        const spread = 0.06 + cycle * 0.34;
        posAttr.setXYZ(
          i,
          Math.sin(i * 4.7 + elapsed * 0.9) * spread + cycle * 0.18,
          cycle * 0.88,
          Math.cos(i * 3.9 + elapsed * 0.7) * spread * 0.75
        );
      }
      posAttr.needsUpdate = true;
    }

    // Animate expanding seismic P & S wave rings from hypocenter
    const pulseRings = [seismicRing1Ref.current, seismicRing2Ref.current, seismicRing3Ref.current];
    pulseRings.forEach((ring, idx) => {
      if (!ring) return;
      const phase = (elapsed * 0.65 + idx * 0.33) % 1;
      const scale = 0.35 + phase * 2.1;
      ring.scale.setScalar(scale);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.68;
    });
  });

  const renderLayerPin = (id: string) => {
    const item = layerMap.byKey[id];
    if (!item) return null;
    return (
      <SpatialPin3D
        key={item.id}
        layer={item}
        index={item.orderIndex}
        isSelected={selectedLayerId === item.id}
        showLabels={showLabels}
        onSelect={onSelectLayer}
        occlusionMode="hemisphere"
      />
    );
  };

  return (
    <group position={[0, -0.15, 0]}>
      {/* Balanced Geological Observatory Illumination */}
      <ambientLight intensity={0.48} color="#cbd5e1" />
      <directionalLight position={[5.5, 7.0, 6.0]} intensity={2.1} color="#fff7ed" />
      <directionalLight position={[-5.0, 2.5, -3.5]} intensity={0.55} color="#38bdf8" />

      {/* =====================================================================
          1. KERAK BENUA (Continental Crust Sial 0-70 km + Granitic Fold Mountains)
          ===================================================================== */}
      <group ref={continentalGroupRef}>
        {/* Displaced Mountain Surface */}
        <mesh geometry={continentalTopGeo} position={[-1.25, 1.32, 0.12]}>
          <meshStandardMaterial vertexColors roughness={0.86} metalness={0.05} />
        </mesh>

        {/* Upper Granitic Sial Block */}
        <mesh position={[-1.25, 1.14, 0.12]}>
          <boxGeometry args={[2.35, 0.36, 2.05]} />
          <meshStandardMaterial color="#7c6f64" roughness={0.88} />
        </mesh>

        {/* Lower Metamorphic/Basaltic Continental Root */}
        <mesh position={[-1.25, 0.89, 0.12]}>
          <boxGeometry args={[2.35, 0.18, 2.05]} />
          <meshStandardMaterial color="#4b443f" roughness={0.9} />
        </mesh>

        {/* Front Exposed Sedimentary Strata Bands */}
        <mesh position={[-1.32, 1.21, 1.152]}>
          <boxGeometry args={[2.18, 0.08, 0.02]} />
          <meshStandardMaterial color="#a88b6d" roughness={0.85} />
        </mesh>
        <mesh position={[-1.32, 1.06, 1.152]}>
          <boxGeometry args={[2.18, 0.07, 0.02]} />
          <meshStandardMaterial color="#64584f" roughness={0.85} />
        </mesh>

        {renderLayerPin('kerak-benua')}
      </group>

      {/* =====================================================================
          2. KERAK SAMUDRA & SUBDUKSI (Oceanic Crust Sima 5-10 km + Diving Slab)
          ===================================================================== */}
      <group ref={oceanicGroupRef}>
        {/* Horizontal Dark Basalt Oceanic Plate */}
        <mesh position={[1.52, 0.96, 0.12]}>
          <boxGeometry args={[1.82, 0.18, 2.05]} />
          <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.18} />
        </mesh>

        {/* Seafloor Sediment Veneer */}
        <mesh position={[1.52, 1.06, 0.12]}>
          <boxGeometry args={[1.82, 0.04, 2.05]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>

        {/* Translucent Ocean Water Layer above Oceanic Crust & Subduction Trench */}
        <mesh position={[1.38, 1.18, 0.12]}>
          <boxGeometry args={[2.08, 0.2, 2.04]} />
          <meshPhysicalMaterial
            color="#0284c7"
            transparent
            opacity={0.58}
            roughness={0.15}
            metalness={0.08}
          />
        </mesh>

        {/* Subducting Oceanic Basalt Slab plunging ~33° beneath Continental Crust! */}
        <group position={[0.62, 0.93, 0.12]} rotation={[0, 0, 0.58]}>
          <mesh position={[-0.68, 0, 0]}>
            <boxGeometry args={[1.48, 0.16, 2.02]} />
            <meshStandardMaterial color="#172030" roughness={0.75} metalness={0.22} />
          </mesh>
          {/* Partial melting dehydration glow on top of the diving slab */}
          <mesh position={[-0.82, 0.095, 0]}>
            <boxGeometry args={[0.92, 0.03, 2.03]} />
            <meshStandardMaterial
              color="#ea580c"
              emissive="#ea580c"
              emissiveIntensity={0.95}
              roughness={0.4}
            />
          </mesh>
        </group>

        {renderLayerPin('kerak-samudra')}
      </group>

      {/* =====================================================================
          3. STRATOVOLCANO, PIPA KEPUNDAN & DAPUR MAGMA (Vulkanisme)
          ===================================================================== */}
      <group ref={volcanoGroupRef}>
        {/* Cutaway 3D Volcanic Cone */}
        <mesh geometry={volcanoConeGeo} position={[-0.6, 1.72, 0.56]}>
          <meshStandardMaterial vertexColors roughness={0.88} side={THREE.DoubleSide} />
        </mesh>

        {/* Incandescent Lava Crater Lake */}
        <mesh position={[-0.6, 2.06, 0.56]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.115, 24]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#f97316"
            emissiveIntensity={2.4}
          />
        </mesh>

        {/* Central Magma Conduit Pipe (Pipa Kepundan) */}
        <mesh position={[-0.6, 1.46, 0.58]}>
          <cylinderGeometry args={[0.045, 0.075, 1.22, 18]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#ea580c"
            emissiveIntensity={2.0}
            roughness={0.3}
          />
        </mesh>

        {/* Deep Bulbous Magma Chamber (Dapur Magma / Batolit) */}
        <mesh position={[-0.6, 0.78, 0.6]} scale={[1.35, 0.85, 1.05]}>
          <sphereGeometry args={[0.24, 24, 20]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ea580c"
            emissiveIntensity={1.9}
            roughness={0.32}
          />
        </mesh>

        {/* Intrusive Lateral Sill & Laccolith Branch */}
        <mesh position={[-0.96, 1.12, 0.62]} rotation={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.022, 0.032, 0.62, 12]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#dc2626"
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[-1.22, 1.18, 0.62]} scale={[1.6, 0.55, 1]}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#ea580c"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Crater Glow Light */}
        <pointLight position={[-0.6, 2.15, 0.62]} intensity={1.1} distance={2.2} color="#fb923c" />

        {/* Rising Volcanic Smoke & Ash Plume (Soft Billowing Sprite) */}
        <points ref={smokeParticlesRef} geometry={smokeData.geom} position={[-0.6, 2.08, 0.56]}>
          <pointsMaterial
            map={softSmokeTexture}
            color="#cbd5e1"
            size={0.34}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </points>

        {renderLayerPin('gunung-api-vulkanisme')}
      </group>

      {/* =====================================================================
          4. PATAHAN / SESAR, LIPATAN & HIPOSENTRUM GEMPA (Tektonisme & Seisme)
          ===================================================================== */}
      <group ref={faultGroupRef}>
        {/* Steep Tectonic Fault Plane (Bidang Sesar Subduksi) */}
        <mesh position={[0.42, 1.06, 1.14]} rotation={[0, 0, 0.62]}>
          <boxGeometry args={[1.18, 0.032, 0.06]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#d97706"
            emissiveIntensity={1.1}
          />
        </mesh>

        {/* Secondary Thrust Fault Line */}
        <mesh position={[0.14, 1.24, 1.14]} rotation={[0, 0, 0.85]}>
          <boxGeometry args={[0.65, 0.022, 0.05]} />
          <meshStandardMaterial color="#f59e0b" emissive="#b45309" emissiveIntensity={0.8} />
        </mesh>

        {/* Glowing Earthquake Hypocenter Core at [0.6, 1.15, 1.12] */}
        <group position={[0.55, 1.12, 1.13]}>
          <mesh>
            <sphereGeometry args={[0.065, 18, 18]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f59e0b"
              emissiveIntensity={2.4}
            />
          </mesh>

          {/* Animated Expanding 3D Seismic Wave Rings */}
          <mesh ref={seismicRing1Ref}>
            <ringGeometry args={[0.16, 0.19, 36]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={seismicRing2Ref}>
            <ringGeometry args={[0.16, 0.19, 36]} />
            <meshBasicMaterial
              color="#f97316"
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={seismicRing3Ref}>
            <ringGeometry args={[0.16, 0.19, 36]} />
            <meshBasicMaterial
              color="#ef4444"
              transparent
              opacity={0.4}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        {renderLayerPin('tektonisme-seisme')}
      </group>

      {/* =====================================================================
          5. MANTEL ATAS / ASTENOSFER (GLSL Convection Magma Shader 70-2.900 km)
          ===================================================================== */}
      <group ref={mantleGroupRef}>
        {/* Main Upper & Lower Mantle Cutaway Wedge Block */}
        <mesh position={[0, 0.16, 0.08]}>
          <cylinderGeometry args={[2.32, 1.56, 1.32, 48, 12, false, -Math.PI * 0.45, Math.PI * 1.9]} />
          <shaderMaterial
            vertexShader={MANTLE_VERTEX_SHADER}
            fragmentShader={MANTLE_FRAGMENT_SHADER}
            uniforms={mantleUniforms}
          />
        </mesh>

        {/* Front Cross-Section Mantle Convection Slab */}
        <mesh position={[0, 0.24, 1.08]}>
          <boxGeometry args={[3.85, 1.12, 0.12]} />
          <shaderMaterial
            vertexShader={MANTLE_VERTEX_SHADER}
            fragmentShader={MANTLE_FRAGMENT_SHADER}
            uniforms={mantleUniforms}
          />
        </mesh>

        {/* Convection Loop Torus Arcs on the Front Cutaway Face */}
        <mesh position={[-0.95, 0.34, 1.15]}>
          <torusGeometry args={[0.26, 0.018, 12, 32, Math.PI * 1.55]} />
          <meshBasicMaterial color="#fdba74" transparent opacity={0.72} />
        </mesh>
        <mesh position={[0.95, 0.34, 1.15]} rotation={[0, 0, Math.PI * 0.4]}>
          <torusGeometry args={[0.26, 0.018, 12, 32, Math.PI * 1.55]} />
          <meshBasicMaterial color="#fdba74" transparent opacity={0.72} />
        </mesh>

        {/* Outer Planetary Curvature Rind in 'globe-cutaway' sub-mode */}
        {subMode === 'globe-cutaway' && (
          <mesh position={[0, -0.22, -0.15]} rotation={[0, -2.3, 0]}>
            <sphereGeometry
              args={[2.46, 56, 48, Math.PI * 0.28, Math.PI * 1.44, Math.PI * 0.16, Math.PI * 0.74]}
            />
            <meshPhongMaterial
              map={earthTextures.dayMap}
              bumpMap={earthTextures.bumpMap}
              bumpScale={0.05}
              specularMap={earthTextures.specularMap}
              specular={new THREE.Color('#38bdf8')}
              shininess={22}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {renderLayerPin('mantel-astenosfer')}
      </group>

      {/* =====================================================================
          6. INTI LUAR CAIR (Liquid Outer Core 2.900-5.150 km — Swirling Gold-Amber)
          ===================================================================== */}
      <group ref={outerCoreGroupRef}>
        {/* Cutaway Spherical Shell exposing the Crystalline Inner Core inside */}
        <mesh position={[0, -0.92, 0.22]} rotation={[0, Math.PI * 0.32, 0]}>
          <sphereGeometry args={[1.04, 48, 36, 0, Math.PI * 1.48, 0.12, Math.PI * 0.88]} />
          <shaderMaterial
            vertexShader={MANTLE_VERTEX_SHADER}
            fragmentShader={OUTER_CORE_FRAGMENT_SHADER}
            uniforms={outerCoreUniforms}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Subtle Geodynamo Magnetic Field Flux Loops */}
        <mesh position={[0, -0.92, 0.22]} rotation={[0.2, 0.4, 0]}>
          <torusGeometry args={[1.22, 0.012, 10, 48]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.32} />
        </mesh>
        <mesh position={[0, -0.92, 0.22]} rotation={[-0.25, -0.5, Math.PI / 3]}>
          <torusGeometry args={[1.18, 0.012, 10, 48]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.28} />
        </mesh>

        {renderLayerPin('inti-luar')}
      </group>

      {/* =====================================================================
          7. INTI DALAM PADAT (Solid Fe-Ni Crystalline Inner Core 5.150-6.371 km)
          ===================================================================== */}
      <group ref={innerCoreGroupRef}>
        {/* Faceted Crystalline White-Gold Metallic Core */}
        <mesh position={[0, -1.16, 0.42]}>
          <icosahedronGeometry args={[0.48, 3]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#facc15"
            emissiveIntensity={1.65}
            roughness={0.18}
            metalness={0.82}
            flatShading
          />
        </mesh>

        {/* Soft Incandescent Core Radiance */}
        <mesh position={[0, -1.16, 0.42]}>
          <sphereGeometry args={[0.56, 24, 24]} />
          <meshBasicMaterial
            color="#fde047"
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>

        <pointLight position={[0, -1.16, 0.65]} intensity={1.8} distance={2.8} color="#fde047" />

        {renderLayerPin('inti-dalam')}
      </group>

      {/* Render any additional/custom Litosfer layers safely */}
      {layerMap.extras.map((item) => (
        <SpatialPin3D
          key={item.id}
          layer={item}
          index={item.orderIndex}
          isSelected={selectedLayerId === item.id}
          showLabels={showLabels}
          onSelect={onSelectLayer}
          occlusionMode="hemisphere"
        />
      ))}
    </group>
  );
};
