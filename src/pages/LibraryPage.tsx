import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Sparkles, ArrowRight, Bookmark } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  ArchiveCategory,
  KNOWLEDGE_COLLECTIONS,
} from '../data/archiveData';
import { useArchive } from '../context/ArchiveContext';

const FILTER_OPTIONS: Array<'All' | ArchiveCategory> = [
  'All',
  'Human Stories',
  'Natural Philosophy',
  'Architecture & Craft',
  'Letters to the Future',
];

export const LibraryPage: React.FC = () => {
  const { entries, bookmarkedIds } = useArchive();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ArchiveCategory>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const featuredEntries = useMemo(
    () => entries.filter((entry) => entry.featured).slice(0, 3),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return entries.filter((entry) => {
      const matchCategory =
        selectedCategory === 'All' || entry.category === selectedCategory;
      const matchBookmark = !onlyBookmarked || bookmarkedIds.includes(entry.id);
      const matchQuery =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.author.toLowerCase().includes(q) ||
        entry.era.toLowerCase().includes(q) ||
        entry.excerpt.toLowerCase().includes(q) ||
        entry.catalogCode.toLowerCase().includes(q);
      return matchCategory && matchBookmark && matchQuery;
    });
  }, [entries, searchQuery, selectedCategory, onlyBookmarked, bookmarkedIds]);

  return (
    <div className="min-h-screen flex flex-col parchment-surface text-[#1D1C14]">
      <Navbar />

      <main className="flex-1 pt-24 pb-20">
        {/* Catalog Header & Search */}
        <section className="border-b border-[#D3C3BB] bg-[#F9F3E6] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 flex flex-col gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#7A5900]">
                  Sanctuary Catalog · {entries.length} Indexed Folios
                </span>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#241206]">
                  Explore the Living Archive
                </h1>
                <p className="text-base text-[#4F453F] max-w-2xl leading-relaxed">
                  Search illuminated manuscripts, oral histories, celestial charts, and newly inscribed visitor testimonies curated by the scholars.
                </p>
              </div>

              <div className="lg:col-span-5">
                <label className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#4F453F]">
                    Search by title, era, catalog code, or scholar
                  </span>
                  <div className="relative flex items-center">
                    <Search
                      className="w-4 h-4 text-[#81756E] absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., Amalfi, ARC-0114, Conti, Florence..."
                      className="w-full rounded bg-white border border-[#D3C3BB] pl-10 pr-4 py-3 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
                    />
                  </div>
                </label>
              </div>
            </div>

            {/* Category Tabs & Bookmark Filter */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D3C3BB]/80 pt-6">
              <div role="tablist" aria-label="Archive Categories" className="flex flex-wrap gap-2 sm:gap-3">
                {FILTER_OPTIONS.map((option) => {
                  const active = selectedCategory === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(option)}
                      className={`px-4 py-2 rounded text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#241206] text-[#FFF9EC]'
                          : 'bg-white border border-[#D3C3BB] text-[#4F453F] hover:border-[#C59B43] hover:text-[#241206]'
                      }`}
                    >
                      {option === 'All' ? 'All Folios' : option}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setOnlyBookmarked((prev) => !prev)}
                aria-pressed={onlyBookmarked}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-medium border transition-colors cursor-pointer ${
                  onlyBookmarked
                    ? 'bg-[#C59B43]/20 border-[#7A5900] text-[#241206]'
                    : 'bg-white border-[#D3C3BB] text-[#4F453F] hover:border-[#C59B43]'
                }`}
              >
                <Bookmark className="w-4 h-4 text-[#7A5900]" aria-hidden="true" />
                <span>Saved ({bookmarkedIds.length})</span>
              </button>
            </div>
          </div>
        </section>

        {/* Knowledge Collections */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241206]">
              Knowledge Collections
            </h2>
            <span className="font-mono text-xs uppercase tracking-widest text-[#7A5900]">
              Four Wings of the Sanctuary
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {KNOWLEDGE_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCategory(col.wing)}
                className="text-left bg-[#FFF9EC] border border-[#D3C3BB] hover:border-[#C59B43] rounded-md p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#7A5900]">
                    {col.folioCount}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#241206]">
                    {col.title}
                  </h3>
                  <p className="text-xs text-[#4F453F] leading-relaxed">
                    {col.description}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#81756E] pt-2 border-t border-[#D3C3BB]/60">
                  Curator: {col.curator}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Featured Stories Strip (when viewing unfiltered) */}
        {selectedCategory === 'All' && !searchQuery.trim() && !onlyBookmarked && (
          <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-14">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-[#7A5900]" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241206]">
                Featured Manuscripts
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {featuredEntries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/story/${entry.id}`}
                  className="group bg-[#241206] text-[#FFF9EC] rounded-md overflow-hidden border border-[#C59B43]/40 hover:border-[#C59B43] flex flex-col transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#180E07]">
                    <img
                      src={entry.image}
                      alt={entry.imageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#E8C56E]">
                        {entry.catalogCode} · Featured
                      </span>
                      <h3 className="font-display text-2xl font-semibold group-hover:text-[#E8C56E] transition-colors">
                        {entry.title}
                      </h3>
                      <p className="text-sm text-[#E3C0AB] leading-relaxed">
                        {entry.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E8C56E]">
                      <span>Open Folio</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Searchable Folio Grid */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241206]">
              {selectedCategory === 'All' ? 'All Preserved Folios' : selectedCategory}
            </h2>
            <span className="font-mono text-xs text-[#4F453F]">
              Showing {filteredEntries.length} {filteredEntries.length === 1 ? 'folio' : 'folios'}
            </span>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="bg-[#FFF9EC] border border-[#D3C3BB] rounded-md p-12 text-center flex flex-col items-center gap-4">
              <BookOpen className="w-8 h-8 text-[#7A5900]" aria-hidden="true" />
              <p className="font-display text-2xl text-[#241206]">
                No folios matched your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setOnlyBookmarked(false);
                }}
                className="px-5 py-2.5 rounded bg-[#241206] text-[#FFF9EC] text-sm cursor-pointer"
              >
                Reset Archive Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredEntries.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/story/${entry.id}`}
                  className="group bg-[#FFF9EC] border border-[#D3C3BB] hover:border-[#C59B43] rounded-md overflow-hidden flex flex-col transition-colors"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEE8DB] relative">
                    <img
                      src={entry.image}
                      alt={entry.imageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {entry.isUserLegacy && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#241206]/90 border border-[#C59B43] font-mono text-[10px] uppercase tracking-widest text-[#E8C56E]">
                        Visitor Legacy
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] text-[#7A5900] uppercase">
                        {entry.catalogCode} · {entry.category}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#1D1C14] group-hover:text-[#7A5900] transition-colors">
                        {entry.title}
                      </h3>
                      <p className="text-sm text-[#4F453F] leading-relaxed">
                        {entry.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#D3C3BB] flex items-center justify-between text-xs">
                      <span className="text-[#4F453F]">
                        {entry.era} · {entry.readTime}
                      </span>
                      <span className="font-medium text-[#241206] group-hover:text-[#7A5900]">
                        Read Folio →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};
