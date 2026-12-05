import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ArchiveCategory,
  ArchiveEntry,
  INITIAL_ARCHIVE_ENTRIES,
} from '../data/archiveData';

export interface LegacySubmission {
  name: string;
  title: string;
  message: string;
  category: ArchiveCategory;
  era?: string;
  origin?: string;
}

interface ArchiveContextValue {
  entries: ArchiveEntry[];
  userEntries: ArchiveEntry[];
  bookmarkedIds: string[];
  addLegacy: (submission: LegacySubmission) => ArchiveEntry;
  toggleBookmark: (id: string) => void;
  getEntryById: (id: string) => ArchiveEntry | undefined;
}

const STORAGE_KEY_ENTRIES = 'lhl_user_legacies_v1';
const STORAGE_KEY_BOOKMARKS = 'lhl_bookmarks_v1';

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export const ArchiveProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userEntries, setUserEntries] = useState<ArchiveEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ENTRIES);
      return saved ? (JSON.parse(saved) as ArchiveEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(userEntries));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [userEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(bookmarkedIds));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [bookmarkedIds]);

  const entries = [...userEntries, ...INITIAL_ARCHIVE_ENTRIES];

  const addLegacy = useCallback(
    (submission: LegacySubmission): ArchiveEntry => {
      const nextNum = 1429 + userEntries.length;
      const cleanName = submission.name.trim() || 'Anonymous Pilgrim';
      const cleanTitle = submission.title.trim();
      const cleanMessage = submission.message.trim();
      const paragraphs = cleanMessage
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);

      const categoryImages: Record<ArchiveCategory, { src: string; alt: string }> = {
        'Human Stories': {
          src: '/assets/scene5-scholars-table.jpg',
          alt: 'Scholars preserving human stories around an illuminated table',
        },
        'Natural Philosophy': {
          src: '/assets/scene4-scholars-knowledge.jpg',
          alt: 'Scholars examining celestial and optical instruments',
        },
        'Architecture & Craft': {
          src: '/assets/scene1-roman-arches.jpg',
          alt: 'Ancient Roman stone arches overlooking the Mediterranean Sea',
        },
        'Letters to the Future': {
          src: '/assets/scene3-hands-book.jpg',
          alt: 'Hands reaching for a gold-bound ancient manuscript',
        },
      };

      const media = categoryImages[submission.category];
      const newEntry: ArchiveEntry = {
        id: `legacy-${Date.now()}`,
        catalogCode: `ARC-${nextNum}`,
        title: cleanTitle,
        author: cleanName,
        era: submission.era?.trim() || `Year ${new Date().getFullYear()}`,
        origin: submission.origin?.trim() || 'Sanctuary Inscription Lectern',
        tongue: 'Living Voice',
        category: submission.category,
        readTime: `${Math.max(1, Math.ceil(cleanMessage.split(/\s+/).length / 180))} min`,
        excerpt:
          cleanMessage.length > 155
            ? `${cleanMessage.slice(0, 152).trim()}…`
            : cleanMessage,
        content: paragraphs.length > 0 ? paragraphs : [cleanMessage],
        pullQuote: `“${
          cleanMessage.split(/[.!?]/)[0]?.trim() || cleanTitle
        }.”`,
        scholarlyNote: `Inscribed directly by ${cleanName} into the ${submission.category} wing and sealed under catalog code ARC-${nextNum}.`,
        transcriber: 'The Sanctuary Scribes',
        image: media.src,
        imageAlt: media.alt,
        isUserLegacy: true,
        createdAt: new Date().toISOString(),
      };

      setUserEntries((prev) => [newEntry, ...prev]);
      return newEntry;
    },
    [userEntries.length]
  );

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const getEntryById = useCallback(
    (id: string) => entries.find((entry) => entry.id === id),
    [entries]
  );

  return (
    <ArchiveContext.Provider
      value={{
        entries,
        userEntries,
        bookmarkedIds,
        addLegacy,
        toggleBookmark,
        getEntryById,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
};

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used within an ArchiveProvider');
  }
  return ctx;
}
