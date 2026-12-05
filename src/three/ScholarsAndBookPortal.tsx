import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getParchmentPageTexture,
  getWalnutTexture,
  loadKeyedCutoutTexture,
  loadVignettedPaintingTexture,
} from './ProceduralTextures';
import { AncientCodex3D } from './AncientCodex3D';

interface ScholarsAndBookPortalProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Zones 3 & 4 (x = 50 to x = 60, z = 1.5):
 * - Vignetted painterly Renaissance scholars recessed naturally in candlelit shadow
 *   behind a carved 3D walnut symposium table (NO toy mannequins, NO harsh photo frames).
 * - Rotating antique-bronze 3D armillary sphere, celestial chart, stacked tomes, and flickering beeswax candles.
 * - The Hero Open 3D Codex resting on a carved walnut reading lectern at the scholar's station (x = 54.45),
 *   aligned for a seamless over-the-lectern POV entry straight between the turning pages.
 */
export const ScholarsAndBookPortal: React.FC<ScholarsAndBookPortalProps> = ({
  scrollProgressRef,
}) => {
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const chartTex = useMemo(
    () =>
      getParchmentPageTexture(
        'Tabulae Coelestes',
        ['Planetary Ephemeris IV', 'Precession 0°04′', 'Verified Across Eras'],
        'PLATE II',
        true
      ),
    []
  );

  const [scholarsCutoutTex, setScholarsCutoutTex] = useState<THREE.Texture | null>(null);
  const [gatheringVignetteTex, setGatheringVignetteTex] = useState<THREE.Texture | null>(null);

  const armillaryRef = useRef<THREE.Group | null>(null);
  const candleLightsRef = useRef<Array<THREE.PointLight | null>>([]);
  const portalGlowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useEffect(() => {
    let mounted = true;
    loadKeyedCutoutTexture('/assets/scene4-scholars-knowledge.jpg', 238)
      .then((tex) => {
        if (mounted) setScholarsCutoutTex(tex);
      })
      .catch(() => {});

    loadVignettedPaintingTexture('/assets/scene5-scholars-table.jpg')
      .then((tex) => {
        if (mounted) setGatheringVignetteTex(tex);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (armillaryRef.current) {
      armillaryRef.current.rotation.y = t * 0.24;
      armillaryRef.current.rotation.z = Math.sin(t * 0.4) * 0.06;
    }
    candleLightsRef.current.forEach((light, i) => {
      if (!light) return;
      light.intensity = 14 + Math.sin(t * 4.5 + i * 1.9) * 1.8;
    });
    if (portalGlowMatRef.current) {
      const p = scrollProgressRef.current;
      const glow = THREE.MathUtils.smoothstep(p, 0.75, 0.88);
      portalGlowMatRef.current.opacity = 0.04 + glow * 0.32;
    }
  });

  return (
    <group>
      {/* Carved 3D Walnut Symposium Table (x = 56.2, z = 1.5) */}
      <group position={[56.2, 0, 1.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.16, 2.5]} />
          <meshStandardMaterial map={walnutTex} roughness={0.56} color="#d8c3ad" />
        </mesh>
        {[-3.1, 3.1].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.48, 0]} castShadow>
            <boxGeometry args={[0.28, 0.96, 1.8]} />
            <meshStandardMaterial map={walnutTex} roughness={0.72} color="#b59f89" />
          </mesh>
        ))}

        {/* 3D Antique Bronze Armillary Sphere */}
        <group position={[-2.5, 1.12, 0.1]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 0.22, 18]} />
            <meshStandardMaterial color="#88724d" metalness={0.72} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.075, 0.45, 14]} />
            <meshStandardMaterial color="#88724d" metalness={0.72} roughness={0.36} />
          </mesh>
          <group ref={armillaryRef} position={[0, 0.98, 0]}>
            <mesh rotation={[0.4, 0.2, 0]} castShadow>
              <torusGeometry args={[0.5, 0.022, 12, 36]} />
              <meshStandardMaterial color="#9c8359" metalness={0.76} roughness={0.32} />
            </mesh>
            <mesh rotation={[-0.7, 0.9, 0.3]} castShadow>
              <torusGeometry args={[0.42, 0.018, 12, 32]} />
              <meshStandardMaterial color="#88724d" metalness={0.72} roughness={0.35} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#183a4a" roughness={0.48} metalness={0.18} />
            </mesh>
          </group>
        </group>

        {/* Stacked Antique Volumes & Open Celestial Chart */}
        <mesh position={[-1.4, 1.2, 0.55]} rotation={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.72, 0.16, 0.52]} />
          <meshStandardMaterial color="#4a3225" roughness={0.72} />
        </mesh>
        <group position={[2.1, 1.36, -0.1]} rotation={[-0.38, -0.32, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.72, 0.06]} />
            <meshStandardMaterial color="#34261e" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[0.96, 0.64]} />
            <meshStandardMaterial map={chartTex} roughness={0.88} />
          </mesh>
        </group>

        {/* Subtle Beeswax Candles in Patinated Bronze Holders */}
        {[-3.2, 3.2].map((cx, i) => (
          <group key={i} position={[cx, 1.1, 0.5]}>
            <mesh position={[0, 0.18, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.12, 0.36, 12]} />
              <meshStandardMaterial color="#88724d" metalness={0.7} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <cylinderGeometry args={[0.026, 0.03, 0.28, 10]} />
              <meshStandardMaterial color="#f3ede0" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.66, 0]}>
              <sphereGeometry args={[0.038, 8, 8]} />
              <meshBasicMaterial color="#ffe4a8" />
            </mesh>
            <pointLight
              ref={(el) => {
                candleLightsRef.current[i] = el;
              }}
              position={[0, 0.85, 0]}
              color="#ffd28c"
              intensity={14}
              distance={16}
              decay={2}
            />
          </group>
        ))}
      </group>

      {/* Chiaroscuro Vignetted Gathering of Renaissance Scholars (Image 4, soft edge blend) */}
      {gatheringVignetteTex && (
        <mesh position={[58.6, 2.75, 4.4]} rotation={[0, -Math.PI * 0.64, 0]}>
          <planeGeometry args={[8.2, 4.6]} />
          <meshStandardMaterial
            map={gatheringVignetteTex}
            transparent
            roughness={0.86}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Alpha-Keyed Renaissance Scholars Studying Knowledge Behind the Table (Image 2) */}
      {scholarsCutoutTex && (
        <mesh position={[57.9, 2.55, 0.4]} rotation={[0, -Math.PI * 0.46, 0]}>
          <planeGeometry args={[7.8, 4.4]} />
          <meshStandardMaterial
            map={scholarsCutoutTex}
            transparent
            alphaTest={0.12}
            roughness={0.84}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Carved Walnut Scholar's Reading Lectern Holding the Hero Ancient Book (x = 54.45, z = 0.35) */}
      <group position={[54.45, 0, 0.35]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.28, 1.16, 16]} />
          <meshStandardMaterial map={walnutTex} roughness={0.68} color="#c7b29c" />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.24, 18]} />
          <meshStandardMaterial map={walnutTex} roughness={0.72} color="#b39c85" />
        </mesh>
        <mesh position={[0, 1.16, 0.08]} rotation={[-0.65, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.25, 0.85, 0.06]} />
          <meshStandardMaterial map={walnutTex} roughness={0.64} color="#cbb69e" />
        </mesh>
      </group>

      {/* THE HERO OPEN 3D BOOK ON THE LECTERN (Turns open & parts as camera enters it) */}
      <AncientCodex3D
        position={[54.32, 1.66, 0.35]}
        rotation={[-0.65, -Math.PI / 2, 0]}
        baseScale={0.58}
        scrollProgressRef={scrollProgressRef}
        openRange={[0.64, 0.8]}
        portalSpread
      />

      {/* Warm Soft Parchment-Light Portal Beyond the Open Book */}
      <mesh position={[58.6, 2.2, 1.5]} rotation={[0, -Math.PI / 2, 0]}>
        <circleGeometry args={[5.2, 32]} />
        <meshBasicMaterial
          ref={portalGlowMatRef}
          color="#f3ede0"
          transparent
          opacity={0.04}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
