import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, BookOpen, Film, Feather, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { MISSING_MEDIA_SLOTS } from '../data/archiveData';

export const AboutPage: React.FC = () => {
  const pillars = [
    {
      title: 'Roman Sanctuary Architecture',
      description:
        'Built from volcanic pozzolana and porous travertine overlooking the Mediterranean Sea, allowing sea wind to cool the inner vaults without disturbing delicate vellum.',
      icon: Landmark,
    },
    {
      title: 'Renaissance Synthesis',
      description:
        'Our scholars reconcile ancient astronomical tables, oral family ledgers, and modern digital computation side by side without erasing their human origin.',
      icon: BookOpen,
    },
    {
      title: 'Every Voice Preserved',
      description:
        'Not only monuments and treaties: recipes, lullabies, letters, and quiet personal recollections are bound with equal reverence.',
      icon: Feather,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#180E07] text-[#F5EFE2]">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 sm:px-8 pb-16 border-b border-[#C59B43]/25">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#E8C56E]">
                About the Archive
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#FFF9EC] leading-tight">
                “Even if humanity disappears, its stories deserve to survive.”
              </h1>
              <p className="text-base text-[#E3C0AB] leading-relaxed">
                The Last Human Library is a celestial sanctuary perched above the Mediterranean Sea—conceived as a living painting where ancient architecture, classical scholarship, and ordinary human memories converge.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/library"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#7A5900] border border-[#C59B43] text-[#FFF9EC] text-sm font-medium hover:bg-[#C59B43] hover:text-[#180E07] transition-colors"
                >
                  <span>Explore the Library</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/legacy"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded border border-[#C59B43]/50 text-[#F5EFE2] text-sm font-medium hover:border-[#C59B43] transition-colors"
                >
                  <span>Inscribe Your Legacy</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-md overflow-hidden border border-[#C59B43]/40">
              <img
                src="/assets/scene5-scholars-table.jpg"
                alt="Classical scholars gathered around manuscripts in the sanctuary"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="max-w-6xl mx-auto px-6 sm:px-8 py-16 border-b border-[#C59B43]/25">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#241206] border border-[#C59B43]/30 rounded-md p-7 flex flex-col gap-3"
                >
                  <Icon className="w-6 h-6 text-[#C59B43]" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-semibold text-[#FFF9EC]">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-[#E3C0AB] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Transparent Cinematic Media Slot Manifest */}
        <section className="max-w-6xl mx-auto px-6 sm:px-8 pt-16">
          <div className="bg-[#241206] border border-[#C59B43]/35 rounded-md p-8 flex flex-col gap-6">
            <div className="flex items-start gap-3">
              <Film className="w-6 h-6 text-[#E8C56E] shrink-0 mt-1" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs uppercase tracking-widest text-[#E8C56E]">
                  3D Production Manifest · Optional Blender GLB/glTF Slots
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FFF9EC]">
                  3D Geometry &amp; Optional Character Model Slots
                </h2>
                <p className="text-sm text-[#E3C0AB] max-w-3xl leading-relaxed">
                  The Roman arches, temple, library, instanced bookshelves, hinged 3D codex, armillary sphere, study tables, and Celestial Rotunda are all rendered procedurally in Three.js. Where external Blender GLB character/sculpture models can replace procedural or 2.5D layered assemblies, the exact asset slots are documented below:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MISSING_MEDIA_SLOTS.map((slot) => (
                <div
                  key={slot.slotId}
                  className="bg-[#180E07] border border-[#C59B43]/25 rounded p-5 flex flex-col gap-2"
                >
                  <span className="font-mono text-[11px] text-[#E8C56E] uppercase">
                    {slot.scene}
                  </span>
                  <code className="font-mono text-xs text-[#FFF9EC] break-all">
                    {slot.expectedPath}
                  </code>
                  <p className="text-xs text-[#E3C0AB]/85 leading-relaxed">{slot.purpose}</p>
                  <span className="font-mono text-[10px] text-[#C59B43]/75 pt-2 border-t border-[#C59B43]/15">
                    {slot.specs}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
