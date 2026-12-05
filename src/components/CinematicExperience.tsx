import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, BookOpen, X } from 'lucide-react';
import { LegacyForm } from './LegacyForm';

const SanctuaryWorldCanvas = lazy(() =>
  import('../three/SanctuaryWorldCanvas').then((m) => ({
    default: m.SanctuaryWorldCanvas,
  }))
);

gsap.registerPlugin(ScrollTrigger);

const SCENES = [
  { id: 'scene-1', numeral: 'I', label: 'Roman Arches', progress: 0.0 },
  { id: 'scene-2', numeral: 'II', label: 'The Library', progress: 0.35 },
  { id: 'scene-3', numeral: 'III', label: 'The Scholars & Book', progress: 0.72 },
  { id: 'scene-4', numeral: 'IV', label: 'Inside the Book', progress: 0.94 },
];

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

export const CinematicExperience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const masterTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeScene, setActiveScene] = useState(0);
  const [finalBookOpen, setFinalBookOpen] = useState(false);
  const [force3D, setForce3D] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('3d') === '1';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [hasWebGL] = useState(() => checkWebGLAvailable());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const showFallback = !hasWebGL || (reducedMotion && !force3D);

  useEffect(() => {
    if (showFallback) {
      masterTriggerRef.current = null;
      return;
    }

    const ctx = gsap.context(() => {
      let lastIdx = 0;

      const tween = gsap.to(scrollProgressRef, {
        current: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=5800',
          pin: stageRef.current,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            scrollProgressRef.current = p;

            let idx = 0;
            if (p >= 0.86) idx = 3;
            else if (p >= 0.54) idx = 2;
            else if (p >= 0.25) idx = 1;
            else idx = 0;

            if (idx !== lastIdx) {
              lastIdx = idx;
              setActiveScene(idx);
              if (idx < 3) {
                setFinalBookOpen(false);
              }
            }
          },
        },
      });

      masterTriggerRef.current = tween.scrollTrigger ?? null;
    }, containerRef);

    return () => ctx.revert();
  }, [showFallback]);

  useEffect(() => {
    if (!finalBookOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFinalBookOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finalBookOpen]);

  const jumpToScene = (targetProgress: number) => {
    const st = masterTriggerRef.current;
    if (!st) return;
    const scrollTarget = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: scrollTarget, behavior: 'smooth' });
  };

  if (showFallback) {
    return (
      <div className="w-full bg-[#1B1714] text-[#F3EDE0]">
        <section className="relative min-h-[85vh] flex items-end overflow-hidden pt-24 pb-16">
          <img
            src="/assets/scene1-roman-arches.jpg"
            alt="Ancient Roman stone arches overlooking the Mediterranean Sea"
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1714] via-[#1B1714]/35 to-[#183A4A]/35" />
          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 flex flex-col items-start gap-4">
            <span className="text-xs tracking-[0.18em] uppercase text-[#D8D0BE]/85">
              {!hasWebGL ? 'Archival View · WebGL Unavailable' : 'Reduced-Motion Sanctuary View'}
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-medium text-[#F3EDE0] max-w-2xl leading-tight">
              The Last Human Library
            </h1>
            <p className="font-display italic text-xl sm:text-2xl text-[#D8D0BE] max-w-xl">
              “A sanctuary for everything humanity must never forget.”
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              {hasWebGL && (
                <button
                  type="button"
                  onClick={() => setForce3D(true)}
                  className="inline-flex items-center gap-2 border-b border-[#88724D] pb-1 text-sm text-[#F3EDE0] hover:text-[#D8D0BE] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#88724D]" aria-hidden="true" />
                  <span>Enter 3D Sanctuary</span>
                </button>
              )}
              <Link
                to="/library"
                className="inline-flex items-center gap-2 text-sm text-[#D8D0BE] hover:text-[#F3EDE0] transition-colors"
              >
                <span>Explore the Library</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="parchment-surface text-[#34261E] py-16 px-6">
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-2">
              <span className="text-xs tracking-[0.18em] uppercase text-[#88724D]">
                Celestial Archive · Final Book
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#34261E]">
                “Every life leaves a story. Every story deserves to survive.”
              </h2>
            </div>
            <LegacyForm />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full bg-[#1B1714]">
      {/* Subtle Architectural Scene Progress Rail */}
      <aside
        aria-label="3D World Progress"
        className="fixed right-5 sm:right-7 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-end gap-3"
      >
        {SCENES.map((scene, idx) => {
          const active = activeScene === idx;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => jumpToScene(scene.progress)}
              className={`group flex items-center gap-2.5 text-[11px] tracking-wider transition-all cursor-pointer ${
                active ? 'text-[#F3EDE0] font-medium' : 'text-[#F3EDE0]/55 hover:text-[#F3EDE0]'
              }`}
            >
              <span className="px-2 py-0.5 rounded bg-[#1B1714]/65 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                {scene.numeral} · {scene.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  active
                    ? 'w-2 h-2 bg-[#F3EDE0] ring-4 ring-[#88724D]/35'
                    : 'w-1.5 h-1.5 border border-[#D8D0BE]/60 bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Pinned Full-Screen Three.js WebGL Stage */}
      <div ref={stageRef} className="relative h-screen w-full overflow-hidden bg-[#183A4A]">
        <Suspense
          fallback={
            <div className="w-full h-full bg-[#1B1714] flex flex-col items-center justify-center gap-3 text-center px-6">
              <span className="text-xs tracking-[0.2em] uppercase text-[#88724D]">
                Preparing Sanctuary
              </span>
              <span className="font-display text-3xl text-[#F3EDE0]">
                The Last Human Library
              </span>
            </div>
          }
        >
          <SanctuaryWorldCanvas
            scrollProgressRef={scrollProgressRef}
            finalBookOpen={finalBookOpen}
            onOpenLegacy={() => setFinalBookOpen(true)}
          />
        </Suspense>

        {/* Restrained Editorial Film Overlays (Positioned to Leave Central Architecture Unobscured) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end">
          {/* Scene 1: Lower-left film title block leaving central arch, sea, and sky completely open */}
          {activeScene === 0 && (
            <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 pb-10 sm:pb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-lg flex flex-col gap-2">
                <span className="text-[11px] tracking-[0.2em] uppercase text-[#F3EDE0]/75 drop-shadow">
                  I · The Roman Gateway
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#F3EDE0] leading-[1.08] drop-shadow-[0_2px_18px_rgba(18,24,28,0.65)]">
                  The Last Human Library
                </h1>
                <p className="font-display italic text-lg sm:text-xl text-[#F3EDE0]/90 drop-shadow-[0_2px_12px_rgba(18,24,28,0.75)]">
                  “A sanctuary for everything humanity must never forget.”
                </p>
              </div>

              <button
                type="button"
                onClick={() => jumpToScene(0.35)}
                className="pointer-events-auto self-start sm:self-end inline-flex items-center gap-2.5 pb-1.5 border-b border-[#D8D0BE]/70 text-[#F3EDE0] hover:border-[#F3EDE0] text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer animate-scroll-cue"
              >
                <span>Scroll to enter</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#D8D0BE]" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Scene II & III: Restrained Editorial Captions */}
          {activeScene === 1 && (
            <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 pb-10">
              <div className="inline-flex flex-col gap-1 px-4 py-2.5 rounded bg-[#1B1714]/55 backdrop-blur-sm">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#D8D0BE]/80">
                  II · Entering the Library
                </span>
                <p className="font-display text-xl text-[#F3EDE0]">
                  From coastal daylight into quiet limestone and walnut vaults.
                </p>
              </div>
            </div>
          )}

          {activeScene === 2 && (
            <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 pb-10">
              <div className="inline-flex flex-col gap-1 px-4 py-2.5 rounded bg-[#1B1714]/55 backdrop-blur-sm">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#D8D0BE]/80">
                  III · The Scholars &amp; The Codex
                </span>
                <p className="font-display text-xl text-[#F3EDE0]">
                  Approaching the ancient book as its illuminated pages turn open before you.
                </p>
              </div>
            </div>
          )}

          {/* Scene IV (Final Destination Inside the Book): Restrained Prompt + Direct Actions */}
          {activeScene === 3 && !finalBookOpen && (
            <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="px-5 py-3.5 rounded bg-[#1B1714]/65 backdrop-blur-md max-w-xl flex flex-col gap-1">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#D8D0BE]/80">
                  IV · Inside the Book
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#F3EDE0]">
                  “Every life leaves a story. Every story deserves to survive.”
                </h2>
              </div>
              <div className="pointer-events-auto flex flex-wrap items-center gap-3 self-start sm:self-end">
                <Link
                  to="/library"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#1B1714]/75 border border-[#D8D0BE]/40 text-[#F3EDE0] hover:border-[#F3EDE0] text-sm transition-colors"
                >
                  <span>Explore the Library</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setFinalBookOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#34261E]/90 border border-[#88724D]/70 text-[#F3EDE0] hover:bg-[#88724D] hover:text-[#1B1714] text-sm transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Inscribe Your Legacy</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Parchment Inscription Modal When the Final 3D Book Opens */}
        {finalBookOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Inscribe Your Legacy into the Final Book"
            onClick={() => setFinalBookOpen(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pt-24 pb-8 sm:p-6 sm:pt-24 bg-[#1B1714]/65 backdrop-blur-xs overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[calc(100vh-7.5rem)] overflow-y-auto parchment-surface text-[#34261E] rounded-md border border-[#88724D] p-6 sm:p-8 shadow-2xl my-auto"
            >
              <button
                type="button"
                onClick={() => setFinalBookOpen(false)}
                aria-label="Close Final Book inscription parchment"
                className="absolute top-4 right-4 w-9 h-9 rounded border border-[#D8D0BE] bg-white/80 text-[#34261E] hover:border-[#88724D] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col gap-1.5 mb-5 pr-10">
                <span className="text-xs uppercase tracking-[0.18em] text-[#88724D]">
                  Book of Legacy · Final Leaf
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-medium text-[#34261E]">
                  What would you leave behind for humanity?
                </h2>
              </div>

              <LegacyForm compact />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
