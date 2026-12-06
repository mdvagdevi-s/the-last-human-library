import React from 'react';
import { ArrowUp, ArrowUpRight, Landmark } from 'lucide-react';
import {
  CollectionId,
  SCENE_CHAPTERS,
  SIX_COLLECTIONS,
} from '../data/storyData';

interface FooterProps {
  onJumpToScene?: (sceneIndex: number) => void;
  onSelectCollection?: (id: CollectionId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onJumpToScene,
  onSelectCollection,
}) => {
  const scrollToTop = () => {
    if (onJumpToScene) {
      onJumpToScene(0);
      return;
    }

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  const handleSceneNavigate = (sceneIndex: number, sceneId: string) => {
    if (onJumpToScene) {
      onJumpToScene(sceneIndex);
      return;
    }

    document.getElementById(sceneId)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  const handleCollectionNavigate = (id: CollectionId) => {
    if (onSelectCollection) {
      onSelectCollection(id);
      return;
    }

    if (onJumpToScene) {
      onJumpToScene(4);
      return;
    }

    document.getElementById('scene-05')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  return (
    <footer
      aria-label="Archive Epilogue and Navigation"
      className="relative z-30 overflow-hidden border-t border-[#C89D48]/30 bg-[#04100C] text-[#EADCC3]"
    >
      {/* Subtle Sanctuary Glow — restrained atmospheric epilogue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(200,157,72,0.11)_0%,rgba(7,26,20,0.4)_45%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E2BE74]/55 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-10 sm:py-24">
        {/* Epilogue Identity Header */}
        <div className="flex flex-col gap-8 border-b border-[#C89D48]/20 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C89D48]/45 bg-[#071A14]">
                <Landmark className="h-4 w-4 text-[#E2BE74]" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C89D48]">
                Final Chapter · Vault Epilogue
              </span>
            </div>

            <h2 className="font-monument text-2xl leading-tight tracking-[0.12em] text-[#F7F1E5] sm:text-4xl lg:text-5xl">
              THE LAST HUMAN
              <span className="block text-[#E2BE74]">LIBRARY</span>
            </h2>

            <p className="mt-5 max-w-xl font-display text-lg italic leading-relaxed text-[#EADCC3]/90 sm:text-xl">
              “When everything is forgotten, we remember.”
            </p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#CBB999]/80">
              An enduring sanctuary dedicated to preserving human knowledge,
              memory, culture, and the stories of civilization—so every discovery,
              voice, and tradition outlives silence.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex min-h-11 w-fit items-center gap-3 rounded-sm border border-[#C89D48]/45 bg-[#071A14]/80 px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#E2BE74] transition-all hover:border-[#E2BE74] hover:bg-[#133B2C]/70 hover:text-[#F7F1E5] cursor-pointer"
          >
            <span>Return to Beginning</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Seven-Scene Navigation, Six Collections & Team Credits */}
        <div className="grid grid-cols-1 gap-12 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-16">
          {/* Column 1: 7-Scene Journey Navigation */}
          <nav aria-label="Footer Story Navigation" className="lg:col-span-5">
            <h3 className="mb-5 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
              Navigation
            </h3>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-x-6">
              {SCENE_CHAPTERS.map((chapter) => (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onClick={() => handleSceneNavigate(chapter.index, chapter.id)}
                    className="group flex min-h-10 w-full items-center gap-2.5 py-1.5 text-left text-sm text-[#EADCC3]/80 transition-colors hover:text-[#E2BE74] cursor-pointer"
                  >
                    <span className="font-mono text-[10px] tracking-widest text-[#C89D48]/70 group-hover:text-[#E2BE74]">
                      {chapter.numeral}
                    </span>
                    <span className="font-display text-base tracking-wide">
                      {chapter.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 2: Six Preserved Collections */}
          <div className="lg:col-span-4">
            <h3 className="mb-5 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C89D48]">
              Collections
            </h3>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-x-6">
              {SIX_COLLECTIONS.map((col) => (
                <li key={col.id}>
                  <button
                    type="button"
                    onClick={() => handleCollectionNavigate(col.id)}
                    className="group flex min-h-10 w-full items-center gap-2.5 py-1.5 text-left text-sm text-[#EADCC3]/80 transition-colors hover:text-[#E2BE74] cursor-pointer"
                  >
                    <span className="font-mono text-[10px] tracking-widest text-[#C89D48]/70 group-hover:text-[#E2BE74]">
                      {col.number}
                    </span>
                    <span className="font-display text-base capitalize tracking-wide">
                      {col.id === 'cultural-traditions'
                        ? 'Cultural Traditions'
                        : col.title.charAt(0) + col.title.slice(1).toLowerCase()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Team Identity & Participants */}
          <div className="sm:col-span-2 lg:col-span-3">
            <div className="rounded-md border border-[#C89D48]/25 bg-[#071A14]/75 p-5 sm:p-6">
              <div className="border-b border-[#C89D48]/20 pb-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-[#C89D48]/80">
                  Team Identity
                </p>
                <p className="mt-1.5 font-monument text-lg tracking-[0.2em] text-[#F7F1E5]">
                  UXIGNITE
                </p>
              </div>

              <div className="pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-[#C89D48]/80">
                  Participants
                </p>
                <ul className="mt-2.5 space-y-2">
                  <li className="font-display text-lg tracking-wider text-[#EADCC3]">
                    VAGDEVI MD
                  </li>
                  <li className="font-display text-lg tracking-wider text-[#EADCC3]">
                    SPOORTHI MP
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Closing Seal */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-[#C89D48]/20 pt-8 text-center sm:flex-row sm:text-left">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CBB999]/65">
            © {new Date().getFullYear()} The Last Human Library · UXIGNITE. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Return to top of archive"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C89D48]/40 bg-[#071A14] text-[#E2BE74] transition-colors hover:border-[#E2BE74] hover:bg-[#133B2C]/70 cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>

          <p className="font-display text-sm italic tracking-wide text-[#CBB999]/75">
            Preserving humanity. One memory at a time.
          </p>
        </div>
      </div>
    </footer>
  );
};
