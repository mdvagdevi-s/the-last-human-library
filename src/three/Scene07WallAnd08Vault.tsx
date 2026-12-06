import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getAntiqueParchmentTexture,
  getBlackenedBronzePBR,
  getGlowingSymbolTexture,
} from './EmeraldMaterials';

interface Scene07And08Props {
  activeFacetIndex: number;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

/**
 * Scene 06 — Why Knowledge Matters (z ≈ -146 to -165)
 * Explorer stands before a colossal curved glowing archive wall displaying
 * radiant parchment & etched bronze tablets cycling across eras of civilization,
 * parted at the center to reveal the distant golden Final Vault.
 *
 * Scene 07 — The Final Vault / Central Vault Doorway (z ≈ -170 to -194)
 * Explorer stands silhouetted before an enormous illuminated sanctuary vault doorway.
 */
export const Scene07WallAnd08Vault: React.FC<Scene07And08Props> = ({
  activeFacetIndex,
}) => {
  const bronzePBR = useMemo(() => getBlackenedBronzePBR(3, 3), []);
  const pageTex0 = useMemo(() => getAntiqueParchmentTexture(0), []);
  const pageTex1 = useMemo(() => getAntiqueParchmentTexture(1), []);
  const pageTex2 = useMemo(() => getAntiqueParchmentTexture(2), []);
  const wallGlyphs = useMemo(
    () => getGlowingSymbolTexture(['☉', '§', '∑', '◈', '𝄞', '☸', '∞', '✦'], '#f2c878'),
    []
  );

  const vaultRing1 = useRef<THREE.Mesh>(null);
  const vaultRing2 = useRef<THREE.Mesh>(null);
  const vaultPortalGlow = useRef<THREE.Mesh>(null);

  // 6 luminous vertical archival monolith panels arranged in a semi-circular wall
  // with a central ceremonial portal gap so the explorer & camera pass cleanly into the Final Vault
  const wallPanels = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 6; i++) {
      const sideGap = i < 3 ? -0.14 : 0.14;
      const angle = ((i - 2.5) / 5) * 1.12 + sideGap;
      const rad = 11.5;
      arr.push({
        index: i,
        x: Math.sin(angle) * rad,
        z: -164.0 + (1 - Math.cos(angle)) * rad,
        rotY: -angle,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (vaultRing1.current) vaultRing1.current.rotation.z = t * 0.08;
    if (vaultRing2.current) vaultRing2.current.rotation.z = -t * 0.11;
    if (vaultPortalGlow.current) {
      const mat = vaultPortalGlow.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.72 + Math.sin(t * 1.3) * 0.1;
    }
  });

  return (
    <group>
      {/* ===================================================================
          SCENE 06 — GIGANTIC GLOWING KNOWLEDGE WALL
          =================================================================== */}
      <group>
        {/* Left & Right Curved Blackened Bronze Backing Wings (parted at center portal) */}
        <mesh position={[0, 5.2, -152.2]} rotation={[0, Math.PI, 0]}>
          <cylinderGeometry args={[12.8, 12.8, 10.8, 24, 1, true, -0.84, 0.58]} />
          <meshStandardMaterial
            color="#0b1f17"
            metalness={0.55}
            roughness={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 5.2, -152.2]} rotation={[0, Math.PI, 0]}>
          <cylinderGeometry args={[12.8, 12.8, 10.8, 24, 1, true, 0.26, 0.58]} />
          <meshStandardMaterial
            color="#0b1f17"
            metalness={0.55}
            roughness={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Monumental Bronze Overhead Arch Lintel bridging the Knowledge Wall portal */}
        <mesh position={[0, 9.6, -163.9]}>
          <boxGeometry args={[6.4, 0.65, 0.85]} />
          <meshStandardMaterial
            map={bronzePBR.map}
            metalness={0.8}
            roughness={0.34}
          />
        </mesh>

        {/* Six Glowing Discipline Panels across the Archive Wall */}
        {wallPanels.map((p) => {
          const isActive = activeFacetIndex === p.index;
          const tex = p.index % 3 === 0 ? pageTex0 : p.index % 3 === 1 ? pageTex1 : pageTex2;
          return (
            <group key={p.index} position={[p.x, 4.6, p.z]} rotation={[0, p.rotY, 0]}>
              <mesh>
                <boxGeometry args={[2.55, 7.6, 0.22]} />
                <meshStandardMaterial
                  map={bronzePBR.map}
                  metalness={0.78}
                  roughness={0.36}
                />
              </mesh>
              <mesh position={[0, 0, 0.13]}>
                <planeGeometry args={[2.15, 7.0]} />
                <meshStandardMaterial
                  map={tex}
                  emissive={isActive ? '#f2b45c' : '#9c722f'}
                  emissiveIntensity={isActive ? 1.15 : 0.42}
                  roughness={0.45}
                />
              </mesh>
              <mesh position={[0, 0, 0.22]}>
                <planeGeometry args={[2.2, 2.2]} />
                <meshBasicMaterial
                  map={wallGlyphs}
                  transparent
                  opacity={isActive ? 0.85 : 0.28}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
              {isActive && (
                <pointLight position={[0, 0.5, 2.0]} intensity={8} distance={14} color="#f5c46b" />
              )}
            </group>
          );
        })}
      </group>

      {/* ===================================================================
          SCENE 07 — THE FINAL VAULT DOORWAY
          =================================================================== */}
      <group position={[0, 0, -189.0]}>
        {/* Stepped Ceremonial Threshold Dais */}
        <mesh position={[0, 0.2, 4.0]} receiveShadow>
          <boxGeometry args={[14, 0.4, 12]} />
          <meshStandardMaterial map={bronzePBR.map} metalness={0.74} roughness={0.42} />
        </mesh>

        {/* Enormous Concentric Vault Portal Frame */}
        <mesh position={[0, 6.2, 0]} castShadow>
          <torusGeometry args={[6.4, 0.72, 16, 64]} />
          <meshStandardMaterial
            map={bronzePBR.map}
            metalness={0.84}
            roughness={0.32}
          />
        </mesh>

        {/* Rotating Outer & Inner Aged-Gold Astrolabe Vault Rings */}
        <mesh ref={vaultRing1} position={[0, 6.2, 0.35]}>
          <torusGeometry args={[5.4, 0.14, 12, 64]} />
          <meshStandardMaterial
            color="#e2be74"
            emissive="#c89d48"
            emissiveIntensity={0.85}
            metalness={0.94}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={vaultRing2} position={[0, 6.2, 0.55]}>
          <torusGeometry args={[4.2, 0.09, 10, 64]} />
          <meshStandardMaterial
            color="#f5d18c"
            emissive="#d98c36"
            emissiveIntensity={0.95}
            metalness={0.92}
            roughness={0.2}
          />
        </mesh>

        {/* Radiant Sanctuary Interior Core */}
        <mesh ref={vaultPortalGlow} position={[0, 6.2, -0.35]}>
          <circleGeometry args={[5.8, 64]} />
          <meshBasicMaterial
            color="#f7cf86"
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Monumental Flanking Vault Pylons */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 7.6, 0, 0.4]}>
            <mesh position={[0, 6.8, 0]} castShadow>
              <boxGeometry args={[2.2, 13.6, 2.2]} />
              <meshStandardMaterial color="#0d231a" metalness={0.58} roughness={0.46} />
            </mesh>
            <mesh position={[side * -1.12, 6.8, 0.4]}>
              <boxGeometry args={[0.12, 12.2, 0.2]} />
              <meshStandardMaterial color="#e2be74" emissive="#c89d48" emissiveIntensity={0.75} />
            </mesh>
          </group>
        ))}

        {/* Powerful Warm Golden Vault Illumination */}
        <pointLight position={[0, 6.0, 2.8]} intensity={28} distance={42} decay={1.4} color="#f5c66e" />
        {!IS_MOBILE && (
          <pointLight position={[0, 3.2, 8.5]} intensity={10} distance={24} decay={1.6} color="#e29e3b" />
        )}
      </group>
    </group>
  );
};
