
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getBlackenedBronzePBR } from './EmeraldMaterials';

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

export const Scene04MissionAnd06Archive: React.FC = () => {
  const bronzePBR = useMemo(() => getBlackenedBronzePBR(2, 4), []);

  const missionBooksRef = useRef<THREE.InstancedMesh>(null);
  const beaconsRef = useRef<THREE.Group>(null);

  const missionBookCount = 720;

  // Populate Scene 04 archive shelving along the left and right colonnades.
  useLayoutEffect(() => {
    const mesh = missionBooksRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const palette = [
      '#7b5729',
      '#3f291a',
      '#1d4233',
      '#b88f46',
      '#5c3322',
      '#2d2118',
    ];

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

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, []);

  // Animate the three golden mission beacons.
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (beaconsRef.current) {
      beaconsRef.current.children.forEach((beacon, idx) => {
        beacon.rotation.y = t * (0.45 + idx * 0.12);
        beacon.position.y =
          3.2 + Math.sin(t * 1.3 + idx * 2.1) * 0.2;
      });
    }
  });

  return (
    <group>
      {/* SCENE 04 — OUR MISSION */}

      {/* Towering emerald-bronze fluted pillars */}
      {[-82, -90, -98].map((z) =>
        [-1, 1].map((side) => (
          <group
            key={`${z}-${side}`}
            position={[side * 6.5, 0, z]}
          >
            <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.6, 0.8, 1.6]} />
              <meshStandardMaterial
                map={bronzePBR.map}
                metalness={0.78}
                roughness={0.4}
              />
            </mesh>

            <mesh position={[0, 6.4, 0]} castShadow>
              <cylinderGeometry args={[0.48, 0.56, 11.4, 16]} />
              <meshStandardMaterial
                color="#122b22"
                metalness={0.45}
                roughness={0.5}
              />
            </mesh>

            <mesh position={[0, 12.2, 0]}>
              <boxGeometry args={[1.5, 0.5, 1.5]} />
              <meshStandardMaterial
                color="#c89d48"
                metalness={0.85}
                roughness={0.28}
              />
            </mesh>

            {/* Warm amber torch sconce (desktop) */}
            {!IS_MOBILE && (
              <pointLight
                position={[side * -0.9, 4.5, 0]}
                intensity={5}
                distance={14}
                decay={1.7}
                color="#e2a44d"
              />
            )}
          </group>
        ))
      )}

      {/* Backing archive shelf walls */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 8.45, 4.6, -91]}
          receiveShadow
        >
          <boxGeometry args={[0.45, 8.8, 28]} />
          <meshStandardMaterial
            color="#1b140d"
            metalness={0.5}
            roughness={0.62}
          />
        </mesh>
      ))}

      {/* Instanced preserved books */}
      <instancedMesh
        ref={missionBooksRef}
        args={[undefined, undefined, missionBookCount]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.6} metalness={0.2} />
      </instancedMesh>

      {/* Three golden mission principle beacons */}
      <group ref={beaconsRef}>
        {[
          [-3.6, 3.2, -85.5],
          [0.0, 3.2, -91.5],
          [3.6, 3.2, -97.5],
        ].map((pos, idx) => (
          <group
            key={idx}
            position={pos as [number, number, number]}
          >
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
              <meshStandardMaterial
                color="#c89d48"
                emissive="#c89d48"
                emissiveIntensity={0.6}
                metalness={0.92}
                roughness={0.2}
              />
            </mesh>

            {!IS_MOBILE && (
              <pointLight
                intensity={3.2}
                distance={8}
                color="#f2b45c"
              />
            )}
          </group>
        ))}
      </group>
    </group>
  );
};