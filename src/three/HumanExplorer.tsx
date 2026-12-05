import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import { CollectionId, ExplorerAnimState, SIX_COLLECTIONS } from '../data/storyData';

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

/**
 * Continuous spatial path and state choreography for the 3D Human Explorer
 * across all 8 scenes so the character guides the visitor through the entire journey.
 */
const WAYPOINTS: ExplorerWaypoint[] = [
  // Scene 01: Inside/base of the Giant Human Silhouette, breathing, looking & reaching
  { t: 0.0, pos: new THREE.Vector3(0, 0, 8.2), yaw: Math.PI, anim: 'Idle' },
  { t: 0.06, pos: new THREE.Vector3(0, 0, 8.0), yaw: Math.PI * 0.92, anim: 'Looking' },
  { t: 0.105, pos: new THREE.Vector3(0.35, 0, 7.3), yaw: Math.PI * 1.08, anim: 'Reaching' },

  // Scene 02: Walking through the ruined civilization corridor
  { t: 0.14, pos: new THREE.Vector3(0.15, 0, -10.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.19, pos: new THREE.Vector3(-0.2, 0, -23.5), yaw: Math.PI * 0.85, anim: 'Looking' },
  { t: 0.235, pos: new THREE.Vector3(0.0, 0, -34.0), yaw: Math.PI, anim: 'Walking' },

  // Scene 03: Walking onto the Giant Book's golden page pathway, pausing & reaching
  { t: 0.275, pos: new THREE.Vector3(0, 0.25, -45.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.315, pos: new THREE.Vector3(0, 0.72, -55.0), yaw: Math.PI, anim: 'Walking' },
  { t: 0.345, pos: new THREE.Vector3(-0.25, 0.88, -59.5), yaw: Math.PI * 1.25, anim: 'Discovery' },
  { t: 0.37, pos: new THREE.Vector3(-0.35, 0.90, -61.0), yaw: Math.PI * 1.32, anim: 'Reaching' },
  { t: 0.395, pos: new THREE.Vector3(0, 0.52, -68.5), yaw: Math.PI, anim: 'Walking' },

  // Scene 04: Entering the Monumental Mission Archive Chamber
  { t: 0.43, pos: new THREE.Vector3(0, 0, -83.0), yaw: Math.PI, anim: 'Walking' },
  { t: 0.47, pos: new THREE.Vector3(0, 0, -90.5), yaw: Math.PI * 0.95, anim: 'Discovery' },
  { t: 0.51, pos: new THREE.Vector3(0, 0, -102.0), yaw: Math.PI, anim: 'Walking' },

  // Scene 05: Center of the Six Collections Amphitheater
  { t: 0.545, pos: new THREE.Vector3(0, 0, -118.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.595, pos: new THREE.Vector3(0, 0, -120.5), yaw: Math.PI, anim: 'Looking' },
  { t: 0.655, pos: new THREE.Vector3(0, 0, -123.5), yaw: Math.PI, anim: 'Discovery' },

  // Scene 06: Walking across the suspended bridge inside the Massive Circular Archive
  { t: 0.70, pos: new THREE.Vector3(0, 0.6, -153.5), yaw: Math.PI, anim: 'Walking' },
  { t: 0.745, pos: new THREE.Vector3(0.3, 0.6, -163.0), yaw: Math.PI * 0.88, anim: 'Walking' },
  { t: 0.785, pos: new THREE.Vector3(0, 0.6, -172.5), yaw: Math.PI * 1.1, anim: 'Looking' },

  // Scene 07: Standing before the Gigantic Glowing Archive Wall
  { t: 0.835, pos: new THREE.Vector3(0, 0, -193.0), yaw: Math.PI, anim: 'Standing' },
  { t: 0.885, pos: new THREE.Vector3(0, 0, -195.5), yaw: Math.PI, anim: 'Discovery' },

  // Scene 08: Standing silhouetted before the Enormous Vault Doorway
  { t: 0.935, pos: new THREE.Vector3(0, 0, -218.5), yaw: Math.PI, anim: 'Walking' },
  { t: 1.0, pos: new THREE.Vector3(0, 0, -224.0), yaw: Math.PI, anim: 'Standing' },
];

export const HumanExplorer: React.FC<HumanExplorerProps> = ({
  scrollProgressRef,
  selectedCollection,
  hoveredCollection,
  onAnimStateChange,
}) => {
  const gltf = useGLTF('/models/explorer.glb');
  const clonedScene = useMemo(() => SkeletonUtils.clone(gltf.scene), [gltf.scene]);

  const groupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentAnimRef = useRef<ExplorerAnimState>('Idle');
  const smoothedProgress = useRef(0);
  const lastScrollRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  // Initialize AnimationMixer & all 7 skeletal AnimationClips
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

    // Start in Idle
    if (actions.Idle) {
      actions.Idle.reset().play();
      currentAnimRef.current = 'Idle';
      onAnimStateChange?.('Idle');
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [clonedScene, gltf.animations, onAnimStateChange]);

  const switchAnimation = (nextState: ExplorerAnimState, fadeSeconds = 0.5) => {
    if (currentAnimRef.current === nextState) return;
    const actions = actionsRef.current;
    const prevAction = actions[currentAnimRef.current];
    const nextAction = actions[nextState];
    if (!nextAction) return;

    nextAction.reset();
    nextAction.enabled = true;
    nextAction.setEffectiveTimeScale(nextState === 'Walking' ? 1.15 : 1.0);
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.crossFadeTo(nextAction, fadeSeconds, true);
    }

    currentAnimRef.current = nextState;
    onAnimStateChange?.(nextState);
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    mixerRef.current?.update(dt);

    const targetP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const deltaP = Math.abs(targetP - lastScrollRef.current);
    lastScrollRef.current = targetP;

    // Smooth scroll velocity detection so character walks naturally while scrolling through open paths
    scrollVelocityRef.current = THREE.MathUtils.lerp(
      scrollVelocityRef.current,
      deltaP / Math.max(dt, 0.001),
      Math.min(1, dt * 8)
    );

    smoothedProgress.current = THREE.MathUtils.lerp(
      smoothedProgress.current,
      targetP,
      Math.min(1, dt * 6.5)
    );
    const t = smoothedProgress.current;

    // Interpolate waypoint transform
    let w0 = WAYPOINTS[0];
    let w1 = WAYPOINTS[WAYPOINTS.length - 1];
    for (let i = 0; i < WAYPOINTS.length - 1; i++) {
      if (t >= WAYPOINTS[i].t && t <= WAYPOINTS[i + 1].t) {
        w0 = WAYPOINTS[i];
        w1 = WAYPOINTS[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, w1.t - w0.t);
    const alpha = THREE.MathUtils.smoothstep((t - w0.t) / span, 0, 1);
    tmpPos.lerpVectors(w0.pos, w1.pos, alpha);

    let desiredYaw = THREE.MathUtils.lerp(w0.yaw, w1.yaw, alpha);
    let desiredAnim: ExplorerAnimState = alpha < 0.55 ? w0.anim : w1.anim;

    // If visitor is actively scrolling fast between stations, blend into Walking
    if (
      scrollVelocityRef.current > 0.028 &&
      t > 0.09 &&
      t < 0.96 &&
      !selectedCollection
    ) {
      desiredAnim = 'Walking';
    }

    // Override when user hovers or selects one of the Six Collections
    const activeColId = selectedCollection ?? hoveredCollection;
    if (activeColId && t > 0.48 && t < 0.72) {
      const col = SIX_COLLECTIONS.find((c) => c.id === activeColId);
      if (col && groupRef.current) {
        const dx = col.position[0] - tmpPos.x;
        const dz = col.position[2] - tmpPos.z;
        desiredYaw = Math.atan2(dx, dz);
        desiredAnim = selectedCollection ? 'Interaction' : 'Reaching';
      }
    }

    if (groupRef.current) {
      groupRef.current.position.copy(tmpPos);
      // Smoothly rotate towards target yaw
      const curY = groupRef.current.rotation.y;
      let diff = desiredYaw - curY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y = curY + diff * Math.min(1, dt * 6.5);
    }

    switchAnimation(desiredAnim, 0.48);
  });

  return (
    <group ref={groupRef} name="HumanExplorerActor" position={[0, 0, 8.2]} rotation={[0, Math.PI, 0]}>
      <primitive object={clonedScene} />

      {/* Warm handheld/belt lantern glow illuminating pages & stone near the explorer */}
      <pointLight
        position={[0.32, 1.25, 0.28]}
        intensity={4.2}
        distance={13}
        decay={1.8}
        color="#f2b45c"
      />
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
