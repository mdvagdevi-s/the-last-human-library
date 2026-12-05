
import React from 'react';
import { Landmark, ArrowUpRight, ArrowUp, BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  return (
    <footer className="relative z-20 overflow-hidden border-t border-[#C59B43]/30 bg-[#06140F] text-[#E9DFC9]">

      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#C59B43 0.7px, transparent 0.7px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-14 sm:px-8 sm:py-20">

        {/* Main identity */}
        <div className="flex flex-col gap-8 border-b border-[#C59B43]/20 pb-10 md:flex-row md:items-end md:justify-between">

          <div className="max-w-xl">
            <div className="mb-5 flex items-center gap-3">
              <Landmark className="h-7 w-7 text-[#D3AD61]" />
              <span className="font-mono text-[10px] tracking-[0.3em] text-[#D3AD61]">
                THE FINAL SANCTUARY OF KNOWLEDGE
              </span>
            </div>

            <h2 className="font-display text-3xl leading-tight tracking-wide text-[#F5EBDD] sm:text-5xl">
              THE LAST HUMAN
              <span className="block italic text-[#D3AD61]">
                LIBRARY.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#C8BBA5]/80">
              Preserving the stories, discoveries, expressions and
              traditions that define humanity. Because knowledge
              deserves to survive.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group flex w-fit items-center gap-3 border border-[#C59B43]/40 px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#E8CC91] transition-all hover:border-[#E8CC91] hover:bg-[#C59B43]/10"
          >
            Return to the beginning
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Navigation and collections */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 md:grid-cols-3">

          <div>
            <h3 className="mb-5 font-mono text-[10px] tracking-[0.25em] text-[#D3AD61]">
              EXPLORE
            </h3>
            <div className="flex flex-col gap-4 text-sm text-[#D5C9B5]/80">
              <button onClick={() => scrollToSection('mission')}
                className="w-fit transition-colors hover:text-[#E8CC91]">
                Our Mission
              </button>
              <button onClick={() => scrollToSection('collections')}
                className="w-fit transition-colors hover:text-[#E8CC91]">
                Preserved Collections
              </button>
              <button onClick={() => scrollToSection('awakening')}
                className="w-fit transition-colors hover:text-[#E8CC91]">
                The Beginning
              </button>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-mono text-[10px] tracking-[0.25em] text-[#D3AD61]">
              SIX COLLECTIONS
            </h3>
            <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm text-[#D5C9B5]/80">
              {['Literature', 'Science', 'History', 'Art', 'Music', 'Cultural Traditions'].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 md:col-span-1">
            <h3 className="mb-5 font-mono text-[10px] tracking-[0.25em] text-[#D3AD61]">
              OUR BELIEF
            </h3>
            <p className="font-display text-xl italic leading-relaxed text-[#E9D4A9]">
              "When everything is forgotten,
              we remember."
            </p>
          </div>
        </div>

        {/* Mandatory team ownership */}
        <div className="border-y border-[#C59B43]/30 bg-[#10251B]/70 px-5 py-8 sm:px-8 sm:py-10">

          <div className="mb-7 flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-[#D3AD61]" />
            <div>
              <h3 className="font-mono text-xs tracking-[0.25em] text-[#E8CC91]">
                THE PEOPLE BEHIND THE ARCHIVE
              </h3>
              <p className="mt-1 text-xs text-[#C8BBA5]/60">
                Team ownership and project credits
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-3 sm:items-center">

            <div>
              <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#C59B43]/80">
                TEAM NAME
              </p>
              <p className="text-xl font-semibold tracking-[0.15em] text-[#F5EBDD]">
                UXIGNITE
              </p>
            </div>

            <div>
              <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#C59B43]/80">
                FIRST PARTICIPANT
              </p>
              <p className="text-lg font-medium tracking-wide text-[#F5EBDD]">
                VAGDEVI MD
              </p>
            </div>

            <div>
              <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#C59B43]/80">
                SECOND PARTICIPANT
              </p>
              <p className="text-lg font-medium tracking-wide text-[#F5EBDD]">
                SPOORTHI MP
              </p>
            </div>

          </div>
        </div>

        {/* Bottom signature */}
        <div className="flex flex-col items-center justify-between gap-5 pt-8 text-center sm:flex-row sm:text-left">

          <p className="font-mono text-[9px] tracking-[0.18em] text-[#C8BBA5]/50">
            THE LAST HUMAN LIBRARY · UXIGNITE
          </p>

          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B43]/40 text-[#D3AD61] transition-all hover:bg-[#C59B43]/15"
          >
            <ArrowUp className="h-4 w-4" />
          </button>

          <p className="text-[10px] tracking-wider text-[#C8BBA5]/50">
            PRESERVING HUMANITY. ONE MEMORY AT A TIME.
          </p>

        </div>
      </div>
    </footer>
  );
};
