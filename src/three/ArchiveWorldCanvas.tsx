
import React, { Suspense, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, useProgress } from '@react-three/drei';

import {
  ArchiveRelic,
  CollectionId,
  ExplorerAnimState,
} from '../data/storyData';

import { AtmosphericEnvironment } from './AtmosphericEnvironment';
import { HumanExplorer } from './HumanExplorer';
import { Scene01SurvivorAndFall } from './Scene01SurvivorAndFall';
import { Scene03DiscoveryBook } from './Scene03DiscoveryBook';
import { Scene04MissionAnd06Archive } from './Scene04MissionAnd06Archive';
import { Scene05SixCollections } from './Scene05SixCollections';
import { Scene07WallAnd08Vault } from './Scene07WallAnd08Vault';
import { CinematicCameraRig } from './CinematicCameraRig';

interface ArchiveWorldCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredCollection: CollectionId | null;
  selectedCollection: CollectionId | null;
  selectedRelic: ArchiveRelic | null;
  activeWallFacet: number;
  onHoverCollection: (id: CollectionId | null) => void;
  onSelectCollection: (id: CollectionId) => void;
  onSelectRelic: (relic: ArchiveRelic) => void;
  onExplorerAnimChange?: (state: ExplorerAnimState) => void;
  onReady?: () => void;
}

const LoadingCurtain: React.FC<{ ready: boolean }> = ({ ready }) => {
  const { active, progress, total } = useProgress();

  const loadingComplete =
    ready && !active && (total === 0 || progress >= 100);

  if (loadingComplete) return null;

  const percentage =
    total === 0 && ready ? 100 : Math.max(18, Math.round(progress));

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[#04100C] px-6 text-center pointer-events-none"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.34em] text-[#C89D48]">
        Entering the Vault
      </span>

      <h2 className="font-monument text-xl sm:text-4xl tracking-[0.12em] text-[#F7F1E5]">
        THE LAST HUMAN LIBRARY
      </h2>

      <div className="h-px w-56 overflow-hidden bg-[#1B3A2E]">
        <div
          className="h-full bg-gradient-to-r from-[#8A6826] via-[#E2BE74] to-[#8A6826] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="font-display text-sm italic text-[#CBB999]/80">
        “When everything is forgotten, we remember.”
      </p>

      <p className="font-mono text-[9px] tracking-widest text-[#CBB999]/50">
        {percentage}%
      </p>
    </div>
  );
};

export const ArchiveWorldCanvas: React.FC<ArchiveWorldCanvasProps> = ({
  scrollProgressRef,
  hoveredCollection,
  selectedCollection,
  selectedRelic,
  activeWallFacet,
  onHoverCollection,
  onSelectCollection,
  onSelectRelic,
  onExplorerAnimChange,
  onReady,
}) => {
  const [canvasReady, setCanvasReady] = useState(false);

  // Detect mobile devices.
  const isMobile =
    typeof window !== 'undefined' &&
    (
      window.innerWidth < 768 ||
      window.matchMedia('(pointer: coarse)').matches
    );

  // Detect hardware capabilities.
  const hardwareConcurrency =
    typeof navigator !== 'undefined'
      ? navigator.hardwareConcurrency || 8
      : 8;

  const deviceMemory =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;

  const isLowPowerDevice =
    hardwareConcurrency <= 4 ||
    (deviceMemory !== undefined && deviceMemory <= 4);

  const isLowQuality = isMobile || isLowPowerDevice;

  // Rendering quality.
 const pixelRatio: number | [number, number] = isMobile
  ? 0.75
  : isLowPowerDevice
    ? 1
    : [1, 1.35];

  // Particle count.
  const particleCount = isMobile
    ? 80
    : isLowPowerDevice
      ? 180
      : 1000;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#04100C]">
      <Canvas
        shadows={!isLowQuality}
        dpr={pixelRatio}
        camera={{
          fov: 44,
          near: 0.1,
          far: 320,
          position: [0, 5.1, 6.2],
        }}
        gl={{
          antialias: !isLowQuality,
          powerPreference: isLowQuality ? 'low-power' : 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = !isLowQuality;

          if (!isLowQuality) {
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
          }

          requestAnimationFrame(() => {
            setCanvasReady(true);
          });

          onReady?.();
        }}
        onPointerMissed={() => onHoverCollection(null)}
      >
        <color attach="background" args={['#04100C']} />
        <fogExp2 attach="fog" args={['#051610', 0.021]} />

        {/* Main lighting */}
        <hemisphereLight args={['#1d5943', '#15100b', 0.52]} />

        <ambientLight
          intensity={isLowQuality ? 0.65 : 0.25}
          color="#d5c3a1"
        />

        <directionalLight
          position={[14, 24, 18]}
          intensity={1.35}
          color="#f2d29b"
          castShadow={!isLowQuality}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0005}
        />

        <Suspense fallback={null}>
          {/* Desktop environment reflections */}
          {!isLowQuality && (
            <Environment
              preset="night"
              environmentIntensity={0.35}
            />
          )}

          {/* Atmospheric effects */}
          <AtmosphericEnvironment count={particleCount} />

          {/* Explorer */}
          <HumanExplorer
            scrollProgressRef={scrollProgressRef}
            selectedCollection={selectedCollection}
            hoveredCollection={hoveredCollection}
            onAnimStateChange={onExplorerAnimChange}
          />

          {/* Scene 01 */}
          <Scene01SurvivorAndFall />

          {/* Scene 03 */}
          <Scene03DiscoveryBook />

          {/* Scenes 04 and 06 */}
          <Scene04MissionAnd06Archive
            selectedRelicId={selectedRelic?.id ?? null}
            onSelectRelic={onSelectRelic}
          />

          {/* Scene 05 */}
          <Scene05SixCollections
            hoveredCollection={hoveredCollection}
            selectedCollection={selectedCollection}
            onHoverCollection={onHoverCollection}
            onSelectCollection={onSelectCollection}
          />

          {/* Scenes 07 and 08 */}
          <Scene07WallAnd08Vault
            activeFacetIndex={activeWallFacet}
          />
        </Suspense>

        {/* Cinematic camera movement */}
        <CinematicCameraRig
          scrollProgressRef={scrollProgressRef}
          selectedCollection={selectedCollection}
          selectedRelic={selectedRelic}
        />
      </Canvas>

      <LoadingCurtain ready={canvasReady} />
    </div>
  );
};
