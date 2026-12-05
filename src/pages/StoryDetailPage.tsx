import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookOpen, Feather, MessageSquareQuote } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useArchive } from '../context/ArchiveContext';

export const StoryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { entries, getEntryById, bookmarkedIds, toggleBookmark } = useArchive();
  const [activeTab, setActiveTab] = useState<'manuscript' | 'notes'>('manuscript');

  const entry = (id ? getEntryById(id) : undefined) || entries[0];
  const isBookmarked = bookmarkedIds.includes(entry.id);

  const relatedEntries = entries
    .filter((item) => item.id !== entry.id)
    .sort((a, b) => (a.category === entry.category ? -1 : b.category === entry.category ? 1 : 0))
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col parchment-surface text-[#1D1C14]">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <article className="max-w-5xl mx-auto px-6 sm:px-8 flex flex-col gap-10">
          {/* Top Return & Bookmark Bar */}
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/library"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#241206] hover:text-[#7A5900] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to The Library</span>
            </Link>

            <button
              type="button"
              onClick={() => toggleBookmark(entry.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove folio bookmark' : 'Bookmark this folio'}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded border text-xs font-medium transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-[#241206] border-[#241206] text-[#E8C56E]'
                  : 'bg-[#FFF9EC] border-[#D3C3BB] text-[#241206] hover:border-[#C59B43]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${isBookmarked ? 'fill-[#E8C56E]' : ''}`}
                aria-hidden="true"
              />
              <span>{isBookmarked ? 'Saved in Folio' : 'Save Folio'}</span>
            </button>
          </div>

          {/* Folio Header */}
          <header className="flex flex-col gap-4 border-b border-[#D3C3BB] pb-8">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#7A5900]">
              {entry.catalogCode} · {entry.category} · {entry.era}
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold text-[#241206] leading-tight">
              {entry.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#4F453F]">
              <span>Narrated / Authored by <strong className="text-[#241206]">{entry.author}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Transcribed by {entry.transcriber}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.readTime} read</span>
            </div>
          </header>

          {/* Primary Artwork Plate */}
          <figure className="rounded-md overflow-hidden border border-[#D3C3BB] bg-white shadow-sm">
            <img
              src={entry.image}
              alt={entry.imageAlt}
              className="w-full max-h-[480px] object-cover"
            />
            <figcaption className="px-6 py-3 bg-[#F9F3E6] border-t border-[#D3C3BB] text-xs text-[#4F453F]">
              Archival Plate — {entry.imageAlt}
            </figcaption>
          </figure>

          {/* Reading Tabs */}
          <div className="flex flex-col gap-8">
            <div role="tablist" aria-label="Reading views" className="flex items-center gap-8 border-b border-[#D3C3BB]">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'manuscript'}
                onClick={() => setActiveTab('manuscript')}
                className={`inline-flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === 'manuscript'
                    ? 'border-[#7A5900] text-[#241206]'
                    : 'border-transparent text-[#4F453F] hover:text-[#241206]'
                }`}
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Manuscript</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'notes'}
                onClick={() => setActiveTab('notes')}
                className={`inline-flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === 'notes'
                    ? 'border-[#7A5900] text-[#241206]'
                    : 'border-transparent text-[#4F453F] hover:text-[#241206]'
                }`}
              >
                <MessageSquareQuote className="w-4 h-4" aria-hidden="true" />
                <span>Scholarly Notes</span>
              </button>
            </div>

            {activeTab === 'manuscript' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8 flex flex-col gap-6">
                  {entry.content.map((paragraph, idx) => (
                    <React.Fragment key={idx}>
                      <p className="text-base sm:text-lg text-[#241206] leading-[1.85]">
                        {idx === 0 && (
                          <span className="font-display text-5xl font-semibold text-[#7A5900] float-left mr-3 leading-none">
                            {paragraph.charAt(0)}
                          </span>
                        )}
                        {idx === 0 ? paragraph.slice(1) : paragraph}
                      </p>
                      {idx === 0 && (
                        <blockquote className="my-2 pl-6 border-l-2 border-[#C59B43]">
                          <p className="font-display italic text-2xl sm:text-3xl text-[#241206] leading-snug">
                            {entry.pullQuote}
                          </p>
                        </blockquote>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Provenance Sidebar */}
                <aside className="lg:col-span-4 flex flex-col gap-5">
                  <div className="bg-[#FFF9EC] border border-[#D3C3BB] rounded-md p-6 flex flex-col gap-4">
                    <span className="font-mono text-xs uppercase tracking-widest text-[#7A5900]">
                      Provenance
                    </span>
                    <dl className="flex flex-col gap-3 border-t border-[#D3C3BB] pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-[#81756E]">Origin</dt>
                        <dd className="font-medium text-[#1D1C14]">{entry.origin}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#81756E]">Original Tongue</dt>
                        <dd className="font-medium text-[#1D1C14]">{entry.tongue}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#81756E]">Preservation</dt>
                        <dd className="font-medium text-[#1D1C14]">Bound Vellum &amp; Digital Vault</dd>
                      </div>
                    </dl>
                  </div>

                  <Link
                    to="/legacy"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#241206] text-[#FFF9EC] hover:bg-[#3B2618] text-sm font-medium transition-colors"
                  >
                    <Feather className="w-4 h-4 text-[#E8C56E]" aria-hidden="true" />
                    <span>Inscribe a Related Memory</span>
                  </Link>
                </aside>
              </div>
            ) : (
              <div className="bg-[#FFF9EC] border border-[#D3C3BB] rounded-md p-8 max-w-3xl flex flex-col gap-4">
                <span className="font-mono text-xs uppercase tracking-widest text-[#7A5900]">
                  Curatorial Commentary · {entry.transcriber}
                </span>
                <p className="text-base text-[#4F453F] leading-relaxed">
                  {entry.scholarlyNote}
                </p>
              </div>
            )}
          </div>

          {/* Related Memories */}
          <section className="pt-12 border-t border-[#D3C3BB] flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241206]">
                Related Memories in the Sanctuary
              </h2>
              <Link
                to="/library"
                className="text-sm font-medium text-[#7A5900] hover:text-[#241206]"
              >
                All Folios →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedEntries.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/story/${rel.id}`}
                  className="group bg-[#FFF9EC] border border-[#D3C3BB] hover:border-[#C59B43] rounded-md p-5 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] text-[#7A5900] uppercase">
                      {rel.catalogCode} · {rel.category}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#241206] group-hover:text-[#7A5900] transition-colors">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-[#4F453F] line-clamp-2">
                      {rel.excerpt}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#81756E]">
                    {rel.author} · {rel.era}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
};
