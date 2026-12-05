import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { LegacyForm } from '../components/LegacyForm';

export const LegacyPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col parchment-surface text-[#1D1C14]">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Sanctuary Oath & Reference Painting */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#7A5900]">
              Sanctuary Inscription Lectern
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#241206] leading-tight">
              What would you leave behind for humanity?
            </h1>
            <p className="text-base text-[#4F453F] leading-relaxed">
              Every contribution is bound unaltered into our Mediterranean archive so distant readers may discover how we lived, wondered, and loved.
            </p>

            <div className="rounded-md overflow-hidden border border-[#D3C3BB] bg-[#241206] aspect-[4/3] shadow-sm">
              <img
                src="/assets/scene3-hands-book.jpg"
                alt="Hands placing a gold-bound ancient book onto a sanctuary shelf"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 rounded-md bg-[#FFF9EC] border border-[#D3C3BB] flex flex-col gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#7A5900]">
                Archival Pledge
              </span>
              <p className="text-sm text-[#4F453F] leading-relaxed">
                Your entry receives an immediate catalog number, stays visible in the archive catalog, and can be opened as its own bound manuscript folio.
              </p>
            </div>
          </aside>

          {/* Right Column: Inscription Form */}
          <section className="lg:col-span-7">
            <LegacyForm />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
