import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Feather, CheckCircle2, BookOpen, ArrowRight, RotateCcw } from 'lucide-react';
import { ArchiveCategory, ArchiveEntry } from '../data/archiveData';
import { useArchive } from '../context/ArchiveContext';

const CATEGORIES: ArchiveCategory[] = [
  'Human Stories',
  'Natural Philosophy',
  'Architecture & Craft',
  'Letters to the Future',
];

interface LegacyFormProps {
  compact?: boolean;
  onSubmitted?: (entry: ArchiveEntry) => void;
}

export const LegacyForm: React.FC<LegacyFormProps> = ({
  compact = false,
  onSubmitted,
}) => {
  const { addLegacy, userEntries } = useArchive();
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [era, setEra] = useState('');
  const [origin, setOrigin] = useState('');
  const [category, setCategory] = useState<ArchiveCategory>('Human Stories');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedEntry, setSubmittedEntry] = useState<ArchiveEntry | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Please provide both a title and your memory before sealing.');
      return;
    }
    setError('');
    const entry = addLegacy({
      name,
      title,
      era,
      origin,
      category,
      message,
    });
    setSubmittedEntry(entry);
    setName('');
    setTitle('');
    setEra('');
    setOrigin('');
    setMessage('');
    onSubmitted?.(entry);
  };

  const recentEntries = submittedEntry
    ? [submittedEntry, ...userEntries.filter((u) => u.id !== submittedEntry.id)].slice(0, 3)
    : userEntries.slice(0, 3);

  return (
    <div className="w-full flex flex-col gap-6">
      {submittedEntry ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#FFF9EC] border-2 border-[#C59B43] rounded-md p-6 sm:p-10 text-center flex flex-col items-center gap-4 shadow-lg"
        >
          <div className="w-14 h-14 rounded-full bg-[#C59B43]/15 border border-[#C59B43] flex items-center justify-center text-[#7A5900]">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs tracking-widest uppercase text-[#7A5900]">
            Sealed &amp; Bound · {submittedEntry.catalogCode}
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1C14]">
            “{submittedEntry.title}” Is Preserved in the Archive
          </h3>
          <p className="text-sm sm:text-base text-[#4F453F] max-w-lg leading-relaxed">
            Inscribed by <strong className="text-[#241206]">{submittedEntry.author}</strong> under{' '}
            <span className="text-[#7A5900] font-medium">{submittedEntry.category}</span>. Your leaf now
            rests permanently in the Sanctuary catalog.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/story/${submittedEntry.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#241206] text-[#FFF9EC] hover:bg-[#3B2618] text-sm font-medium transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Read Your Folio</span>
            </Link>
            <Link
              to="/library"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-[#D3C3BB] text-[#241206] hover:border-[#C59B43] text-sm font-medium transition-colors"
            >
              <span>Browse Full Library</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setSubmittedEntry(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-[#7A5900] hover:text-[#241206] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Inscribe Another</span>
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`bg-[#FFF9EC]/90 border border-[#D3C3BB] rounded-md ${
            compact ? 'p-5 sm:p-7' : 'p-6 sm:p-10'
          } flex flex-col gap-5 shadow-[0_24px_60px_-24px_rgba(36,18,6,0.22)]`}
        >
          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded bg-[#FFDAD6] border border-[#BA1A1A]/40 text-[#93000A] text-sm"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs sm:text-sm font-medium text-[#241206]">
                Title for the Memory <span className="text-[#7A5900]">*</span>
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., The Lanterns on the Pier"
                className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs sm:text-sm font-medium text-[#241206]">
                Archival Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArchiveCategory)}
                className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs sm:text-sm font-medium text-[#241206]">
                Your Name <span className="text-[#81756E] font-normal">(optional)</span>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anonymous Pilgrim"
                className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs sm:text-sm font-medium text-[#241206]">
                Era or Year <span className="text-[#81756E] font-normal">(optional)</span>
              </span>
              <input
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                placeholder="e.g., Summer 1998"
                className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs sm:text-sm font-medium text-[#241206]">
                Place of Origin <span className="text-[#81756E] font-normal">(optional)</span>
              </span>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g., Siena, Italy"
                className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs sm:text-sm font-medium text-[#241206]">
              Memory or Message for Humanity <span className="text-[#7A5900]">*</span>
            </span>
            <textarea
              required
              rows={compact ? 3 : 5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write what humanity must never forget..."
              className="w-full rounded bg-white border border-[#D3C3BB] px-3.5 py-2.5 text-sm text-[#1D1C14] placeholder:text-[#81756E] focus:border-[#7A5900] focus:ring-2 focus:ring-[#C59B43]/30 focus:outline-none leading-relaxed"
            />
          </label>

          <div className="pt-3 border-t border-[#D3C3BB] flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs text-[#81756E]">
              Bound unaltered into the Sanctuary Archive
            </span>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#7A5900] text-white border border-[#C59B43] hover:bg-[#241206] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#241206] text-sm font-medium transition-colors cursor-pointer"
            >
              <Feather className="w-4 h-4" aria-hidden="true" />
              <span>Seal &amp; Inscribe Memory</span>
            </button>
          </div>
        </form>
      )}

      {/* Newly Preserved Entries in the Archive */}
      {recentEntries.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-[#7A5900]">
              Newly Preserved Archive Entries
            </span>
            <Link
              to="/library"
              className="text-xs font-medium text-[#241206] hover:text-[#7A5900] transition-colors"
            >
              View all in Library →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {recentEntries.map((entry) => (
              <Link
                key={entry.id}
                to={`/story/${entry.id}`}
                className="group bg-[#FFF9EC] border border-[#D3C3BB] hover:border-[#C59B43] rounded p-4 flex flex-col justify-between gap-2 transition-colors text-left"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-[#7A5900] uppercase">
                    {entry.catalogCode} · {entry.category}
                  </span>
                  <h4 className="font-display text-lg font-semibold text-[#1D1C14] group-hover:text-[#7A5900] transition-colors line-clamp-1">
                    {entry.title}
                  </h4>
                  <p className="text-xs text-[#4F453F] line-clamp-2 leading-relaxed">
                    {entry.excerpt}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#81756E] pt-1 border-t border-[#D3C3BB]/60">
                  {entry.author} · {entry.era}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
