
import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SCENE_CHAPTERS, SceneChapter } from '../data/storyData';

interface VaultNavbarProps {
  activeSceneIndex: number;
  onJumpToScene: (sceneIndex: number) => void;
  onOpenAbout: () => void;
}

export const VaultNavbar: React.FC<VaultNavbarProps> = ({
  activeSceneIndex,
  onJumpToScene,
  onOpenAbout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{
    label: string;
    sceneIndex?: number;
    action?: () => void;
  }> = [
    { label: 'Our Mission', sceneIndex: 3 },
    { label: 'Collections', sceneIndex: 4 },
    { label: 'Why Knowledge Matters', sceneIndex: 5 },
    { label: 'About', action: onOpenAbout },
  ];

  const handleSelect = (item: (typeof navItems)[number]) => {
    setMobileOpen(false);

    if (typeof item.sceneIndex === 'number') {
      onJumpToScene(item.sceneIndex);
    } else {
      item.action?.();
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="bg-gradient-to-b from-[#04100C]/95 via-[#04100C]/65 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 min-h-16 sm:h-20 flex items-center justify-between gap-3 pointer-events-auto">

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpToScene(0);
            }}
            className="group flex items-center gap-2 sm:gap-3 text-left cursor-pointer min-w-0"
            aria-label="The Last Human Library — Return to Beginning"
          >
            <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full border border-[#C89D48]/50 bg-[#071A14]/90 group-hover:border-[#E2BE74] transition-colors">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#E2BE74]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M12 6.5C9.5 4.8 6 4.5 3.5 5.5v13c2.5-1 6-.7 8.5 1 2.5-1.7 6-2 8.5-1v-13C18 4.5 14.5 4.8 12 6.5Z" />
                <path d="M12 6.5v13" />
                <circle cx="12" cy="3.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </span>

            <span className="flex flex-col min-w-0">
              <span className="font-monument text-[10px] sm:text-xs lg:text-sm tracking-[0.12em] sm:tracking-[0.18em] lg:tracking-[0.22em] text-[#F7F1E5] group-hover:text-[#E2BE74] transition-colors truncate">
                THE LAST HUMAN LIBRARY
              </span>
              <span className="hidden sm:block font-mono text-[9px] uppercase tracking-[0.28em] text-[#C89D48]/75">
                Vault of Civilization
              </span>
            </span>
          </button>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-5 lg:gap-8 shrink-0"
          >
            {navItems.map((item) => {
              const active =
                typeof item.sceneIndex === 'number' &&
                activeSceneIndex === item.sceneIndex;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`text-xs uppercase tracking-[0.16em] lg:tracking-[0.2em] py-2 whitespace-nowrap transition-colors border-b cursor-pointer ${
                    active
                      ? 'text-[#E2BE74] border-[#C89D48]'
                      : 'text-[#EADCC3]/80 border-transparent hover:text-[#F7F1E5] hover:border-[#C89D48]/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="vault-mobile-navigation"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-lg border border-[#C89D48]/45 bg-[#071A14]/95 text-[#F7F1E5] active:bg-[#133B2C] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-16 bg-black/35 pointer-events-auto md:hidden"
          />

          <nav
            id="vault-mobile-navigation"
            aria-label="Mobile Navigation"
            className="relative z-10 pointer-events-auto mx-3 mt-1 rounded-lg border border-[#C89D48]/40 bg-[#04100C]/[0.97] backdrop-blur-xl px-4 py-3 flex flex-col gap-1 shadow-2xl md:hidden"
          >
            {navItems.map((item, index) => {
              const active =
                typeof item.sceneIndex === 'number' &&
                activeSceneIndex === item.sceneIndex;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full min-h-12 flex items-center justify-between gap-3 px-3 py-3 rounded-md text-left text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C89D48]/15 text-[#E2BE74]'
                      : 'text-[#EADCC3] hover:bg-[#C89D48]/10 active:bg-[#C89D48]/20'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px] text-[#C89D48]/70">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}

            <div className="mt-2 pt-2.5 border-t border-[#C89D48]/20">
              <div className="px-3 pb-1.5 font-mono text-[9px] uppercase tracking-[0.24em] text-[#C89D48]/75">
                Chapters (01–07)
              </div>
              <div className="grid grid-cols-1 gap-0.5 max-h-48 overflow-y-auto archive-scroll">
                {SCENE_CHAPTERS.map((ch) => {
                  const isCurrent = ch.index === activeSceneIndex;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onJumpToScene(ch.index);
                      }}
                      className={`w-full min-h-10 flex items-center gap-2.5 px-3 py-1.5 rounded text-left text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#C89D48]/15 text-[#E2BE74]'
                          : 'text-[#CBB999] hover:bg-[#C89D48]/10'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-[#C89D48]/75">
                        {ch.numeral}
                      </span>
                      <span className="font-display text-sm">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};

interface SceneRailProps {
  chapters: SceneChapter[];
  activeSceneIndex: number;
  onJumpToScene: (index: number) => void;
}

export const SceneProgressRail: React.FC<SceneRailProps> = ({
  chapters,
  activeSceneIndex,
  onJumpToScene,
}) => {
  return (
    <aside
      aria-label="Story Chapters"
      className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-end gap-2.5 pointer-events-auto"
    >
      {chapters.map((ch) => {
        const active = ch.index === activeSceneIndex;

        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onJumpToScene(ch.index)}
            className="group flex items-center gap-2.5 cursor-pointer py-1"
            aria-label={`Jump to Scene ${ch.numeral}: ${ch.label}`}
            aria-current={active ? 'step' : undefined}
          >
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-300 ${
                active
                  ? 'opacity-100 text-[#E2BE74] translate-x-0'
                  : 'opacity-0 group-hover:opacity-85 text-[#CBB999] translate-x-1 group-hover:translate-x-0'
              }`}
            >
              {ch.numeral} · {ch.label}
            </span>

            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'w-2.5 h-2.5 bg-[#E2BE74] shadow-[0_0_10px_rgba(226,190,116,0.85)]'
                  : 'w-1.5 h-1.5 bg-[#C89D48]/35 group-hover:bg-[#E2BE74]/80'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
};