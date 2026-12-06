
import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CollectionId, SIX_COLLECTIONS } from '../data/storyData';

interface CinematicCameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedCollection: CollectionId | null;
}

export const CinematicCameraRig: React.FC<CinematicCameraRigProps> = ({
  scrollProgressRef,
  selectedCollection,
}) => {
  const { camera, scene, size } = useThree();

  const smoothedP = useRef(0);
  const focusBlend = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  const lastFocusTarget = useRef<{
    pos: THREE.Vector3;
    look: THREE.Vector3;
  }>({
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

  // Adjust FOV on narrow portrait mobile/tablet viewports so wide 3D sets stay framed.
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    const targetFov = aspect < 0.65 ? 56 : aspect < 0.9 ? 50 : 44;
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  // Seven-scene cinematic camera journey.
  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          // Scene 01: The Last Survivor
          new THREE.Vector3(0.0, 5.1, 6.2),
          new THREE.Vector3(0.6, 3.6, 15.8),
          new THREE.Vector3(-0.9, 2.5, 13.6),

          // Scene 02: The Fall of Knowledge
          new THREE.Vector3(1.6, 2.6, -5.5),
          new THREE.Vector3(-1.4, 2.4, -19.0),
          new THREE.Vector3(0.5, 2.5, -31.5),

          // Scene 03: Discovery of the Library
          new THREE.Vector3(0.0, 4.4, -38.5),
          new THREE.Vector3(0.45, 2.45, -49.5),
          new THREE.Vector3(0.85, 2.25, -56.2),

          // Scene 04: Our Mission
          new THREE.Vector3(-1.8, 2.8, -76.5),
          new THREE.Vector3(1.6, 2.7, -85.0),

          // Scene 05: The Six Collections
          new THREE.Vector3(0.0, 4.6, -110.5),
          new THREE.Vector3(0.0, 3.2, -115.2),

          // Scene 06: Why Knowledge Matters (Knowledge Wall at z ≈ -164)
          new THREE.Vector3(-1.5, 3.0, -145.5),
          new THREE.Vector3(0.8, 3.4, -148.2),

          // Scene 07: The Final Vault (Vault at z = -189)
          new THREE.Vector3(0.0, 2.7, -170.0),
          new THREE.Vector3(0.0, 2.4, -177.2),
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
          // Scene 01: The Last Survivor
          new THREE.Vector3(0.0, 5.4, -0.5),
          new THREE.Vector3(0.0, 4.8, 0.0),
          new THREE.Vector3(0.25, 1.5, 6.2),

          // Scene 02: The Fall of Knowledge
          new THREE.Vector3(0.0, 2.1, -18.5),
          new THREE.Vector3(0.0, 2.2, -28.0),
          new THREE.Vector3(0.0, 2.0, -45.0),

          // Scene 03: Discovery of the Library
          new THREE.Vector3(0.0, 1.4, -46.5),
          new THREE.Vector3(0.0, 1.65, -56.5),
          new THREE.Vector3(-0.45, 1.6, -61.2),

          // Scene 04: Our Mission
          new THREE.Vector3(0.0, 2.6, -91.0),
          new THREE.Vector3(0.0, 2.4, -93.0),

          // Scene 05: The Six Collections
          new THREE.Vector3(0.0, 2.4, -126.5),
          new THREE.Vector3(0.0, 2.3, -127.0),

          // Scene 06: Why Knowledge Matters
          new THREE.Vector3(0.0, 3.8, -163.0),
          new THREE.Vector3(0.0, 4.0, -163.5),

          // Scene 07: The Final Vault
          new THREE.Vector3(0.0, 4.4, -189.0),
          new THREE.Vector3(0.0, 5.2, -189.0),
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

    const targetP = THREE.MathUtils.clamp(
      scrollProgressRef.current,
      0,
      1
    );

    smoothedP.current = THREE.MathUtils.lerp(
      smoothedP.current,
      targetP,
      Math.min(1, dt * 5.2)
    );

    const t = smoothedP.current;

    positionCurve.getPointAt(t, tmpPos);
    lookAtCurve.getPointAt(t, tmpLook);

    // Subtle pointer parallax on desktop.
    const parallaxScale = selectedCollection ? 0.08 : 0.32;

    tmpPos.x += pointer.current.x * parallaxScale;
    tmpPos.y -= pointer.current.y * (parallaxScale * 0.45);

    // Focus override when a collection is selected.
    let hasFocus = false;

    if (selectedCollection) {
      const spec = SIX_COLLECTIONS.find(
        (collection) => collection.id === selectedCollection
      );

      if (spec) {
        hasFocus = true;

        lastFocusTarget.current.pos.set(
          spec.position[0] + spec.cameraOffset[0],
          spec.position[1] + spec.cameraOffset[1],
          spec.position[2] + spec.cameraOffset[2]
        );

        lastFocusTarget.current.look.set(
          spec.position[0],
          spec.position[1],
          spec.position[2]
        );
      }
    }

    focusBlend.current = THREE.MathUtils.lerp(
      focusBlend.current,
      hasFocus ? 1 : 0,
      Math.min(1, dt * 4.2)
    );

    if (focusBlend.current > 0.002) {
      tmpPos.lerp(
        lastFocusTarget.current.pos,
        focusBlend.current
      );

      tmpLook.lerp(
        lastFocusTarget.current.look,
        focusBlend.current
      );
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    // Dynamic fog color and density across the journey.
    if (scene.fog instanceof THREE.FogExp2) {
      if (t < 0.26) {
        tmpFog.copy(fogEmeraldDark).lerp(
          fogEmeraldMid,
          THREE.MathUtils.smoothstep(t, 0.1, 0.26)
        );

        scene.fog.color.copy(tmpFog);

        scene.fog.density = THREE.MathUtils.lerp(
          0.022,
          0.028,
          THREE.MathUtils.smoothstep(t, 0.1, 0.24)
        );
      } else if (t < 0.76) {
        scene.fog.color.copy(fogEmeraldMid);
        scene.fog.density = 0.017;
      } else {
        const k = THREE.MathUtils.smoothstep(t, 0.78, 0.96);

        tmpFog.copy(fogEmeraldMid).lerp(fogWarmVault, k);

        scene.fog.color.copy(tmpFog);

        scene.fog.density = THREE.MathUtils.lerp(
          0.017,
          0.013,
          k
        );
      }
    }
  });

  return null;
};