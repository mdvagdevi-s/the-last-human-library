
import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';

import {
  CollectionId,
  ExplorerAnimState,
  SIX_COLLECTIONS,
} from '../data/storyData';

interface HumanExplorerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedCollection: CollectionId | null;
  hoveredCollection: CollectionId | null;
  onAnimStateChange?: (state: ExplorerAnimState) => void;
}

interface ExplorerWaypoint {
  t: number;
  pos: THREE.Vector3;
  yaw: number;
  anim: ExplorerAnimState;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches
  );

// Seven-scene explorer choreography synchronized with SCENE_CHAPTERS and CinematicCameraRig.
const WAYPOINTS: ExplorerWaypoint[] = [
  // Scene 01: The Last Survivor (0.00 - 0.14)
  { t: 0.0, pos: new THREE.Vector3(0, 0, 8.2), yaw: Math.PI, anim: 'Idle' },
  { t: 0.06, pos: new THREE.Vector3(0, 0, 8.0), yaw: Math.PI * 0.92, anim: 'Looking' },
  { t: 0.115, pos: new THREE.Vector3(0.35, 0, 7.3), yaw: Math.PI * 1.08, anim: 'Reaching' },

  // Scene 02: The Fall of Knowledge (0.14 - 0.28)
  { t: 0.16, pos: new THREE.Vector3(0.15, 0, -10.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.215, pos: new THREE.Vector3(-0.2, 0, -23.5), yaw: Math.PI * 0.85, anim: 'Looking' },
  { t: 0.27, pos: new THREE.Vector3(0, 0, -34.0), yaw: Math.PI, anim: 'Walking' },

  // Scene 03: Discovery of the Library (0.28 - 0.44)
  { t: 0.315, pos: new THREE.Vector3(0, 0.25, -45.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.36, pos: new THREE.Vector3(0, 0.72, -55.0), yaw: Math.PI, anim: 'Walking' },
  { t: 0.39, pos: new THREE.Vector3(-0.25, 0.88, -59.5), yaw: Math.PI * 1.25, anim: 'Discovery' },
  { t: 0.415, pos: new THREE.Vector3(-0.35, 0.90, -61.0), yaw: Math.PI * 1.32, anim: 'Reaching' },
  { t: 0.44, pos: new THREE.Vector3(0, 0.52, -68.5), yaw: Math.PI, anim: 'Walking' },

  // Scene 04: Our Mission (0.44 - 0.59)
  { t: 0.48, pos: new THREE.Vector3(0, 0, -83.0), yaw: Math.PI, anim: 'Walking' },
  { t: 0.525, pos: new THREE.Vector3(0, 0, -90.5), yaw: Math.PI * 0.95, anim: 'Discovery' },
  { t: 0.58, pos: new THREE.Vector3(0, 0, -102.0), yaw: Math.PI, anim: 'Walking' },

  // Scene 05: The Six Collections (0.59 - 0.76)
  { t: 0.625, pos: new THREE.Vector3(0, 0, -118.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.68, pos: new THREE.Vector3(0, 0, -120.5), yaw: Math.PI, anim: 'Looking' },
  { t: 0.735, pos: new THREE.Vector3(0, 0, -123.5), yaw: Math.PI, anim: 'Discovery' },

  // Scene 06: Why Knowledge Matters (0.76 - 0.90)
  { t: 0.795, pos: new THREE.Vector3(0, 0, -151.0), yaw: Math.PI, anim: 'Standing' },
  { t: 0.845, pos: new THREE.Vector3(0, 0, -153.5), yaw: Math.PI, anim: 'Discovery' },

  // Scene 07: The Final Vault (0.90 - 1.00)
  { t: 0.905, pos: new THREE.Vector3(0, 0, -165.0), yaw: Math.PI, anim: 'Walking' },
  { t: 0.945, pos: new THREE.Vector3(0, 0, -176.5), yaw: Math.PI, anim: 'Walking' },
  { t: 1.0, pos: new THREE.Vector3(0, 0, -182.0), yaw: Math.PI, anim: 'Standing' },
];

export const HumanExplorer: React.FC<HumanExplorerProps> = ({
  scrollProgressRef,
  selectedCollection,
  hoveredCollection,
  onAnimStateChange,
}) => {
  const gltf = useGLTF('/models/explorer.glb');

  const clonedScene = useMemo(
    () => SkeletonUtils.clone(gltf.scene),
    [gltf.scene]
  );

  const groupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentAnimRef = useRef<ExplorerAnimState>('Idle');

  const smoothedProgress = useRef(0);
  const lastScrollRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  // Reusable collection lookup, avoiding repeated array searches in useFrame.
  const collectionMap = useMemo(
    () => new Map(SIX_COLLECTIONS.map((collection) => [collection.id, collection])),
    []
  );

  // Initialize skeletal animation mixer.
  useEffect(() => {
    const mixer = new THREE.AnimationMixer(clonedScene);
    mixerRef.current = mixer;

    const actions: Record<string, THREE.AnimationAction> = {};

    gltf.animations.forEach((clip) => {
      const action = mixer.clipAction(clip);
      action.enabled = true;
      actions[clip.name] = action;
    });

    actionsRef.current = actions;

    if (actions.Idle) {
      actions.Idle.reset().play();
      currentAnimRef.current = 'Idle';
      onAnimStateChange?.('Idle');
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      mixerRef.current = null;
      actionsRef.current = {};
    };
  }, [clonedScene, gltf.animations, onAnimStateChange]);

  // Switch between skeletal animation states.
  const switchAnimation = (
    nextState: ExplorerAnimState,
    fadeSeconds = 0.5
  ) => {
    if (currentAnimRef.current === nextState) return;

    const actions = actionsRef.current;
    const previousAction = actions[currentAnimRef.current];
    const nextAction = actions[nextState];

    if (!nextAction) return;

    nextAction.reset();
    nextAction.enabled = true;

    nextAction.setEffectiveTimeScale(
      nextState === 'Walking' ? 1.15 : 1.0
    );

    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (previousAction && previousAction !== nextAction) {
      previousAction.crossFadeTo(nextAction, fadeSeconds, true);
    }

    currentAnimRef.current = nextState;
    onAnimStateChange?.(nextState);
  };

  // Main character animation and movement.
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    mixerRef.current?.update(dt);

    const targetProgress = THREE.MathUtils.clamp(
      scrollProgressRef.current,
      0,
      1
    );

    const progressDelta = Math.abs(
      targetProgress - lastScrollRef.current
    );

    lastScrollRef.current = targetProgress;

    // Detect scroll speed.
    const currentVelocity = progressDelta / Math.max(dt, 0.001);

    scrollVelocityRef.current = THREE.MathUtils.lerp(
      scrollVelocityRef.current,
      currentVelocity,
      Math.min(1, dt * 8)
    );

    // Smooth the character's path.
    smoothedProgress.current = THREE.MathUtils.lerp(
      smoothedProgress.current,
      targetProgress,
      Math.min(1, dt * 6.5)
    );

    const t = smoothedProgress.current;

    // Locate the current waypoint segment.
    let w0 = WAYPOINTS[0];
    let w1 = WAYPOINTS[WAYPOINTS.length - 1];

    for (let i = 0; i < WAYPOINTS.length - 1; i++) {
      if (
        t >= WAYPOINTS[i].t &&
        t <= WAYPOINTS[i + 1].t
      ) {
        w0 = WAYPOINTS[i];
        w1 = WAYPOINTS[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, w1.t - w0.t);

    const alpha = THREE.MathUtils.smoothstep(
      (t - w0.t) / span,
      0,
      1
    );

    tmpPos.lerpVectors(w0.pos, w1.pos, alpha);

    let desiredYaw = THREE.MathUtils.lerp(
      w0.yaw,
      w1.yaw,
      alpha
    );

    let desiredAnim: ExplorerAnimState =
      alpha < 0.55 ? w0.anim : w1.anim;

    // Walk while the visitor moves quickly.
    if (
      scrollVelocityRef.current > 0.028 &&
      t > 0.09 &&
      t < 0.95 &&
      !selectedCollection
    ) {
      desiredAnim = 'Walking';
    }

    // Collection interaction.
    const activeCollectionId =
      selectedCollection ?? hoveredCollection;

    if (
      activeCollectionId &&
      t > 0.54 &&
      t < 0.78
    ) {
      const collection = collectionMap.get(activeCollectionId);

      if (collection) {
        const dx = collection.position[0] - tmpPos.x;
        const dz = collection.position[2] - tmpPos.z;

        desiredYaw = Math.atan2(dx, dz);

        desiredAnim = selectedCollection
          ? 'Interaction'
          : 'Reaching';
      }
    }

    // Apply position and smooth rotation.
    if (groupRef.current) {
      groupRef.current.position.copy(tmpPos);

      const currentYaw = groupRef.current.rotation.y;

      let difference = desiredYaw - currentYaw;

      difference = THREE.MathUtils.euclideanModulo(
        difference + Math.PI,
        Math.PI * 2
      ) - Math.PI;

      // Frame-rate independent rotational smoothing.
      const rotationAlpha = 1 - Math.exp(-6.5 * dt);

      groupRef.current.rotation.y =
        currentYaw + difference * rotationAlpha;
    }

    switchAnimation(desiredAnim, 0.48);
  });

  return (
    <group
      ref={groupRef}
      name="HumanExplorerActor"
      position={[0, 0, 8.2]}
      rotation={[0, Math.PI, 0]}
    >
      <primitive object={clonedScene} />

      {/* Warm handheld lantern glow */}
      {!IS_MOBILE && (
        <pointLight
          position={[0.32, 1.25, 0.28]}
          intensity={4.2}
          distance={13}
          decay={1.8}
          color="#f2b45c"
        />
      )}

      {/* Visible golden lantern */}
      <mesh position={[0.28, 1.15, 0.25]}>
        <sphereGeometry args={[0.045, 12, 12]} />

        <meshStandardMaterial
          color="#ffe3a8"
          emissive="#e2a44d"
          emissiveIntensity={3.5}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

useGLTF.preload('/models/explorer.glb');
