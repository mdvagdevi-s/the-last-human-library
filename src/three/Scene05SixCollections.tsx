
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

import {
  CollectionId,
  CollectionSpec,
  SIX_COLLECTIONS,
} from '../data/storyData';

import {
  getAntiqueParchmentTexture,
  getBlackenedBronzePBR,
  getGlowingSymbolTexture,
  getSoftGlowTexture,
} from './EmeraldMaterials';

interface Scene05Props {
  hoveredCollection: CollectionId | null;
  selectedCollection: CollectionId | null;
  onHoverCollection: (id: CollectionId | null) => void;
  onSelectCollection: (id: CollectionId) => void;
}

interface CollectionNodeProps {
  spec: CollectionSpec;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (id: CollectionId | null) => void;
  onSelect: (id: CollectionId) => void;
}

// Detect mobile once when this module is loaded.
const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

const PARTICLE_COUNT = IS_MOBILE ? 10 : 46;

const CollectionSculptureNode: React.FC<CollectionNodeProps> = ({
  spec,
  isHovered,
  isSelected,
  onHover,
  onSelect,
}) => {
  const rotorRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Shared visual textures for each sculpture.
  const pageTex0 = useMemo(
    () => getAntiqueParchmentTexture(0),
    []
  );

  const pageTex1 = useMemo(
    () => getAntiqueParchmentTexture(1),
    []
  );

  const bronzePBR = useMemo(
    () => getBlackenedBronzePBR(1, 1),
    []
  );

  const glowTex = useMemo(
    () => getSoftGlowTexture(),
    []
  );

  const litSymbols = useMemo(
    () =>
      getGlowingSymbolTexture(
        ['“', '”', '§', '❦', 'Α', 'Ω', '¶', '✦'],
        '#f2ca7d'
      ),
    []
  );

  const sciSymbols = useMemo(
    () =>
      getGlowingSymbolTexture(
        ['E=mc²', 'π', '∑', '∇×B', 'λ', '∞', 'Δt', 'ℏ'],
        '#f2b45c'
      ),
    []
  );

  const musSymbols = useMemo(
    () =>
      getGlowingSymbolTexture(
        ['𝄞', '♩', '♪', '♫', '♬', '♭', '♯', '𝄢'],
        '#f7d486'
      ),
    []
  );

  const culSymbols = useMemo(
    () =>
      getGlowingSymbolTexture(
        ['❖', '☸', '⌘', '❋', '❂', '⚜', '✧', '◈'],
        '#e2be74'
      ),
    []
  );

  // Create lightweight rising particle geometry.
  const particleGeom = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
      const radius = 0.65 + (i % 5) * 0.25;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = ((i * 0.37) % 2.4) - 1.1;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );

    return geometry;
  }, []);

  // Animate the sculptures without allocating new vectors every frame.
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const active = isHovered || isSelected;

    // Floating and scaling sculpture.
    if (rotorRef.current) {
      const targetScale = isSelected
        ? 1.32
        : isHovered
          ? 1.14
          : 1.0;

      const nextScale = THREE.MathUtils.lerp(
        rotorRef.current.scale.x,
        targetScale,
        Math.min(1, dt * 6)
      );

      rotorRef.current.scale.setScalar(nextScale);

      rotorRef.current.rotation.y +=
        dt * (isSelected ? 0.52 : isHovered ? 0.85 : 0.24);

      rotorRef.current.position.y =
        Math.sin(time * 1.4 + spec.position[0]) * 0.14;
    }

    // Dynamic lighting is used on desktop.
    if (lightRef.current) {
      const targetIntensity = isSelected
        ? 12
        : isHovered
          ? 9.5
          : 3.6;

      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        targetIntensity,
        Math.min(1, dt * 7)
      );
    }

    // Rising gold dust particles.
    if (particlesRef.current) {
      const positionAttribute = particlesRef.current.geometry
        .getAttribute('position') as THREE.BufferAttribute;

      const positions = positionAttribute.array as Float32Array;

      const speed = active ? 1.45 : 0.35;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const index = i * 3 + 1;

        let y =
          positions[index] +
          dt * speed * (0.4 + (i % 3) * 0.2);

        if (y > 1.65) {
          y = -1.1;
        }

        positions[index] = y;
      }

      positionAttribute.needsUpdate = true;
    }
  });

  // Render the original collection sculptures.
  const renderSculpture = () => {
    switch (spec.id) {
      case 'literature':
        return (
          <group>
            {/* Floating Ancient Open Manuscript */}
            <group rotation={[0.35, 0.2, 0.08]}>
              <mesh
                position={[-0.42, 0, 0]}
                rotation={[0, 0.28, 0]}
              >
                <boxGeometry args={[0.82, 0.06, 1.05]} />
                <meshStandardMaterial
                  color="#3b2616"
                  roughness={0.5}
                  metalness={0.4}
                />
              </mesh>

              <mesh
                position={[0.42, 0, 0]}
                rotation={[0, -0.28, 0]}
              >
                <boxGeometry args={[0.82, 0.06, 1.05]} />
                <meshStandardMaterial
                  color="#3b2616"
                  roughness={0.5}
                  metalness={0.4}
                />
              </mesh>

              <mesh
                position={[-0.4, 0.04, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.76, 0.98]} />
                <meshStandardMaterial
                  map={pageTex0}
                  emissive="#c89d48"
                  emissiveIntensity={0.35}
                />
              </mesh>

              <mesh
                position={[0.4, 0.04, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.76, 0.98]} />
                <meshStandardMaterial
                  map={pageTex1}
                  emissive="#c89d48"
                  emissiveIntensity={0.35}
                />
              </mesh>
            </group>

            {/* Orbiting Loose Pages */}
            {[0, 1, 2, 3].map((i) => {
              const angle = (i / 4) * Math.PI * 2;

              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(angle) * 1.15,
                    i % 2 === 0 ? 0.35 : -0.25,
                    Math.sin(angle) * 1.15,
                  ]}
                  rotation={[0.3, -angle, 0.2]}
                >
                  <planeGeometry args={[0.44, 0.58]} />
                  <meshStandardMaterial
                    map={pageTex0}
                    emissive="#e2be74"
                    emissiveIntensity={0.4}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              );
            })}

            <mesh rotation={[Math.PI / 2.2, 0, 0]}>
              <planeGeometry args={[2.8, 2.8]} />
              <meshBasicMaterial
                map={litSymbols}
                transparent
                opacity={0.75}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      case 'science':
        return (
          <group>
            {/* Astronomical Armillary Sphere */}
            <mesh>
              <sphereGeometry args={[0.28, 24, 24]} />
              <meshStandardMaterial
                color="#f5cf7f"
                emissive="#e29e3b"
                emissiveIntensity={1.5}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>

            {[0.68, 0.92, 1.16].map((radius, i) => (
              <mesh
                key={radius}
                rotation={[i * 0.65, i * 0.85, i * 0.4]}
              >
                <torusGeometry args={[radius, 0.032, 12, 48]} />
                <meshStandardMaterial
                  color="#c89d48"
                  emissive="#7d581c"
                  emissiveIntensity={0.45}
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
            ))}

            {/* Brass Astrolabe Planetoids */}
            <mesh position={[0.92, 0.2, 0]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial
                color="#1d5b44"
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>

            <mesh position={[-0.78, -0.35, 0.4]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#eadcc3"
                emissive="#d98c36"
                emissiveIntensity={0.7}
              />
            </mesh>

            <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
              <planeGeometry args={[2.9, 2.9]} />
              <meshBasicMaterial
                map={sciSymbols}
                transparent
                opacity={0.82}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      case 'history':
        return (
          <group>
            {/* Ancient Stone Tablet */}
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[1.55, 0.32, 1.35]} />
              <meshStandardMaterial
                color="#27322c"
                roughness={0.85}
                metalness={0.18}
              />
            </mesh>

            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[1.3, 0.14, 1.1]} />
              <meshStandardMaterial
                color="#3c2e1f"
                roughness={0.68}
                metalness={0.45}
              />
            </mesh>

            {/* Miniature Ruined Temple */}
            {[-0.42, -0.14, 0.14, 0.42].map((x, idx) => (
              <mesh
                key={idx}
                position={[
                  x,
                  idx === 2 ? 0.36 : 0.48,
                  -0.25,
                ]}
              >
                <cylinderGeometry
                  args={[0.06, 0.07, idx === 2 ? 0.56 : 0.8, 12]}
                />
                <meshStandardMaterial
                  color="#d8cbb0"
                  roughness={0.72}
                />
              </mesh>
            ))}

            <mesh position={[-0.12, 0.92, -0.25]}>
              <boxGeometry args={[0.85, 0.12, 0.24]} />
              <meshStandardMaterial
                color="#c8b796"
                roughness={0.75}
              />
            </mesh>

            {/* Carved Stele Backing Tablet */}
            <mesh
              position={[0, 0.55, 0.28]}
              rotation={[-0.08, 0, 0]}
            >
              <boxGeometry args={[0.88, 1.18, 0.12]} />
              <meshStandardMaterial
                map={bronzePBR.map}
                metalness={0.55}
                roughness={0.55}
              />
            </mesh>
          </group>
        );

      case 'art':
        return (
          <group>
            {/* Classical Bust Base */}
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.32, 0.42, 0.28, 20]} />
              <meshStandardMaterial
                map={bronzePBR.map}
                metalness={0.8}
                roughness={0.35}
              />
            </mesh>

            {/* Bust Torso */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.26, 0.18, 0.65, 20]} />
              <meshStandardMaterial
                color="#e6dac4"
                roughness={0.38}
                metalness={0.12}
              />
            </mesh>

            {/* Bust Head */}
            <mesh position={[0, 0.52, 0.02]}>
              <sphereGeometry args={[0.21, 24, 24]} />
              <meshStandardMaterial
                color="#efe4ce"
                roughness={0.34}
                metalness={0.1}
              />
            </mesh>

            {/* Illuminated Painting Fragments */}
            {[
              {
                pos: [-0.92, 0.25, 0.3],
                rot: [0.1, 0.5, -0.15],
                col: '#9e532b',
              },
              {
                pos: [0.95, 0.1, -0.2],
                rot: [-0.15, -0.6, 0.12],
                col: '#1c4d3b',
              },
              {
                pos: [0.1, 0.85, -0.68],
                rot: [0.3, 0.1, 0.08],
                col: '#c89d48',
              },
            ].map((fragment, idx) => (
              <group
                key={idx}
                position={fragment.pos as [number, number, number]}
                rotation={fragment.rot as [number, number, number]}
              >
                <mesh>
                  <boxGeometry args={[0.64, 0.82, 0.05]} />
                  <meshStandardMaterial
                    color="#c89d48"
                    metalness={0.85}
                    roughness={0.28}
                  />
                </mesh>

                <mesh position={[0, 0, 0.03]}>
                  <planeGeometry args={[0.52, 0.7]} />
                  <meshStandardMaterial
                    color={fragment.col}
                    emissive={fragment.col}
                    emissiveIntensity={0.45}
                  />
                </mesh>
              </group>
            ))}
          </group>
        );

      case 'music':
        return (
          <group>
            {/* Golden Classical Lyre */}
            <mesh position={[0, -0.45, 0]}>
              <sphereGeometry
                args={[
                  0.32,
                  20,
                  16,
                  0,
                  Math.PI * 2,
                  Math.PI * 0.3,
                  Math.PI * 0.7,
                ]}
              />
              <meshStandardMaterial
                color="#4e3018"
                metalness={0.45}
                roughness={0.4}
              />
            </mesh>

            {/* Curved Lyre Arms */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.36, 0.22, 0]}
                rotation={[0, 0, side * -0.18]}
              >
                <torusGeometry
                  args={[0.45, 0.045, 10, 28, Math.PI * 0.82]}
                />
                <meshStandardMaterial
                  color="#e2be74"
                  emissive="#8f6823"
                  emissiveIntensity={0.45}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            ))}

            {/* Crossbar */}
            <mesh
              position={[0, 0.72, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.04, 0.04, 1.05, 12]} />
              <meshStandardMaterial
                color="#c89d48"
                metalness={0.9}
                roughness={0.24}
              />
            </mesh>

            {/* Harmonic Strings */}
            {[-0.24, -0.12, 0, 0.12, 0.24].map((x) => (
              <mesh key={x} position={[x, 0.16, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 1.12, 6]} />
                <meshStandardMaterial
                  color="#fff1cc"
                  emissive="#f2b45c"
                  emissiveIntensity={1.6}
                />
              </mesh>
            ))}

            <mesh rotation={[Math.PI / 2.2, 0, 0]}>
              <planeGeometry args={[2.8, 2.8]} />
              <meshBasicMaterial
                map={musSymbols}
                transparent
                opacity={0.85}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      case 'cultural-traditions':
        return (
          <group>
            {/* Ceremonial Vessel */}
            <mesh position={[0, -0.15, 0]}>
              <latheGeometry
                args={[
                  [
                    new THREE.Vector2(0.01, -0.45),
                    new THREE.Vector2(0.24, -0.45),
                    new THREE.Vector2(0.42, -0.05),
                    new THREE.Vector2(0.22, 0.38),
                    new THREE.Vector2(0.30, 0.52),
                    new THREE.Vector2(0.26, 0.52),
                  ],
                  28,
                ]}
              />
              <meshStandardMaterial
                color="#3c2918"
                metalness={0.68}
                roughness={0.38}
              />
            </mesh>

            {/* Woven Pattern Band */}
            <mesh
              position={[0, -0.08, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[0.42, 0.04, 10, 36]} />
              <meshStandardMaterial
                color="#e2be74"
                emissive="#d98c36"
                emissiveIntensity={0.9}
              />
            </mesh>

            {/* Cultural Mandala Halos */}
            <mesh rotation={[0.4, 0.2, 0]}>
              <torusGeometry args={[0.92, 0.03, 10, 48]} />
              <meshStandardMaterial
                color="#1f6148"
                emissive="#1a5c44"
                emissiveIntensity={0.85}
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>

            <mesh rotation={[-0.45, 0.3, 0]}>
              <torusGeometry args={[1.18, 0.022, 10, 48]} />
              <meshStandardMaterial
                color="#e2be74"
                emissive="#c89d48"
                emissiveIntensity={0.7}
              />
            </mesh>

            <mesh rotation={[Math.PI / 2.2, 0, 0]}>
              <planeGeometry args={[3.0, 3.0]} />
              <meshBasicMaterial
                map={culSymbols}
                transparent
                opacity={0.82}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group
      position={spec.position}
      onPointerOver={(event) => {
        event.stopPropagation();
        onHover(spec.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(spec.id);
      }}
    >
      {/* Invisible hit area for collection selection */}
      <mesh visible={false}>
        <sphereGeometry args={[1.65, 12, 12]} />
        <meshBasicMaterial />
      </mesh>

      {/* Pedestal Base Ring */}
      <mesh
        position={[0, -spec.position[1] + 0.06, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[1.25, 0.035, 8, 42]} />
        <meshStandardMaterial
          color="#c89d48"
          emissive="#c89d48"
          emissiveIntensity={isHovered || isSelected ? 1.4 : 0.35}
        />
      </mesh>

      {/* Main Sculptural Object */}
      <group ref={rotorRef}>
        {renderSculpture()}
      </group>

      {/* Rising Gold Dust Particles */}
      <points ref={particlesRef} geometry={particleGeom}>
        <pointsMaterial
          map={glowTex}
          size={isHovered || isSelected ? 0.22 : 0.11}
          transparent
          opacity={isHovered || isSelected ? 0.95 : 0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color={spec.accentColor}
          sizeAttenuation
        />
      </points>

      {/* Dynamic Collection Lighting - Desktop Only */}
      {!IS_MOBILE && (
        <pointLight
          ref={lightRef}
          position={[0, 0.8, 0.9]}
          intensity={3.6}
          distance={11}
          decay={1.6}
          color={spec.accentColor}
        />
      )}

      {/* Collection Information on Hover */}
      {isHovered && !isSelected && (
        <Html
          position={[0, 1.95, 0]}
          center
          distanceFactor={16}
        >
          <div className="pointer-events-none w-64 rounded-md border border-[#C89D48]/60 bg-[#071A14]/94 px-4 py-3 text-center shadow-2xl backdrop-blur-md">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C89D48]">
              Collection {spec.number}
            </div>

            <div className="mt-0.5 font-monument text-base font-medium tracking-wider text-[#F7F1E5]">
              {spec.title}
            </div>

            <p className="mt-1.5 text-[11px] leading-relaxed text-[#EADCC3]/90">
              {spec.shortDesc}
            </p>

            <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#E2BE74]">
              Click to Enter Collection →
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export const Scene05SixCollections: React.FC<Scene05Props> = ({
  hoveredCollection,
  selectedCollection,
  onHoverCollection,
  onSelectCollection,
}) => {
  return (
    <group>
      {/* Grand Amphitheater Floor Dais */}
      <mesh position={[0, 0.01, -125.5]} receiveShadow>
        <cylinderGeometry args={[14.5, 15.5, 0.16, 64]} />
        <meshStandardMaterial
          color="#092118"
          roughness={0.44}
          metalness={0.35}
        />
      </mesh>

      {/* Golden Floor Ring */}
      <mesh
        position={[0, 0.1, -125.5]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[14.2, 0.07, 10, 72]} />
        <meshStandardMaterial
          color="#c89d48"
          emissive="#825d20"
          emissiveIntensity={0.45}
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>

      {/* All Six Collections */}
      {SIX_COLLECTIONS.map((spec) => (
        <CollectionSculptureNode
          key={spec.id}
          spec={spec}
          isHovered={hoveredCollection === spec.id}
          isSelected={selectedCollection === spec.id}
          onHover={onHoverCollection}
          onSelect={onSelectCollection}
        />
      ))}
    </group>
  );
};
