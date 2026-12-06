import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import {
  CollectionId,
  CollectionSpec,
  SIX_COLLECTIONS,
} from '../data/storyData';

interface CollectionInspectorModalProps {
  selectedCollectionId: CollectionId | null;
  onSelectCollection: (id: CollectionId | null) => void;
}

export const CollectionInspectorModal: React.FC<CollectionInspectorModalProps> = ({
  selectedCollectionId,
  onSelectCollection,
}) => {
  const collection: CollectionSpec | undefined = SIX_COLLECTIONS.find(
    (c) => c.id === selectedCollectionId
  );
  const [activeArtifactIdx, setActiveArtifactIdx] = useState(0);

  useEffect(() => {
    setActiveArtifactIdx(0);
  }, [selectedCollectionId]);

  useEffect(() => {
    if (!selectedCollectionId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectCollection(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCollectionId, onSelectCollection]);

  if (!collection) return null;

  const currentIdx = SIX_COLLECTIONS.findIndex((c) => c.id === collection.id);
  const prevCol =
    SIX_COLLECTIONS[(currentIdx - 1 + SIX_COLLECTIONS.length) % SIX_COLLECTIONS.length];
  const nextCol = SIX_COLLECTIONS[(currentIdx + 1) % SIX_COLLECTIONS.length];
  const activeArtifact = collection.artifacts[activeArtifactIdx] ?? collection.artifacts[0];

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
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto w-full max-w-lg max-h-[82dvh] overflow-y-auto archive-scroll rounded-lg border border-[#C89D48]/45 parchment-glass p-4 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        >
          {/* Header & Return Interaction */}
          <div className="flex items-start justify-between gap-4 border-b border-[#C89D48]/25 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C89D48]">
                Collection {collection.number} · {collection.curatorNote}
              </span>
              <h2 className="mt-1 font-monument text-2xl sm:text-3xl tracking-[0.1em] text-[#F7F1E5]">
                {collection.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCollection(null)}
              aria-label="Return to Collections"
              className="inline-flex min-h-10 items-center gap-1.5 rounded border border-[#C89D48]/40 bg-[#04100C]/65 px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-[#EADCC3] hover:border-[#E2BE74] hover:text-[#F7F1E5] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Return</span>
            </button>
          </div>

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-[#EADCC3]/90">
            {collection.fullDesc}
          </p>

          {/* Sample Preserved Artifacts */}
          <div className="mt-6">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#E2BE74]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sample Preserved Artifacts</span>
            </div>

            {/* Artifact Selector Tabs */}
            <div className="mt-3 flex flex-col gap-2">
              {collection.artifacts.map((art, idx) => {
                const active = idx === activeArtifactIdx;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setActiveArtifactIdx(idx)}
                    className={`text-left rounded border px-3.5 py-2.5 transition-all cursor-pointer ${
                      active
                        ? 'border-[#C89D48] bg-[#133B2C]/60'
                        : 'border-[#C89D48]/20 bg-[#04100C]/45 hover:border-[#C89D48]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-medium text-[#F7F1E5]">
                        {art.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#C89D48]">
                        {art.era}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#CBB999]/75">
                      {art.catalogCode} · {art.origin}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Artifact Detail & Excerpt */}
            {activeArtifact && (
              <div className="mt-4 rounded border border-[#C89D48]/35 bg-[#04100C]/75 p-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C89D48]">
                  Medium: {activeArtifact.medium}
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#EADCC3]/85">
                  {activeArtifact.summary}
                </p>
                <blockquote className="mt-3 border-l-2 border-[#C89D48] pl-3 font-display italic text-base text-[#F7F1E5]">
                  {activeArtifact.excerpt}
                </blockquote>
              </div>
            )}
          </div>

          {/* Navigation Footer */}
          <div className="mt-6 pt-4 border-t border-[#C89D48]/25 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectCollection(null)}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#E2BE74] hover:text-[#F7F1E5] cursor-pointer"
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
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
};
