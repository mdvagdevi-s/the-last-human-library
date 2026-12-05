import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface ScrollCameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  finalBookFocused: boolean;
}

/**
 * Continuous 4-act cinematic camera choreography ending directly inside the
 * Scholar's open Codex:
 * 1. Roman Arches overlooking the Mediterranean Sea -> pass through central arch
 * 2. Coastal Loggia -> enter the Ancient Library nave
 * 3. Discover Scholars around the study table -> circle to Scholar's lectern POV
 * 4. Pages turn wide and camera physically enters inside the Book's own living archive
 */
export const ScrollCameraRig: React.FC<ScrollCameraRigProps> = ({
  scrollProgressRef,
  finalBookFocused,
}) => {
  const { camera, scene } = useThree();
  const smoothedProgress = useRef(0);
  const focusBlend = useRef(0);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpFogColor = useMemo(() => new THREE.Color(), []);

  const focusPos = useMemo(() => new THREE.Vector3(81.1, 2.05, 1.5), []);
  const focusLook = useMemo(() => new THREE.Vector3(83.2, 1.4, 1.5), []);

  const outdoorFogColor = useMemo(() => new THREE.Color('#9ec0d1'), []);
  const libraryFogColor = useMemo(() => new THREE.Color('#281e17'), []);
  const innerWorldFogColor = useMemo(() => new THREE.Color('#4a3d2f'), []);

  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 2.65, 22.0),     // 0.00 Outside Roman arches facing Mediterranean Sea
          new THREE.Vector3(0.4, 2.35, 6.2),    // 0.14 Passing through central arch
          new THREE.Vector3(4.2, 2.3, 1.5),     // 0.24 Turning along coastal loggia toward Library
          new THREE.Vector3(14.5, 2.3, 1.5),    // 0.33 Entering Library Portal Arch
          new THREE.Vector3(31.0, 2.2, 1.5),    // 0.46 Gliding down Ancient Library Nave
          new THREE.Vector3(46.2, 2.15, 1.7),   // 0.58 Discovering Scholars around table
          new THREE.Vector3(50.2, 2.05, -1.3),  // 0.66 Tracking around table & armillary sphere
          new THREE.Vector3(53.05, 1.92, 0.35), // 0.74 Aligned on Scholar's open book lectern
          new THREE.Vector3(54.05, 1.72, 0.35), // 0.80 Open turning pages filling view
          new THREE.Vector3(56.8, 1.98, 1.15),  // 0.86 Crossing directly between turning pages
          new THREE.Vector3(67.0, 2.3, 1.5),    // 0.93 Emerging inside the Book's Living Archive
          new THREE.Vector3(74.8, 2.35, 1.5),   // 1.00 Framing Final Arch, Fresco & Illuminated Folio inside Book
        ],
        false,
        'catmullrom',
        0.35
      ),
    []
  );

  const lookAtCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 3.3, -34.0),     // 0.00 Full triple Roman arches, sea & sky
          new THREE.Vector3(0.4, 2.5, -18.0),   // 0.14 Sea horizon beyond arches
          new THREE.Vector3(16.0, 2.4, 1.5),    // 0.24 Turning cleanly toward Library Portal
          new THREE.Vector3(38.0, 2.2, 1.5),    // 0.33 Looking straight through entrance
          new THREE.Vector3(50.0, 2.0, 1.5),    // 0.46 Looking down library nave
          new THREE.Vector3(55.6, 1.75, 1.3),   // 0.58 Discovering Scholars in warm light
          new THREE.Vector3(55.2, 1.65, 0.9),   // 0.66 Circling toward open book lectern
          new THREE.Vector3(54.32, 1.66, 0.35), // 0.74 Looking into open 3D book
          new THREE.Vector3(54.55, 1.64, 0.35), // 0.80 Open turning pages filling frame
          new THREE.Vector3(68.0, 2.2, 1.5),    // 0.86 Entering world inside the book
          new THREE.Vector3(83.2, 2.0, 1.5),    // 0.93 Looking down inner sanctuary apse
          new THREE.Vector3(83.2, 1.55, 1.5),   // 1.00 Centered on final illuminated folio inside book
        ],
        false,
        'catmullrom',
        0.35
      ),
    []
  );

  useFrame((_, delta) => {
    const targetP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    smoothedProgress.current = THREE.MathUtils.lerp(
      smoothedProgress.current,
      targetP,
      Math.min(1, delta * 5.8)
    );

    const t = smoothedProgress.current;
    positionCurve.getPointAt(t, tmpPos);
    lookAtCurve.getPointAt(t, tmpLook);

    const desiredFocus = finalBookFocused && t > 0.88 ? 1 : 0;
    focusBlend.current = THREE.MathUtils.lerp(
      focusBlend.current,
      desiredFocus,
      Math.min(1, delta * 4.5)
    );

    if (focusBlend.current > 0.001) {
      tmpPos.lerp(focusPos, focusBlend.current);
      tmpLook.lerp(focusLook, focusBlend.current);
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    if (scene.fog instanceof THREE.FogExp2) {
      if (t < 0.32) {
        const k = THREE.MathUtils.smoothstep(t, 0.2, 0.32);
        tmpFogColor.copy(outdoorFogColor).lerp(libraryFogColor, k);
        scene.fog.color.copy(tmpFogColor);
        scene.fog.density = THREE.MathUtils.lerp(0.0022, 0.016, k);
      } else {
        const k = THREE.MathUtils.smoothstep(t, 0.78, 0.94);
        tmpFogColor.copy(libraryFogColor).lerp(innerWorldFogColor, k);
        scene.fog.color.copy(tmpFogColor);
        scene.fog.density = THREE.MathUtils.lerp(0.016, 0.011, k);
      }
    }
  });

  return null;
};
