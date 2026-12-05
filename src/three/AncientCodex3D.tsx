import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getBookCoverTexture, getParchmentPageTexture } from './ProceduralTextures';

interface AncientCodex3DProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  baseScale?: number;
  /** If provided, animates opening & page turns from scroll progress */
  scrollProgressRef?: React.MutableRefObject<number>;
  /** Scroll range [start, end] over which cover & pages open */
  openRange?: [number, number];
  /** Optional interactive click mode (used in Scene 6's Final Book) */
  interactive?: boolean;
  isOpen?: boolean;
  onSelect?: () => void;
  title?: string;
  subtitle?: string;
  /** When true, keeps the center spread translucent/open at the very end so camera passes physically between the pages */
  portalSpread?: boolean;
}

/**
 * Physically modeled 3D ancient leather codex with:
 * - 3D back cover & beveled front cover on a left spine hinge
 * - Rounded ribbed spine with raised gold bands
 * - Solid left/right paper edge blocks
 * - 5 individual curved turning parchment leaves with astrolabe diagrams & calligraphy
 */
export const AncientCodex3D: React.FC<AncientCodex3DProps> = ({
  position,
  rotation = [0, 0, 0],
  baseScale = 1,
  scrollProgressRef,
  openRange = [0.46, 0.64],
  interactive = false,
  isOpen = false,
  onSelect,
  title = 'CODEX HUMANITAS',
  subtitle = 'SANCTUARY ARCHIVE',
  portalSpread = false,
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const frontCoverPivotRef = useRef<THREE.Group | null>(null);
  const backWingPivotRef = useRef<THREE.Group | null>(null);
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const glowRef = useRef<THREE.PointLight | null>(null);
  const openAmountRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const coverTex = useMemo(() => getBookCoverTexture(title, subtitle), [title, subtitle]);

  const pageTextures = useMemo(
    () => [
      getParchmentPageTexture(
        'Folio I · The Covenant',
        ['Even if humanity disappears,', 'its stories deserve to survive.', 'Step inside the page.'],
        'FOLIO 01'
      ),
      getParchmentPageTexture(
        'Folio II · Star Tables',
        ['Sixteen centuries speak', 'through one brass ring', 'beneath the coastal sky.'],
        'FOLIO 02',
        true
      ),
      getParchmentPageTexture(
        'Folio III · Coastal Stone',
        ['Stone endures the sea', 'by letting salt wind pass', 'through open arches.'],
        'FOLIO 03'
      ),
      getParchmentPageTexture(
        'Folio IV · Evening Table',
        ['Save the bread recipes,', 'the lullabies, and the', 'letters of apology.'],
        'FOLIO 04',
        true
      ),
      getParchmentPageTexture(
        'Folio V · Living Voices',
        ['Every life leaves a story.', 'Every story deserves', 'to survive.'],
        'FOLIO 05'
      ),
    ],
    []
  );

  // Curved page geometry pivoted along left spine edge (x = 0)
  const curvedPageGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.18, 1.68, 14, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const normX = (x + 0.59) / 1.18;
      const bow = Math.sin(normX * Math.PI) * 0.036;
      pos.setZ(i, bow);
    }
    geo.computeVertexNormals();
    geo.translate(0.59, 0, 0);
    return geo;
  }, []);

  const versoTexture = useMemo(
    () =>
      getParchmentPageTexture(
        'Codex Marginalia',
        ['Preserved in silence,', 'bound in walnut & gold', 'for unseen centuries.'],
        'VERSO',
        true
      ),
    []
  );

  const [rangeStart, rangeEnd] = openRange;

  useFrame(({ clock }, delta) => {
    const root = rootRef.current;
    const coverPivot = frontCoverPivotRef.current;
    const backWing = backWingPivotRef.current;
    if (!root || !coverPivot) return;

    let openT = 0;
    let portalPassT = 0;

    if (interactive) {
      const target = isOpen ? 1 : 0;
      openAmountRef.current = THREE.MathUtils.lerp(
        openAmountRef.current,
        target,
        Math.min(1, delta * 4.2)
      );
      openT = openAmountRef.current;
    } else if (scrollProgressRef) {
      const p = scrollProgressRef.current;
      openT = THREE.MathUtils.clamp((p - rangeStart) / (rangeEnd - rangeStart), 0, 1);
      if (portalSpread) {
        portalPassT = THREE.MathUtils.smoothstep(p, rangeEnd - 0.03, rangeEnd + 0.09);
      }
    }

    const hoverBob = interactive && hovered ? Math.sin(clock.getElapsedTime() * 3) * 0.03 : 0;
    root.position.y = position[1] + hoverBob + (interactive ? openT * 0.25 : 0);
    root.scale.setScalar(baseScale * (1 + portalPassT * 2.2));

    // Front cover hinges open left (-165deg); if portalSpread is active, both wings part symmetrically as camera passes through
    const coverProgress = THREE.MathUtils.clamp(openT / 0.35, 0, 1);
    const leftSwing = -coverProgress * Math.PI * 0.88 - portalPassT * 0.16;
    coverPivot.rotation.y = leftSwing;

    if (backWing) {
      backWing.rotation.y = portalPassT * 0.65;
    }

    // 5 curved pages turn sequentially across the spine
    pageRefs.current.forEach((pageGroup, idx) => {
      if (!pageGroup) return;
      const pStart = 0.18 + idx * 0.14;
      const pEnd = pStart + 0.22;
      const pageT = THREE.MathUtils.clamp((openT - pStart) / (pEnd - pStart), 0, 1);
      const eased = pageT * pageT * (3 - 2 * pageT);
      // Leave final pages framing left/right as camera enters the portal
      const maxAngle = idx >= 3 && portalSpread ? Math.PI * 0.84 : Math.PI * 0.87;
      pageGroup.rotation.y = -eased * maxAngle;
      pageGroup.position.z = 0.065 + (4 - idx) * 0.008 + Math.sin(eased * Math.PI) * 0.045;
    });

    if (glowRef.current) {
      glowRef.current.intensity = 1.5 + openT * 14 + portalPassT * 18;
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={baseScale}
      onClick={(e) => {
        if (!interactive || !onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (!interactive) return;
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Right-Side Base Wing (Back Cover + Paper Block, pivoted at spine x = -0.63) */}
      <group ref={backWingPivotRef} position={[-0.63, 0, 0]}>
        <mesh position={[0.63, 0, -0.09]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 1.82, 0.06]} />
          <meshStandardMaterial color="#2b1608" roughness={0.62} metalness={0.14} />
        </mesh>
        <mesh position={[0.63, 0, -0.095]}>
          <boxGeometry args={[1.35, 1.85, 0.03]} />
          <meshStandardMaterial color="#c59b43" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0.64, 0, -0.01]} castShadow receiveShadow>
          <boxGeometry args={[1.22, 1.72, 0.1]} />
          <meshStandardMaterial color="#e6d2ae" roughness={0.88} />
        </mesh>
      </group>

      {/* Rounded Ribbed Leather Spine at x = -0.65 */}
      <mesh position={[-0.65, 0, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 1.84, 16, 1, false, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#3b1f0c" roughness={0.55} />
      </mesh>
      {[-0.68, -0.34, 0, 0.34, 0.68].map((bandY, idx) => (
        <mesh key={idx} position={[-0.68, bandY, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.09, 0.016, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#d4aa52" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* 5 Individual Curved Turning Pages (Front recto + separate non-mirrored verso) */}
      {pageTextures.map((tex, idx) => (
        <group
          key={idx}
          ref={(el) => {
            pageRefs.current[idx] = el;
          }}
          position={[-0.6, 0, 0.065 + (4 - idx) * 0.008]}
        >
          <mesh geometry={curvedPageGeo} castShadow receiveShadow>
            <meshStandardMaterial map={tex} roughness={0.86} side={THREE.FrontSide} />
          </mesh>
          <mesh
            geometry={curvedPageGeo}
            position={[1.18, 0, -0.002]}
            rotation={[0, Math.PI, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={versoTexture} roughness={0.88} side={THREE.FrontSide} />
          </mesh>
        </group>
      ))}

      {/* Hinged 3D Front Cover */}
      <group ref={frontCoverPivotRef} position={[-0.63, 0, 0.09]}>
        <mesh position={[0.63, 0, 0.025]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 1.82, 0.055]} />
          <meshStandardMaterial map={coverTex} roughness={0.48} metalness={0.22} />
        </mesh>
        <mesh position={[1.26, 0, 0.025]}>
          <boxGeometry args={[0.07, 0.24, 0.07]} />
          <meshStandardMaterial color="#d4aa52" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>

      <pointLight
        ref={glowRef}
        position={[0.1, 0.2, 0.6]}
        color="#ffda8e"
        intensity={2}
        distance={8}
        decay={2}
      />
    </group>
  );
};
