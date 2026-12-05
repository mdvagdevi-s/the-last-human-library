export type CollectionId =
  | 'literature'
  | 'science'
  | 'history'
  | 'art'
  | 'music'
  | 'cultural-traditions';

export type ExplorerAnimState =
  | 'Idle'
  | 'Walking'
  | 'Looking'
  | 'Discovery'
  | 'Reaching'
  | 'Interaction'
  | 'Standing';

export interface PreservedArtifact {
  id: string;
  catalogCode: string;
  title: string;
  origin: string;
  era: string;
  medium: string;
  summary: string;
  excerpt: string;
}

export interface CollectionSpec {
  id: CollectionId;
  number: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  curatorNote: string;
  accentColor: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  artifacts: PreservedArtifact[];
}

export interface SceneChapter {
  id: string;
  index: number;
  numeral: string;
  label: string;
  navAnchor: 'survivor' | 'fall' | 'discovery' | 'mission' | 'collections' | 'archive' | 'why' | 'vault';
  progressStart: number;
  progressCenter: number;
  progressEnd: number;
}

export interface MissionPrinciple {
  number: string;
  title: string;
  description: string;
}

export interface ArchiveRelic {
  id: string;
  code: string;
  title: string;
  collection: string;
  era: string;
  position: [number, number, number];
  summary: string;
  inscription: string;
}

export interface KnowledgeWallFacet {
  id: string;
  eraLabel: string;
  title: string;
  subtitle: string;
  detail: string;
  symbolText: string;
}

export const SCENE_CHAPTERS: SceneChapter[] = [
  {
    id: 'scene-01',
    index: 0,
    numeral: '01',
    label: 'The Last Survivor',
    navAnchor: 'survivor',
    progressStart: 0.0,
    progressCenter: 0.04,
    progressEnd: 0.125,
  },
  {
    id: 'scene-02',
    index: 1,
    numeral: '02',
    label: 'The Fall of Knowledge',
    navAnchor: 'fall',
    progressStart: 0.125,
    progressCenter: 0.185,
    progressEnd: 0.245,
  },
  {
    id: 'scene-03',
    index: 2,
    numeral: '03',
    label: 'Discovery of the Library',
    navAnchor: 'discovery',
    progressStart: 0.245,
    progressCenter: 0.32,
    progressEnd: 0.395,
  },
  {
    id: 'scene-04',
    index: 3,
    numeral: '04',
    label: 'Our Mission',
    navAnchor: 'mission',
    progressStart: 0.395,
    progressCenter: 0.455,
    progressEnd: 0.515,
  },
  {
    id: 'scene-05',
    index: 4,
    numeral: '05',
    label: 'The Six Collections',
    navAnchor: 'collections',
    progressStart: 0.515,
    progressCenter: 0.595,
    progressEnd: 0.68,
  },
  {
    id: 'scene-06',
    index: 5,
    numeral: '06',
    label: 'Inside the Archive',
    navAnchor: 'archive',
    progressStart: 0.68,
    progressCenter: 0.745,
    progressEnd: 0.81,
  },
  {
    id: 'scene-07',
    index: 6,
    numeral: '07',
    label: 'Why Knowledge Matters',
    navAnchor: 'why',
    progressStart: 0.81,
    progressCenter: 0.865,
    progressEnd: 0.915,
  },
  {
    id: 'scene-08',
    index: 7,
    numeral: '08',
    label: 'The Final Vault',
    navAnchor: 'vault',
    progressStart: 0.915,
    progressCenter: 0.97,
    progressEnd: 1.0,
  },
];

export const MISSION_PRINCIPLES: MissionPrinciple[] = [
  {
    number: '01',
    title: 'PRESERVE',
    description: 'Protect the remaining records of human civilization.',
  },
  {
    number: '02',
    title: 'PROTECT',
    description: 'Safeguard knowledge from destruction and permanent loss.',
  },
  {
    number: '03',
    title: 'PASS FORWARD',
    description: 'Ensure future generations can rediscover what humanity once knew.',
  },
];

export const SIX_COLLECTIONS: CollectionSpec[] = [
  {
    id: 'literature',
    number: '01',
    title: 'LITERATURE',
    shortDesc: 'Novels, poetry, forgotten stories, philosophy and literary masterpieces.',
    fullDesc:
      'Bound folios of verse, oral epics transcribed before silence, philosophical dialogues, and intimate notebooks that captured what it meant to feel, doubt, and hope as a human being.',
    curatorNote: 'Vault Wing I · Parchment & Iron-Gall Preservation Chamber',
    accentColor: '#E2BE74',
    position: [-9.2, 2.35, -121.0],
    cameraOffset: [2.4, 0.85, 5.2],
    artifacts: [
      {
        id: 'lit-1',
        catalogCode: 'LHL-LIT-0142',
        title: 'Elegies of the Ash-Harbor',
        origin: 'Coastal Mediterranean Archive',
        era: 'c. 1894 CE',
        medium: 'Cotton-rag folio, hand-sewn linen spine',
        summary: 'Thirty-six poems written by lantern-light describing tides, migration, and names whispered to the sea.',
        excerpt:
          '“When ink fades from the harbor ledger, let the meter of the verse still keep the cadence of our oars.”',
      },
      {
        id: 'lit-2',
        catalogCode: 'LHL-LIT-0389',
        title: 'Marginalia on Human Patience',
        origin: 'Oltrarno Scriptorium',
        era: 'Year 1542',
        medium: 'Vellum quire with 23k gold-leaf rubrication',
        summary: 'Philosophical fragments debating whether memory resides in stone monuments or in the fragile fold of paper.',
        excerpt:
          '“Bronze celebrates conquerors; only a quiet sentence remembers how bread tasted on a winter morning.”',
      },
      {
        id: 'lit-3',
        catalogCode: 'LHL-LIT-0901',
        title: 'The Unfinished Letters of Kyoto',
        origin: 'Eastern Sanctuary Vault',
        era: 'Year 1973',
        medium: 'Mulberry kozo paper scroll',
        summary: 'Personal correspondence documenting seasonal blossoms, family recipes, and quiet reconciliations.',
        excerpt:
          '“If you open this fold a hundred winters from now, know that someone once paused to watch rain touch cedar.”',
      },
    ],
  },
  {
    id: 'science',
    number: '02',
    title: 'SCIENCE',
    shortDesc: 'Physics, mathematics, biology, chemistry, inventions and scientific discoveries.',
    fullDesc:
      'The hard-won laws of the cosmos and living cells—astronomical ephemerides, prime number theorems, botanical taxonomies, thermodynamic proofs, and instruments forged to measure the invisible.',
    curatorNote: 'Vault Wing II · Brass Astrolabe & Optics Rotunda',
    accentColor: '#D98C36',
    position: [-5.6, 2.9, -127.0],
    cameraOffset: [1.5, 0.65, 5.1],
    artifacts: [
      {
        id: 'sci-1',
        catalogCode: 'LHL-SCI-0019',
        title: 'The Precession Armillary Ledger',
        origin: 'Alexandrian / Paduan Reconciliation',
        era: 'c. 390 CE — 1610 CE',
        medium: 'Engraved bronze rings & parchment tables',
        summary: 'Cross-century naked-eye planetary coordinates reconciled within four hundredths of a degree.',
        excerpt:
          '“The Earth wobbles through twenty-six thousand years, yet the geometry linking shadow and zenith never lies.”',
      },
      {
        id: 'sci-2',
        catalogCode: 'LHL-SCI-0412',
        title: 'Atlas of Seed Viability & Cellular Symmetry',
        origin: 'Svalbard / Deep-Root Repository',
        era: 'Year 2018',
        medium: 'Etched quartz micro-plates & botanical ink',
        summary: 'Microscopic drawings of germination chambers, nitrogen fixation, and resilient heirloom grain genomes.',
        excerpt:
          '“Inside a dormant seed waits every summer humanity ever harvested, folded into four chemical letters.”',
      },
      {
        id: 'sci-3',
        catalogCode: 'LHL-SCI-0774',
        title: 'Treatise on Electromagnetic Harmonics',
        origin: 'Royal Observatory Transfer',
        era: 'Year 1873',
        medium: 'Bound copperplate engravings',
        summary: 'Unified field equations and prism spectra demonstrating that light, heat, and magnetism share one tongue.',
        excerpt:
          '“To understand a single wave of starlight is to hold the key to fire, optics, and distant suns alike.”',
      },
    ],
  },
  {
    id: 'history',
    number: '03',
    title: 'HISTORY',
    shortDesc: 'Civilizations, historical records, ancient documents and humanity’s collective past.',
    fullDesc:
      'Stone steles, civic charters, architectural elevations, migration maps, and eyewitness chronicles that trace how civilizations rose, traded, erred, rebuilt, and learned to live together.',
    curatorNote: 'Vault Wing III · Basalt & Limestone Memory Hall',
    accentColor: '#C89D48',
    position: [-1.85, 2.15, -130.5],
    cameraOffset: [0.55, 0.75, 5.0],
    artifacts: [
      {
        id: 'his-1',
        catalogCode: 'LHL-HIS-0044',
        title: 'Stele of the Three Waterways',
        origin: 'Upper Euphrates Excavation',
        era: 'c. 1750 BCE',
        medium: 'Carved basalt & lime-cast impression',
        summary: 'An early civic treaty regulating canal water sharing during drought between neighboring river towns.',
        excerpt:
          '“No upstream gate shall close while downstream orchards thirst; the river belongs to the living on both banks.”',
      },
      {
        id: 'his-2',
        catalogCode: 'LHL-HIS-0298',
        title: 'Masonry Elevations of the Coastal Colonnade',
        origin: 'Ostia & Tyrrhenian Guilds',
        era: 'c. 118 CE',
        medium: 'Parchment architectural survey',
        summary: 'Volcanic pozzolana mortar ratios and arch load calculations engineered to endure two millennia of sea storms.',
        excerpt:
          '“Build an arch and the wind becomes a guest; set the keystone dry and time itself compresses stone into strength.”',
      },
      {
        id: 'his-3',
        catalogCode: 'LHL-HIS-0816',
        title: 'The Harbor Census of 1498',
        origin: 'Venetian Maritime Registry',
        era: 'Year 1498',
        medium: 'Oak-gall ink on calfskin',
        summary: 'Ship manifests, crew languages, spice weights, and weather logs showing an interconnected ancient world.',
        excerpt:
          '“Seven tongues spoken on one wooden pier—proof that trade always outran the borders drawn by kings.”',
      },
    ],
  },
  {
    id: 'art',
    number: '04',
    title: 'ART',
    shortDesc: 'Paintings, sculptures, architecture, visual expression and artistic movements.',
    fullDesc:
      'Mineral pigments, chiaroscuro studies, marble proportions, illuminated frescoes, and visual revolutions where human hands taught stone and light to speak beyond words.',
    curatorNote: 'Vault Wing IV · Chiaroscuro & Sculptural Gallery',
    accentColor: '#EADCC3',
    position: [1.85, 2.35, -130.5],
    cameraOffset: [-0.55, 0.75, 5.0],
    artifacts: [
      {
        id: 'art-1',
        catalogCode: 'LHL-ART-0108',
        title: 'Study in Lapis Lazuli & Umber Light',
        origin: 'Northern Italian Atelier',
        era: 'Year 1509',
        medium: 'Tempera & linseed glaze on walnut panel',
        summary: 'A surviving chiaroscuro study revealing how ground mineral lapis and candle soot created luminous depth.',
        excerpt:
          '“Shadow is never emptiness; it is the quiet velvet against which a single drop of gold learns to shine.”',
      },
      {
        id: 'art-2',
        catalogCode: 'LHL-ART-0520',
        title: 'Proportions of the Listening Figure',
        origin: 'Aegean Marble Workshop',
        era: 'c. 420 BCE',
        medium: 'Parian marble cast & bronze armature',
        summary: 'A fragmentary bust capturing subtle contrapposto tension and calm human poise in carved stone.',
        excerpt:
          '“The sculptor does not invent the figure inside marble; they merely clear away the silence around it.”',
      },
      {
        id: 'art-3',
        catalogCode: 'LHL-ART-0933',
        title: 'Geometries of the Sacred Dome',
        origin: 'Anatolian / Moorish Synthesis',
        era: 'Year 1340',
        medium: 'Gold-ink compass treatise',
        summary: 'Interlocking star polygons and muqarnas vault projections turning mathematics into contemplative light.',
        excerpt:
          '“From a single circle and an unhurried compass, an entire firmament unfolds across plaster and tile.”',
      },
    ],
  },
  {
    id: 'music',
    number: '05',
    title: 'MUSIC',
    shortDesc: 'Traditional compositions, instruments, musical traditions and recordings.',
    fullDesc:
      'Acoustic instruments tuned by ear, polyphonic choral scores, modal ragas, folk lullabies, and etched resonance plates keeping the living breath and heartbeat of human song.',
    curatorNote: 'Vault Wing V · Harmonic Resonance Chamber',
    accentColor: '#F2B45C',
    position: [5.6, 2.8, -127.0],
    cameraOffset: [-1.5, 0.65, 5.1],
    artifacts: [
      {
        id: 'mus-1',
        catalogCode: 'LHL-MUS-0061',
        title: 'The Seven-Stringed Cedar Lyre',
        origin: 'Levantine / Mediterranean Archive',
        era: 'c. 650 BCE reconstruction',
        medium: 'Aged cedarwood, bronze tuning pegs, gut strings',
        summary: 'An acoustic instrument paired with surviving pitch notation demonstrating harmonic ratios in fifths and fourths.',
        excerpt:
          '“Strike two strings in simple whole-number ratios and the air itself recognizes kinship.”',
      },
      {
        id: 'mus-2',
        catalogCode: 'LHL-MUS-0345',
        title: 'Nocturnes in Polyphonic Neumes',
        origin: 'Abbey Scriptorium IV',
        era: 'Year 1180',
        medium: 'Four-line vermilion staff on parchment',
        summary: 'Choral harmonies written so voices rise in staggered echoes beneath high stone vaults.',
        excerpt:
          '“One voice carries grief; four voices weaving together turn grief into shelter.”',
      },
      {
        id: 'mus-3',
        catalogCode: 'LHL-MUS-0892',
        title: 'Gold-Etched Lullabies of Six Continents',
        origin: 'Global Oral Acoustic Vault',
        era: 'Years 1928–2024',
        medium: 'Archival nickel-gold master discs',
        summary: 'Forty-eight traditional cradlesongs and harvest rhythms recorded in villages before dialects vanished.',
        excerpt:
          '“Before a child learns a single written word, humanity teaches them rhythm through the heartbeat of a song.”',
      },
    ],
  },
  {
    id: 'cultural-traditions',
    number: '06',
    title: 'CULTURAL TRADITIONS',
    shortDesc: 'Languages, customs, rituals, folklore, crafts and traditions from different communities.',
    fullDesc:
      'Endangered grammars, hand-loomed textile patterns carrying lineage, seasonal hospitality rituals, oral folklore, culinary craft, and ancestral symbols woven across continents.',
    curatorNote: 'Vault Wing VI · Living Heritage & Textile Rotunda',
    accentColor: '#D4A85A',
    position: [9.2, 2.35, -121.0],
    cameraOffset: [-2.4, 0.85, 5.2],
    artifacts: [
      {
        id: 'cul-1',
        catalogCode: 'LHL-CUL-0118',
        title: 'The Indigo Loom Lexicon',
        origin: 'Andean & West African Guilds',
        era: 'Continuous Oral Lineage',
        medium: 'Natural indigo-dyed alpaca & cotton weave',
        summary: 'Woven geometric motifs encoding calendar seasons, genealogy, and communal proverbs without alphabetic script.',
        excerpt:
          '“Every warp thread is a memory pulled taut; every weft thread crosses it to keep the story whole.”',
      },
      {
        id: 'cul-2',
        catalogCode: 'LHL-CUL-0407',
        title: 'Lexicon of Thirty-Four Vanishing Tongues',
        origin: 'Circumpolar & Island Elders',
        era: 'Years 1954–2025',
        medium: 'Phonetic vellum & crystal acoustic plates',
        summary: 'Grammars preserving unique words for snow textures, ocean swells, kinship, and gratitude.',
        excerpt:
          '“When a language dies, humanity loses an irreplaceable way of noticing the world.”',
      },
      {
        id: 'cul-3',
        catalogCode: 'LHL-CUL-0762',
        title: 'Rituals of the Shared Table',
        origin: 'Cross-Civilization Ethnography',
        era: 'Multi-century compilation',
        medium: 'Ceramic vessel & illuminated recipe codex',
        summary: 'Hospitality customs, bread fermentation starters, and solstice ceremonies uniting strangers as kin.',
        excerpt:
          '“Every culture differs in its prayers, yet almost all begin welcome by breaking bread and pouring warm water.”',
      },
    ],
  },
];

export const ARCHIVE_RELICS: ArchiveRelic[] = [
  {
    id: 'relic-codex',
    code: 'VAULT-01 · ROTUNDA BRIDGE',
    title: 'The Polyglot Concordance',
    collection: 'History & Languages',
    era: '214 Languages Indexed',
    position: [-4.6, 1.35, -162.0],
    summary:
      'A suspended bronze-bound lexicon aligning 214 ancient and endangered human scripts side by side on etched gold-leaf plates.',
    inscription:
      '“No human tongue was ever small enough to be discarded. In these pages, every voice still answers another.”',
  },
  {
    id: 'relic-astrolabe',
    code: 'VAULT-02 · CENTRAL SPIRE',
    title: 'The Vault Horizon Orrery',
    collection: 'Science & Astronomy',
    era: 'Reconciled 390 BCE – Present',
    position: [0.0, 2.2, -169.5],
    summary:
      'The glowing mechanical heart of the underground archive—tracking planetary orbits alongside human navigation charts.',
    inscription:
      '“We looked upward from deserts, islands, and observatories, and discovered we shared one sky.”',
  },
  {
    id: 'relic-loom',
    code: 'VAULT-03 · EAST GALLERY',
    title: 'The Amber Resonance Cylinder',
    collection: 'Music & Cultural Traditions',
    era: '18,400 Acoustic Recordings',
    position: [4.6, 1.35, -162.0],
    summary:
      'A crystalline acoustic archive storing folk melodies, choral harmonies, spoken poetry, and blacksmith hammer rhythms.',
    inscription:
      '“Sound vanishes the instant it is sung—unless someone builds a sanctuary quiet enough to hold the echo.”',
  },
];

export const KNOWLEDGE_WALL_FACETS: KnowledgeWallFacet[] = [
  {
    id: 'ancient-discoveries',
    eraLabel: '01 · ANCIENT DISCOVERIES',
    title: 'Fire, Bronze, Compass & Star Charts',
    subtitle: 'How early observers turned curiosity into survival.',
    detail:
      'From the first carved lunar tally sticks to ocean-going lodestones, every tool began as someone refusing to accept darkness as final.',
    symbolText: '☉  ☽  Δ  ⊕',
  },
  {
    id: 'historical-manuscripts',
    eraLabel: '02 · HISTORICAL MANUSCRIPTS',
    title: 'Vellum, Papyrus & Iron-Gall Chronicles',
    subtitle: 'Witnesses who wrote so future strangers would know.',
    detail:
      'Without preserved records, each generation would wake into amnesia—condemned to repeat old errors without the wisdom of predecessors.',
    symbolText: '§  ¶  ❦  ✦',
  },
  {
    id: 'scientific-illustrations',
    eraLabel: '03 · SCIENTIFIC ILLUSTRATIONS',
    title: 'Botanical Plates, Optics & Celestial Orbits',
    subtitle: 'Precision born from patient observation.',
    detail:
      'Science is a relay across centuries: a seed sketch in 1680 guides a cure in 2040 only because the archive remained intact.',
    symbolText: '∑  π  ∞  λ',
  },
  {
    id: 'artworks',
    eraLabel: '04 · ARTWORKS',
    title: 'Marble, Pigments, Frescoes & Chiaroscuro',
    subtitle: 'What emotion looks like when it outlives its maker.',
    detail:
      'Art preserves the inner weather of humanity—how grief, awe, tenderness, and beauty felt inside real hands.',
    symbolText: '◈  ❖  ✧  ❂',
  },
  {
    id: 'musical-notation',
    eraLabel: '05 · MUSICAL NOTATION',
    title: 'Neumes, Ragams, Polyphony & Song',
    subtitle: 'The cadence of human breath held across time.',
    detail:
      'A single surviving score lets musicians centuries later awaken the exact harmony heard inside a vanished hall.',
    symbolText: '𝄞  ♩  ♪  ♫',
  },
  {
    id: 'cultural-artifacts',
    eraLabel: '06 · CULTURAL ARTIFACTS',
    title: 'Looms, Dialects, Recipes & Rituals',
    subtitle: 'The living diversity of human belonging.',
    detail:
      'Protecting culture ensures the future inherits not a single uniform voice, but the full chorus of civilizations.',
    symbolText: '☸  ⌘  ❋  ⚜',
  },
];
