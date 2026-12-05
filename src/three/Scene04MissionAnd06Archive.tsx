import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ARCHIVE_RELICS, ArchiveRelic } from '../data/storyData';
import { getAntiqueParchmentTexture, getBlackenedBronzePBR } from './EmeraldMaterials';

interface Scene04And06Props {
  selectedRelicId: string | null;
  onSelectRelic: (relic: ArchiveRelic) => void;
}

/**
 * Scene 04 — Our Mission (z ≈ -76 to -106)
 * Monumental archive chamber with towering pillars, tiered bookshelves,
 * and 3 golden astrolabe/obelisk beacons representing Preserve, Protect, Pass Forward.
 *
 * Scene 06 — Inside the Archive (z ≈ -148 to -184)
 * Massive circular underground library: curved instanced bookshelves across 3 tiers,
 * monumental pillars, suspended bridges, floating manuscripts, golden archive chambers,
 * central glowing knowledge vault spire, and 3 clickable Archive Relics.
 */
export const Scene04MissionAnd06Archive: React.FC<Scene04And06Props> = ({
  selectedRelicId,
  onSelectRelic,
}) => {
  const bronzePBR = useMemo(() => getBlackenedBronzePBR(2, 4), []);
  const pageTex = useMemo(() => getAntiqueParchmentTexture(0), []);
  const [hoveredRelic, setHoveredRelic] = useState<string | null>(null);

  const missionBooksRef = useRef<THREE.InstancedMesh>(null);
  const rotundaBooksRef = useRef<THREE.InstancedMesh>(null);
  const beaconsRef = useRef<THREE.Group>(null);
  const vaultCoreRef = useRef<THREE.Group>(null);
  const floatingMssRef = useRef<THREE.Group>(null);

  const missionBookCount = 720;
  const rotundaBookCount = 1600;

  // Populate Scene 04 linear archive shelving along left & right colonnades
  useLayoutEffect(() => {
    const mesh = missionBooksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#7b5729', '#3f291a', '#1d4233', '#b88f46', '#5c3322', '#2d2118'];

    let idx = 0;
    for (const side of [-1, 1]) {
      for (let shelf = 0; shelf < 6; shelf++) {
        const y = 0.9 + shelf * 1.15;
        for (let b = 0; b < 60 && idx < missionBookCount; b++) {
          const z = -78.5 - b * 0.42;
          const x = side * 8.15;
          const h = 0.54 + (idx % 4) * 0.08;
          dummy.position.set(x, y + h * 0.5, z);
          dummy.rotation.set(0, side * (Math.PI / 2), 0);
          dummy.scale.set(0.14 + (idx % 3) * 0.04, h, 0.34);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          color.set(palette[idx % palette.length]);
          mesh.setColorAt(idx, color);
          idx++;
        }
      }
    }
    mesh.count = idx;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  // Populate Scene 06 Massive Circular Underground Rotunda bookshelves (3 tiers, radius 20.5m)
  useLayoutEffect(() => {
    const mesh = rotundaBooksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#8f6930', '#4f321e', '#1a3e30', '#c89d48', '#683b26', '#2e2219'];

    let idx = 0;
    const centerZ = -165;
    const radius = 19.6;
    const tiers = [1.4, 2.75, 4.1, 5.9, 7.25, 8.6, 10.4, 11.75];

    for (const y of tiers) {
      const perTier = 190;
      for (let i = 0; i < perTier && idx < rotundaBookCount; i++) {
        const angle = (i / perTier) * Math.PI * 2;
        // Keep northern & southern bridge entry portals open
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle);
        if (Math.abs(cosA) < 0.24 && Math.abs(sinA) > 0.94) continue;

        const x = Math.cos(angle) * radius;
        const z = centerZ + Math.sin(angle) * radius;
        const h = 0.68 + (idx % 5) * 0.09;

        dummy.position.set(x, y + h * 0.5, z);
        dummy.rotation.set(0, -angle + Math.PI / 2, 0);
        dummy.scale.set(0.18 + (idx % 3) * 0.05, h, 0.42);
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

  const floatingMss = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        const rad = 7.5 + (i % 4) * 2.4;
        return {
          x: Math.cos(ang) * rad,
          y: 3.5 + (i % 5) * 1.4,
          z: -165 + Math.sin(ang) * rad,
          phase: i * 0.8,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (beaconsRef.current) {
      beaconsRef.current.children.forEach((b, idx) => {
        b.rotation.y = t * (0.45 + idx * 0.12);
        b.position.y = 3.2 + Math.sin(t * 1.3 + idx * 2.1) * 0.2;
      });
    }
    if (vaultCoreRef.current) {
      vaultCoreRef.current.rotation.y = t * 0.18;
      vaultCoreRef.current.children.forEach((ring, idx) => {
        if (idx > 0 && idx < 4) {
          ring.rotation.x = t * (0.28 + idx * 0.1);
          ring.rotation.z = t * (0.18 - idx * 0.08);
        }
      });
    }
    if (floatingMssRef.current) {
      floatingMssRef.current.children.forEach((m, i) => {
        const cfg = floatingMss[i];
        if (!cfg) return;
        m.position.y = cfg.y + Math.sin(t * 0.9 + cfg.phase) * 0.35;
        m.rotation.y = t * 0.25 + cfg.phase;
      });
    }
  });

  return (
    <group>
      {/* ===================================================================
          SCENE 04 — OUR MISSION (Monumental Archive Chamber)
          =================================================================== */}
      <group>
        {/* Towering Emerald-Bronze Fluted Pillars */}
        {[-82, -90, -98].map((z) =>
          [-1, 1].map((side) => (
            <group key={`${z}-${side}`} position={[side * 6.5, 0, z]}>
              <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.6, 0.8, 1.6]} />
                <meshStandardMaterial map={bronzePBR.map} metalness={0.78} roughness={0.4} />
              </mesh>
              <mesh position={[0, 6.4, 0]} castShadow>
                <cylinderGeometry args={[0.48, 0.56, 11.4, 16]} />
                <meshStandardMaterial color="#122b22" metalness={0.45} roughness={0.5} />
              </mesh>
              <mesh position={[0, 12.2, 0]}>
                <boxGeometry args={[1.5, 0.5, 1.5]} />
                <meshStandardMaterial color="#c89d48" metalness={0.85} roughness={0.28} />
              </mesh>
              {/* Warm amber torch sconce */}
              <pointLight position={[side * -0.9, 4.5, 0]} intensity={5} distance={14} decay={1.7} color="#e2a44d" />
            </group>
          ))
        )}

        {/* Backing Archive Shelf Walls */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 8.45, 4.6, -91]} receiveShadow>
            <boxGeometry args={[0.45, 8.8, 28]} />
            <meshStandardMaterial color="#1b140d" metalness={0.5} roughness={0.62} />
          </mesh>
        ))}

        {/* Instanced Preserved Books in Mission Hall */}
        <instancedMesh ref={missionBooksRef} args={[undefined, undefined, missionBookCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.6} metalness={0.2} />
        </instancedMesh>

        {/* Three Floating Golden Principle Beacons (01 Preserve, 02 Protect, 03 Pass Forward) */}
        <group ref={beaconsRef}>
          {[
            [-3.6, 3.2, -85.5],
            [0.0, 3.2, -91.5],
            [3.6, 3.2, -97.5],
          ].map((pos, idx) => (
            <group key={idx} position={pos as [number, number, number]}>
              <mesh>
                <octahedronGeometry args={[0.52, 0]} />
                <meshStandardMaterial
                  color="#e2be74"
                  emissive="#d98c36"
                  emissiveIntensity={1.15}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
              <mesh rotation={[Math.PI / 4, 0, 0]}>
                <torusGeometry args={[0.88, 0.025, 10, 42]} />
                <meshStandardMaterial color="#c89d48" emissive="#c89d48" emissiveIntensity={0.6} metalness={0.92} roughness={0.2} />
              </mesh>
              <pointLight intensity={3.2} distance={8} color="#f2b45c" />
            </group>
          ))}
        </group>
      </group>

      {/* ===================================================================
          SCENE 06 — INSIDE THE ARCHIVE (Massive Circular Underground Library)
          =================================================================== */}
      <group>
        {/* Circular Rotunda Outer Shell & Gold Balcony Rings */}
        {[0.8, 5.2, 9.6, 14.0].map((y, idx) => (
          <mesh key={idx} position={[0, y, -165]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[20.3, 0.24, 12, 72]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#c89d48' : '#2e2217'}
              emissive={idx % 2 === 0 ? '#6e4e18' : '#000000'}
              emissiveIntensity={0.35}
              metalness={0.85}
              roughness={0.32}
            />
          </mesh>
        ))}

        {/* Deep Rotunda Cylindrical Backing Wall */}
        <mesh position={[0, 8.0, -165]}>
          <cylinderGeometry args={[20.6, 20.6, 18.0, 64, 1, true]} />
          <meshStandardMaterial
            color="#071a14"
            roughness={0.78}
            metalness={0.2}
            side={THREE.BackSide}
          />
        </mesh>

        {/* 12 Monumental Fluted Pillars ringing the Circular Underground Archive */}
        {Array.from({ length: 12 }, (_, i) => {
          const ang = (i / 12) * Math.PI * 2 + Math.PI / 12;
          const r = 17.6;
          return (
            <group key={i} position={[Math.cos(ang) * r, 0, -165 + Math.sin(ang) * r]}>
              <mesh position={[0, 8.5, 0]} castShadow>
                <cylinderGeometry args={[0.55, 0.72, 17.0, 14]} />
                <meshStandardMaterial map={bronzePBR.map} metalness={0.76} roughness={0.42} />
              </mesh>
              <mesh position={[0, 15.2, 0]}>
                <torusGeometry args={[0.85, 0.08, 8, 24]} />
                <meshStandardMaterial color="#c89d48" emissive="#8f6823" emissiveIntensity={0.5} metalness={0.9} roughness={0.25} />
              </mesh>
            </group>
          );
        })}

        {/* Instanced Endless Curved Bookshelves inside the Rotunda */}
        <instancedMesh ref={rotundaBooksRef} args={[undefined, undefined, rotundaBookCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.56} metalness={0.18} />
        </instancedMesh>

        {/* Suspended Main Bridge & Cross-Bridges */}
        <group position={[0, 0.45, -165]}>
          {/* North-South Central Bridge */}
          <mesh receiveShadow>
            <boxGeometry args={[3.4, 0.28, 34]} />
            <meshStandardMaterial map={bronzePBR.map} metalness={0.7} roughness={0.44} />
          </mesh>
          {/* Gold bridge edge trims */}
          {[-1.72, 1.72].map((x) => (
            <mesh key={x} position={[x, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.22, 34]} />
              <meshStandardMaterial color="#c89d48" emissive="#7d581b" emissiveIntensity={0.45} metalness={0.9} roughness={0.22} />
            </mesh>
          ))}
          {/* East-West Cross Bridge */}
          <mesh position={[0, -0.05, 0]} receiveShadow>
            <boxGeometry args={[32, 0.24, 2.8]} />
            <meshStandardMaterial map={bronzePBR.map} metalness={0.7} roughness={0.44} />
          </mesh>
          {/* Upper Suspended Sky-Bridge */}
          <mesh position={[0, 6.8, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[34, 0.22, 1.8]} />
            <meshStandardMaterial color="#271d14" metalness={0.78} roughness={0.4} />
          </mesh>
        </group>

        {/* Central Glowing Knowledge Vault Spire */}
        <group ref={vaultCoreRef} position={[0, 4.8, -169.5]}>
          <mesh>
            <cylinderGeometry args={[0.85, 1.15, 5.2, 24]} />
            <meshStandardMaterial
              color="#f2c46c"
              emissive="#d98c36"
              emissiveIntensity={1.55}
              roughness={0.18}
              metalness={0.6}
              transparent
              opacity={0.86}
            />
          </mesh>
          {[1.9, 2.5, 3.1].map((rad, i) => (
            <mesh key={rad} rotation={[i * 0.7, i * 0.5, 0]}>
              <torusGeometry args={[rad, 0.045, 12, 56]} />
              <meshStandardMaterial color="#e2be74" emissive="#c89d48" emissiveIntensity={0.8} metalness={0.92} roughness={0.2} />
            </mesh>
          ))}
          <pointLight intensity={18} distance={34} decay={1.5} color="#f2b45c" />
        </group>

        {/* Floating Manuscripts Orbiting inside the Rotunda */}
        <group ref={floatingMssRef}>
          {floatingMss.map((m, i) => (
            <mesh key={i} position={[m.x, m.y, m.z]}>
              <planeGeometry args={[0.7, 0.95]} />
              <meshStandardMaterial
                map={pageTex}
                emissive="#c89d48"
                emissiveIntensity={0.42}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>

        {/* 3 Clickable Interactive Archive Relics on Pedestals */}
        {ARCHIVE_RELICS.map((relic) => {
          const isSelected = selectedRelicId === relic.id;
          const isHovered = hoveredRelic === relic.id;
          return (
            <group
              key={relic.id}
              position={relic.position}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredRelic(relic.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredRelic((prev) => (prev === relic.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectRelic(relic);
              }}
            >
              {/* Bronze Relic Pedestal */}
              <mesh position={[0, -0.45, 0]}>
                <cylinderGeometry args={[0.42, 0.56, 0.9, 16]} />
                <meshStandardMaterial color="#261d14" metalness={0.8} roughness={0.35} />
              </mesh>
              {/* Glowing Interactive Relic Crystal / Sphere */}
              <mesh position={[0, 0.35, 0]}>
                <icosahedronGeometry args={[0.38, 1]} />
                <meshStandardMaterial
                  color="#f7e2b3"
                  emissive="#e2a44d"
                  emissiveIntensity={isSelected || isHovered ? 2.2 : 1.0}
                  metalness={0.75}
                  roughness={0.18}
                />
              </mesh>
              <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.56, 0.02, 8, 32]} />
                <meshStandardMaterial color="#e2be74" emissive="#c89d48" emissiveIntensity={0.9} />
              </mesh>
              <pointLight
                position={[0, 0.5, 0]}
                intensity={isHovered || isSelected ? 6 : 2.5}
                distance={7}
                color="#f2b45c"
              />
              {isHovered && (
                <Html position={[0, 1.15, 0]} center distanceFactor={14}>
                  <div className="pointer-events-none whitespace-nowrap rounded border border-[#C89D48]/60 bg-[#071A14]/92 px-3 py-1.5 text-center shadow-xl backdrop-blur-md">
                    <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C89D48]">
                      Inspect Relic
                    </div>
                    <div className="font-display text-sm font-medium text-[#F7F1E5]">
                      {relic.title}
                    </div>
                  </div>
                </Html>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};
