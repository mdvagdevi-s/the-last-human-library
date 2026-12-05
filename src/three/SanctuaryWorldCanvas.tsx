import React, { Suspense, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { OceanAndSky } from './OceanAndSky';
import { RomanTempleGateway } from './RomanTempleGateway';
import { AncientLibraryChamber } from './AncientLibraryChamber';
import { ScholarsAndBookPortal } from './ScholarsAndBookPortal';
import { WorldInsideTheBook } from './WorldInsideTheBook';
import { ScrollCameraRig } from './ScrollCameraRig';

interface SanctuaryWorldCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  finalBookOpen: boolean;
  onOpenLegacy: () => void;
  onReady?: () => void;
}

const LoadingOverlay: React.FC<{ canvasReady: boolean }> = ({ canvasReady }) => {
  const { active, progress, total } = useProgress();
  if (canvasReady && !active && (total === 0 || progress >= 100)) return null;

  const pct = total === 0 && canvasReady ? 100 : Math.max(20, Math.round(progress));

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-50 bg-[#1B1714] flex flex-col items-center justify-center gap-4 px-6 text-center pointer-events-none transition-opacity duration-500"
    >
      <span className="text-xs tracking-[0.2em] uppercase text-[#88724D]">
        Entering the Sanctuary
      </span>
      <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F3EDE0]">
        The Last Human Library
      </h2>
      <div className="w-48 h-px bg-[#34261E] overflow-hidden">
        <div
          className="h-full bg-[#88724D] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const SanctuaryWorldCanvas: React.FC<SanctuaryWorldCanvasProps> = ({
  scrollProgressRef,
  finalBookOpen,
  onOpenLegacy,
  onReady,
}) => {
  const [canvasReady, setCanvasReady] = useState(false);

  return (
    <div className="relative w-full h-full bg-[#183A4A]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 44, near: 0.08, far: 480, position: [0, 2.65, 22.0] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          window.requestAnimationFrame(() => setCanvasReady(true));
          onReady?.();
        }}
      >
        {/* Subtle atmospheric perspective fog */}
        <fogExp2 attach="fog" args={['#9ec0d1', 0.0022]} />

        {/* Late-Afternoon Mediterranean Sunlight & Sky-Earth Bounce */}
        <hemisphereLight args={['#8ebad1', '#34261e', 0.62]} />
        <directionalLight
          position={[-22, 24, -42]}
          intensity={2.3}
          color="#ffe9c9"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0004}
          shadow-camera-near={1}
          shadow-camera-far={240}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={35}
          shadow-camera-bottom={-35}
        />

        <Suspense fallback={null}>
          <OceanAndSky />
          <RomanTempleGateway />
          <AncientLibraryChamber />
          <ScholarsAndBookPortal scrollProgressRef={scrollProgressRef} />
          <WorldInsideTheBook onOpenLegacy={onOpenLegacy} />
        </Suspense>

        <ScrollCameraRig
          scrollProgressRef={scrollProgressRef}
          finalBookFocused={finalBookOpen}
        />
      </Canvas>

      <LoadingOverlay canvasReady={canvasReady} />
    </div>
  );
};
