export type ArchiveCategory =
  | 'Human Stories'
  | 'Natural Philosophy'
  | 'Architecture & Craft'
  | 'Letters to the Future';

export interface ArchiveEntry {
  id: string;
  catalogCode: string;
  title: string;
  author: string;
  era: string;
  origin: string;
  tongue: string;
  category: ArchiveCategory;
  readTime: string;
  excerpt: string;
  content: string[];
  pullQuote: string;
  scholarlyNote: string;
  transcriber: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  isUserLegacy?: boolean;
  createdAt?: string;
}

export interface KnowledgeCollection {
  id: string;
  title: string;
  wing: ArchiveCategory;
  folioCount: string;
  description: string;
  curator: string;
}

export interface MissingMediaSlot {
  scene: string;
  slotId: string;
  expectedPath: string;
  purpose: string;
  specs: string;
}

export const KNOWLEDGE_COLLECTIONS: KnowledgeCollection[] = [
  {
    id: 'col-coastal',
    title: 'Mediterranean Oral Histories',
    wing: 'Human Stories',
    folioCount: '4,120 Folios',
    description:
      'Harbor keepers, olive growers, weavers, and mothers speaking directly to unknown centuries in their regional idioms.',
    curator: 'Dr. Elena Vance',
  },
  {
    id: 'col-celestial',
    title: 'Celestial & Optical Treatises',
    wing: 'Natural Philosophy',
    folioCount: '3,640 Folios',
    description:
      'Armillary proofs, planetary ephemerides, and cross-era instrument reconciliations uniting parchment and computation.',
    curator: 'Marcus Aurelius Conti',
  },
  {
    id: 'col-stone',
    title: 'Travertine & Timber Vaults',
    wing: 'Architecture & Craft',
    folioCount: '2,890 Folios',
    description:
      'Load-bearing arch geometry, lime-mortar recipes, and gold-leaf bookbinding manuals engineered to outlast empires.',
    curator: 'Master Giulio Bellini',
  },
  {
    id: 'col-letters',
    title: 'Letters to Future Centuries',
    wing: 'Letters to the Future',
    folioCount: '3,630 Folios',
    description:
      'Unfiltered testimonies inscribed by visitors at the final lectern before departing the sanctuary.',
    curator: 'The Sanctuary Scribes',
  },
];

export const MISSING_MEDIA_SLOTS: MissingMediaSlot[] = [
  {
    scene: 'Scene IV · Renaissance Study Chamber',
    slotId: 'scholars-study-glb',
    expectedPath: '/assets/models/renaissance-scholars-study.glb',
    purpose:
      'Optional rigged/animated Blender GLB of the three Renaissance scholars around the armillary sphere (currently rendered with layered alpha-keyed 2.5D scholar planes + real 3D table, 3D rotating brass armillary sphere, 3D books, and 3D computing device).',
    specs: 'GLB/glTF 2.0, Draco-compressed, <= 60k triangles, PBR textures <= 2048px.',
  },
  {
    scene: 'Scene V · The Human Archive Table',
    slotId: 'archive-table-scholars-glb',
    expectedPath: '/assets/models/archive-table-scholars.glb',
    purpose:
      'Optional Blender GLB character assembly for the scholars seated around the refectory table (currently rendered with a real 3D walnut table, 3D open manuscripts, flickering candlelights, and Image 4 chiaroscuro backdrop).',
    specs: 'GLB/glTF 2.0, Draco-compressed, PBR materials, warm candlelight roughness tuning.',
  },
  {
    scene: 'Scene VI · Celestial Archive Rotunda',
    slotId: 'classical-statues-glb',
    expectedPath: '/assets/models/classical-marble-sculptures.glb',
    purpose:
      'Optional high-detail classical marble statues for the colonnade plinths (currently rendered with procedural marble pedestals, spheres, and gilt urns).',
    specs: 'GLB/glTF 2.0, Carrara marble normal/roughness maps, <= 40k triangles per statue.',
  },
];

export const INITIAL_ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    id: 'lanterns-of-amalfi',
    catalogCode: 'ARC-0412',
    title: 'The Lanterns of Amalfi',
    author: 'Matteo Bellini',
    era: 'Year 1968',
    origin: 'Amalfi Coast, Italy',
    tongue: 'Neapolitan / Italian',
    category: 'Human Stories',
    readTime: '6 min',
    featured: true,
    image: '/assets/scene1-roman-arches.jpg',
    imageAlt: 'Ancient Roman stone arches overlooking the Mediterranean Sea',
    excerpt:
      'An oral history of cliffside lightkeepers guiding evening vessels home across the Tyrrhenian Sea with three olive-oil lanterns.',
    pullQuote: '“A harbor is only stone until someone waits there with a light.”',
    scholarlyNote:
      'Three-lantern harbor spacing appears in maritime ledgers across the Tyrrhenian coast as early as the 14th century. Matteo Bellini’s testimony is the latest verified oral account of olive-oil harbor beacons before electrification.',
    transcriber: 'Dr. Elena Vance',
    content: [
      'Every evening before the wind turned cold off the cliffs, my grandfather carried three brass lanterns down the limestone steps to the breakwater. Each held pressed olive oil from the terraced groves above the town—never kerosene, because he claimed the sea could smell the difference.',
      'When the wooden hulls rounded the headland, the fishermen did not look for a lighthouse. They looked for the three small amber reflections trembling on the water, spaced exactly ten paces apart, telling them the tide was calm enough to enter.',
      'On winter nights when salt spray glazed the stone arches above the quay, my grandmother kept a fourth wick burning inside the archway window. Not for the boats, she said, but so my grandfather could always see the climb back home.',
      'I write this down because the old breakwater was rebuilt in concrete ten summers ago, and automated beacons now blink from the ridge. Yet whenever I smell warm olive oil and salt air, I still see his weathered hands shielding the wick against the dusk.',
    ],
  },
  {
    id: 'gilded-marginalia-alexandria',
    catalogCode: 'ARC-0114',
    title: 'The Gilded Marginalia of Alexandria',
    author: 'Hypatia’s Workshop / Transcribed by Conti',
    era: 'c. 390 CE — Reconciled Present Day',
    origin: 'Alexandria / Sanctuary Vault IV',
    tongue: 'Koine Greek & Latin',
    category: 'Natural Philosophy',
    readTime: '9 min',
    featured: true,
    image: '/assets/scene4-scholars-knowledge.jpg',
    imageAlt: 'Renaissance scholars studying an armillary sphere, astronomical charts, and modern computing instruments',
    excerpt:
      'Hand-annotated parchment leaves preserving Mediterranean star tables alongside modern spectral verification by the sanctuary scholars.',
    pullQuote:
      '“Every generation invents a sharper lens, yet asks the exact same question of the night sky.”',
    scholarlyNote:
      'Notice in Plate II how the brass armillary sphere aligns within 0.04 degrees of the digital ephemeris overlay—confirming the naked-eye precession measurements recorded sixteen centuries prior.',
    transcriber: 'Marcus Aurelius Conti',
    content: [
      'Between the eighth and ninth brass rings of our sanctuary armillary sphere lies an engraved correction etched not by a Renaissance smith, but copied verbatim from a fourth-century palimpsest recovered in coastal limestone.',
      'When our scholars placed the illuminated planetary tables beside modern orbital computation, the marginal notes written in iron-gall ink revealed why the ancients refused to discard apparent anomalies: they suspected the Earth itself wobbled like a spinning top over twenty-six millennia.',
      'Knowledge does not move in a straight line from ignorance to certainty. It moves like a conversation across a crowded table—one century whispering a coordinate in the margin for a distant century to confirm.',
    ],
  },
  {
    id: 'bookbinders-last-volume',
    catalogCode: 'ARC-0731',
    title: 'The Bookbinder’s Last Volume',
    author: 'Lorenzo Vanni',
    era: 'Year 1949',
    origin: 'Oltrarno, Florence',
    tongue: 'Tuscan Italian',
    category: 'Human Stories',
    readTime: '5 min',
    featured: true,
    image: '/assets/scene3-hands-book.jpg',
    imageAlt: 'Hands reaching for a gold-bound ancient book on a dark wooden shelf',
    excerpt:
      'A Florence master artisan’s reflections on beaten gold leaf, unbleached linen thread, and binding a daughter’s poems to outlive marble.',
    pullQuote:
      '“Paper looks fragile beside bronze, yet folded rag and linen outlast the statues that celebrate conquerors.”',
    scholarlyNote:
      'Bound in calfskin over oak boards with raised hemp cords; the gold-tooled spine bears no title on the outside, only the owner’s thumb-worn impression along the headband.',
    transcriber: 'Dr. Elena Vance',
    content: [
      'A book is built from patience disguised as geometry. You fold the rag sheets along the grain, never against it, or the spine will fight the reader’s hands for a hundred years.',
      'When my daughter Clara filled three notebooks with verse about the Arno river in autumn, she laughed when I asked to sew them onto double raised cords. She thought poems belonged in newspapers or pockets.',
      'Yesterday I laid twenty-three-karat gold leaf onto the spine with heated brass fillets. Even if every bridge in Florence falls again, whoever pulls this golden spine from the shelf will feel the warmth of her nineteen-year-old hand on the page.',
    ],
  },
  {
    id: 'dialogues-evening-table',
    catalogCode: 'ARC-0503',
    title: 'Dialogues of the Evening Table',
    author: 'Symposium of 1542',
    era: 'Year 1542',
    origin: 'Padua / Mediterranean Sanctuary',
    tongue: 'Venetian & Latin',
    category: 'Natural Philosophy',
    readTime: '11 min',
    image: '/assets/scene5-scholars-table.jpg',
    imageAlt: 'Renaissance scholars gathered around a polished wooden table with open manuscripts',
    excerpt:
      'Minutes from an unbroken 16th-century symposium on ethics, harmony, and what an archive must keep when empires dissolve.',
    pullQuote:
      '“Preserve the recipes, the lullabies, and the mistakes—for perfection teaches nothing about who we were.”',
    scholarlyNote:
      'Recorded verbatim around the walnut refectory table by three rotating scribes; the margin bears wine rings and urgent underlines where agreement broke into laughter.',
    transcriber: 'Marcus Aurelius Conti',
    content: [
      'At the fourth candle, someone asked what a final archive should save if only one room of shelves could survive a flood. The astronomer argued for star catalogs; the jurist demanded treaties and civic laws.',
      'Then the eldest woman at the end of the table laid her hand on a torn kitchen ledger and answered: save the bread recipes, the letters of apology never sent, and the songs mothers hum before dawn.',
      'Laws tell future beings how we wished to be governed. Only our stories around a lamplit table tell them how it felt to be alive.',
    ],
  },
  {
    id: 'proportions-coastal-colonnade',
    catalogCode: 'ARC-0087',
    title: 'Proportions of the Coastal Colonnade',
    author: 'Vitruvius Minor of Ostia',
    era: 'c. 118 CE',
    origin: 'Tyrrhenian Coast',
    tongue: 'Classical Latin',
    category: 'Architecture & Craft',
    readTime: '7 min',
    image: '/assets/scene1-roman-arches.jpg',
    imageAlt: 'Weathered travertine Roman arches overlooking coastal cliffs',
    excerpt:
      'A stonemason’s treatise on volcanic pozzolana mortar and travertine arches engineered to breathe with sea salt for two millennia.',
    pullQuote:
      '“Stone does not resist the sea by hardness alone; it endures by letting the wind pass through its arches.”',
    scholarlyNote:
      'Core samples from the Sanctuary’s western arcade confirm volcanic ash from Pozzuoli mixed with crushed terracotta—producing self-healing calcium crystals upon contact with sea spray.',
    transcriber: 'Master Giulio Bellini',
    content: [
      'A solid wall facing the Mediterranean is a declaration of war the sea will always win. Build an arch instead, and the wind becomes a guest that cools the stone.',
      'Set the keystones dry before pouring the lime-and-pozzolana grout. When winter gales strike the cliffs below, the arch compresses tighter into itself—turning the storm’s weight into its own strength.',
      'Every sanctuary built to guard fragile paper must first understand the sea: open your colonnade to the horizon, and keep the hearth deep within the shadow.',
    ],
  },
  {
    id: 'letter-to-whoever-reads',
    catalogCode: 'ARC-1428',
    title: 'To Whoever Opens This Door After Silence',
    author: 'Anonymous Custodian',
    era: 'Year 2026',
    origin: 'Sanctuary Lectern',
    tongue: 'English',
    category: 'Letters to the Future',
    readTime: '4 min',
    image: '/assets/scene5-scholars-table.jpg',
    imageAlt: 'Scholars gathered around open manuscripts in warm candlelight',
    excerpt:
      'A quiet dedication left inside the final clasp of Volume I for any traveler who walks through the arches after us.',
    pullQuote:
      '“We were small, we contradicted ourselves endlessly, and we loved the world fiercely enough to write it down.”',
    scholarlyNote:
      'Placed on the final vellum leaf of the active codex; updated whenever a visitor adds a new testimony.',
    transcriber: 'The Sanctuary Scribes',
    content: [
      'If you are standing beneath these stone arches listening to the waves, know that you are not trespassing. Every shelf in this room was built with an empty space left beside it for your hands.',
      'We kept the maps of stars alongside the names of wildflowers, the proofs of mathematicians beside the worries of fishermen. Nothing that felt true to a human heart was too small to bind.',
      'Read slowly. Turn the pages gently. And before you walk back toward the sunlight on the water, leave one honest sentence of your own.',
    ],
  },
];
