import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getAntiqueParchmentTexture,
  getBlackenedBronzePBR,
  getGlowingSymbolTexture,
} from './EmeraldMaterials';

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

/**
 * Scene 01 — The Last Survivor (z ≈ 0)
 * Enormous sculpted human silhouette whose hollow interior holds a multi-tiered
 * circular library filled with hundreds of instanced books and floating manuscripts.
 *
 * Scene 02 — The Fall of Human Knowledge (z ≈ -12 to -36)
 * Fragments of a forgotten civilization: shattered stone pillars, collapsed arches,
 * torn floating manuscripts, drifting pages, and fading inscribed glyphs.
 */
export const Scene01SurvivorAndFall: React.FC = () => {
  const bronzePBR = useMemo(() => getBlackenedBronzePBR(3, 3), []);
  const pageTex0 = useMemo(() => getAntiqueParchmentTexture(0), []);
  const pageTex1 = useMemo(() => getAntiqueParchmentTexture(1), []);
  const glyphTex = useMemo(
    () => getGlowingSymbolTexture(['Ω', 'Ψ', 'Σ', 'Δ', 'α', 'λ', '𐤀', '✶', '§', '∞'], '#e8b968'),
    []
  );

  const booksInstancedRef = useRef<THREE.InstancedMesh>(null);
  const tornPagesGroupRef = useRef<THREE.Group>(null);
  const reachBookRef = useRef<THREE.Group>(null);
  const glyphRingsRef = useRef<THREE.Group>(null);

  // Build curved book instances filling the circular library inside the Giant Human Silhouette
  const bookCount = 520;
  useLayoutEffect(() => {
    const mesh = booksInstancedRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#8f6a33', '#523421', '#224737', '#b9934c', '#693c28', '#3c2a1e'];

    let idx = 0;
    const tiers = [
      { y: 2.2, r: 3.1, count: 68 },
      { y: 3.35, r: 3.55, count: 78 },
      { y: 4.5, r: 3.85, count: 86 },
      { y: 5.65, r: 3.7, count: 82 },
      { y: 6.8, r: 3.25, count: 72 },
      { y: 7.95, r: 2.55, count: 58 },
      { y: 10.1, r: 1.55, count: 40 },
      { y: 11.1, r: 1.45, count: 36 },
    ];

    for (const tier of tiers) {
      for (let i = 0; i < tier.count && idx < bookCount; i++) {
        const angle = (i / tier.count) * Math.PI * 2;
        // Leave an open front viewing aperture so the camera sees right inside the library
        const normAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
        if (Math.abs(normAngle - Math.PI / 2) < 0.78) {
          continue;
        }
        const jitter = Math.sin(idx * 17.3) * 0.08;
        const x = Math.cos(angle) * (tier.r + jitter);
        const z = Math.sin(angle) * (tier.r + jitter);
        const h = 0.56 + (idx % 5) * 0.08;
        const t = 0.11 + (idx % 3) * 0.035;

        dummy.position.set(x, tier.y + h * 0.5, z);
        dummy.rotation.set(0, -angle + Math.PI / 2, (idx % 7 === 0 ? 0.07 : 0));
        dummy.scale.set(t, h, 0.36 + (idx % 4) * 0.04);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        color.set(palette[idx % palette.length]);
        mesh.setColorAt(idx, color);
        idx++;
      }
    }
    mesh.count = idx;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  // Precompute ruined pillars & floating torn pages for Scene 02
  const ruins = useMemo(
    () => [
      { pos: [-5.2, 0, -14.5] as [number, number, number], h: 5.4, tilt: 0.08 },
      { pos: [5.4, 0, -17.0] as [number, number, number], h: 4.1, tilt: -0.14 },
      { pos: [-6.1, 0, -22.5] as [number, number, number], h: 6.2, tilt: 0.04 },
      { pos: [4.9, 0, -25.0] as [number, number, number], h: 3.4, tilt: -0.22 },
      { pos: [-4.8, 0, -30.5] as [number, number, number], h: 4.8, tilt: 0.12 },
      { pos: [5.8, 0, -32.8] as [number, number, number], h: 5.7, tilt: -0.06 },
    ],
    []
  );

  const tornPages = useMemo(
    () => {
      const count = IS_MOBILE ? 16 : 34;
      return Array.from({ length: count }, (_, i) => ({
        x: Math.sin(i * 4.3) * 7.5,
        y: 1.0 + ((i * 1.7) % 6.2),
        z: -11.5 - i * (IS_MOBILE ? 1.45 : 0.72),
        rx: (i % 5) * 0.4,
        ry: (i % 7) * 0.6,
        speed: 0.35 + (i % 4) * 0.14,
      }));
    },
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (reachBookRef.current) {
      reachBookRef.current.position.y = 1.48 + Math.sin(t * 1.5) * 0.09;
      reachBookRef.current.rotation.y = Math.sin(t * 0.5) * 0.22 + 0.3;
    }
    if (tornPagesGroupRef.current) {
      tornPagesGroupRef.current.children.forEach((child, i) => {
        const cfg = tornPages[i];
        if (!cfg) return;
        child.position.y = cfg.y + Math.sin(t * cfg.speed + i) * 0.32;
        child.rotation.x = cfg.rx + Math.sin(t * 0.5 + i) * 0.28;
        child.rotation.z = Math.cos(t * 0.42 + i) * 0.25;
      });
    }
    if (glyphRingsRef.current) {
      glyphRingsRef.current.children.forEach((child, idx) => {
        child.rotation.z = t * (idx % 2 === 0 ? 0.08 : -0.06);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (mat) {
          mat.opacity = 0.28 + Math.sin(t * 1.1 + idx * 1.5) * 0.16;
        }
      });
    }
  });

  return (
    <group>
      {/* ===================================================================
          SCENE 01 — THE LAST SURVIVOR (Monumental Book-Filled Human Silhouette)
          =================================================================== */}
      <group position={[0, 0, 0]}>
        {/* Stepped Blackened Bronze Sanctuary Plinth */}
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[6.4, 7.1, 0.5, 48]} />
          <meshStandardMaterial
            map={bronzePBR.map}
            bumpMap={bronzePBR.bumpMap}
            roughnessMap={bronzePBR.roughnessMap}
            metalness={0.78}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 0.65, 0]} receiveShadow>
          <cylinderGeometry args={[5.1, 5.6, 0.35, 48]} />
          <meshStandardMaterial color="#10291f" metalness={0.4} roughness={0.55} />
        </mesh>

        {/* Warm interior core glow illuminating the library inside the silhouette */}
        <pointLight position={[0, 5.5, 0.2]} intensity={14} distance={22} decay={1.6} color="#e8ae52" />
        <pointLight position={[0, 10.6, 0.2]} intensity={8} distance={14} decay={1.7} color="#f5d18c" />

        {/* Monumental Sculpted Human Silhouette Ribs (Torso, Shoulders, Neck & Crown) */}
        {/* Outer Bronze Torso Shell (back & side contours framing the open front cavity) */}
        {[2.2, 3.35, 4.5, 5.65, 6.8, 7.95].map((y, idx) => {
          const rad = [3.4, 3.85, 4.15, 4.0, 3.55, 2.85][idx];
          return (
            <group key={y} position={[0, y, 0]}>
              {/* Circular Library Shelf Ring inside the silhouette */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[rad - 0.18, 0.11, 10, 48, Math.PI * 1.48]} />
                <meshStandardMaterial color="#3c2d1f" metalness={0.72} roughness={0.38} />
              </mesh>
              {/* Outer Silhouette Architectural Contour Ring */}
              <mesh rotation={[Math.PI / 2, 0, Math.PI * 0.74]}>
                <torusGeometry args={[rad + 0.18, 0.08, 8, 48, Math.PI * 1.52]} />
                <meshStandardMaterial color="#c89d48" emissive="#6d501d" emissiveIntensity={0.45} metalness={0.85} roughness={0.28} />
              </mesh>
            </group>
          );
        })}

        {/* Vertical Sweeping Human Shoulder-to-Waist Silhouette Curves (Left & Right) */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 3.8, 4.8, 0]} rotation={[0, 0, side * -0.14]} castShadow>
              <cylinderGeometry args={[0.24, 0.36, 8.2, 14]} />
              <meshStandardMaterial
                map={bronzePBR.map}
                metalness={0.8}
                roughness={0.38}
              />
            </mesh>
            {/* Sculpted Arm / Mantle Silhouette Arc */}
            <mesh position={[side * 4.55, 4.5, -0.3]} rotation={[0.05, 0, side * 0.16]} castShadow>
              <capsuleGeometry args={[0.32, 6.4, 8, 16]} />
              <meshStandardMaterial color="#19140e" metalness={0.75} roughness={0.42} />
            </mesh>
          </group>
        ))}

        {/* Neck & Monumental Human Head Silhouette enclosing Upper Mind-Library */}
        <mesh position={[0, 9.0, -0.2]}>
          <cylinderGeometry args={[1.25, 1.85, 1.3, 24, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
          <meshStandardMaterial color="#2a2016" metalness={0.78} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 11.1, -0.15]}>
          <sphereGeometry args={[2.15, 28, 24, Math.PI * 0.28, Math.PI * 1.44]} />
          <meshStandardMaterial
            map={bronzePBR.map}
            metalness={0.82}
            roughness={0.36}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Halo / Crown Ring around the Silhouette's Head */}
        <mesh position={[0, 11.2, -0.15]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[2.45, 0.05, 12, 64]} />
          <meshStandardMaterial color="#e2be74" emissive="#c89d48" emissiveIntensity={0.85} metalness={0.9} roughness={0.22} />
        </mesh>

        {/* Countless Instanced Books inside the Human Silhouette */}
        <instancedMesh ref={booksInstancedRef} args={[undefined, undefined, bookCount]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.58} metalness={0.18} />
        </instancedMesh>

        {/* Glowing Floating Book in front of Explorer (Explorer reaches toward it in Scene 01) */}
        <group ref={reachBookRef} position={[0.72, 1.48, 6.75]} rotation={[0.35, -0.4, 0.12]}>
          <mesh position={[-0.14, 0, 0]} rotation={[0, 0.3, 0]}>
            <boxGeometry args={[0.28, 0.03, 0.36]} />
            <meshStandardMaterial color="#3c2818" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0.14, 0, 0]} rotation={[0, -0.3, 0]}>
            <boxGeometry args={[0.28, 0.03, 0.36]} />
            <meshStandardMaterial color="#3c2818" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[-0.13, 0.02, 0]} rotation={[0, 0.3, 0]}>
            <planeGeometry args={[0.25, 0.33]} />
            <meshStandardMaterial map={pageTex0} emissive="#e5b762" emissiveIntensity={0.55} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.13, 0.02, 0]} rotation={[0, -0.3, 0]}>
            <planeGeometry args={[0.25, 0.33]} />
            <meshStandardMaterial map={pageTex1} emissive="#e5b762" emissiveIntensity={0.55} side={THREE.DoubleSide} />
          </mesh>
          {!IS_MOBILE && (
            <pointLight intensity={2.2} distance={4.5} color="#f2c46c" />
          )}
        </group>
      </group>

      {/* ===================================================================
          SCENE 02 — THE FALL OF HUMAN KNOWLEDGE (Ruins, Shattered Tomes, Fading Glyphs)
          =================================================================== */}
      <group>
        {/* Broken Weathered Stone Columns & Fallen Masonry */}
        {ruins.map((r, i) => (
          <group key={i} position={r.pos} rotation={[0, i * 0.7, r.tilt]}>
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.4, 0.7, 1.4]} />
              <meshStandardMaterial color="#1a2721" roughness={0.86} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.7 + r.h / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.48, r.h, 14]} />
              <meshStandardMaterial color="#233029" roughness={0.84} metalness={0.14} />
            </mesh>
            {/* Broken jagged drum resting beside column */}
            <mesh position={[i % 2 === 0 ? 1.35 : -1.35, 0.38, 0.8]} rotation={[1.2, 0.4, 0.5]} castShadow>
              <cylinderGeometry args={[0.4, 0.42, 0.95, 12]} />
              <meshStandardMaterial color="#1c2722" roughness={0.88} />
            </mesh>
          </group>
        ))}

        {/* Collapsed Stone Arch Fragment spanning overhead */}
        <mesh position={[0, 6.2, -23.5]} rotation={[0, 0, 0.09]}>
          <torusGeometry args={[6.0, 0.42, 8, 28, Math.PI * 0.72]} />
          <meshStandardMaterial color="#1e2a24" roughness={0.85} metalness={0.15} />
        </mesh>

        {/* Damaged / Charred Books scattered along the causeway edges */}
        {[-15.5, -19.0, -24.2, -28.8, -33.0].map((z, idx) => (
          <mesh
            key={z}
            position={[idx % 2 === 0 ? -1.85 : 1.9, 0.12, z]}
            rotation={[0.2, idx * 1.1, 0.15]}
          >
            <boxGeometry args={[0.55, 0.14, 0.42]} />
            <meshStandardMaterial color="#221710" roughness={0.9} />
          </mesh>
        ))}

        {/* Floating Torn Manuscript Pages */}
        <group ref={tornPagesGroupRef}>
          {tornPages.map((p, i) => (
            <mesh key={i} position={[p.x, p.y, p.z]} rotation={[p.rx, p.ry, 0]}>
              <planeGeometry args={[0.38, 0.5]} />
              <meshStandardMaterial
                map={i % 2 === 0 ? pageTex0 : pageTex1}
                emissive="#7e5a24"
                emissiveIntensity={0.22}
                roughness={0.78}
                side={THREE.DoubleSide}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
        </group>

        {/* Disappearing Historical Inscriptions (Glowing Fading Glyph Rings) */}
        <group ref={glyphRingsRef}>
          {[-16.5, -23.0, -29.5].map((z, idx) => (
            <mesh key={z} position={[idx % 2 === 0 ? -2.8 : 2.9, 2.8 + idx * 0.35, z]} rotation={[0, idx % 2 === 0 ? 0.35 : -0.35, 0]}>
              <planeGeometry args={[3.6, 3.6]} />
              <meshBasicMaterial
                map={glyphTex}
                transparent
                opacity={0.38}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
