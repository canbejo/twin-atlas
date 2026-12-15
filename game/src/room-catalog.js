// Authoritative catalog of all 8 Atlas rooms and 56 authored fair differences.
// Panel coordinate system: 600 x 550 logical units (mapped onto both survey plates).

export const PANEL_W = 600;
export const PANEL_H = 550;

export const DIFF_TYPES = Object.freeze([
  'vanished',
  'recolored',
  'moved',
  'resized_rotated',
  'count_changed',
]);

export const DIFF_TYPE_META = Object.freeze({
  vanished: { id: 'vanished', short: 'VANISHED', label: 'Vanished', color: '#e85d4a' },
  recolored: { id: 'recolored', short: 'RECOLORED', label: 'Recolored', color: '#2ec4b6' },
  moved: { id: 'moved', short: 'MOVED', label: 'Moved', color: '#f0c869' },
  resized_rotated: { id: 'resized_rotated', short: 'RESIZED', label: 'Resized / Rotated', color: '#b48eff' },
  count_changed: { id: 'count_changed', short: 'COUNT', label: 'Count Changed', color: '#64d2ff' },
});

export function quadrantOf(x, y) {
  const ns = y < PANEL_H / 2 ? 'N' : 'S';
  const ew = x < PANEL_W / 2 ? 'W' : 'E';
  return ns + ew;
}

function makeDiff(id, type, label, x, y, radius, extra = {}) {
  return Object.freeze({
    id,
    type,
    label,
    x,
    y,
    radius,
    quadrant: quadrantOf(x, y),
    ...extra,
  });
}

export const ROOMS = Object.freeze([
  Object.freeze({
    id: 'observatory',
    index: 0,
    numeral: 'I',
    name: 'Observatory Dome',
    subtitle: 'Brass refractor, orrery & celestial ledgers',
    accent: '#5ce1d2',
    wallTone: '#131d3b',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('obs-1', 'vanished', 'Brass Sextant', 112, 206, 30, { featureSize: 34 }),
      makeDiff('obs-2', 'recolored', 'Celestial Globe', 492, 220, 32, { featureSize: 42 }),
      makeDiff('obs-3', 'resized_rotated', 'Astrolabe Dial', 162, 434, 34, { featureSize: 44 }),
      makeDiff('obs-4', 'count_changed', 'Cobalt Lens Flasks', 474, 424, 34, { featureSize: 46 }),
      makeDiff('obs-5', 'moved', 'Brass Calipers', 292, 448, 30, { x2: 356, y2: 448, featureSize: 36 }),
      makeDiff('obs-6', 'vanished', 'Lunar Phase Plaque', 318, 108, 30, { featureSize: 34 }),
      makeDiff('obs-7', 'recolored', 'Saturn Orrery Ring', 268, 258, 32, { featureSize: 40 }),
    ]),
  }),

  Object.freeze({
    id: 'greenhouse',
    index: 1,
    numeral: 'II',
    name: 'Greenhouse Vault',
    subtitle: 'Sunlit iron glasshouse & botanical specimens',
    accent: '#4ad695',
    wallTone: '#1a3636',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('grn-1', 'recolored', 'Watering Can', 124, 428, 32, { featureSize: 42 }),
      makeDiff('grn-2', 'vanished', 'Hanging Fern Basket', 478, 136, 32, { featureSize: 40 }),
      makeDiff('grn-3', 'count_changed', 'Seed Packet Rack', 148, 252, 34, { featureSize: 44 }),
      makeDiff('grn-4', 'moved', 'Glass Specimen Cloche', 284, 366, 32, { x2: 354, y2: 366, featureSize: 40 }),
      makeDiff('grn-5', 'resized_rotated', 'Butterfly Taxonomy Frame', 314, 178, 32, { featureSize: 42 }),
      makeDiff('grn-6', 'recolored', 'Rare Orchid Bloom', 494, 424, 32, { featureSize: 38 }),
      makeDiff('grn-7', 'vanished', 'Brass Barometer Dial', 114, 128, 30, { featureSize: 34 }),
    ]),
  }),

  Object.freeze({
    id: 'clockmaker',
    index: 2,
    numeral: 'III',
    name: "Clockmaker's Bench",
    subtitle: 'Pendulum cases, brass cogs & escapements',
    accent: '#f0c869',
    wallTone: '#2c1f1a',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('clk-1', 'resized_rotated', 'Sunburst Wall Clock', 144, 146, 34, { featureSize: 46 }),
      makeDiff('clk-2', 'vanished', 'Brass Metronome', 488, 342, 30, { featureSize: 36 }),
      makeDiff('clk-3', 'recolored', 'Jeweler Cutting Mat', 298, 434, 34, { featureSize: 54 }),
      makeDiff('clk-4', 'count_changed', 'Hanging Brass Weights', 466, 174, 34, { featureSize: 42 }),
      makeDiff('clk-5', 'moved', 'Pocket Watch Loupe', 132, 432, 30, { x2: 200, y2: 432, featureSize: 32 }),
      makeDiff('clk-6', 'recolored', 'Sand Hourglass', 324, 246, 30, { featureSize: 36 }),
      makeDiff('clk-7', 'count_changed', 'Wall Escapement Cogs', 296, 134, 32, { featureSize: 44 }),
    ]),
  }),

  Object.freeze({
    id: 'cartographer',
    index: 3,
    numeral: 'IV',
    name: "Cartographer's Studio",
    subtitle: 'Drafting tables, sea charts & armillary brass',
    accent: '#e88b5a',
    wallTone: '#1b2238',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('crt-1', 'recolored', 'Wax Seal & Ribbon', 184, 436, 30, { featureSize: 34 }),
      makeDiff('crt-2', 'count_changed', 'Rolled Map Tubes', 108, 174, 34, { featureSize: 44 }),
      makeDiff('crt-3', 'resized_rotated', 'Compass Rose Medallion', 318, 368, 34, { featureSize: 46 }),
      makeDiff('crt-4', 'vanished', 'Brass Armillary Sphere', 494, 214, 32, { featureSize: 42 }),
      makeDiff('crt-5', 'moved', 'Drafting Protractor', 388, 444, 30, { x2: 462, y2: 444, featureSize: 38 }),
      makeDiff('crt-6', 'recolored', 'Surveyor Route Flags', 324, 152, 32, { featureSize: 40 }),
      makeDiff('crt-7', 'vanished', 'Emerald Ink Bottle', 112, 356, 30, { featureSize: 32 }),
    ]),
  }),

  Object.freeze({
    id: 'cabin',
    index: 4,
    numeral: 'V',
    name: "Train Conductor's Cabin",
    subtitle: 'Alpine railcar, brass gauges & timetable',
    accent: '#e85d4a',
    wallTone: '#2a1d24',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('cab-1', 'vanished', 'Conductor Cap', 124, 156, 32, { featureSize: 42 }),
      makeDiff('cab-2', 'recolored', 'Leather Valise', 474, 148, 34, { featureSize: 48 }),
      makeDiff('cab-3', 'resized_rotated', 'Steam Pressure Gauge', 118, 286, 30, { featureSize: 36 }),
      makeDiff('cab-4', 'count_changed', 'Punched Rail Tickets', 324, 424, 32, { featureSize: 42 }),
      makeDiff('cab-5', 'moved', 'Porcelain Teacup', 432, 412, 30, { x2: 504, y2: 412, featureSize: 34 }),
      makeDiff('cab-6', 'recolored', 'Signal Flag Pair', 488, 288, 30, { featureSize: 38 }),
      makeDiff('cab-7', 'vanished', 'Alpine Peak Cairn', 302, 232, 32, { featureSize: 36 }),
    ]),
  }),

  Object.freeze({
    id: 'bakery',
    index: 5,
    numeral: 'VI',
    name: "Baker's Dawn Counter",
    subtitle: 'Marble pastry slab, copper bowls & tart stand',
    accent: '#f4a261',
    wallTone: '#332428',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('bak-1', 'count_changed', 'Glazed Berry Tarts', 302, 354, 34, { featureSize: 46 }),
      makeDiff('bak-2', 'recolored', 'Ceramic Jam Jars', 124, 212, 32, { featureSize: 40 }),
      makeDiff('bak-3', 'vanished', 'Hanging Brass Whisk', 478, 168, 30, { featureSize: 36 }),
      makeDiff('bak-4', 'moved', 'Wooden Rolling Pin', 142, 444, 32, { x2: 224, y2: 444, featureSize: 44 }),
      makeDiff('bak-5', 'resized_rotated', 'Chalkboard Menu Crest', 308, 142, 32, { featureSize: 40 }),
      makeDiff('bak-6', 'recolored', 'Tied Pastry Box', 484, 426, 32, { featureSize: 42 }),
      makeDiff('bak-7', 'count_changed', 'Pretzel Rack Pegs', 476, 282, 30, { featureSize: 38 }),
    ]),
  }),

  Object.freeze({
    id: 'aquarium',
    index: 6,
    numeral: 'VII',
    name: 'Aquarium Gallery',
    subtitle: 'Arched reef tanks, coral & pelagic specimens',
    accent: '#38bdf8',
    wallTone: '#0d2238',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('aqr-1', 'recolored', 'Striped Angelfish', 132, 224, 32, { featureSize: 40 }),
      makeDiff('aqr-2', 'vanished', 'Sunken Clay Amphora', 136, 352, 30, { featureSize: 36 }),
      makeDiff('aqr-3', 'count_changed', 'Glowing Jellyfish', 306, 198, 34, { featureSize: 44 }),
      makeDiff('aqr-4', 'resized_rotated', 'Sea Turtle Silhouette', 474, 218, 34, { featureSize: 46 }),
      makeDiff('aqr-5', 'moved', 'Nautilus Display Shell', 298, 466, 30, { x2: 374, y2: 466, featureSize: 36 }),
      makeDiff('aqr-6', 'recolored', 'Stanchion Velvet Rope', 158, 464, 32, { featureSize: 44 }),
      makeDiff('aqr-7', 'vanished', 'Golden Seahorse', 478, 348, 30, { featureSize: 34 }),
    ]),
  }),

  Object.freeze({
    id: 'rooftop',
    index: 7,
    numeral: 'VIII',
    name: 'Rooftop Garden',
    subtitle: 'Twilight skyline, pergola & cedar planters',
    accent: '#a78bfa',
    wallTone: '#161b3a',
    timeLimit: 150,
    differences: Object.freeze([
      makeDiff('rof-1', 'resized_rotated', 'Brass Weathervane', 124, 146, 32, { featureSize: 42 }),
      makeDiff('rof-2', 'vanished', 'Cedar Birdhouse', 478, 178, 30, { featureSize: 36 }),
      makeDiff('rof-3', 'count_changed', 'Blooming Sunflowers', 134, 336, 34, { featureSize: 46 }),
      makeDiff('rof-4', 'recolored', 'Bistro Bench Cushions', 472, 358, 32, { featureSize: 44 }),
      makeDiff('rof-5', 'moved', 'Terracotta Pot Stack', 248, 456, 32, { x2: 326, y2: 456, featureSize: 38 }),
      makeDiff('rof-6', 'recolored', 'Wisteria Blossoms', 308, 128, 34, { featureSize: 48 }),
      makeDiff('rof-7', 'vanished', 'Stone Garden Sundial', 488, 462, 30, { featureSize: 36 }),
    ]),
  }),
]);

export function getRoomById(id) {
  return ROOMS.find((r) => r.id === id) ?? ROOMS[0];
}
