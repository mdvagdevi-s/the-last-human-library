import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getTravertinePBR, PBRTextureSet } from './ProceduralTextures';

/**
 * Classical Fluted Roman Column built via LatheGeometry with radial fluting,
 * Attic base mouldings, entasis shaft taper, and layered echinus/abacus capital.
 */
export const ClassicalStoneColumn: React.FC<{
  position: [number, number, number];
  height?: number;
  radius?: number;
  pbr: PBRTextureSet;
  color?: string;
}> = ({ position, height = 4.2, radius = 0.42, pbr, color = '#d8d0be' }) => {
  const shaftGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(radius * 1.46, 0),
      new THREE.Vector2(radius * 1.46, 0.14),
      new THREE.Vector2(radius * 1.28, 0.24),
      new THREE.Vector2(radius * 1.12, 0.34),
      new THREE.Vector2(radius * 1.24, 0.44),
      new THREE.Vector2(radius * 1.02, 0.54),
      new THREE.Vector2(radius * 1.0, height * 0.35),
      new THREE.Vector2(radius * 0.93, height * 0.72),
      new THREE.Vector2(radius * 0.86, height - 0.56),
      new THREE.Vector2(radius * 0.98, height - 0.46),
      new THREE.Vector2(radius * 0.9, height - 0.38),
      new THREE.Vector2(radius * 1.24, height - 0.16),
      new THREE.Vector2(radius * 1.32, height),
    ];

    const geo = new THREE.LatheGeometry(pts, 48);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const baseCol = new THREE.Color('#ffffff');
    const aoDark = new THREE.Color('#b8b0a0');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const angle = Math.atan2(z, x);

      // Vertical classical fluting along main column shaft
      if (y > 0.6 && y < height - 0.62 && r > 0.01) {
        const flute = Math.cos(angle * 20) * (radius * 0.032);
        const scale = (r - Math.max(0, flute)) / r;
        pos.setX(i, x * scale);
        pos.setZ(i, z * scale);
      }

      // Subtle bottom/top crevice ambient occlusion via vertex colors
      const aoFactor = y < 0.6 ? 0.5 : y > height - 0.5 ? 0.35 : 0.0;
      tmp.copy(baseCol).lerp(aoDark, aoFactor);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [height, radius]);

  return (
    <group position={position}>
      {/* Moulded Square Plinth */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[radius * 3.1, 0.44, radius * 3.1]} />
        <meshStandardMaterial
          map={pbr.map}
          bumpMap={pbr.bumpMap}
          bumpScale={0.03}
          roughnessMap={pbr.roughnessMap}
          roughness={0.92}
          color={color}
        />
      </mesh>

      {/* Fluted Classical Shaft */}
      <mesh geometry={shaftGeo} position={[0, 0.44, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.map}
          bumpMap={pbr.bumpMap}
          bumpScale={0.025}
          roughnessMap={pbr.roughnessMap}
          roughness={0.88}
          color={color}
          vertexColors
        />
      </mesh>

      {/* Carved Abacus Cap */}
      <mesh position={[0, 0.44 + height + 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[radius * 2.95, 0.32, radius * 2.95]} />
        <meshStandardMaterial
          map={pbr.map}
          bumpMap={pbr.bumpMap}
          bumpScale={0.03}
          roughnessMap={pbr.roughnessMap}
          roughness={0.88}
          color={color}
        />
      </mesh>
    </group>
  );
};

/**
 * Smooth, architecturally authentic Roman Arch built via ExtrudeGeometry
 * with continuous spandrel masonry, smooth curved archivolt torus moulding,
 * tapered stone keystone, and moulded impost blocks (ZERO stair-stepped blocks!).
 */
export const SmoothRomanArch: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  span?: number;
  columnHeight?: number;
  depth?: number;
  pbr: PBRTextureSet;
  withColumns?: boolean;
  color?: string;
}> = ({
  position,
  rotationY = 0,
  span = 5.2,
  columnHeight = 4.0,
  depth = 1.25,
  pbr,
  withColumns = true,
  color = '#d8d0be',
}) => {
  const spandrelGeo = useMemo(() => {
    const r = span / 2;
    const totalW = span + 1.35;
    const topH = r + 1.15;
    const shape = new THREE.Shape();
    shape.moveTo(-totalW / 2, 0);
    shape.lineTo(-r, 0);
    shape.absarc(0, 0, r, Math.PI, 0, true);
    shape.lineTo(totalW / 2, 0);
    shape.lineTo(totalW / 2, topH);
    shape.lineTo(-totalW / 2, topH);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 40,
    });
    geo.translate(0, 0, -depth / 2);
    // Normalize UV scale for seamless stone texture
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.16, uv.getY(i) * 0.16);
    }
    return geo;
  }, [span, depth]);

  const springY = 0.44 + columnHeight + 0.32;
  const pierX = span / 2 + 0.45;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {withColumns && (
        <>
          <ClassicalStoneColumn
            position={[-pierX, 0, 0]}
            height={columnHeight}
            radius={0.42}
            pbr={pbr}
            color={color}
          />
          <ClassicalStoneColumn
            position={[pierX, 0, 0]}
            height={columnHeight}
            radius={0.42}
            pbr={pbr}
            color={color}
          />
        </>
      )}

      <group position={[0, springY, 0]}>
        {/* Continuous Curved Stone Spandrel Wall */}
        <mesh geometry={spandrelGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.map}
            bumpMap={pbr.bumpMap}
            bumpScale={0.035}
            roughnessMap={pbr.roughnessMap}
            roughness={0.9}
            color={color}
          />
        </mesh>

        {/* Smooth Moulded Archivolt Rings Front & Back */}
        {[-depth / 2 - 0.01, depth / 2 + 0.01].map((zOff, idx) => (
          <mesh key={idx} position={[0, 0, zOff]} castShadow>
            <torusGeometry args={[span / 2 + 0.18, 0.11, 12, 48, Math.PI]} />
            <meshStandardMaterial
              map={pbr.map}
              bumpMap={pbr.bumpMap}
              roughness={0.86}
              color="#dfd7c6"
            />
          </mesh>
        ))}

        {/* Carved Keystone */}
        <mesh position={[0, span / 2 + 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.18, 0.62, 4]} />
          <meshStandardMaterial
            map={pbr.map}
            bumpMap={pbr.bumpMap}
            roughness={0.88}
            color="#e3dccb"
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Zone 1: Roman Temple Terrace & Sea-Facing Colonnade (z = +24 down to z = -2)
 * Preserves Image 1's composition: three weathered limestone arches framing
 * the deep blue Mediterranean Sea, coastal cliffs, and late-afternoon sky.
 */
export const RomanTempleGateway: React.FC = () => {
  const stonePBR = useMemo(() => getTravertinePBR(3, 3), []);

  // Low weathered coastal parapet masonry blocks beneath side arches
  const parapetBlocks = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];
    for (let i = 0; i < 12; i++) {
      const side = i < 6 ? -1 : 1;
      const idx = i % 6;
      arr.push({
        x: side * (3.1 + idx * 1.1),
        y: 0.34,
        z: 6.0,
        w: 1.08,
        h: 0.68 + (i % 3) * 0.05,
        d: 1.24,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {/* Stone Terrace Courtyard & Solid Cliff Foundation Descending Below Waterline */}
      <mesh position={[1, -0.35, 11]} receiveShadow>
        <boxGeometry args={[28, 0.7, 24]} />
        <meshStandardMaterial
          map={stonePBR.map}
          bumpMap={stonePBR.bumpMap}
          bumpScale={0.035}
          roughnessMap={stonePBR.roughnessMap}
          roughness={0.9}
          color="#d2c9b6"
        />
      </mesh>
      <mesh position={[6, -3.8, 10]} receiveShadow>
        <boxGeometry args={[38, 6.4, 28]} />
        <meshStandardMaterial
          map={stonePBR.map}
          bumpMap={stonePBR.bumpMap}
          roughness={0.95}
          color="#9e9480"
        />
      </mesh>

      {/* Triple Roman Sea-Facing Arcade (z = 6) */}
      <SmoothRomanArch position={[-6.1, 0, 6]} span={5.0} columnHeight={3.9} pbr={stonePBR} />
      <SmoothRomanArch position={[0, 0, 6]} span={5.2} columnHeight={3.9} pbr={stonePBR} />
      <SmoothRomanArch position={[6.1, 0, 6]} span={5.0} columnHeight={3.9} pbr={stonePBR} />

      {/* Upper Moulded Entablature & Cornice Across the Arcade */}
      <mesh position={[0, 8.25, 6]} castShadow receiveShadow>
        <boxGeometry args={[20.6, 0.55, 1.55]} />
        <meshStandardMaterial map={stonePBR.map} bumpMap={stonePBR.bumpMap} roughness={0.88} color="#d8d0be" />
      </mesh>
      <mesh position={[0, 8.65, 6]} castShadow receiveShadow>
        <boxGeometry args={[21.1, 0.32, 1.85]} />
        <meshStandardMaterial map={stonePBR.map} bumpMap={stonePBR.bumpMap} roughness={0.86} color="#e2dac8" />
      </mesh>

      {/* Weathered Side Parapet Wall (Leaving Central Arch Walk-Through Open) */}
      {parapetBlocks.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.y, b.z]} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            map={stonePBR.map}
            bumpMap={stonePBR.bumpMap}
            roughness={0.94}
            color={idx % 2 === 0 ? '#c8bfa9' : '#bfb59e'}
          />
        </mesh>
      ))}

      {/* Flanking Approach Columns Forming Outer Sanctuary Courtyard */}
      <ClassicalStoneColumn position={[-5.4, 0, 14.2]} height={4.2} radius={0.44} pbr={stonePBR} />
      <ClassicalStoneColumn position={[5.4, 0, 14.2]} height={4.2} radius={0.44} pbr={stonePBR} />

      {/* Solid Cliffside Loggia Floor & Stone Foundation Turning Right (+X) Toward Library */}
      <mesh position={[8, -0.35, 1.5]} receiveShadow>
        <boxGeometry args={[18, 0.7, 9.2]} />
        <meshStandardMaterial
          map={stonePBR.map}
          bumpMap={stonePBR.bumpMap}
          roughnessMap={stonePBR.roughnessMap}
          roughness={0.9}
          color="#d2c9b6"
        />
      </mesh>
      <mesh position={[8, -3.8, 1.5]} receiveShadow>
        <boxGeometry args={[18, 6.4, 9.2]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.95} color="#9a907c" />
      </mesh>

      {/* Open Sea-Facing Colonnade Along the Loggia (-Z side) */}
      <SmoothRomanArch position={[6.1, 0, -2.5]} span={5.0} columnHeight={3.9} pbr={stonePBR} />
      <SmoothRomanArch position={[12.2, 0, -2.5]} span={5.0} columnHeight={3.9} pbr={stonePBR} />
      <mesh position={[9.15, 8.25, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[13.8, 0.55, 1.55]} />
        <meshStandardMaterial map={stonePBR.map} roughness={0.88} color="#d8d0be" />
      </mesh>

      {/* Monumental Library Entrance Portal & Flanking Stone Facade (x = 15.8, z = 1.5) */}
      <SmoothRomanArch
        position={[15.8, 0, 1.5]}
        rotationY={Math.PI / 2}
        span={6.2}
        columnHeight={4.6}
        depth={1.65}
        pbr={stonePBR}
      />
      <mesh position={[15.8, 4.6, -4.6]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 9.2, 5.4]} />
        <meshStandardMaterial map={stonePBR.map} bumpMap={stonePBR.bumpMap} roughness={0.9} color="#c3ba9f" />
      </mesh>
      <mesh position={[15.8, 4.6, 7.6]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 9.2, 5.4]} />
        <meshStandardMaterial map={stonePBR.map} bumpMap={stonePBR.bumpMap} roughness={0.9} color="#c3ba9f" />
      </mesh>
      <mesh position={[15.8, 9.0, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.5, 18.0]} />
        <meshStandardMaterial map={stonePBR.map} bumpMap={stonePBR.bumpMap} roughness={0.88} color="#ccc3ae" />
      </mesh>
    </group>
  );
};
