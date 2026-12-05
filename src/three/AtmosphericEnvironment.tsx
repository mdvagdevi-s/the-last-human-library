import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getEmeraldObsidianFloorPBR, getSoftGlowTexture } from './EmeraldMaterials';

interface DustConfig {
  count: number;
}

/**
 * Continuous physical emerald-obsidian sanctuary floor, volumetric light shafts,
 * and floating golden dust motes spanning all 8 scenes.
 */
export const AtmosphericEnvironment: React.FC<DustConfig> = ({ count = 1350 }) => {
  const floorPBR = useMemo(() => getEmeraldObsidianFloorPBR(18, 84), []);
  const glowTex = useMemo(() => getSoftGlowTexture(), []);
  const dustRef = useRef<THREE.Points>(null);

  const dustData = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 45.164) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i * 3] = (r1 - 0.5) * 42;
      positions[i * 3 + 1] = 0.25 + r2 * 16.5;
      positions[i * 3 + 2] = 20 - r3 * 265;
      speeds[i] = 0.15 + (i % 7) * 0.04;
      phases[i] = r1 * Math.PI * 2;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geom, speeds, phases };
  }, [count]);

  const shafts = useMemo(
    () => [
      { pos: [0, 11, 2] as [number, number, number], rot: [0.12, 0, 0.1] as [number, number, number], r: 5.5, h: 24, opacity: 0.085 },
      { pos: [-5, 11, -22] as [number, number, number], rot: [0.18, 0, -0.15] as [number, number, number], r: 4.2, h: 24, opacity: 0.055 },
      { pos: [0, 12, -52] as [number, number, number], rot: [0.05, 0, 0.08] as [number, number, number], r: 6.8, h: 26, opacity: 0.095 },
      { pos: [0, 14, -90] as [number, number, number], rot: [0, 0, 0] as [number, number, number], r: 7.5, h: 28, opacity: 0.08 },
      { pos: [0, 14, -126] as [number, number, number], rot: [0.04, 0, -0.05] as [number, number, number], r: 9.0, h: 28, opacity: 0.075 },
      { pos: [0, 16, -165] as [number, number, number], rot: [0, 0, 0] as [number, number, number], r: 9.5, h: 32, opacity: 0.09 },
      { pos: [0, 13, -199] as [number, number, number], rot: [-0.08, 0, 0] as [number, number, number], r: 6.5, h: 26, opacity: 0.085 },
      { pos: [0, 13, -227] as [number, number, number], rot: [0.1, 0, 0] as [number, number, number], r: 8.2, h: 28, opacity: 0.11 },
    ],
    []
  );

  useFrame(({ clock }) => {
  const t = clock.getElapsedTime();

  if (!dustRef.current) return;

  const attr = dustRef.current.geometry.getAttribute(
    'position'
  ) as THREE.BufferAttribute;

  for (let i = 0; i < count; i++) {
    let y = attr.getY(i) + dustData.speeds[i] * 0.008;

    if (y > 17) y = 0.3;

    const x =
      attr.getX(i) +
      Math.sin(t * 0.35 + dustData.phases[i]) * 0.003;

    attr.setXY(i, x, y);
  }

  attr.needsUpdate = true;
});

  return (
    <group>
      {/* Continuous Emerald-Obsidian Sanctuary Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, -112]}
        receiveShadow
      >
        <planeGeometry args={[90, 290]} />
        <meshStandardMaterial
          map={floorPBR.map}
          bumpMap={floorPBR.bumpMap}
          bumpScale={0.03}
          roughnessMap={floorPBR.roughnessMap}
          roughness={0.42}
          metalness={0.28}
        />
      </mesh>

      {/* Subtle central aged-gold inlaid floor meridian leading toward the vault */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, -112]}>
        <planeGeometry args={[0.14, 260]} />
        <meshStandardMaterial
          color="#c89d48"
          emissive="#8a6826"
          emissiveIntensity={0.45}
          roughness={0.35}
          metalness={0.85}
        />
      </mesh>

      {/* Volumetric Amber/Gold Light Shafts */}
      {shafts.map((s, idx) => (
        <mesh key={idx} position={s.pos} rotation={s.rot}>
          <coneGeometry args={[s.r, s.h, 12, 1, true]} />
          <meshBasicMaterial
            color="#e7b15a"
            transparent
            opacity={s.opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Floating Dust Particles */}
      <points ref={dustRef} geometry={dustData.geom}>
        <pointsMaterial
          map={glowTex}
          size={0.18}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#f3c978"
          sizeAttenuation
        />
      </points>
    </group>
  );
};
