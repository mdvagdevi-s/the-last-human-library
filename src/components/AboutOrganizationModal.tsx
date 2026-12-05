import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { MISSION_PRINCIPLES, SIX_COLLECTIONS } from '../data/storyData';

interface AboutOrganizationModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToCollections: () => void;
  onJumpToMission: () => void;
}

export const AboutOrganizationModal: React.FC<AboutOrganizationModalProps> = ({
  open,
  onClose,
  onJumpToCollections,
  onJumpToMission,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="About The Last Human Library"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020A07]/80 backdrop-blur-md p-4 sm:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[86vh] overflow-y-auto archive-scroll rounded-lg border border-[#C89D48]/45 parchment-glass p-6 sm:p-10 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#C89D48]/25 pb-5">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C89D48]">
              Organization Charter
            </span>
            <h2 className="mt-1 font-monument text-2xl sm:text-3xl tracking-[0.12em] text-[#F7F1E5]">
              THE LAST HUMAN LIBRARY
            </h2>
            <p className="mt-1 font-display italic text-base text-[#E2BE74]">
              “When everything is forgotten, we remember.”
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About dialog"
            className="rounded border border-[#C89D48]/40 p-2 text-[#EADCC3] hover:text-[#F7F1E5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4 text-sm sm:text-base leading-relaxed text-[#EADCC3]/90">
          <p>
            In a fragile future where books vanished, historical records were
            destroyed, languages fell silent, and scientific discoveries stood on
            the brink of extinction, an independent sanctuary organization emerged
            hidden beneath stone and emerald shadow.
          </p>
          <p>
            The Last Human Library is not merely a building—it is the final vault
            of human civilization, safeguarding the six pillars that define who we
            are: Literature, Science, History, Art, Music, and Cultural Traditions.
          </p>
        </div>

        {/* Three Principles */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MISSION_PRINCIPLES.map((p) => (
            <div
              key={p.number}
              className="rounded border border-[#C89D48]/30 bg-[#04100C]/60 p-4"
            >
              <div className="font-mono text-[10px] tracking-[0.24em] text-[#C89D48]">
                {p.number} — {p.title}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#EADCC3]/85">
                {p.description}
              </p>
            </div>
          ))}
        </div>

        {/* Protected Disciplines */}
        <div className="mt-7">
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C89D48]">
            Six Preserved Collections
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SIX_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                className="rounded border border-[#C89D48]/20 bg-[#04100C]/45 px-3 py-2"
              >
                <div className="font-mono text-[10px] text-[#C89D48]">
                  {col.number}
                </div>
                <div className="font-display text-sm font-medium text-[#F7F1E5]">
                  {col.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#C89D48]/25 flex flex-wrap items-center justify-between gap-3">
          <p className="font-display italic text-sm text-[#CBB999]">
            “Preserving humanity. One memory at a time.”
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToMission();
              }}
              className="rounded border border-[#C89D48]/45 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#EADCC3] hover:border-[#E2BE74] cursor-pointer"
            >
              Discover Our Mission
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToCollections();
              }}
              className="rounded bg-[#C89D48] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#04100C] font-medium hover:bg-[#E2BE74] transition-colors cursor-pointer"
            >
              Explore the Collections
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
