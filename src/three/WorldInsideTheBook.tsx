import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import {
  getMarblePBR,
  getParchmentPageTexture,
  getTravertinePBR,
  getWalnutTexture,
  loadKeyedCutoutTexture,
  loadVignettedPaintingTexture,
} from './ProceduralTextures';
import { SmoothRomanArch } from './RomanTempleGateway';

interface WorldInsideTheBookProps {
  onOpenLegacy: () => void;
}

/**
 * Final Destination Inside the Book (x = 59 to x = 87, z = 1.5):
 * Once the camera crosses between the turning pages of the Scholar's Codex,
 * it enters directly into this arched stone-and-parchment sanctuary inside the book—
 * surrounded by tall walnut bookshelves, classical Renaissance frescoes, drifting dust motes,
 * and a final illuminated folio lectern at the heart of the inner apse (x = 83).
 */
export const WorldInsideTheBook: React.FC<WorldInsideTheBookProps> = ({
  onOpenLegacy,
}) => {
  const marblePBR = useMemo(() => getMarblePBR(8, 4), []);
  const stonePBR = useMemo(() => getTravertinePBR(4, 2), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const finalFolioTex = useMemo(
    () =>
      getParchmentPageTexture(
        'Book of Legacy',
        ['Every life leaves a story.', 'Every story deserves', 'to survive.'],
        'FINAL LEAF',
        true
      ),
    []
  );

  const [frescoKnowledge, setFrescoKnowledge] = useState<THREE.Texture | null>(null);
  const [frescoTable, setFrescoTable] = useState<THREE.Texture | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadKeyedCutoutTexture('/assets/scene4-scholars-knowledge.jpg', 238)
      .then((t) => mounted && setFrescoKnowledge(t))
      .catch(() => {});
    loadVignettedPaintingTexture('/assets/scene5-scholars-table.jpg')
      .then((t) => mounted && setFrescoTable(t))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const innerBooksRef = useRef<THREE.InstancedMesh | null>(null);
  const bookCount = 720;

  useEffect(() => {
    const mesh = innerBooksRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = [
      '#34261e',
      '#4a3225',
      '#656a50',
      '#183a4a',
      '#88724d',
      '#5c4a35',
      '#d8d0be',
    ];

    let index = 0;
    const xs = [64.5, 69.5, 74.5, 79.5];
    for (const sideZ of [-6.4, 9.4]) {
      for (const bx of xs) {
        for (let row = 0; row < 5; row++) {
          const y = 0.95 + row * 1.42;
          for (let s = 0; s < 18; s++) {
            if (index >= bookCount) break;
            dummy.position.set(bx + (s - 8.5) * 0.21, y, sideZ);
            dummy.rotation.set(0, sideZ < 1.5 ? 0 : Math.PI, 0);
            dummy.scale.set(0.18, 0.8 + (index % 4) * 0.05, 0.84);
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

  return (
    <group>
      {/* Honed Limestone-Marble Floor, Roof Vault, Enclosed Side & End Apse Walls (x = 59 to 87) */}
      <mesh position={[73, -0.35, 1.5]} receiveShadow>
        <boxGeometry args={[29, 0.7, 20]} />
        <meshStandardMaterial
          map={marblePBR.map}
          bumpMap={marblePBR.bumpMap}
          roughnessMap={marblePBR.roughnessMap}
          roughness={0.56}
          color="#dfd7c6"
        />
      </mesh>
      <mesh position={[73, 9.9, 1.5]} receiveShadow>
        <boxGeometry args={[29, 0.8, 21.5]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.9} color="#544638" />
      </mesh>
      <mesh position={[73, 4.9, 11.2]} receiveShadow>
        <boxGeometry args={[29, 10.2, 1.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.92} color="#3c2f25" />
      </mesh>
      <mesh position={[73, 4.9, -8.2]} receiveShadow>
        <boxGeometry args={[29, 10.2, 1.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.92} color="#3c2f25" />
      </mesh>
      {/* End Apse Stone Wall + Gilded Sanctuary Arch & Bookshelves Behind the Final Lectern */}
      <mesh position={[87, 4.9, 1.5]} receiveShadow>
        <boxGeometry args={[1.4, 10.2, 20.5]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.9} color="#4a3b2e" />
      </mesh>
      <SmoothRomanArch
        position={[85.6, 0, 1.5]}
        rotationY={Math.PI / 2}
        span={6.2}
        columnHeight={4.6}
        depth={1.0}
        pbr={stonePBR}
        color="#d8d0be"
      />
      {frescoTable && (
        <mesh position={[86.1, 3.3, 1.5]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[5.8, 3.25]} />
          <meshStandardMaterial map={frescoTable} transparent roughness={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Smooth Classical Roman Arches Forming the Sanctuary Inside the Book */}
      {[64, 72, 80].map((ax, idx) => (
        <SmoothRomanArch
          key={idx}
          position={[ax, 0, 1.5]}
          rotationY={Math.PI / 2}
          span={9.6}
          columnHeight={4.6}
          depth={1.1}
          pbr={stonePBR}
          color="#d8d0be"
        />
      ))}

      {/* Tall Walnut Bookshelves Inside the Book World */}
      {[64.5, 69.5, 74.5, 79.5].map((bx, i) =>
        [-6.6, 9.6].map((bz, j) => (
          <group key={`ib-${i}-${j}`} position={[bx, 0, bz]}>
            <mesh position={[0, 3.8, bz < 1.5 ? -0.44 : 0.44]} receiveShadow>
              <boxGeometry args={[4.0, 7.6, 0.16]} />
              <meshStandardMaterial map={walnutTex} roughness={0.76} color="#34261e" />
            </mesh>
            {[0.8, 2.22, 3.64, 5.06, 6.48].map((sy, k) => (
              <mesh key={k} position={[0, sy, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.0, 0.12, 0.92]} />
                <meshStandardMaterial map={walnutTex} roughness={0.72} />
              </mesh>
            ))}
          </group>
        ))
      )}

      {/* Vignetted Classical Fresco Niches Along the Inner Sanctuary */}
      {frescoTable && (
        <mesh position={[72, 3.2, -5.6]}>
          <planeGeometry args={[6.4, 3.6]} />
          <meshStandardMaterial map={frescoTable} transparent roughness={0.85} depthWrite={false} />
        </mesh>
      )}
      {frescoKnowledge && (
        <mesh position={[76, 3.2, 8.2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[6.4, 3.6]} />
          <meshStandardMaterial map={frescoKnowledge} transparent alphaTest={0.12} roughness={0.85} />
        </mesh>
      )}

      {/* 720 Densely Packed Instanced Antique Volumes */}
      <instancedMesh
        ref={innerBooksRef}
        args={[undefined, undefined, bookCount]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 0.86, 0.28]} />
        <meshStandardMaterial roughness={0.72} metalness={0.04} />
      </instancedMesh>

      {/* Final Illuminated Manuscript Lectern Right Inside the Book's Apse (x = 83.2, z = 1.5) */}
      <group
        position={[83.2, 0, 1.5]}
        rotation={[0, -Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenLegacy();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 1.15, 0.44, 24]} />
          <meshStandardMaterial map={stonePBR.map} roughness={0.7} color="#d8d0be" />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.34, 0.76, 20]} />
          <meshStandardMaterial map={walnutTex} roughness={0.68} color="#c7b29c" />
        </mesh>
        <mesh position={[0, 1.38, 0.14]} rotation={[-0.65, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 1.05, 0.08]} />
          <meshStandardMaterial map={walnutTex} roughness={0.62} color="#cbb69e" />
        </mesh>
        {/* Open Parchment Folio Cleanly Seated Above the Pedestal Post */}
        <mesh position={[0, 1.43, 0.175]} rotation={[-0.65, 0, 0]}>
          <planeGeometry args={[1.32, 0.9]} />
          <meshStandardMaterial
            map={finalFolioTex}
            roughness={0.85}
            emissive={hovered ? '#88724d' : '#241a10'}
            emissiveIntensity={hovered ? 0.25 : 0.08}
          />
        </mesh>
      </group>

      <Sparkles
        position={[73, 4.0, 1.5]}
        scale={[24, 6.5, 14]}
        count={80}
        size={1.7}
        speed={0.14}
        color="#f3ede0"
        opacity={0.4}
      />

      {/* Warm Sanctuary Illumination Inside the Book */}
      <pointLight position={[68, 7.2, 1.5]} color="#f7dec0" intensity={34} distance={26} decay={2} />
      <pointLight position={[81.5, 5.2, 1.5]} color="#f7e2be" intensity={32} distance={20} decay={2} />
    </group>
  );
};
