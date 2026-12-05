import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Eye, Sparkles } from 'lucide-react';
import {
  ARCHIVE_RELICS,
  ArchiveRelic,
  CollectionId,
  ExplorerAnimState,
  KNOWLEDGE_WALL_FACETS,
  MISSION_PRINCIPLES,
  SCENE_CHAPTERS,
  SIX_COLLECTIONS,
} from '../data/storyData';
import { VaultNavbar, SceneProgressRail } from './VaultNavbar';
import {
  CollectionInspectorModal,
  RelicInspectorModal,
} from './CollectionInspectorModal';
import { AboutOrganizationModal } from './AboutOrganizationModal';
import { Footer } from './Footer';
const ArchiveWorldCanvas = lazy(() =>
  import('../three/ArchiveWorldCanvas').then((m) => ({
    default: m.ArchiveWorldCanvas,
  }))
);

gsap.registerPlugin(ScrollTrigger);

function checkWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const SCROLL_DISTANCE = 9200;

export const LastHumanLibraryExperience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeScene, setActiveScene] = useState(0);
  const [scrollP, setScrollP] = useState(0);
  const [hoveredCollection, setHoveredCollection] = useState<CollectionId | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<CollectionId | null>(null);
  const [selectedRelic, setSelectedRelic] = useState<ArchiveRelic | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [activeWallFacet, setActiveWallFacet] = useState(0);
  const [explorerAnim, setExplorerAnim] = useState<ExplorerAnimState>('Idle');
  const [hasWebGL] = useState(() => checkWebGLAvailable());
  const [force3D, setForce3D] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('3d') === '1';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const showFallback = !hasWebGL || (reducedMotion && !force3D);

  // Initialize Lenis smooth scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    if (showFallback) {
      triggerRef.current = null;
      return;
    }

    // Use a more direct touch response on phones while keeping
    // the smoother, slower wheel experience on desktop.
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    const lenis = new Lenis({
      duration: isTouchDevice ? 0.65 : 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !isTouchDevice,
      syncTouch: isTouchDevice,
      syncTouchLerp: 0.12,
      touchInertiaExponent: 1.5,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      let lastIdx = 0;

      const tween = gsap.to(scrollProgressRef, {
        current: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: `+=${SCROLL_DISTANCE}`,
          pin: stageRef.current,
          // Less camera lag on touch screens; preserve desktop timing.
          scrub: isTouchDevice ? 0.25 : 1.05,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            scrollProgressRef.current = p;
            setScrollP(p);

            let idx = 0;
            for (let i = 0; i < SCENE_CHAPTERS.length; i++) {
              if (p >= SCENE_CHAPTERS[i].progressStart) {
                idx = i;
              }
            }
            if (idx !== lastIdx) {
              lastIdx = idx;
              setActiveScene(idx);
              // Clear focus modals when scrolling out of their scene
              if (idx !== 4) setSelectedCollection(null);
              if (idx !== 5) setSelectedRelic(null);
            }
          },
        },
      });

      triggerRef.current = tween.scrollTrigger ?? null;
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [showFallback]);

  // Cycle Scene 07 Knowledge Wall eras gently when user is in Scene 07
  useEffect(() => {
    if (activeScene !== 6) return;
    const timer = window.setInterval(() => {
      setActiveWallFacet((prev) => (prev + 1) % KNOWLEDGE_WALL_FACETS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [activeScene]);

  const jumpToScene = useCallback(
    (sceneIdx: number) => {
      const ch = SCENE_CHAPTERS[sceneIdx];
      if (!ch) return;
      setSelectedCollection(null);
      setSelectedRelic(null);

      if (showFallback) {
        const el = document.getElementById(ch.id);
        el?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const st = triggerRef.current;
      const targetY = st
        ? st.start + (st.end - st.start) * ch.progressCenter
        : ch.progressCenter * SCROLL_DISTANCE;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 1.6 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [showFallback]
  );

  // Scene 02 progressive text reveal factor (0..1)
  const scene02Local = Math.min(
    1,
    Math.max(0, (scrollP - 0.125) / (0.245 - 0.125))
  );

  // Graceful non-WebGL / Reduced-Motion Accessible Fallback
  if (showFallback) {
    return (
      <div className="min-h-screen bg-[#04100C] text-[#F7F1E5]">
        <VaultNavbar
          activeSceneIndex={activeScene}
          onJumpToScene={jumpToScene}
          onOpenAbout={() => setAboutOpen(true)}
        />
        <main className="pt-24 pb-20 px-6 max-w-5xl mx-auto space-y-20">
          {!hasWebGL ? null : (
            <div className="rounded border border-[#C89D48]/35 bg-[#071A14] p-4 flex items-center justify-between gap-4">
              <p className="text-xs text-[#EADCC3]">
                Reduced motion mode is active. You can still launch the full 3D archive experience.
              </p>
              <button
                type="button"
                onClick={() => setForce3D(true)}
                className="rounded bg-[#C89D48] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#04100C] font-medium cursor-pointer"
              >
                Enable 3D World
              </button>
            </div>
          )}

          <section id="scene-01" className="space-y-4 border-b border-[#C89D48]/20 pb-14">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#C89D48]">
              01 — The Last Survivor
            </span>
            <h1 className="font-monument text-4xl sm:text-6xl tracking-[0.12em]">
              THE LAST HUMAN LIBRARY
            </h1>
            <p className="font-display italic text-2xl text-[#EADCC3]">
              “Before humanity disappears, its knowledge must survive.”
            </p>
          </section>

          <section id="scene-02" className="space-y-4 border-b border-[#C89D48]/20 pb-14">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#C89D48]">
              02 — The Fall of Human Knowledge
            </span>
            <h2 className="font-monument text-3xl sm:text-4xl">
              WHAT IF EVERYTHING HUMANITY KNEW... DISAPPEARED?
            </h2>
            <p className="text-base text-[#EADCC3]/90 leading-relaxed max-w-2xl">
              Books vanished. Historical records were destroyed. Languages fell silent. Scientific discoveries were forgotten. The knowledge built over thousands of years stood on the edge of extinction.
            </p>
          </section>

          <section id="scene-04" className="space-y-6 border-b border-[#C89D48]/20 pb-14">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#C89D48]">
              04 — Our Mission
            </span>
            <h2 className="font-monument text-3xl sm:text-4xl">
              WE ARE THE KEEPERS OF WHAT REMAINS.
            </h2>
            <p className="text-base text-[#EADCC3]/90 max-w-2xl">
              An independent organization dedicated to protecting the remaining knowledge of humanity. We preserve the discoveries, stories, expressions and traditions that make us human.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MISSION_PRINCIPLES.map((p) => (
                <div key={p.number} className="rounded border border-[#C89D48]/30 bg-[#071A14] p-5">
                  <div className="font-mono text-xs text-[#C89D48]">{p.number} — {p.title}</div>
                  <p className="mt-2 text-sm text-[#EADCC3]/85">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="scene-05" className="space-y-6 border-b border-[#C89D48]/20 pb-14">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#C89D48]">
              05 — The Six Collections
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SIX_COLLECTIONS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedCollection(col.id)}
                  className="text-left rounded border border-[#C89D48]/35 bg-[#071A14] p-5 hover:border-[#E2BE74] transition-colors cursor-pointer"
                >
                  <div className="font-mono text-xs text-[#C89D48]">Collection {col.number}</div>
                  <h3 className="mt-1 font-monument text-xl text-[#F7F1E5]">{col.title}</h3>
                  <p className="mt-2 text-sm text-[#EADCC3]/85">{col.shortDesc}</p>
                </button>
              ))}
            </div>
          </section>

          <section id="scene-08" className="space-y-5">
            <h2 className="font-monument text-3xl sm:text-5xl">
              THE FUTURE MAY FORGET. WE NEVER WILL.
            </h2>
            <p className="font-display italic text-xl text-[#E2BE74]">
              “When everything is forgotten, we remember.”
            </p>
          </section>
        </main>
        <CollectionInspectorModal
          selectedCollectionId={selectedCollection}
          onSelectCollection={setSelectedCollection}
        />
        <AboutOrganizationModal
          open={aboutOpen}
          onClose={() => setAboutOpen(false)}
          onJumpToCollections={() => jumpToScene(4)}
          onJumpToMission={() => jumpToScene(3)}
        />
        <Footer />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative bg-[#04100C] text-[#F7F1E5]">
      <VaultNavbar
        activeSceneIndex={activeScene}
        onJumpToScene={jumpToScene}
        onOpenAbout={() => setAboutOpen(true)}
      />

      {/* Pinned Full-Viewport 3D Sanctuary Stage */}
      <div ref={stageRef} className="relative w-full h-screen overflow-hidden">
        <Suspense
  fallback={
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#04100C] px-6 text-center">
      <div className="h-10 w-10 rounded-full border-2 border-[#C89D48]/25 border-t-[#C89D48] animate-spin" />

      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.35em] text-[#C89D48]">
        THE LAST HUMAN LIBRARY
      </p>

      <h2 className="mt-3 font-display text-xl italic text-[#EADCC3]">
        Awakening the archive...
      </h2>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#CBB999]/65">
        Preparing the preserved memories of humanity.
      </p>
    </div>
  }
>
          <ArchiveWorldCanvas
            scrollProgressRef={scrollProgressRef}
            hoveredCollection={hoveredCollection}
            selectedCollection={selectedCollection}
            selectedRelic={selectedRelic}
            activeWallFacet={activeWallFacet}
            onHoverCollection={setHoveredCollection}
            onSelectCollection={(id) => {
              setSelectedRelic(null);
              setSelectedCollection(id);
            }}
            onSelectRelic={(relic) => {
              setSelectedCollection(null);
              setSelectedRelic(relic);
            }}
            onExplorerAnimChange={setExplorerAnim}
          />
        </Suspense>

        {/* Subtle Atmospheric Vignette keeping HUD legible without flattening 3D depth */}
        <div className="pointer-events-none absolute inset-0 vault-vignette" />

        {/* Right-edge 8-Scene Navigation Rail */}
        <SceneProgressRail
          chapters={SCENE_CHAPTERS}
          activeSceneIndex={activeScene}
          onJumpToScene={jumpToScene}
        />

        {/* =================================================================
            SCENE-BY-SCENE CINEMATIC STORYTELLING OVERLAYS
            ================================================================= */}
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between gap-3 pt-[5.5rem] pb-3 px-3 sm:gap-0 sm:pt-20 sm:pb-7 sm:px-10">
          <AnimatePresence mode="wait">
            {/* SCENE 01 — THE LAST SURVIVOR */}
            {activeScene === 0 && (
              <motion.div
                key="overlay-01"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="my-auto max-w-2xl"
              >
                <span className="inline-block font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#C89D48]">
                  01 · The Last Survivor
                </span>
                <h1 className="mt-3 font-monument text-3xl sm:text-5xl lg:text-6xl font-medium tracking-[0.12em] leading-[1.08] text-[#F7F1E5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
                  THE LAST HUMAN LIBRARY
                </h1>
                <p className="mt-4 font-display italic text-xl sm:text-2xl text-[#EADCC3] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                  “Before humanity disappears, its knowledge must survive.”
                </p>
                <p className="mt-3 text-xs sm:text-sm text-[#CBB999]/90 max-w-md leading-relaxed">
                  Hidden away from a forgotten world, an independent sanctuary guards everything that defines human civilization.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-5 pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => jumpToScene(1)}
                    className="group inline-flex items-center gap-3 rounded-sm border border-[#C89D48]/70 bg-[#071A14]/75 px-5 py-3 font-mono text-xs uppercase tracking-[0.24em] text-[#F7F1E5] hover:bg-[#C89D48] hover:text-[#04100C] transition-all duration-300 backdrop-blur-md cursor-pointer"
                  >
                    <span>ENTER THE ARCHIVE</span>
                    <ArrowDown className="w-3.5 h-3.5 animate-scroll-cue" />
                  </button>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C89D48]/80">
                    Scroll to begin journey
                  </span>
                </div>
              </motion.div>
            )}

            {/* SCENE 02 — THE FALL OF HUMAN KNOWLEDGE */}
            {activeScene === 1 && (
              <motion.div
                key="overlay-02"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="my-auto max-w-2xl"
              >
                <div className="rounded-md border border-[#C89D48]/25 bg-[#04100C]/65 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#D98C36]">
                    02 · The Fall of Human Knowledge
                  </span>
                  <h2 className="mt-3 font-monument text-2xl sm:text-4xl tracking-[0.08em] leading-[1.15] text-[#F7F1E5]">
                    “WHAT IF EVERYTHING HUMANITY KNEW... DISAPPEARED?”
                  </h2>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: scene02Local > 0.14 ? 1 : 0.45,
                      y: 0,
                    }}
                    transition={{ duration: 0.5 }}
                    className="mt-4 text-sm sm:text-base leading-relaxed text-[#EADCC3]"
                  >
                    Books vanished. Historical records were destroyed. Languages fell silent. Scientific discoveries were forgotten.
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: scene02Local > 0.36 ? 1 : 0.35,
                      y: 0,
                    }}
                    transition={{ duration: 0.5 }}
                    className="mt-3 font-display italic text-lg sm:text-xl text-[#E2BE74]"
                  >
                    The knowledge built over thousands of years stood on the edge of extinction.
                  </motion.p>
                </div>
              </motion.div>
            )}

            {/* SCENE 03 — THE DISCOVERY OF THE LIBRARY */}
            {activeScene === 2 && (
              <motion.div
                key="overlay-03"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6 }}
                className="mt-auto mb-10 max-w-xl"
              >
                <div className="rounded border-l-2 border-[#C89D48] bg-[#04100C]/70 px-5 py-4 backdrop-blur-md">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
                    03 · The Discovery of the Library
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-medium text-[#F7F1E5]">
                    Follow the explorer across the golden pages
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#EADCC3]/90">
                    The ancient open book unfurls its pages into a luminous bridge, inviting the last seeker inside the living vault.
                  </p>
                </div>
              </motion.div>
            )}

            {/* SCENE 04 — OUR MISSION */}
            {activeScene === 3 && (
              <motion.div
                key="overlay-04"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.6 }}
                className="my-auto max-w-4xl"
              >
                <div className="max-w-2xl">
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#C89D48]">
                    04 · Our Mission
                  </span>
                  <h2 className="mt-2 font-monument text-2xl sm:text-4xl lg:text-5xl tracking-[0.08em] leading-[1.12] text-[#F7F1E5]">
                    “WE ARE THE KEEPERS OF WHAT REMAINS.”
                  </h2>
                  <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-[#EADCC3]/95">
                    An independent organization dedicated to protecting the remaining knowledge of humanity. We preserve the discoveries, stories, expressions and traditions that make us human.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-3xl">
                  {MISSION_PRINCIPLES.map((principle, idx) => (
                    <motion.div
                      key={principle.number}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 * idx, duration: 0.5 }}
                      className="rounded border border-[#C89D48]/35 bg-[#04100C]/72 p-4 backdrop-blur-md"
                    >
                      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E2BE74]">
                        {principle.number} — {principle.title}
                      </div>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#EADCC3]/85">
                        {principle.description}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SCENE 05 — THE SIX COLLECTIONS */}
            {activeScene === 4 && (
              <motion.div
                key="overlay-05"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col justify-between h-full"
              >
                {!selectedCollection && (
                  <div className="max-w-md rounded border border-[#C89D48]/30 bg-[#04100C]/68 px-5 py-4 backdrop-blur-md">
                    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
                      05 · The Six Collections
                    </span>
                    <h2 className="mt-1 font-monument text-xl sm:text-2xl tracking-[0.08em] text-[#F7F1E5]">
                      Living Vaults of Civilization
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#EADCC3]/85">
                      Hover over any floating 3D object to awaken its light, or click to enter its chamber and inspect preserved artifacts.
                    </p>
                  </div>
                )}

                {/* Accessible Orbital Dock mirroring the 6 3D objects */}
                {!selectedCollection && (
                  <div className="mt-auto mb-6 pointer-events-auto flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                    {SIX_COLLECTIONS.map((col) => {
                      const hovered = hoveredCollection === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onMouseEnter={() => setHoveredCollection(col.id)}
                          onMouseLeave={() => setHoveredCollection(null)}
                          onFocus={() => setHoveredCollection(col.id)}
                          onBlur={() => setHoveredCollection(null)}
                          onClick={() => {
                            setSelectedRelic(null);
                            setSelectedCollection(col.id);
                          }}
                          className={`group rounded-full border px-3.5 py-1.5 transition-all backdrop-blur-md cursor-pointer flex items-center gap-2 ${
                            hovered
                              ? 'border-[#E2BE74] bg-[#133B2C]/85 text-[#F7F1E5] scale-105 shadow-[0_0_20px_rgba(226,190,116,0.28)]'
                              : 'border-[#C89D48]/35 bg-[#04100C]/75 text-[#EADCC3]/85 hover:border-[#C89D48]'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-[#C89D48]">
                            {col.number}
                          </span>
                          <span className="font-display text-sm tracking-wide">
                            {col.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* SCENE 06 — INSIDE THE ARCHIVE */}
            {activeScene === 5 && (
              <motion.div
                key="overlay-06"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col justify-between h-full"
              >
                <div className="max-w-lg rounded border border-[#C89D48]/30 bg-[#04100C]/68 px-5 py-4 backdrop-blur-md">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
                    06 · Inside the Archive
                  </span>
                  <h2 className="mt-1 font-monument text-xl sm:text-3xl tracking-[0.08em] text-[#F7F1E5]">
                    The Underground Sanctuary
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#EADCC3]/90">
                    Beneath curved tiers of preserved manuscripts and suspended bridges stands the central knowledge vault. Select any glowing relic to read what survived.
                  </p>
                </div>

                {!selectedRelic && (
                  <div className="mt-auto mb-6 pointer-events-auto flex flex-wrap gap-2.5">
                    {ARCHIVE_RELICS.map((relic) => (
                      <button
                        key={relic.id}
                        type="button"
                        onClick={() => {
                          setSelectedCollection(null);
                          setSelectedRelic(relic);
                        }}
                        className="inline-flex items-center gap-2 rounded border border-[#C89D48]/40 bg-[#04100C]/80 px-3.5 py-2 text-xs text-[#EADCC3] hover:border-[#E2BE74] hover:text-[#F7F1E5] backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#E2BE74]" />
                        <span className="font-display text-sm">{relic.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* SCENE 07 — WHY KNOWLEDGE MATTERS */}
            {activeScene === 6 && (
              <motion.div
                key="overlay-07"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.6 }}
                className="my-auto max-w-3xl"
              >
                <div className="rounded-md border border-[#C89D48]/30 bg-[#04100C]/70 p-6 sm:p-7 backdrop-blur-md">
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#C89D48]">
                    07 · Why Knowledge Matters
                  </span>
                  <h2 className="mt-2 font-monument text-2xl sm:text-4xl tracking-[0.08em] text-[#F7F1E5]">
                    “KNOWLEDGE IS MORE THAN INFORMATION.”
                  </h2>
                  <p className="mt-3 font-display italic text-lg sm:text-2xl text-[#EADCC3] leading-snug">
                    “It is the memory of civilizations, the foundation of discoveries, the expression of cultures and the inheritance of generations.”
                  </p>

                  {/* Visual Transitions across 6 Human Eras/Disciplines */}
                  <div className="mt-5 pointer-events-auto">
                    <div className="flex flex-wrap gap-1.5">
                      {KNOWLEDGE_WALL_FACETS.map((facet, idx) => {
                        const active = idx === activeWallFacet;
                        return (
                          <button
                            key={facet.id}
                            type="button"
                            onClick={() => setActiveWallFacet(idx)}
                            className={`rounded px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#C89D48] text-[#04100C] font-medium'
                                : 'bg-[#071A14]/80 text-[#CBB999] border border-[#C89D48]/25 hover:border-[#C89D48]/60'
                            }`}
                          >
                            {facet.eraLabel.split('·')[1]?.trim()}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 rounded border border-[#C89D48]/25 bg-[#071A14]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="font-mono text-[10px] tracking-[0.22em] text-[#E2BE74]">
                          {KNOWLEDGE_WALL_FACETS[activeWallFacet].eraLabel}
                        </div>
                        <div className="mt-1 font-display text-xl text-[#F7F1E5]">
                          {KNOWLEDGE_WALL_FACETS[activeWallFacet].title}
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-[#EADCC3]/85">
                          {KNOWLEDGE_WALL_FACETS[activeWallFacet].detail}
                        </p>
                      </div>
                      <div className="font-display text-2xl tracking-[0.3em] text-[#C89D48] shrink-0">
                        {KNOWLEDGE_WALL_FACETS[activeWallFacet].symbolText}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCENE 08 — THE FINAL MESSAGE / CALL TO ACTION */}
            {activeScene === 7 && (
              <motion.div
                key="overlay-08"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="my-auto mx-auto text-center max-w-2xl"
              >
                <div className="rounded-lg border border-[#C89D48]/40 bg-[#04100C]/75 px-6 py-8 sm:px-10 sm:py-10 backdrop-blur-md shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#C89D48]">
                    08 · The Final Vault
                  </span>
                  <h2 className="mt-3 font-monument text-3xl sm:text-5xl tracking-[0.1em] leading-tight text-[#F7F1E5]">
                    “THE FUTURE MAY FORGET.”
                  </h2>
                  <p className="mt-1.5 font-monument text-2xl sm:text-4xl tracking-[0.14em] text-[#E2BE74]">
                    “WE NEVER WILL.”
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#EADCC3]/90">
                    Humanity’s knowledge deserves to survive. Help us protect the stories, discoveries and traditions that define who we are.
                  </p>

                  {/* Two Functional Call-to-Action Buttons */}
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => jumpToScene(4)}
                      className="inline-flex items-center gap-2 rounded-sm bg-[#C89D48] px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#04100C] font-semibold hover:bg-[#E2BE74] transition-colors cursor-pointer"
                    >
                      <Compass className="w-4 h-4" />
                      <span>EXPLORE THE COLLECTIONS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToScene(3)}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#C89D48]/65 bg-[#071A14]/80 px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#F7F1E5] hover:border-[#E2BE74] hover:bg-[#133B2C]/70 transition-colors cursor-pointer"
                    >
                      <span>DISCOVER OUR MISSION</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Organization Identity Footer */}
                  <div className="mt-8 pt-6 border-t border-[#C89D48]/25 space-y-1.5">
                    <div className="font-monument text-sm tracking-[0.28em] text-[#F7F1E5]">
                      THE LAST HUMAN LIBRARY
                    </div>
                    <p className="font-display italic text-base text-[#EADCC3]/90">
                      “Preserving humanity. One memory at a time.”
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
                      WHEN EVERYTHING IS FORGOTTEN, WE REMEMBER.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom-Left Subtle Explorer State & Scroll Progress Telemetry */}
          <div className="mt-auto flex items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-[0.2em] text-[#CBB999]/75">
            <div className="flex items-center gap-2.5 rounded-full border border-[#C89D48]/25 bg-[#04100C]/70 px-3 py-1 backdrop-blur-sm">
              <Eye className="w-3 h-3 text-[#C89D48]" />
              <span>Explorer: {explorerAnim}</span>
              <span className="hidden sm:inline text-[#C89D48]/50">|</span>
              <span className="hidden sm:inline text-[#E2BE74]">
                {SCENE_CHAPTERS[activeScene]?.numeral} · {SCENE_CHAPTERS[activeScene]?.label}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <div className="w-28 h-px bg-[#1B3A2E] overflow-hidden">
                <div
                  className="h-full bg-[#C89D48] transition-all duration-150"
                  style={{ width: `${Math.round(scrollP * 100)}%` }}
                />
              </div>
              <span className="text-[#C89D48]">{Math.round(scrollP * 100)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modals */}
      <CollectionInspectorModal
        selectedCollectionId={selectedCollection}
        onSelectCollection={setSelectedCollection}
      />
      <RelicInspectorModal
        relic={selectedRelic}
        onClose={() => setSelectedRelic(null)}
      />
      <AboutOrganizationModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onJumpToCollections={() => jumpToScene(4)}
        onJumpToMission={() => jumpToScene(3)}
      />
      <Footer />
    </div>
  );
};
