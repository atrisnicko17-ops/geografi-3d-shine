import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { GeosferSubLayer } from '../../types/geosfer';

export interface SpatialPin3DProps {
  layer: GeosferSubLayer;
  index: number;
  isSelected: boolean;
  showLabels: boolean;
  onSelect: (layer: GeosferSubLayer) => void;
  /**
   * Optional override for local position inside a moving parent 3D group.
   * Defaults to `layer.anchor3D` so the pin is locked 1:1 to its 3D coordinate.
   */
  position?: [number, number, number];
  /**
   * Controls how camera-angle occlusion dims back-facing pins so labels stay neat and never pile up:
   * - 'hemisphere': dims when the anchor rotates behind the 3D object relative to the camera
   * - 'column': uses cylindrical outward normal around the Y axis (ideal for vertical atmosphere stack)
   * - 'front-block': dims only when viewed from behind the geological/oceanic block (-Z)
   */
  occlusionMode?: 'hemisphere' | 'column' | 'front-block';
}

export const SpatialPin3D: React.FC<SpatialPin3DProps> = ({
  layer,
  index,
  isSelected,
  showLabels,
  onSelect,
  position,
  occlusionMode = 'hemisphere',
}) => {
  const anchorPos = position ?? layer.anchor3D;
  const groupRef = useRef<THREE.Group>(null);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const htmlContainerRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const opacityRef = useRef(1);

  // Reusable math objects to avoid per-frame garbage collection
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const worldQuat = useMemo(() => new THREE.Quaternion(), []);
  const toCamera = useMemo(() => new THREE.Vector3(), []);
  const worldNormal = useMemo(() => new THREE.Vector3(), []);

  const localOutwardNormal = useMemo(() => {
    const [ax, ay, az] = anchorPos;
    if (occlusionMode === 'column') {
      const horiz = new THREE.Vector3(ax, 0.12, az);
      return horiz.lengthSq() > 0.001 ? horiz.normalize() : new THREE.Vector3(0, 0, 1);
    }
    if (occlusionMode === 'front-block') {
      return new THREE.Vector3(ax * 0.22, ay * 0.18, Math.max(az, 0.65)).normalize();
    }
    const radial = new THREE.Vector3(ax, ay * 0.65, Math.max(az, 0.35));
    return radial.lengthSq() > 0.001 ? radial.normalize() : new THREE.Vector3(0, 0, 1);
  }, [anchorPos, occlusionMode]);

  useFrame(({ camera, clock }) => {
    const group = groupRef.current;
    if (!group) return;

    // Gentle pulse on the 3D halo sphere
    if (pulseMeshRef.current) {
      const t = clock.getElapsedTime();
      const baseScale = isSelected ? 1.45 : isHovered ? 1.25 : 1.0;
      const pulse = baseScale + Math.sin(t * 3.2 + index * 0.9) * 0.14;
      pulseMeshRef.current.scale.setScalar(pulse);
    }

    // Compute camera-facing visibility in 3D world space
    group.getWorldPosition(worldPos);
    group.getWorldQuaternion(worldQuat);

    toCamera.copy(camera.position).sub(worldPos);
    const distance = toCamera.length();
    if (distance > 0.0001) {
      toCamera.divideScalar(distance);
    }

    worldNormal.copy(localOutwardNormal).applyQuaternion(worldQuat).normalize();
    const facingDot = worldNormal.dot(toCamera);

    // If the anchor is on the far/back side of the 3D model or occluded by viewing angle,
    // smoothly drop opacity to 0.15 and disable pointer events so labels never clutter the front view.
    const isOccluded = facingDot < -0.08;
    const distanceFade = distance > 11.5 ? Math.max(0.25, 1 - (distance - 11.5) * 0.2) : 1;
    const targetOpacity = isOccluded
      ? 0.15
      : facingDot < 0.14
        ? THREE.MathUtils.mapLinear(facingDot, -0.08, 0.14, 0.15, 1) * distanceFade
        : 1 * distanceFade;

    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, targetOpacity, 0.18);

    const htmlEl = htmlContainerRef.current;
    if (htmlEl) {
      const finalOpacity = isSelected && !isOccluded ? 1 : opacityRef.current;
      htmlEl.style.opacity = finalOpacity.toFixed(3);
      htmlEl.style.pointerEvents = isOccluded || !showLabels ? 'none' : 'auto';
    }
  });

  const handleSelect = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onSelect(layer);
  };

  return (
    <group ref={groupRef} position={anchorPos}>
      {/* Glowing 3D Anchor Core locked directly to the 3D feature */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(layer);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setIsHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setIsHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[isSelected ? 0.068 : 0.052, 20, 20]} />
        <meshStandardMaterial
          color={layer.accentColor}
          emissive={layer.accentColor}
          emissiveIntensity={isSelected ? 2.2 : isHovered ? 1.7 : 1.2}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Outer Pulsing 3D Halo */}
      <mesh ref={pulseMeshRef}>
        <sphereGeometry args={[0.092, 16, 16]} />
        <meshBasicMaterial
          color={layer.accentColor}
          transparent
          opacity={isSelected ? 0.34 : 0.18}
          depthWrite={false}
        />
      </mesh>

      {/* Short 3D Vertical Pointer Stem anchored at [0,0,0] */}
      {showLabels && (
        <mesh position={[0, 0.085, 0]}>
          <cylinderGeometry args={[0.007, 0.007, 0.17, 8]} />
          <meshBasicMaterial
            color={isSelected ? '#EEF5FA' : layer.accentColor}
            transparent
            opacity={isSelected ? 0.95 : 0.7}
          />
        </mesh>
      )}

      {/* HTML Chip locked at [0, 0, 0] inside the exact same 3D parent group */}
      {showLabels && (
        <Html position={[0, 0, 0]} center zIndexRange={[20, 0]}>
          <div
            ref={htmlContainerRef}
            style={{
              opacity: 1,
              transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="select-none"
          >
            {/* Offset upward from center (0,0) with a crisp connector line touching the 3D anchor dot */}
            <div className="flex flex-col items-center -translate-y-7">
              <button
                type="button"
                onClick={handleSelect}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                aria-label={`Pilih lapisan ${layer.name} (${layer.rangeLabel})`}
                aria-pressed={isSelected}
                style={{
                  borderColor: isSelected
                    ? layer.accentColor
                    : isHovered
                      ? `${layer.accentColor}AA`
                      : '#1D334A',
                  boxShadow: isSelected
                    ? `0 0 0 1px ${layer.accentColor}, 0 10px 24px -6px rgba(0, 0, 0, 0.78)`
                    : '0 6px 16px -4px rgba(0, 0, 0, 0.68)',
                }}
                className={`group flex items-center gap-2 rounded-full border px-2.5 py-1.5 min-h-[36px] sm:min-h-[38px] backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0E1A26]/95 text-[#EEF5FA]'
                    : 'bg-[#071018]/88 text-[#EEF5FA]/95 hover:bg-[#0E1A26]/95'
                }`}
              >
                {/* Step Number & Domain Color Badge */}
                <span
                  style={{
                    backgroundColor: isSelected ? layer.accentColor : `${layer.accentColor}26`,
                    color: isSelected ? '#071018' : layer.accentColor,
                    borderColor: `${layer.accentColor}66`,
                  }}
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold tracking-tight"
                >
                  {index + 1}
                </span>

                {/* Concise Layer Name */}
                <span className="text-xs font-semibold tracking-tight text-[#EEF5FA] max-w-[168px] truncate">
                  {layer.name}
                </span>

                {/* Range Badge shown on hover or active state to keep default layout uncluttered */}
                {(isSelected || isHovered) && layer.rangeLabel && (
                  <span
                    style={{
                      borderColor: `${layer.accentColor}55`,
                      color: '#9EB5C9',
                    }}
                    className="rounded-full border bg-[#132334]/90 px-2 py-0.5 text-[10px] font-medium"
                  >
                    {layer.rangeLabel}
                  </span>
                )}
              </button>

              {/* Short Neat Pointer Line down to the glowing 3D sphere */}
              <span
                style={{
                  background: `linear-gradient(to bottom, ${
                    isSelected ? layer.accentColor : '#9EB5C9'
                  }, transparent)`,
                }}
                className="block h-3.5 w-[1.5px] opacity-85"
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
