type BeatId =
  | 'conflict-diplomacy'
  | 'tech-markets'
  | 'policy-law'
  | 'climate-science';

type Continent =
  | 'North America'
  | 'South America'
  | 'Europe'
  | 'Africa'
  | 'Asia'
  | 'Oceania';

type MatrixColumnId = 'conflict' | 'tech-law' | 'climate-science';

interface BeatMeta {
  readonly id: BeatId;
  readonly label: string;
  readonly shortLabel: string;
  readonly color: string;
  readonly pillBg: string;
  readonly pillText: string;
}

interface Dispatch {
  readonly pin: number;
  readonly beat: BeatId;
  readonly continent: Continent;
  readonly dateline: string;
  readonly tag: string;
  readonly headline: string;
  readonly summary: string;
  readonly lon: number;
  readonly lat: number;
  readonly pinOffsetX?: number;
  readonly pinOffsetY?: number;
  readonly spotlight?: boolean;
  readonly column?: MatrixColumnId;
}

interface KeyFigure {
  readonly value: string;
  readonly label: string;
  readonly detail: string;
  readonly color: string;
}

interface MatrixColumn {
  readonly id: MatrixColumnId;
  readonly title: string;
  readonly range: string;
  readonly accent: string;
}

const EDITION_META = {
  mastheadTitle: '4 DECEMBER 2026',
  kicker: 'THE MERIDIAN EDITION · FRIDAY · WORLD IN ONE FRAME',
  ticker: [
    'BTC <$52K (-14%)',
    'KYIV MOURNING',
    'KIM RETURNS DAWN',
    'CYCLONE XAVIER CAT 1',
  ] as const,
  mapCaption: '15 VERIFIED DISPATCHES · 6 CONTINENTS · 04 DEC 2026',
  solarCaption: 'DEC 4 SOLAR TERMINATOR · 00:30 UTC',
  colophonLeft: 'FRIDAY, 4 DECEMBER 2026 · GLOBAL NEWS DIGEST · ALL 6 CONTINENTS',
  colophonRight: 'SOURCES: REUTERS, AP, BBC, GUARDIAN, AL JAZEERA, ABC AU, RNZ, YONHAP',
} as const;

const BEATS: Readonly<Record<BeatId, BeatMeta>> = {
  'conflict-diplomacy': {
    id: 'conflict-diplomacy',
    label: 'Conflict & Diplomacy',
    shortLabel: 'CONFLICT',
    color: '#B91C1C',
    pillBg: 'rgba(185, 28, 28, 0.22)',
    pillText: '#FCA5A5',
  },
  'tech-markets': {
    id: 'tech-markets',
    label: 'Tech, AI & Markets',
    shortLabel: 'TECH & MARKETS',
    color: '#1D4ED8',
    pillBg: 'rgba(29, 78, 216, 0.26)',
    pillText: '#93C5FD',
  },
  'policy-law': {
    id: 'policy-law',
    label: 'Policy, Law & Trade',
    shortLabel: 'POLICY & LAW',
    color: '#0F766E',
    pillBg: 'rgba(15, 118, 110, 0.25)',
    pillText: '#5EEAD4',
  },
  'climate-science': {
    id: 'climate-science',
    label: 'Climate, Science & Culture',
    shortLabel: 'CLIMATE & SCIENCE',
    color: '#B45309',
    pillBg: 'rgba(180, 83, 9, 0.26)',
    pillText: '#FCD34D',
  },
};

const BEAT_ORDER: readonly BeatId[] = [
  'conflict-diplomacy',
  'tech-markets',
  'policy-law',
  'climate-science',
];

const MATRIX_COLUMNS: readonly MatrixColumn[] = [
  {
    id: 'conflict',
    title: 'CONFLICT & DIPLOMACY',
    range: 'PINS 04–07',
    accent: '#B91C1C',
  },
  {
    id: 'tech-law',
    title: 'TECH, MARKETS & LAW',
    range: 'PINS 08–11',
    accent: '#1D4ED8',
  },
  {
    id: 'climate-science',
    title: 'CLIMATE, SCIENCE & CULTURE',
    range: 'PINS 12–15',
    accent: '#B45309',
  },
];

const KEY_FIGURES: readonly KeyFigure[] = [
  {
    value: '-14%',
    label: 'BITCOIN <$52K',
    detail: 'AI crypto risk alarm',
    color: '#1D4ED8',
  },
  {
    value: '4 DEAD',
    label: 'KYIV MOURNING',
    detail: 'Obolon mall strike',
    color: '#B91C1C',
  },
  {
    value: '4 DAYS',
    label: 'KIM RETURNS DAWN',
    detail: 'China state visit ends',
    color: '#B91C1C',
  },
  {
    value: 'CAT 1',
    label: 'CYCLONE XAVIER',
    detail: 'Re-forms off Fiji',
    color: '#B45309',
  },
];

const DISPATCHES: readonly Dispatch[] = [
  {
    pin: 1,
    beat: 'tech-markets',
    continent: 'North America',
    dateline: 'NEW YORK / GLOBAL',
    tag: 'MARKETS & AI',
    headline: 'AI Encryption Alarm Sinks Bitcoin <$52K',
    summary:
      'NSA & 7 Big Tech firms warn frontier AI threatens legacy encryption; Bitcoin drops ~14% below $52K as devs pledge Jan 2027 quantum fix.',
    lon: -74.0,
    lat: 40.7,
    pinOffsetX: 22,
    pinOffsetY: -2,
    spotlight: true,
  },
  {
    pin: 2,
    beat: 'conflict-diplomacy',
    continent: 'Europe',
    dateline: 'KYIV, UKRAINE',
    tag: 'WAR IN EUROPE',
    headline: 'Kyiv Marks Dec 4 Day of Mourning',
    summary:
      "Capital mourns after Russian strike hits Obolon's Oasis shopping mall, killing 4 civilians during heavy aerial bombardment.",
    lon: 30.5,
    lat: 50.5,
    spotlight: true,
  },
  {
    pin: 3,
    beat: 'conflict-diplomacy',
    continent: 'Asia',
    dateline: 'PYONGYANG / BEIJING',
    tag: 'DIPLOMACY',
    headline: 'Kim Jong Un Returns at Dawn',
    summary:
      'North Korean leader crosses border home early Friday after 4-day China state visit with Xi talks and Tianjin port tour.',
    lon: 125.7,
    lat: 39.5,
    spotlight: true,
  },
  {
    pin: 4,
    beat: 'conflict-diplomacy',
    continent: 'Asia',
    dateline: 'RIYADH',
    tag: 'MISSILE',
    headline: 'Houthi Missile Intercepted Over Capital',
    summary:
      'Air defenses intercept a Houthi cruise missile over central Riyadh; falling debris injures 4 in the first strike on the capital in years.',
    lon: 46.7,
    lat: 24.7,
    column: 'conflict',
  },
  {
    pin: 5,
    beat: 'conflict-diplomacy',
    continent: 'Africa',
    dateline: 'KHARTOUM / UN',
    tag: 'SUDAN',
    headline: 'UN Condemns Aid Strike as UAE Exits Quad',
    summary:
      'UN chief condemns a drone strike on a Sudan aid site as the UAE withdraws from the 4-nation mediation Quad.',
    lon: 32.5,
    lat: 15.6,
    column: 'conflict',
  },
  {
    pin: 6,
    beat: 'conflict-diplomacy',
    continent: 'South America',
    dateline: 'CARACAS',
    tag: 'VENEZUELA',
    headline: 'Edmundo González Returns From Exile',
    summary:
      'Opposition leader Edmundo González returns to Venezuela after more than two years in Spanish exile.',
    lon: -66.9,
    lat: 10.5,
    column: 'conflict',
  },
  {
    pin: 7,
    beat: 'policy-law',
    continent: 'Oceania',
    dateline: 'WELLINGTON / HANOI',
    tag: 'CPTPP',
    headline: 'NZ to Chair UAE Bid as Trade Bloc Expands',
    summary:
      "New Zealand is tapped to chair the UAE's CPTPP bid as the bloc opens accession talks for the UAE, Indonesia & the Philippines.",
    lon: 174.8,
    lat: -41.3,
    column: 'conflict',
  },
  {
    pin: 8,
    beat: 'tech-markets',
    continent: 'North America',
    dateline: 'WASHINGTON, DC',
    tag: 'US SENATE',
    headline: 'Huang Grilled on Smuggled AI Chips',
    summary:
      'Nvidia CEO Jensen Huang faces Senate scrutiny, acknowledging restricted AI chips were smuggled into China.',
    lon: -77.0,
    lat: 38.9,
    pinOffsetX: -4,
    pinOffsetY: 16,
    column: 'tech-law',
  },
  {
    pin: 9,
    beat: 'policy-law',
    continent: 'Oceania',
    dateline: 'SYDNEY / MELBOURNE',
    tag: 'AUSTRALIA',
    headline: 'Woolworths Discount Ruling & IVF Hack',
    summary:
      'Federal Court rules Woolworths faked grocery discounts; Monash IVF breach steals patient bank & health data.',
    lon: 151.2,
    lat: -33.9,
    column: 'tech-law',
  },
  {
    pin: 10,
    beat: 'tech-markets',
    continent: 'North America',
    dateline: 'SAN FRANCISCO',
    tag: 'AI & PRIVACY',
    headline: 'DoorDash AI Breach & News Corp Deal',
    summary:
      'DoorDash discloses an AI-powered breach of user contacts; News Corp & Brave settle their AI-scraping lawsuit.',
    lon: -122.4,
    lat: 37.8,
    pinOffsetX: -14,
    pinOffsetY: -12,
    column: 'tech-law',
  },
  {
    pin: 11,
    beat: 'policy-law',
    continent: 'Asia',
    dateline: 'SEOUL & NEW DELHI',
    tag: 'REGULATION',
    headline: 'Airline Fare Fines & 48-Hour Wage Rules',
    summary:
      'South Korea fines 15 foreign airlines over fare disclosure; Delhi notifies 8-hour workday, 48-hour week wage rules.',
    lon: 77.2,
    lat: 28.6,
    column: 'tech-law',
  },
  {
    pin: 12,
    beat: 'climate-science',
    continent: 'Oceania',
    dateline: 'FIJI WATERS',
    tag: 'WEATHER',
    headline: 'Cyclone Xavier Off Fiji; Sydney Heat',
    summary:
      'Ex-Cyclone Xavier re-forms as a Category 1 cyclone off Fiji as Sydney endures a 2nd day of blistering heat & peak El Niño.',
    lon: 178.0,
    lat: -17.8,
    column: 'climate-science',
  },
  {
    pin: 13,
    beat: 'climate-science',
    continent: 'North America',
    dateline: 'OTTAWA',
    tag: 'CLIMATE POLICY',
    headline: 'Carney Drops Canada’s 2030 Paris Target',
    summary:
      "PM Mark Carney drops Canada's 2030 Paris climate target, pivoting to an investment-led net-zero plan as projects bill advances.",
    lon: -75.7,
    lat: 45.4,
    pinOffsetX: 0,
    pinOffsetY: -15,
    column: 'climate-science',
  },
  {
    pin: 14,
    beat: 'climate-science',
    continent: 'Africa',
    dateline: 'ALGIERS / UNESCO',
    tag: 'HERITAGE',
    headline: 'UNESCO Zellige Listing Sparks Row',
    summary:
      "UNESCO approves Algeria's zellige mosaic heritage listing, reigniting a cultural dispute with neighboring Morocco.",
    lon: 3.0,
    lat: 36.7,
    column: 'climate-science',
  },
  {
    pin: 15,
    beat: 'climate-science',
    continent: 'North America',
    dateline: 'CALIFORNIA & SPACE',
    tag: 'SCIENCE',
    headline: 'Wildlife Bridge Opens; Clipper Slingshots',
    summary:
      "World's largest wildlife crossing opens in California; NASA's Europa Clipper completes its Earth slingshot to Jupiter.",
    lon: -118.8,
    lat: 34.1,
    pinOffsetX: -12,
    pinOffsetY: 14,
    column: 'climate-science',
  },
];

module.exports = {
  EDITION_META,
  BEATS,
  BEAT_ORDER,
  MATRIX_COLUMNS,
  KEY_FIGURES,
  DISPATCHES,
};
