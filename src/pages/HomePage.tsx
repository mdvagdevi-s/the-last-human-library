import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, Feather, Info, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { CinematicExperience } from '../components/CinematicExperience';
import { Footer } from '../components/Footer';

export const HomePage: React.FC = () => {
  const portals = [
    {
      to: '/library',
      title: 'Explore the Library',
      subtitle: 'Search 14,280 preserved folios, knowledge collections, and human memories.',
      icon: BookOpen,
    },
    {
      to: '/story/lanterns-of-amalfi',
      title: 'Read Featured Folio',
      subtitle: 'Step into “The Lanterns of Amalfi” with manuscript notes and provenance.',
      icon: Compass,
    },
    {
      to: '/legacy',
      title: 'Inscribe Your Legacy',
      subtitle: 'Bind your own testimony onto an enduring parchment leaf.',
      icon: Feather,
    },
    {
      to: '/about',
      title: 'About the Sanctuary',
      subtitle: 'Discover the mission, architectural philosophy, and media asset manifest.',
      icon: Info,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#180E07]">
      <Navbar transparent />

      <main className="flex-1">
        <CinematicExperience />

        {/* Sanctuary Portal Directory following the pinned film */}
        <section className="bg-[#241206] border-t border-[#C59B43]/30 py-20 px-6 sm:px-8">
          <div className="max-w-7xl mx-auto flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#C59B43]/25 pb-6">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#E8C56E]">
                  Beyond the Threshold
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FFF9EC]">
                  Continue Through the Sanctuary
                </h2>
              </div>
              <p className="text-sm text-[#E3C0AB] max-w-md">
                Wander through curated collections, read complete manuscripts, or add your voice to the archive.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {portals.map((portal) => {
                const Icon = portal.icon;
                return (
                  <Link
                    key={portal.to}
                    to={portal.to}
                    className="group bg-[#180E07] border border-[#C59B43]/30 hover:border-[#C59B43] rounded-md p-6 flex flex-col justify-between gap-6 transition-colors"
                  >
                    <div className="flex flex-col gap-3">
                      <Icon className="w-6 h-6 text-[#C59B43]" aria-hidden="true" />
                      <h3 className="font-display text-2xl font-semibold text-[#FFF9EC] group-hover:text-[#E8C56E] transition-colors">
                        {portal.title}
                      </h3>
                      <p className="text-sm text-[#E3C0AB]/85 leading-relaxed">
                        {portal.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E8C56E]">
                      <span>Enter</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
