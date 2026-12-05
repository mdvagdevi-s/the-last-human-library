import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { getMarblePBR, getTravertinePBR, getWalnutTexture } from './ProceduralTextures';
import { ClassicalStoneColumn, SmoothRomanArch } from './RomanTempleGateway';

/**
 * Zone 2: Monumental Ancient Library Interior (x = 16 to x = 62, z = 1.5)
 * Enclosed by real dressed limestone walls & solid cliff foundation (no floating slabs),
 * with honed limestone-marble flooring, 1,400+ densely packed instanced leather books,
 * and warm interior sconce lighting transitioning smoothly from coastal daylight.
 */
export const AncientLibraryChamber: React.FC = () => {
  const marblePBR = useMemo(() => getMarblePBR(8, 4), []);
  const columnMarblePBR = useMemo(() => getMarblePBR(2, 2), []);
  const stonePBR = useMemo(() => getTravertinePBR(4, 2), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);

  const instancedBooksRef = useRef<THREE.InstancedMesh | null>(null);
  const bookCount = 1440;

  useEffect(() => {
    const mesh = instancedBooksRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    // Refined Mediterranean & antique leather book spine palette
    const palette = [
      '#34261e',
      '#4a3225',
      '#2c3324',
      '#656a50',
      '#183a4a',
      '#7a6544',
      '#52382b',
      '#88724d',
    ];

    let index = 0;
    const shelfXs = [20.5, 25.0, 29.5, 34.0, 38.5, 43.0, 47.5, 52.0];
    const zSides = [-6.8, 9.8];

    for (const sideZ of zSides) {
      for (const baseX of shelfXs) {
        for (let row = 0; row < 5; row++) {
          const shelfY = 0.85 + row * 1.42;
          for (let slot = 0; slot < 18; slot++) {
            if (index >= bookCount) break;
            // Tightly packed horizontal run across the 3.7m shelf bay
            const xJitter = (slot - 8.5) * 0.2;
            const hScale = 0.78 + ((index * 17) % 10) * 0.036;
            const dScale = 0.85 + ((index * 13) % 6) * 0.04;
            const tilt = index % 23 === 0 ? 0.09 : 0;

            dummy.position.set(
              baseX + xJitter,
              shelfY + 0.35 * hScale,
              sideZ + (sideZ < 1.5 ? 0.36 : -0.36)
            );
            dummy.rotation.set(0, sideZ < 1.5 ? 0 : Math.PI, tilt);
            dummy.scale.set(0.18, hScale, dScale);
            dummy.updateMatrix();
            mesh.setMatrixAt(index, dummy.matrix);

            color.set(palette[index % palette.length]);
            mesh.setColorAt(index, color);
            index++;
          }
        }
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  const bayXs = [21.0, 28.0, 35.0, 42.0, 49.0, 56.0];
  const shelfXs = [20.5, 25.0, 29.5, 34.0, 38.5, 43.0, 47.5, 52.0];

  return (
    <group>
      {/* Honed Limestone-Marble Floor + Solid Subterranean Stone Plinth (x = 16 to 62) */}
      <mesh position={[39, -0.35, 1.5]} receiveShadow>
        <boxGeometry args={[47, 0.7, 20.5]} />
        <meshStandardMaterial
          map={marblePBR.map}
          bumpMap={marblePBR.bumpMap}
          bumpScale={0.018}
          roughnessMap={marblePBR.roughnessMap}
          roughness={0.62}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[39, -3.8, 1.5]} receiveShadow>
        <boxGeometry args={[47, 6.4, 21.5]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.95} color="#8c826e" />
      </mesh>

      {/* Coffered Stone & Walnut Ceiling Vault (seals seamlessly up to x = 65) */}
      <mesh position={[40.5, 9.9, 1.5]} receiveShadow>
        <boxGeometry args={[50, 0.8, 21.5]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.9} color="#4d4134" />
      </mesh>

      {bayXs.map((xPos, i) => (
        <group key={`bay-${i}`}>
          {/* Transverse Ceiling Beam */}
          <mesh position={[xPos, 9.25, 1.5]} castShadow>
            <boxGeometry args={[0.85, 0.65, 19.6]} />
            <meshStandardMaterial map={walnutTex} roughness={0.78} color="#34261e" />
          </mesh>

          {/* Fluted Limestone-Marble Interior Columns */}
          <ClassicalStoneColumn
            position={[xPos, 0, -4.4]}
            height={7.8}
            radius={0.42}
            pbr={columnMarblePBR}
            color="#d8d0be"
          />
          <ClassicalStoneColumn
            position={[xPos, 0, 7.4]}
            height={7.8}
            radius={0.42}
            pbr={columnMarblePBR}
            color="#d8d0be"
          />

          {/* Smooth Transverse Roman Arch Framing the Nave */}
          {i % 2 === 0 && (
            <SmoothRomanArch
              position={[xPos, 3.0, 1.5]}
              rotationY={Math.PI / 2}
              span={10.8}
              columnHeight={0.6}
              depth={0.9}
              pbr={stonePBR}
              withColumns={false}
              color="#cfc6b3"
            />
          )}
        </group>
      ))}

      {/* Exterior & Interior Masonry Enclosure Walls (Seals cleanly up to x = 65) */}
      <mesh position={[40.5, 4.9, 11.2]} receiveShadow>
        <boxGeometry args={[50, 10.2, 1.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.92} color="#3c2f25" />
      </mesh>
      <mesh position={[40.5, 2.2, -8.2]} receiveShadow>
        <boxGeometry args={[50, 4.8, 1.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.92} color="#45372b" />
      </mesh>
      <mesh position={[40.5, 8.6, -8.2]} receiveShadow>
        <boxGeometry args={[50, 2.8, 1.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.92} color="#58493a" />
      </mesh>

      {/* Tall Deep-Walnut Bookshelf Bays + Rolled Parchment Scrolls */}
      {shelfXs.map((xPos, i) =>
        [-6.9, 9.9].map((zPos, j) => (
          <group key={`shelf-${i}-${j}`} position={[xPos, 0, zPos]}>
            <mesh position={[0, 4.3, zPos < 1.5 ? -0.46 : 0.46]} receiveShadow>
              <boxGeometry args={[3.95, 8.6, 0.16]} />
              <meshStandardMaterial map={walnutTex} roughness={0.78} />
            </mesh>
            {[0.8, 2.22, 3.64, 5.06, 6.48, 7.9].map((sy, k) => (
              <mesh key={k} position={[0, sy, 0]} castShadow receiveShadow>
                <boxGeometry args={[3.95, 0.13, 0.96]} />
                <meshStandardMaterial map={walnutTex} roughness={0.72} />
              </mesh>
            ))}
            <mesh
              position={[1.35, 2.42, zPos < 1.5 ? 0.15 : -0.15]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.09, 0.09, 0.68, 12]} />
              <meshStandardMaterial color="#e6dcc6" roughness={0.86} />
            </mesh>
          </group>
        ))
      )}

      {/* 1,440 Densely Packed Instanced 3D Antique Books */}
      <instancedMesh
        ref={instancedBooksRef}
        args={[undefined, undefined, bookCount]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 0.86, 0.28]} />
        <meshStandardMaterial roughness={0.72} metalness={0.04} />
      </instancedMesh>

      {/* Quiet Mid-Hall Reading Table */}
      <group position={[31, 0, -1.9]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.14, 1.3]} />
          <meshStandardMaterial map={walnutTex} roughness={0.58} color="#34261e" />
        </mesh>
        {[-1.3, 1.3].map((lx, k) => (
          <mesh key={k} position={[lx, 0.44, 0]} castShadow>
            <boxGeometry args={[0.18, 0.88, 1.0]} />
            <meshStandardMaterial map={walnutTex} roughness={0.68} color="#281d16" />
          </mesh>
        ))}
        <mesh position={[-0.4, 1.04, 0.1]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.72, 0.11, 0.5]} />
          <meshStandardMaterial color="#4a3225" roughness={0.68} />
        </mesh>
        <mesh position={[0.6, 1.03, -0.1]} rotation={[0, 0.3, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 0.72, 12]} />
          <meshStandardMaterial color="#e8dec9" roughness={0.86} />
        </mesh>
      </group>

      {/* Warm Natural Interior Illumination */}
      {[23, 35, 47].map((lx, idx) => (
        <pointLight
          key={idx}
          position={[lx, 6.8, 1.5]}
          color="#f7d59c"
          intensity={26}
          distance={24}
          decay={2}
        />
      ))}
      <pointLight position={[26, 7.2, -5.0]} color="#e5eef2" intensity={24} distance={20} decay={2} />

      <Sparkles
        position={[38, 3.8, 1.5]}
        scale={[34, 6, 10]}
        count={75}
        size={1.7}
        speed={0.14}
        color="#f3ede0"
        opacity={0.35}
      />
    </group>
  );
};
