
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import {
  getEmeraldObsidianFloorPBR,
  getSoftGlowTexture,
} from './EmeraldMaterials';

interface DustConfig {
  count?: number;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

const MAX_MOBILE_PARTICLES = 80;

export const AtmosphericEnvironment: React.FC<DustConfig> = ({
  count = 1350,
}) => {
  // Limit atmospheric particles on mobile.
  const particleCount = IS_MOBILE
    ? Math.min(count, MAX_MOBILE_PARTICLES)
    : count;

  const floorPBR = useMemo(
    () => getEmeraldObsidianFloorPBR(18, 84),
    []
  );

  const glowTex = useMemo(
    () => getSoftGlowTexture(),
    []
  );

  const dustRef = useRef<THREE.Points>(null);

  // Generate particle positions and animation properties once.
  const dustData = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const baseX = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 45.164) * 43758.5453;

      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const x = (r1 - 0.5) * 42;
      const y = 0.25 + r2 * 16.5;
      const z = 20 - r3 * 265;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      baseX[i] = x;
      speeds[i] = 0.15 + (i % 7) * 0.04;
      phases[i] = r1 * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();

    const positionAttribute = new THREE.BufferAttribute(
      positions,
      3
    );

    positionAttribute.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('position', positionAttribute);

    return {
      geometry,
      baseX,
      speeds,
      phases,
    };
  }, [particleCount]);

  // Eight original golden light shafts.
  const shafts = useMemo(
    () => [
      {
        pos: [0, 11, 2] as [number, number, number],
        rot: [0.12, 0, 0.1] as [number, number, number],
        radius: 5.5,
        height: 24,
        opacity: 0.085,
      },
      {
        pos: [-5, 11, -22] as [number, number, number],
        rot: [0.18, 0, -0.15] as [number, number, number],
        radius: 4.2,
        height: 24,
        opacity: 0.055,
      },
      {
        pos: [0, 12, -52] as [number, number, number],
        rot: [0.05, 0, 0.08] as [number, number, number],
        radius: 6.8,
        height: 26,
        opacity: 0.095,
      },
      {
        pos: [0, 14, -90] as [number, number, number],
        rot: [0, 0, 0] as [number, number, number],
        radius: 7.5,
        height: 28,
        opacity: 0.08,
      },
      {
        pos: [0, 14, -126] as [number, number, number],
        rot: [0.04, 0, -0.05] as [number, number, number],
        radius: 9.0,
        height: 28,
        opacity: 0.075,
      },
      {
        pos: [0, 16, -165] as [number, number, number],
        rot: [0, 0, 0] as [number, number, number],
        radius: 9.5,
        height: 32,
        opacity: 0.09,
      },
      {
        pos: [0, 13, -199] as [number, number, number],
        rot: [-0.08, 0, 0] as [number, number, number],
        radius: 6.5,
        height: 26,
        opacity: 0.085,
      },
      {
        pos: [0, 13, -227] as [number, number, number],
        rot: [0.1, 0, 0] as [number, number, number],
        radius: 8.2,
        height: 28,
        opacity: 0.11,
      },
    ],
    []
  );

  // Animate particles using the raw position buffer.
  useFrame(({ clock }, delta) => {
    if (!dustRef.current) return;

    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();

    const positionAttribute = dustRef.current.geometry
      .getAttribute('position') as THREE.BufferAttribute;

    const positions = positionAttribute.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      const index = i * 3;

      // Vertical floating movement.
      let y =
        positions[index + 1] +
        dustData.speeds[i] * dt * 0.48;

      // Reset particles after they reach the top.
      if (y > 17) {
        y = 0.3;
      }

      positions[index + 1] = y;

      // Subtle horizontal floating without cumulative drift.
      positions[index] =
        dustData.baseX[i] +
        Math.sin(time * 0.35 + dustData.phases[i]) * 0.12;
    }

    positionAttribute.needsUpdate = true;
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

      {/* Aged-Gold Floor Meridian */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.005, -112]}
      >
        <planeGeometry args={[0.14, 260]} />

        <meshStandardMaterial
          color="#c89d48"
          emissive="#8a6826"
          emissiveIntensity={0.45}
          roughness={0.35}
          metalness={0.85}
        />
      </mesh>

      {/* Eight Volumetric Amber-Gold Light Shafts */}
      {shafts.map((shaft, index) => (
        <mesh
          key={index}
          position={shaft.pos}
          rotation={shaft.rot}
        >
          <coneGeometry
            args={[
              shaft.radius,
              shaft.height,
              IS_MOBILE ? 8 : 12,
              1,
              true,
            ]}
          />

          <meshBasicMaterial
            color="#e7b15a"
            transparent
            opacity={shaft.opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Floating Golden Dust */}
      <points
        ref={dustRef}
        geometry={dustData.geometry}
      >
        <pointsMaterial
          map={glowTex}
          size={IS_MOBILE ? 0.14 : 0.18}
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
