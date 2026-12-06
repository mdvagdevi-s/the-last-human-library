import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getAntiqueParchmentTexture, getBlackenedBronzePBR } from './EmeraldMaterials';

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

/**
 * Scene 03 — The Discovery of the Library (z ≈ -38 to -74)
 * Primary Hero Experience:
 * A gigantic open antique book suspended in a dark emerald sanctuary whose pages
 * lift and transform into a long golden pathway that the explorer walks across.
 */
export const Scene03DiscoveryBook: React.FC = () => {
  const bronzePBR = useMemo(() => getBlackenedBronzePBR(3, 3), []);
  const pageTex0 = useMemo(() => getAntiqueParchmentTexture(0), []);
  const pageTex1 = useMemo(() => getAntiqueParchmentTexture(1), []);
  const pageTex2 = useMemo(() => getAntiqueParchmentTexture(2), []);

  const liftingPagesRef = useRef<THREE.Group>(null);
  const heroManuscriptRef = useRef<THREE.Group>(null);

  // Build the golden page-pathway steps rising gently from the gigantic book toward Scene 04
  const pathwaySteps = useMemo(() => {
    const steps: Array<{ pos: [number, number, number]; rotX: number; width: number }> = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const z = -44.2 - u * 25.0; // spans z = -44.2 to -69.2
      const y = Math.sin(u * Math.PI) * 0.92;
      const rotX = -Math.cos(u * Math.PI) * 0.08;
      steps.push({ pos: [0, y, z], rotX, width: 2.6 + Math.sin(u * Math.PI) * 0.65 });
    }
    return steps;
  }, []);

  // Lifting floating pages rising off the Giant Book wings into the golden sky
  const soaringPages = useMemo(
    () => {
      const count = IS_MOBILE ? 12 : 24;
      return Array.from({ length: count }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const spread = 1.4 + (i % 6) * 0.95;
        return {
          x: side * spread,
          y: 1.5 + (i % 5) * 0.85,
          z: -45.5 - i * (IS_MOBILE ? 1.65 : 0.85),
          rx: -0.25 + (i % 3) * 0.18,
          rz: side * (0.28 + (i % 4) * 0.12),
          phase: i * 0.7,
        };
      });
    },
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (liftingPagesRef.current) {
      liftingPagesRef.current.children.forEach((child, i) => {
        const cfg = soaringPages[i];
        if (!cfg) return;
        child.position.y = cfg.y + Math.sin(t * 0.9 + cfg.phase) * 0.25;
        child.rotation.z = cfg.rz + Math.sin(t * 0.7 + cfg.phase) * 0.1;
      });
    }
    if (heroManuscriptRef.current) {
      heroManuscriptRef.current.position.y = 2.05 + Math.sin(t * 1.4) * 0.1;
      heroManuscriptRef.current.rotation.y = 0.55 + Math.sin(t * 0.5) * 0.15;
    }
  });

  return (
    <group>
      {/* Sunken Emerald & Gold Altar beneath the Giant Open Book */}
      <mesh position={[0, -0.01, -46]} receiveShadow>
        <cylinderGeometry args={[12.5, 13.5, 0.32, 48]} />
        <meshStandardMaterial color="#0b241a" roughness={0.48} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.18, -46]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11.6, 0.08, 10, 64]} />
        <meshStandardMaterial color="#c89d48" emissive="#7d5b1f" emissiveIntensity={0.45} metalness={0.88} roughness={0.25} />
      </mesh>

      {/* ===================================================================
          THE GIGANTIC OPEN ANTIQUE BOOK (14m wide!)
          =================================================================== */}
      <group position={[0, 0.42, -46.0]} rotation={[0.04, 0, 0]}>
        {/* Heavy Blackened-Bronze & Leather Spine */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[1.1, 0.42, 8.8]} />
          <meshStandardMaterial map={bronzePBR.map} metalness={0.72} roughness={0.42} />
        </mesh>

        {/* Left & Right Monumental Book Covers */}
        <mesh position={[-3.95, 0.48, 0]} rotation={[0, 0, -0.14]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.26, 8.8]} />
          <meshStandardMaterial color="#231910" metalness={0.48} roughness={0.55} />
        </mesh>
        <mesh position={[3.95, 0.48, 0]} rotation={[0, 0, 0.14]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.26, 8.8]} />
          <meshStandardMaterial color="#231910" metalness={0.48} roughness={0.55} />
        </mesh>

        {/* Gold Corner Filigree Trims on Covers */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 4.0, 0.62, 0]}
            rotation={[0, 0, side * 0.14]}
          >
            <boxGeometry args={[7.15, 0.06, 8.45]} />
            <meshStandardMaterial color="#c89d48" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}

        {/* Thick Stacked Parchment Page Blocks */}
        <mesh position={[-3.7, 0.92, 0]} rotation={[0, 0, -0.14]} receiveShadow>
          <boxGeometry args={[6.7, 0.68, 8.1]} />
          <meshStandardMaterial color="#d2be99" roughness={0.82} />
        </mesh>
        <mesh position={[3.7, 0.92, 0]} rotation={[0, 0, 0.14]} receiveShadow>
          <boxGeometry args={[6.7, 0.68, 8.1]} />
          <meshStandardMaterial color="#d2be99" roughness={0.82} />
        </mesh>

        {/* Illuminated Top Spread Pages */}
        <mesh position={[-3.68, 1.29, 0]} rotation={[-Math.PI / 2, -0.14, 0]}>
          <planeGeometry args={[6.5, 7.9]} />
          <meshStandardMaterial
            map={pageTex0}
            emissive="#c89d48"
            emissiveIntensity={0.24}
            roughness={0.72}
          />
        </mesh>
        <mesh position={[3.68, 1.29, 0]} rotation={[-Math.PI / 2, 0.14, 0]}>
          <planeGeometry args={[6.5, 7.9]} />
          <meshStandardMaterial
            map={pageTex1}
            emissive="#c89d48"
            emissiveIntensity={0.24}
            roughness={0.72}
          />
        </mesh>

        {/* Hero Lighting on the Open Book */}
        <pointLight position={[0, 5.2, 0]} intensity={16} distance={26} decay={1.6} color="#f0b65a" />
      </group>

      {/* ===================================================================
          GOLDEN BOOK-PAGE PATHWAY (Book pages transforming into a luminous walkway)
          =================================================================== */}
      <group>
        {pathwaySteps.map((step, idx) => (
          <group key={idx} position={step.pos} rotation={[step.rotX, 0, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[step.width, 0.08, 1.08]} />
              <meshStandardMaterial
                map={idx % 2 === 0 ? pageTex0 : pageTex2}
                color="#f3dfba"
                emissive="#c89d48"
                emissiveIntensity={0.34}
                roughness={0.52}
                metalness={0.18}
              />
            </mesh>
            {/* Glowing gold side rails on each page-step */}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (step.width * 0.5 + 0.03), 0.02, 0]}>
                <boxGeometry args={[0.05, 0.06, 1.08]} />
                <meshStandardMaterial
                  color="#e2be74"
                  emissive="#d98c36"
                  emissiveIntensity={0.85}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Soaring Pages Lifting from the Open Book */}
      <group ref={liftingPagesRef}>
        {soaringPages.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, p.z]} rotation={[p.rx, 0.25 * (i % 2 === 0 ? 1 : -1), p.rz]}>
            <planeGeometry args={[0.9, 1.18]} />
            <meshStandardMaterial
              map={i % 3 === 0 ? pageTex0 : i % 3 === 1 ? pageTex1 : pageTex2}
              emissive="#c89d48"
              emissiveIntensity={0.32}
              roughness={0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Glowing Manuscript hovering beside the pathway where the Explorer pauses & reaches */}
      <group ref={heroManuscriptRef} position={[-1.42, 2.05, -60.8]}>
        <mesh>
          <planeGeometry args={[0.72, 0.96]} />
          <meshStandardMaterial
            map={pageTex1}
            emissive="#f2b45c"
            emissiveIntensity={0.95}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[0.68, 0.015, 8, 40]} />
          <meshStandardMaterial color="#f2c46c" emissive="#e2a44d" emissiveIntensity={1.2} />
        </mesh>
        {!IS_MOBILE && (
          <pointLight intensity={3.8} distance={7} color="#f5c66e" />
        )}
      </group>
    </group>
  );
};
