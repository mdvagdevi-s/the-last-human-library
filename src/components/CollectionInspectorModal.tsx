import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  CollectionId,
  CollectionSpec,
  PreservedArtifact,
  SIX_COLLECTIONS,
} from '../data/storyData';

interface CollectionInspectorModalProps {
  selectedCollectionId: CollectionId | null;
  onSelectCollection: (id: CollectionId | null) => void;
}

const CollectionEmblem: React.FC<{ id: CollectionId; color: string }> = ({
  id,
  color,
}) => {
  const commonProps = {
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'w-6 h-6 shrink-0',
    'aria-hidden': true,
  };

  switch (id) {
    case 'literature':
      return (
        <svg {...commonProps}>
          <path d="M16 9C12.5 6.8 8 6.4 4.5 7.6v16.8c3.5-1.2 8-.8 11.5 1.4 3.5-2.2 8-2.6 11.5-1.4V7.6C24 6.4 19.5 6.8 16 9Z" />
          <path d="M16 9v16.8" />
        </svg>
      );
    case 'science':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="10.5" />
          <ellipse cx="16" cy="16" rx="10.5" ry="4.5" transform="rotate(-28 16 16)" />
          <ellipse cx="16" cy="16" rx="10.5" ry="4.5" transform="rotate(28 16 16)" />
          <circle cx="16" cy="16" r="1.8" fill={color} stroke="none" />
        </svg>
      );
    case 'history':
      return (
        <svg {...commonProps}>
          <path d="M5 11h22L16 5.5 5 11Z" />
          <path d="M8.5 11v12M13.5 11v12M18.5 11v12M23.5 11v12" />
          <path d="M5.5 23h21M4 26h24" />
        </svg>
      );
    case 'art':
      return (
        <svg {...commonProps}>
          <rect x="6" y="5.5" width="20" height="21" rx="1" />
          <path d="M9.5 22.5V15a6.5 6.5 0 0 1 13 0v7.5" />
          <circle cx="16" cy="14.5" r="2.5" />
        </svg>
      );
    case 'music':
      return (
        <svg {...commonProps}>
          <path d="M10 7.5c-2.5 3.5-2.5 10.5 0 14a6 6 0 0 0 12 0c2.5-3.5 2.5-10.5 0-14" />
          <path d="M9 7.5h14" />
          <path d="M13.5 7.5v15M16 7.5v16M18.5 7.5v15" />
        </svg>
      );
    case 'cultural-traditions':
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="16" r="10" />
          <path d="M16 6l3.2 6.8L26 16l-6.8 3.2L16 26l-3.2-6.8L6 16l6.8-3.2L16 6Z" />
          <circle cx="16" cy="16" r="2.2" />
        </svg>
      );
  }
};

export const CollectionInspectorModal: React.FC<CollectionInspectorModalProps> = ({
  selectedCollectionId,
  onSelectCollection,
}) => {
  const collection: CollectionSpec | undefined = SIX_COLLECTIONS.find(
    (c) => c.id === selectedCollectionId
  );

  const [openedArtifactId, setOpenedArtifactId] = useState<string | null>(null);

  useEffect(() => {
    setOpenedArtifactId(null);
  }, [selectedCollectionId]);

  const openedArtifactIdx = collection
    ? collection.artifacts.findIndex((a) => a.id === openedArtifactId)
    : -1;
  const openedArtifact: PreservedArtifact | null =
    collection && openedArtifactIdx >= 0
      ? collection.artifacts[openedArtifactIdx]
      : null;

  useEffect(() => {
    if (!selectedCollectionId || !collection) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openedArtifactId) {
          setOpenedArtifactId(null);
        } else {
          onSelectCollection(null);
        }
      } else if (openedArtifactId && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const len = collection.artifacts.length;
        const idx = collection.artifacts.findIndex((a) => a.id === openedArtifactId);
        if (idx >= 0) {
          const nextIdx =
            e.key === 'ArrowRight'
              ? (idx + 1) % len
              : (idx - 1 + len) % len;
          setOpenedArtifactId(collection.artifacts[nextIdx].id);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCollectionId, collection, openedArtifactId, onSelectCollection]);

  if (!collection) return null;

  const currentIdx = SIX_COLLECTIONS.findIndex((c) => c.id === collection.id);
  const prevCol =
    SIX_COLLECTIONS[(currentIdx - 1 + SIX_COLLECTIONS.length) % SIX_COLLECTIONS.length];
  const nextCol = SIX_COLLECTIONS[(currentIdx + 1) % SIX_COLLECTIONS.length];

  const stepArtifact = (delta: number) => {
    if (openedArtifactIdx < 0) return;
    const nextIdx =
      (openedArtifactIdx + delta + collection.artifacts.length) %
      collection.artifacts.length;
    setOpenedArtifactId(collection.artifacts[nextIdx].id);
  };

  return (
    <AnimatePresence>
      <motion.div
        key={collection.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 pointer-events-none flex items-end lg:items-center justify-end p-3 sm:p-6 lg:p-8"
      >
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-label={
            openedArtifact
              ? `Artifact record: ${openedArtifact.title}`
              : `${collection.title} exhibition`
          }
          initial={{ x: 36, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 36, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative w-full max-w-lg max-h-[78dvh] sm:max-h-[82dvh] overflow-y-auto archive-scroll rounded-lg border border-[#C89D48]/45 parchment-glass shadow-[0_24px_80px_rgba(0,0,0,0.78)]"
        >
          {/* Subtle Collection-Specific Accent Rule */}
          <div
            aria-hidden="true"
            className="h-0.5 w-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${collection.accentColor}, transparent)`,
            }}
          />

          <div className="p-4 sm:p-7">
            <AnimatePresence mode="wait">
              {!openedArtifact ? (
                /* =========================================================
                   LEVEL 1: COLLECTION EXHIBITION CHAMBER
                   ========================================================= */
                <motion.div
                  key={`exhibition-${collection.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                >
                  {/* Exhibition Header */}
                  <div className="flex items-start justify-between gap-3 border-b border-[#C89D48]/25 pb-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded border bg-[#04100C]/70"
                        style={{ borderColor: `${collection.accentColor}55` }}
                      >
                        <CollectionEmblem
                          id={collection.id}
                          color={collection.accentColor}
                        />
                      </div>

                      <div className="min-w-0">
                        <span
                          className="block font-mono text-[10px] uppercase tracking-[0.22em]"
                          style={{ color: collection.accentColor }}
                        >
                          Collection {collection.number} · {collection.curatorNote}
                        </span>
                        <h2 className="mt-1 font-monument text-xl sm:text-3xl tracking-[0.1em] text-[#F7F1E5]">
                          {collection.title}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCollection(null)}
                      aria-label="Close collection panel"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded border border-[#C89D48]/40 bg-[#04100C]/70 px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#EADCC3] hover:border-[#E2BE74] hover:text-[#F7F1E5] transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Close</span>
                    </button>
                  </div>

                  {/* Curatorial Description */}
                  <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#EADCC3]/90">
                    {collection.fullDesc}
                  </p>

                  {/* Three Preserved Artifacts Catalog */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E2BE74]">
                        Preserved Artifacts
                      </span>
                      <span className="font-mono text-[10px] text-[#CBB999]/70">
                        Select to inspect · 03 Items
                      </span>
                    </div>

                    <div className="mt-3 flex flex-col gap-2.5">
                      {collection.artifacts.map((art, idx) => (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() => setOpenedArtifactId(art.id)}
                          className="group text-left rounded border border-[#C89D48]/25 bg-[#04100C]/55 px-3.5 py-3 transition-all hover:border-[#E2BE74]/80 hover:bg-[#133B2C]/45 active:bg-[#133B2C]/65 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em]">
                            <span style={{ color: collection.accentColor }}>
                              0{idx + 1} · {art.catalogCode}
                            </span>
                            <span className="text-[#CBB999]/75">{art.era}</span>
                          </div>

                          <div className="mt-1 flex items-center justify-between gap-3">
                            <span className="font-display text-lg font-medium text-[#F7F1E5] group-hover:text-[#E2BE74] transition-colors">
                              {art.title}
                            </span>
                            <ArrowRight className="w-4 h-4 shrink-0 text-[#C89D48]/70 transition-transform group-hover:translate-x-0.5 group-hover:text-[#E2BE74]" />
                          </div>

                          <div className="mt-0.5 font-mono text-[10px] text-[#CBB999]/75">
                            {art.origin}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Exhibition Navigation Footer */}
                  <div className="mt-6 pt-4 border-t border-[#C89D48]/25 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectCollection(null)}
                      className="inline-flex min-h-10 items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#E2BE74] hover:text-[#F7F1E5] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Return to Collections</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectCollection(prevCol.id)}
                        className="inline-flex min-h-10 items-center gap-1 rounded border border-[#C89D48]/35 px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#EADCC3] hover:border-[#E2BE74] cursor-pointer"
                        aria-label={`Previous collection: ${prevCol.title}`}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>{prevCol.number}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCollection(nextCol.id)}
                        className="inline-flex min-h-10 items-center gap-1 rounded border border-[#C89D48]/35 px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#EADCC3] hover:border-[#E2BE74] cursor-pointer"
                        aria-label={`Next collection: ${nextCol.title}`}
                      >
                        <span>{nextCol.number}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* =========================================================
                   LEVEL 2: CURATED ARTIFACT MUSEUM EXHIBITION LABEL
                   ========================================================= */
                <motion.div
                  key={`artifact-${openedArtifact.id}`}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.28 }}
                >
                  {/* Top Bar: Back to Collection + Close */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#C89D48]/25 pb-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenedArtifactId(null)}
                      className="inline-flex min-h-10 items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#E2BE74] hover:text-[#F7F1E5] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to {collection.title}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectCollection(null)}
                      aria-label="Close artifact panel"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded border border-[#C89D48]/40 bg-[#04100C]/70 px-2.5 text-[#EADCC3] hover:border-[#E2BE74] hover:text-[#F7F1E5] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Typographic / Material Archival Plate Header */}
                  <div className="mt-4 rounded border border-[#C89D48]/25 bg-[#04100C]/65 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="font-mono text-[10px] uppercase tracking-[0.24em]"
                        style={{ color: collection.accentColor }}
                      >
                        {openedArtifact.catalogCode}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CBB999]/75">
                        Artifact 0{openedArtifactIdx + 1} / 0{collection.artifacts.length}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C89D48]">
                          {collection.title} Collection
                        </p>
                        <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold leading-snug text-[#F7F1E5]">
                          {openedArtifact.title}
                        </h3>
                      </div>

                      <div
                        className="hidden xs:flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-[#071A14]"
                        style={{ borderColor: `${collection.accentColor}45` }}
                      >
                        <CollectionEmblem
                          id={collection.id}
                          color={collection.accentColor}
                        />
                      </div>
                    </div>

                    {/* Curated Museum Placard Metadata */}
                    <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#C89D48]/20 pt-4 text-xs">
                      <div>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C89D48]/85">
                          Origin
                        </dt>
                        <dd className="mt-0.5 text-[#EADCC3]">
                          {openedArtifact.origin}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C89D48]/85">
                          Historical Era
                        </dt>
                        <dd className="mt-0.5 text-[#EADCC3]">
                          {openedArtifact.era}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C89D48]/85">
                          Medium / Material
                        </dt>
                        <dd className="mt-0.5 text-[#EADCC3]">
                          {openedArtifact.medium}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Description */}
                  <div className="mt-4">
                    <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C89D48]">
                      Curatorial Note
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#EADCC3]/90">
                      {openedArtifact.summary}
                    </p>
                  </div>

                  {/* Preserved Excerpt */}
                  {openedArtifact.excerpt && (
                    <div className="mt-4 rounded border border-[#C89D48]/25 bg-[#04100C]/55 p-4">
                      <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C89D48]">
                        Preserved Excerpt
                      </div>
                      <blockquote
                        className="mt-2 border-l-2 pl-3.5 font-display italic text-lg leading-relaxed text-[#F7F1E5]"
                        style={{ borderColor: collection.accentColor }}
                      >
                        {openedArtifact.excerpt}
                      </blockquote>
                    </div>
                  )}

                  {/* Artifact Stepper Footer */}
                  <div className="mt-5 pt-4 border-t border-[#C89D48]/25 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenedArtifactId(null)}
                      className="inline-flex min-h-10 items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#CBB999] hover:text-[#F7F1E5] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Artifacts</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepArtifact(-1)}
                        aria-label="Previous artifact"
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded border border-[#C89D48]/35 px-2.5 text-[#EADCC3] hover:border-[#E2BE74] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepArtifact(1)}
                        aria-label="Next artifact"
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded border border-[#C89D48]/35 px-2.5 text-[#EADCC3] hover:border-[#E2BE74] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
};
