import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GeosferSubLayer } from '../../types/geosfer';
import { SpatialPin3D } from './SpatialPin3D';

export type AtmosferPhenomenaFilter = 'all' | 'weather' | 'ozone-meteor' | 'aurora-orbit';

export interface AtmosferScene3DProps {
  layers: GeosferSubLayer[];
  selectedLayerId: string | null;
  showLabels: boolean;
  phenomenaFilter?: AtmosferPhenomenaFilter;
  onSelectLayer: (layer: GeosferSubLayer) => void;
}

// Custom GLSL Vertical Atmospheric Density & Rayleigh Color Column
const SKY_COLUMN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_COLUMN_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    // Normalized height from y = -2.4 (0.0) to y = +3.2 (1.0)
    float h = clamp((vLocalPos.y + 2.4) / 5.6, 0.0, 1.0);

    vec3 tropoBlue = vec3(0.38, 0.74, 0.98);
    vec3 stratoCobalt = vec3(0.11, 0.36, 0.82);
    vec3 mesoIndigo = vec3(0.08, 0.19, 0.52);
    vec3 thermoNavy = vec3(0.05, 0.09, 0.24);
    vec3 exoBlack = vec3(0.01, 0.02, 0.06);

    vec3 col = mix(tropoBlue, stratoCobalt, smoothstep(0.0, 0.28, h));
    col = mix(col, mesoIndigo, smoothstep(0.26, 0.52, h));
    col = mix(col, thermoNavy, smoothstep(0.50, 0.78, h));
    col = mix(col, exoBlack, smoothstep(0.76, 1.0, h));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float edge = pow(1.0 - abs(dot(normalize(vWorldNormal), viewDir)), 1.7);
    float densityAlpha = mix(0.24, 0.05, pow(h, 0.8)) * (0.45 + edge * 0.85);

    gl_FragColor = vec4(col, densityAlpha);
  }
`;

// Custom GLSL Vertex + Fragment Shader for 3D Dancing Aurora Borealis / Australis Curtains
const AURORA_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Sinuous electromagnetic solar-wind curtain waves
    float wave1 = sin(pos.x * 2.4 + uTime * 1.15) * 0.22;
    float wave2 = cos(pos.x * 4.8 - uTime * 0.85 + pos.y * 1.6) * 0.11;
    pos.z += (wave1 + wave2) * (0.45 + uv.y * 0.75);
    pos.x += sin(uv.y * 3.1415 + uTime * 0.6) * 0.06;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    // Vertical magnetic field ray striations
    float rays = sin(vUv.x * 38.0 + sin(vUv.y * 6.0 + uTime * 1.5) * 2.5) * 0.5 + 0.5;
    float fineRays = sin(vUv.x * 82.0 - uTime * 2.2) * 0.5 + 0.5;
    float curtain = mix(0.38, 1.0, rays * 0.7 + fineRays * 0.3);

    // Lower oxygen green (557.7 nm) -> Upper nitrogen/oxygen violet-crimson
    vec3 emeraldGreen = vec3(0.08, 0.94, 0.58);
    vec3 electricCyan = vec3(0.18, 0.85, 0.92);
    vec3 violetUpper = vec3(0.70, 0.28, 0.96);

    vec3 col = mix(emeraldGreen, electricCyan, smoothstep(0.05, 0.35, vUv.y));
    col = mix(col, violetUpper, smoothstep(0.42, 0.88, vUv.y));

    // Smooth vertical & horizontal curtain fade
    float vertMask = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
    float horizMask = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));

    float alpha = curtain * vertMask * horizMask * 0.78;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface CloudClusterProps {
  position: [number, number, number];
  scale?: number;
  color?: string;
}

const FairWeatherCloud: React.FC<CloudClusterProps> = ({
  position,
  scale = 1,
  color = '#f1f5f9',
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0, 0]}>
      <dodecahedronGeometry args={[0.2, 1]} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
    <mesh position={[-0.17, -0.04, 0.04]}>
      <dodecahedronGeometry args={[0.15, 1]} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
    <mesh position={[0.18, -0.03, -0.03]}>
      <dodecahedronGeometry args={[0.16, 1]} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
    <mesh position={[0.06, 0.08, 0.08]}>
      <dodecahedronGeometry args={[0.14, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} />
    </mesh>
  </group>
);

export const AtmosferScene3D: React.FC<AtmosferScene3DProps> = ({
  layers,
  selectedLayerId,
  showLabels,
  phenomenaFilter = 'all',
  onSelectLayer,
}) => {
  const cloudsDriftRef = useRef<THREE.Group>(null);
  const rainPointsRef = useRef<THREE.Points>(null);
  const lightningLightRef = useRef<THREE.PointLight>(null);
  const lightningBoltRef = useRef<THREE.Mesh>(null);

  const jetPlaneRef = useRef<THREE.Group>(null);
  const weatherBalloonRef = useRef<THREE.Group>(null);

  const meteor1Ref = useRef<THREE.Group>(null);
  const meteor2Ref = useRef<THREE.Group>(null);
  const meteor3Ref = useRef<THREE.Group>(null);

  const radioPulseRef = useRef<THREE.Mesh>(null);
  const satelliteOrbitRef = useRef<THREE.Group>(null);

  const auroraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // Base Earth Terrain at y = -2.4 .. -1.85 (Coastal Sea, Green Plains, High Mountains)
  const baseTerrainGeo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(3.3, 2.3, 44, 32);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Left/center mountains, right coastal plain & sea bay
      const mtn1 = Math.exp(-Math.pow((x + 0.95) / 0.62, 2) - Math.pow((z + 0.25) / 0.75, 2)) * 0.56;
      const mtn2 = Math.exp(-Math.pow((x + 0.15) / 0.55, 2) - Math.pow((z - 0.35) / 0.65, 2)) * 0.36;
      const coast = x > 0.65 ? -(x - 0.65) * 0.18 : 0.05;
      const noise = Math.sin(x * 4.5 + z * 3.8) * 0.035 + Math.cos(x * 8.2 - z * 6.4) * 0.02;
      const h = mtn1 + mtn2 + coast + noise;

      pos.setY(i, Math.max(-0.04, h));

      let r = 0.16;
      let g = 0.48;
      let b = 0.24;

      if (x > 0.78 && h <= 0.02) {
        // Coastal Sea
        r = 0.05;
        g = 0.38;
        b = 0.64;
      } else if (x > 0.66 && h <= 0.05) {
        // Sandy Coastline
        r = 0.76;
        g = 0.69;
        b = 0.5;
      } else if (h > 0.44) {
        // Mountain Peak Snow/Granite
        r = 0.85;
        g = 0.88;
        b = 0.92;
      } else if (h > 0.26) {
        // Rocky Highland
        r = 0.42;
        g = 0.41;
        b = 0.39;
      }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Falling Rain Particles beneath Cumulonimbus Storm Cloud
  const rainData = useMemo(() => {
    const count = 110;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seeds[i] = (i * 0.6180339) % 1;
      positions[i * 3] = (Math.sin(i * 12.7) * 0.5) * 0.55;
      positions[i * 3 + 1] = -seeds[i] * 0.46;
      positions[i * 3 + 2] = (Math.cos(i * 9.3) * 0.5) * 0.48;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, seeds, count };
  }, []);

  // Starfield in the Upper Exosphere (>500 km)
  const exosphereStars = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 1.9 + ((i * 37) % 100) * 0.045;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 1.4 + ((i * 53) % 100) * 0.025;
      positions[i * 3 + 2] = Math.sin(a) * r - 0.6;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  // Ionosphere Radio Wave Reflection Curve (Ground -> Ionosphere y=1.65 -> Over-the-Horizon Receiver)
  const radioArcGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.15, -2.18, 0.45),
      new THREE.Vector3(0.0, 2.15, 0.55),
      new THREE.Vector3(1.18, -2.28, 0.45)
    );
    return new THREE.TubeGeometry(curve, 44, 0.012, 8, false);
  }, []);

  const radioCurve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-1.15, -2.18, 0.45),
        new THREE.Vector3(0.0, 2.15, 0.55),
        new THREE.Vector3(1.18, -2.28, 0.45)
      ),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    auroraUniforms.uTime.value = t;

    // 1. Fair-weather clouds gentle drift
    if (cloudsDriftRef.current) {
      cloudsDriftRef.current.position.x = Math.sin(t * 0.25) * 0.16;
    }

    // 2. Rain falling beneath Cumulonimbus + periodic lightning flash
    if (rainPointsRef.current) {
      const posAttr = rainPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < rainData.count; i++) {
        const yCycle = ((rainData.seeds[i] + t * 1.65) % 1) * 0.48;
        posAttr.setY(i, -yCycle);
      }
      posAttr.needsUpdate = true;
    }

    const flashPhase = (t * 0.42) % 1;
    const isFlashing =
      (flashPhase > 0.82 && flashPhase < 0.855) || (flashPhase > 0.88 && flashPhase < 0.905);
    if (lightningLightRef.current) {
      lightningLightRef.current.intensity = isFlashing ? 3.4 : 0;
    }
    if (lightningBoltRef.current) {
      lightningBoltRef.current.visible = isFlashing;
    }

    // 3. Stratosphere Jet Airliner cruising smoothly & Weather Balloon bobbing
    if (jetPlaneRef.current) {
      const jetProgress = ((t * 0.14) % 1) * 2 - 1; // -1 .. +1
      jetPlaneRef.current.position.x = jetProgress * 1.25;
      jetPlaneRef.current.position.y = -0.82 + Math.sin(t * 1.2) * 0.02;
    }
    if (weatherBalloonRef.current) {
      weatherBalloonRef.current.position.y = -0.34 + Math.sin(t * 0.9) * 0.045;
      weatherBalloonRef.current.rotation.z = Math.sin(t * 0.7) * 0.06;
    }

    // 4. Mesosphere Meteors streaking & completely ablating before reaching Stratosphere (y > 0.1)
    const animateMeteor = (
      ref: React.RefObject<THREE.Group | null>,
      offset: number,
      startX: number,
      startZ: number
    ) => {
      if (!ref.current) return;
      const cycle = (t * 0.52 + offset) % 1;
      if (cycle > 0.68) {
        ref.current.visible = false;
        return;
      }
      ref.current.visible = true;
      const p = cycle / 0.68; // 0 .. 1 during burn
      ref.current.position.set(
        startX - p * 1.25,
        1.04 - p * 0.82, // Stops and vaporizes at y = +0.22 (well above Stratosphere y = -0.05!)
        startZ + p * 0.28
      );
      const burnScale = p < 0.2 ? p * 5 : 1 - (p - 0.2) / 0.8;
      ref.current.scale.setScalar(Math.max(0.05, burnScale));
    };

    animateMeteor(meteor1Ref, 0.0, 0.95, 0.35);
    animateMeteor(meteor2Ref, 0.37, 0.25, -0.25);
    animateMeteor(meteor3Ref, 0.71, 1.28, -0.05);

    // 5. Ionosphere Radio Signal Packet bouncing off the ionized layer
    if (radioPulseRef.current) {
      const rp = (t * 0.38) % 1;
      const pt = radioCurve.getPoint(rp);
      radioPulseRef.current.position.copy(pt);
    }

    // 6. Exosphere Earth-Observation Satellite smooth orbit
    if (satelliteOrbitRef.current) {
      const angle = t * 0.32;
      satelliteOrbitRef.current.position.set(
        Math.cos(angle) * 0.95,
        2.86 + Math.sin(angle * 2) * 0.05,
        Math.sin(angle) * 0.58
      );
      satelliteOrbitRef.current.rotation.y = -angle + Math.PI / 2;
    }
  });

  const showWeather = phenomenaFilter === 'all' || phenomenaFilter === 'weather';
  const showOzoneMeteor = phenomenaFilter === 'all' || phenomenaFilter === 'ozone-meteor';
  const showAuroraOrbit = phenomenaFilter === 'all' || phenomenaFilter === 'aurora-orbit';

  return (
    <group position={[0, -0.25, 0]}>
      {/* Atmospheric Sunlight & Upper Sky Ambient */}
      <ambientLight intensity={0.52} color="#dbeafe" />
      <directionalLight position={[5.5, 6.5, 5.0]} intensity={2.1} color="#fffbeb" />
      <directionalLight position={[-4.5, 1.5, -3.5]} intensity={0.45} color="#38bdf8" />

      {/* Upper Space Stars */}
      <points geometry={exosphereStars}>
        <pointsMaterial
          color="#f8fafc"
          size={0.055}
          transparent
          opacity={0.82}
          depthWrite={false}
        />
      </points>

      {/* Translucent Vertical Atmospheric Rayleigh Column (y = -2.4 to +3.2) */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[3.32, 5.6, 2.32]} />
        <shaderMaterial
          vertexShader={SKY_COLUMN_VERTEX_SHADER}
          fragmentShader={SKY_COLUMN_FRAGMENT_SHADER}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle Stratum Pause Boundary Frames (Tropopause, Stratopause, Mesopause, Thermopause) */}
      {[-1.15, -0.05, 1.1, 2.35].map((yPos, idx) => (
        <mesh key={idx} position={[0, yPos, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.3, 2.3]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* =====================================================================
          BASE EARTH SURFACE & TROPOSFER (y = -2.4 to -1.15 | 0 - 12 km)
          ===================================================================== */}
      <group>
        {/* 3D Displaced Mountains, Coastline & Sea */}
        <mesh geometry={baseTerrainGeo} position={[0, -2.38, 0]}>
          <meshStandardMaterial vertexColors roughness={0.85} />
        </mesh>

        {/* Solid Earth Crust Base Slab */}
        <mesh position={[0, -2.48, 0]}>
          <boxGeometry args={[3.3, 0.2, 2.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>

        {showWeather && (
          <>
            {/* Fair-Weather Tropospheric Cloud Layer */}
            <group ref={cloudsDriftRef}>
              <FairWeatherCloud position={[-0.78, -1.78, 0.35]} scale={0.9} />
              <FairWeatherCloud position={[-0.08, -1.86, -0.28]} scale={0.78} />
              <FairWeatherCloud position={[-0.95, -1.62, -0.45]} scale={0.72} />
            </group>

            {/* Towering Cumulonimbus Storm Cloud with Anvil Top, Rain & Lightning */}
            <group position={[1.05, -1.58, 0.42]}>
              {/* Dark Moisture-Heavy Base */}
              <FairWeatherCloud position={[0, -0.34, 0]} scale={1.15} color="#64748b" />
              {/* Convective Cauliflower Tower */}
              <FairWeatherCloud position={[0.04, -0.08, 0.02]} scale={1.05} color="#cbd5e1" />
              <FairWeatherCloud position={[-0.03, 0.16, -0.02]} scale={1.0} color="#e2e8f0" />
              {/* Classic Flat Tropopause Anvil Top spreading horizontally */}
              <mesh position={[0.08, 0.38, 0]} scale={[1.85, 0.42, 1.35]}>
                <dodecahedronGeometry args={[0.26, 1]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.88} />
              </mesh>

              {/* Falling 3D Rain Streaks */}
              <points ref={rainPointsRef} geometry={rainData.geom} position={[0, -0.36, 0]}>
                <pointsMaterial
                  color="#7dd3fc"
                  size={0.042}
                  transparent
                  opacity={0.78}
                  depthWrite={false}
                />
              </points>

              {/* Internal Storm Lightning Flash & Bolt */}
              <pointLight
                ref={lightningLightRef}
                position={[0, -0.18, 0.15]}
                color="#bae6fd"
                intensity={0}
                distance={2.2}
              />
              <mesh ref={lightningBoltRef} position={[0.04, -0.56, 0.08]} rotation={[0, 0, 0.16]} visible={false}>
                <cylinderGeometry args={[0.014, 0.008, 0.44, 6]} />
                <meshBasicMaterial color="#e0f2fe" />
              </mesh>
            </group>
          </>
        )}
      </group>

      {/* =====================================================================
          STRATOSFER & LAPISAN OZON O₃ (y = -1.15 to -0.05 | 12 - 50 km)
          ===================================================================== */}
      {showOzoneMeteor && (
        <group>
          {/* Luminous Cyan-Aqua Ozone Shield Band (O₃ UV Filter) */}
          <mesh position={[0, -0.52, 0]}>
            <boxGeometry args={[3.28, 0.18, 2.28]} />
            <meshBasicMaterial
              color="#22d3ee"
              transparent
              opacity={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.26, 2.26]} />
            <meshBasicMaterial
              color="#67e8f9"
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* 3D Commercial Jet Airliner cruising calmly above Tropospheric turbulence */}
          <group ref={jetPlaneRef} position={[0, -0.82, 0.45]}>
            {/* Fuselage */}
            <mesh rotation={[0, 0, -Math.PI / 2]}>
              <capsuleGeometry args={[0.032, 0.24, 8, 14]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.25} />
            </mesh>
            {/* Swept Main Wings */}
            <mesh position={[-0.02, 0, 0]} rotation={[0, -0.25, 0]}>
              <boxGeometry args={[0.07, 0.008, 0.34]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.3} />
            </mesh>
            {/* Vertical Tail Stabilizer */}
            <mesh position={[-0.13, 0.045, 0]} rotation={[0, 0, 0.35]}>
              <boxGeometry args={[0.055, 0.07, 0.008]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
            {/* Subtle Jet Contrail */}
            <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.006, 0.028, 0.52, 8]} />
              <meshBasicMaterial color="#e0f2fe" transparent opacity={0.38} depthWrite={false} />
            </mesh>
          </group>

          {/* High-Altitude Stratospheric Radiosonde Weather Balloon */}
          <group ref={weatherBalloonRef} position={[-0.92, -0.34, 0.35]}>
            <mesh position={[0, 0.14, 0]} scale={[1, 1.18, 1]}>
              <sphereGeometry args={[0.105, 20, 20]} />
              <meshPhysicalMaterial
                color="#f0f9ff"
                transparent
                opacity={0.78}
                roughness={0.18}
              />
            </mesh>
            <mesh position={[0, 0.01, 0]}>
              <cylinderGeometry args={[0.003, 0.003, 0.12, 6]} />
              <meshBasicMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <boxGeometry args={[0.05, 0.045, 0.05]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.4} />
            </mesh>
          </group>
        </group>
      )}

      {/* =====================================================================
          MESOSFER — ABLASI METEOR (y = -0.05 to +1.10 | 50 - 85 km)
          ===================================================================== */}
      {showOzoneMeteor && (
        <group>
          {[meteor1Ref, meteor2Ref, meteor3Ref].map((mRef, idx) => (
            <group key={idx} ref={mRef} rotation={[0, 0, 0.96]}>
              {/* Incandescent Meteoroid Core */}
              <mesh>
                <dodecahedronGeometry args={[0.036, 0]} />
                <meshStandardMaterial
                  color="#fef08a"
                  emissive="#f97316"
                  emissiveIntensity={2.6}
                />
              </mesh>
              {/* Blazing Plasma Ablation Wake Trail */}
              <mesh position={[0, 0.24, 0]}>
                <coneGeometry args={[0.038, 0.48, 12]} />
                <meshBasicMaterial
                  color="#fb923c"
                  transparent
                  opacity={0.72}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 0.34, 0]}>
                <coneGeometry args={[0.022, 0.65, 10]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.45}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =====================================================================
          TERMOSFER / IONOSFER — AURORA GLSL & GELOMBANG RADIO (y = +1.10 to +2.35)
          ===================================================================== */}
      {showAuroraOrbit && (
        <group>
          {/* Primary Dancing 3D Aurora Curtain */}
          <mesh position={[-0.15, 1.72, 0.22]} rotation={[0, 0.18, 0]}>
            <planeGeometry args={[2.75, 0.98, 56, 20]} />
            <shaderMaterial
              vertexShader={AURORA_VERTEX_SHADER}
              fragmentShader={AURORA_FRAGMENT_SHADER}
              uniforms={auroraUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Secondary Upper Aurora Ribbon */}
          <mesh position={[0.25, 1.86, -0.32]} rotation={[0, -0.24, 0]}>
            <planeGeometry args={[2.45, 0.88, 48, 18]} />
            <shaderMaterial
              vertexShader={AURORA_VERTEX_SHADER}
              fragmentShader={AURORA_FRAGMENT_SHADER}
              uniforms={auroraUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Ionosphere Radio Reflection Path & Traveling Signal Pulse */}
          <mesh geometry={radioArcGeo}>
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} depthWrite={false} />
          </mesh>
          <mesh ref={radioPulseRef}>
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshBasicMaterial color="#7dd3fc" />
          </mesh>
        </group>
      )}

      {/* =====================================================================
          EKSOSFER — ORBIT SATELIT RUANG ANGKASA (y = +2.35 to +3.25 | >500 km)
          ===================================================================== */}
      {showAuroraOrbit && (
        <group>
          {/* Orbital Trajectory Ellipse */}
          <mesh position={[0, 2.86, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.61, 1]}>
            <ringGeometry args={[0.94, 0.958, 64]} />
            <meshBasicMaterial
              color="#60a5fa"
              transparent
              opacity={0.25}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Detailed 3D Orbiting Satellite with Gold Thermal Foil & Solar Panel Wings */}
          <group ref={satelliteOrbitRef} position={[0.9, 2.86, 0]}>
            {/* Gold MLI Thermal Foil Satellite Bus */}
            <mesh>
              <boxGeometry args={[0.16, 0.16, 0.2]} />
              <meshStandardMaterial color="#eab308" metalness={0.78} roughness={0.25} />
            </mesh>
            {/* Left & Right Photovoltaic Solar Panel Arrays */}
            <mesh position={[-0.36, 0, 0]}>
              <boxGeometry args={[0.48, 0.014, 0.18]} />
              <meshStandardMaterial
                color="#1d4ed8"
                emissive="#1e3a8a"
                emissiveIntensity={0.35}
                metalness={0.65}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0.36, 0, 0]}>
              <boxGeometry args={[0.48, 0.014, 0.18]} />
              <meshStandardMaterial
                color="#1d4ed8"
                emissive="#1e3a8a"
                emissiveIntensity={0.35}
                metalness={0.65}
                roughness={0.2}
              />
            </mesh>
            {/* Downward Earth-Pointing Parabolic Dish Antenna */}
            <mesh position={[0, -0.11, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.075, 0.05, 16, 1, true]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.3} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      )}

      {/* =====================================================================
          GARIS KÁRMÁN (100 km) & SKALA KETINGGIAN VERTIKAL (Inspired by Space-3D)
          ===================================================================== */}
      <group>
        {/* Subtle vertical altitude rail on left edge of column */}
        <mesh position={[-1.78, 0.42, 0.1]}>
          <cylinderGeometry args={[0.012, 0.012, 5.6, 8]} />
          <meshBasicMaterial color="#e7e2d8" transparent opacity={0.32} />
        </mesh>

        {/* Glowing amber Kármán Line boundary plane (100 km — batas antariksa FAI) */}
        <mesh position={[0, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.55, 1.61, 64]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.62}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Altitude tick rings matching key atmospheric boundaries */}
        {[
          { y: -1.42, color: '#38bdf8' }, // Tropopause 12 km
          { y: -0.05, color: '#0ea5e9' }, // Stratopause 50 km
          { y: 1.10, color: '#f59e0b' },  // Mesopause 85 km / Kármán 100 km
          { y: 2.35, color: '#10b981' },  // Termosfer / ISS ~408 km
        ].map((tick) => (
          <mesh key={tick.y} position={[-1.78, tick.y, 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
            <meshBasicMaterial color={tick.color} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      {/* =====================================================================
          SPATIAL 3D PINS LOCKED 1:1 TO ATMOSPHERIC COLUMN ANCHORS
          ===================================================================== */}
      {layers.map((layer, index) => (
        <SpatialPin3D
          key={layer.id}
          layer={layer}
          index={index}
          isSelected={selectedLayerId === layer.id}
          showLabels={showLabels}
          onSelect={onSelectLayer}
          occlusionMode="column"
        />
      ))}
    </group>
  );
};
