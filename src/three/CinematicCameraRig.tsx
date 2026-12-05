import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ArchiveRelic, CollectionId, SIX_COLLECTIONS } from '../data/storyData';

interface CinematicCameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedCollection: CollectionId | null;
  selectedRelic: ArchiveRelic | null;
}

/**
 * Continuous 8-scene cinematic camera path with smooth Catmull-Rom interpolation,
 * subtle pointer parallax, and dynamic focus blending when inspecting any
 * of the Six Collections or Scene 06 Archive Relics.
 */
export const CinematicCameraRig: React.FC<CinematicCameraRigProps> = ({
  scrollProgressRef,
  selectedCollection,
  selectedRelic,
}) => {
  const { camera, scene } = useThree();
  const smoothedP = useRef(0);
  const focusBlend = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const lastFocusTarget = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 }>({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
  });

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpFog = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  if (isTouchDevice) return;

  const onMove = (e: MouseEvent) => {
    pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  window.addEventListener('mousemove', onMove, { passive: true });

  return () => {
    window.removeEventListener('mousemove', onMove);
  };
}, []);

  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          // Scene 01: Start close-up on the book-filled human silhouette, pull back to reveal scale + tiny explorer
          new THREE.Vector3(0.0, 5.1, 6.2),    // 0.00 Close-up inside silhouette's heart library
          new THREE.Vector3(0.6, 3.6, 15.8),   // 0.06 Pulling back to reveal full silhouette & explorer
          new THREE.Vector3(-0.9, 2.5, 13.6),  // 0.11 Framing explorer reaching for floating book

          // Scene 02: Ruined forgotten civilization corridor
          new THREE.Vector3(1.6, 2.6, -5.5),   // 0.16 Entering ruins
          new THREE.Vector3(-1.4, 2.4, -19.0), // 0.21 Passing shattered columns & fading inscriptions
          new THREE.Vector3(0.5, 2.5, -31.5),  // 0.26 Approaching the light beyond the ruins

          // Scene 03: Primary Hero — Giant Open Book & Golden Page Pathway (Camera behind Explorer)
          new THREE.Vector3(0.0, 4.4, -38.5),  // 0.30 High reveal of the gigantic open book
          new THREE.Vector3(0.45, 2.45, -49.5),// 0.34 Settling behind explorer walking on golden pages
          new THREE.Vector3(0.85, 2.25, -56.2),// 0.38 Tracking behind explorer pausing/reaching for manuscript

          // Scene 04: Our Mission Monumental Archive Chamber
          new THREE.Vector3(-1.8, 2.8, -76.5), // 0.43 Sweeping into the Monumental Archive Hall
          new THREE.Vector3(1.6, 2.7, -85.0),  // 0.48 Framing Mission Beacons & Explorer

          // Scene 05: The Six Collections Amphitheater
          new THREE.Vector3(0.0, 4.6, -110.5), // 0.54 High overview of all 6 floating 3D collections
          new THREE.Vector3(0.0, 3.2, -115.2), // 0.60 Centered amphitheater view for easy hovering/clicking

          // Scene 06: Inside the Archive (Circular Underground Library — orbital perspective shifts)
          new THREE.Vector3(-5.8, 4.8, -149.5),// 0.68 Sweeping high-left angle entering circular rotunda
          new THREE.Vector3(6.4, 3.8, -158.0), // 0.74 Orbiting right side showing endless curved shelves
          new THREE.Vector3(0.6, 2.6, -168.5), // 0.79 Low bridge view facing central vault spire

          // Scene 07: Why Knowledge Matters (Gigantic Glowing Archive Wall)
          new THREE.Vector3(-1.5, 3.0, -187.5),// 0.85 Explorer standing before the glowing 6-panel wall
          new THREE.Vector3(0.8, 3.4, -190.2), // 0.89 Panoramic view of wall transitions

          // Scene 08: The Final Message / Central Vault Doorway
          new THREE.Vector3(0.0, 2.7, -212.0), // 0.94 Approaching explorer before enormous illuminated doorway
          new THREE.Vector3(0.0, 2.4, -219.2), // 1.00 Slow intimate approach toward the Vault Doorway
        ],
        false,
        'catmullrom',
        0.38
      ),
    []
  );

  const lookAtCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.0, 5.4, -0.5),   // 0.00 Looking inside silhouette's circular library
          new THREE.Vector3(0.0, 4.8, 0.0),    // 0.06 Full silhouette & tiny explorer
          new THREE.Vector3(0.25, 1.5, 6.2),   // 0.11 Explorer reaching toward floating book

          new THREE.Vector3(0.0, 2.1, -18.5),  // 0.16 Ruins & torn pages
          new THREE.Vector3(0.0, 2.2, -28.0),  // 0.21 Fading glyphs & shattered arches
          new THREE.Vector3(0.0, 2.0, -45.0),  // 0.26 Glimpsing the giant open book ahead

          new THREE.Vector3(0.0, 1.4, -46.5),  // 0.30 Giant open book
          new THREE.Vector3(0.0, 1.65, -56.5), // 0.34 Following explorer across golden page pathway
          new THREE.Vector3(-0.45, 1.6, -61.2),// 0.38 Explorer reaching toward glowing manuscript

          new THREE.Vector3(0.0, 2.6, -91.0),  // 0.43 Mission Hall & pillars
          new THREE.Vector3(0.0, 2.4, -93.0),  // 0.48 Explorer + 3 beacons

          new THREE.Vector3(0.0, 2.4, -126.5), // 0.54 Six Collections Crescent
          new THREE.Vector3(0.0, 2.3, -127.0), // 0.60 Interactive 6 Collections view

          new THREE.Vector3(0.0, 3.6, -165.0), // 0.68 Massive circular rotunda overview
          new THREE.Vector3(0.0, 2.8, -165.5), // 0.74 Orbiting bridge & shelves
          new THREE.Vector3(0.0, 3.6, -169.5), // 0.79 Central glowing knowledge vault spire

          new THREE.Vector3(0.0, 3.8, -205.0), // 0.85 Explorer before glowing archive wall
          new THREE.Vector3(0.0, 4.0, -205.5), // 0.89 Radiant stained-parchment panels

          new THREE.Vector3(0.0, 4.4, -231.0), // 0.94 Enormous Vault Doorway & silhouette of explorer
          new THREE.Vector3(0.0, 5.2, -231.0), // 1.00 Final sanctuary threshold
        ],
        false,
        'catmullrom',
        0.38
      ),
    []
  );

  const fogEmeraldDark = useMemo(() => new THREE.Color('#04110c'), []);
  const fogEmeraldMid = useMemo(() => new THREE.Color('#071d15'), []);
  const fogWarmVault = useMemo(() => new THREE.Color('#131b12'), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    smoothedP.current = THREE.MathUtils.lerp(smoothedP.current, targetP, Math.min(1, dt * 5.2));
    const t = smoothedP.current;

    positionCurve.getPointAt(t, tmpPos);
    lookAtCurve.getPointAt(t, tmpLook);

    // Subtle atmospheric pointer parallax when not inspecting an artifact
    const parallaxScale = selectedCollection || selectedRelic ? 0.08 : 0.32;
    tmpPos.x += pointer.current.x * parallaxScale;
    tmpPos.y -= pointer.current.y * (parallaxScale * 0.45);

    // Compute focus override if user clicked a Collection or an Archive Relic
    let hasFocus = false;
    if (selectedCollection) {
      const spec = SIX_COLLECTIONS.find((c) => c.id === selectedCollection);
      if (spec) {
        hasFocus = true;
        lastFocusTarget.current.pos.set(
          spec.position[0] + spec.cameraOffset[0],
          spec.position[1] + spec.cameraOffset[1],
          spec.position[2] + spec.cameraOffset[2]
        );
        lastFocusTarget.current.look.set(spec.position[0], spec.position[1], spec.position[2]);
      }
    } else if (selectedRelic) {
      hasFocus = true;
      lastFocusTarget.current.pos.set(
        selectedRelic.position[0] * 0.65,
        selectedRelic.position[1] + 1.25,
        selectedRelic.position[2] + 4.4
      );
      lastFocusTarget.current.look.set(
        selectedRelic.position[0],
        selectedRelic.position[1] + 0.35,
        selectedRelic.position[2]
      );
    }

    focusBlend.current = THREE.MathUtils.lerp(
      focusBlend.current,
      hasFocus ? 1 : 0,
      Math.min(1, dt * 4.2)
    );

    if (focusBlend.current > 0.002) {
      tmpPos.lerp(lastFocusTarget.current.pos, focusBlend.current);
      tmpLook.lerp(lastFocusTarget.current.look, focusBlend.current);
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    // Dynamic fog color & density shifts across scenes
    if (scene.fog instanceof THREE.FogExp2) {
      if (t < 0.26) {
        tmpFog.copy(fogEmeraldDark).lerp(fogEmeraldMid, THREE.MathUtils.smoothstep(t, 0.1, 0.26));
        scene.fog.color.copy(tmpFog);
        scene.fog.density = THREE.MathUtils.lerp(0.022, 0.028, THREE.MathUtils.smoothstep(t, 0.1, 0.24));
      } else if (t < 0.8) {
        scene.fog.color.copy(fogEmeraldMid);
        scene.fog.density = 0.017;
      } else {
        const k = THREE.MathUtils.smoothstep(t, 0.82, 0.98);
        tmpFog.copy(fogEmeraldMid).lerp(fogWarmVault, k);
        scene.fog.color.copy(tmpFog);
        scene.fog.density = THREE.MathUtils.lerp(0.017, 0.013, k);
      }
    }
  });

  return null;
};
