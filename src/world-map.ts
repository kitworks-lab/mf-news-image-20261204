const { BEATS } = require('./edition-data.ts');

const MAP_WIDTH = 574;
const MAP_HEIGHT = 282;

const LON_MIN = -164;
const LON_MAX = 194;
const LAT_MAX = 75;
const LAT_MIN = -56;

const DEG = Math.PI / 180;

function millerY(latDeg: number): number {
  const latRad = latDeg * DEG;
  return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latRad));
}

const Y_TOP = millerY(LAT_MAX);
const Y_BOTTOM = millerY(LAT_MIN);

interface ProjectedPoint {
  readonly x: number;
  readonly y: number;
}

interface MapDispatch {
  readonly pin: number;
  readonly beat: string;
  readonly lon: number;
  readonly lat: number;
  readonly pinOffsetX?: number;
  readonly pinOffsetY?: number;
  readonly spotlight?: boolean;
}

function projectLonLat(lon: number, lat: number): ProjectedPoint {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_WIDTH;
  const y = ((Y_TOP - millerY(lat)) / (Y_TOP - Y_BOTTOM)) * MAP_HEIGHT;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

function getPinBadgePosition(dispatch: MapDispatch): {
  readonly anchor: ProjectedPoint;
  readonly badge: ProjectedPoint;
  readonly radius: number;
} {
  const anchor = projectLonLat(dispatch.lon, dispatch.lat);
  const badge = {
    x: Math.round((anchor.x + (dispatch.pinOffsetX ?? 0)) * 10) / 10,
    y: Math.round((anchor.y + (dispatch.pinOffsetY ?? 0)) * 10) / 10,
  };
  return {
    anchor,
    badge,
    radius: dispatch.spotlight ? 9.4 : 8.2,
  };
}

type Ring = readonly (readonly [number, number])[];

// Simplified, geographically faithful multi-polygon world coastlines (lon, lat).
const LAND_POLYGONS: readonly Ring[] = [
  // North America + Central America
  [
    [-162, 66], [-156, 71], [-141, 70], [-128, 70], [-115, 68], [-98, 68],
    [-92, 63], [-82, 63], [-79, 55], [-77, 62], [-66, 60], [-64, 54],
    [-55, 52], [-60, 46], [-66, 45], [-70, 42], [-74, 40], [-76, 35],
    [-81, 31], [-80, 25], [-82, 26], [-84, 30], [-90, 29], [-97, 26],
    [-97, 21], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10],
    [-78, 8], [-80, 7], [-85, 10], [-92, 14], [-105, 19], [-109, 24],
    [-112, 29], [-114, 31], [-111, 25], [-112.5, 24], [-117, 32], [-122, 37],
    [-124, 42], [-124, 48], [-130, 54], [-138, 59], [-148, 61], [-154, 57],
    [-161, 56], [-160, 61],
  ],
  // Baffin / Canadian Arctic Islands
  [
    [-86, 72], [-76, 73], [-64, 67], [-67, 63], [-75, 64], [-82, 69],
  ],
  // Greenland
  [
    [-54, 73], [-42, 74], [-22, 74], [-18, 70], [-25, 67], [-37, 65],
    [-44, 60], [-51, 62], [-53, 68],
  ],
  // Cuba
  [
    [-84.5, 22], [-79, 23], [-74.5, 20.3], [-77.5, 19.8], [-82, 21.5],
  ],
  // Hispaniola
  [
    [-74.3, 18.4], [-71.5, 19.8], [-68.4, 18.6], [-71.5, 17.8],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-52, 5], [-49, 0], [-41, -3],
    [-35, -6], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -34],
    [-58, -38], [-65, -42], [-67, -50], [-68, -55], [-73, -53], [-74, -44],
    [-72, -35], [-71, -23], [-75, -15], [-81, -5], [-80, 1], [-78, 5],
  ],
  // Iceland
  [
    [-24, 65.5], [-16, 66.2], [-14, 64.5], [-21, 63.7],
  ],
  // Great Britain
  [
    [-5.5, 58.5], [-2, 58.6], [-1.5, 55.5], [1.7, 52.6], [1.3, 51.1],
    [-5.5, 50.1], [-4.5, 52.5], [-5.2, 55.3],
  ],
  // Ireland
  [
    [-9.8, 54.4], [-6.1, 55.1], [-6.2, 52.2], [-9.9, 51.6],
  ],
  // Mainland Europe + Scandinavia + Russia West
  [
    [-9, 37], [-9, 43], [-2, 43.4], [-4.5, 48.2], [2, 51], [8, 54],
    [10, 57.5], [11.5, 54.3], [19, 54.5], [22, 57], [28, 60], [21.5, 61],
    [25, 65.5], [21.5, 65], [18, 60.5], [16, 56], [12.5, 56], [10.5, 59.5],
    [5.5, 60], [6, 63], [14, 68], [26, 71], [32, 69.5], [40, 67],
    [45, 66], [58, 69], [66, 71], [68, 65], [60, 55], [48, 46],
    [40, 44], [36, 46], [32, 46.5], [28, 41.5], [24, 40.5], [23, 37],
    [20, 39], [16, 44], [13.5, 45.5], [12.5, 44], [18, 40.5], [16, 38],
    [13, 41.5], [9, 44.3], [5, 43.3], [3, 42.3], [0, 39], [-5.5, 36],
  ],
  // Sicily & Sardinia (subtle detail)
  [
    [12.5, 38], [15.5, 38.2], [15, 36.7], [13.2, 37.3],
  ],
  // Africa
  [
    [-6, 35.8], [3, 36.8], [11, 37], [11, 33], [16, 31], [25, 31.5],
    [32.5, 31.2], [35, 25], [40, 18], [43.3, 12.6], [51.3, 11.8],
    [48, 5], [41, -2], [40, -10], [40.5, -15], [35, -20], [33, -26],
    [28, -33], [20, -34.8], [18, -32], [15, -26], [12, -17], [13, -8],
    [9, -1], [9.5, 4], [2, 6.3], [-4, 5.2], [-8, 4.5], [-13, 9],
    [-17.3, 14.7], [-16.5, 21], [-13, 28], [-9.5, 31],
  ],
  // Madagascar
  [
    [49.3, -12.3], [50.4, -15.5], [47, -25], [44, -24.5], [44.5, -18],
    [47.5, -14],
  ],
  // Mainland Asia + Middle East + India + SE Asia + Siberia
  [
    [26.5, 40.5], [35, 41.5], [41, 41.5], [49, 41], [54, 44], [60, 55],
    [68, 65], [76, 72], [95, 74], [118, 73], [142, 72], [165, 69],
    [179, 66], [170, 60], [162, 57], [157, 51], [161, 59], [146, 59],
    [138, 54], [141, 49], [135, 43], [130, 42], [129, 35.2], [126.2, 34.8],
    [126, 39.5], [122, 40], [118, 39], [122, 37], [120, 34], [122, 30.5],
    [120, 26], [114, 22.3], [108, 21.5], [109, 13], [105, 9], [101, 13.5],
    [100, 7], [104, 1.3], [101, 3], [98.5, 9], [97, 16.5], [92, 21.5],
    [88, 22], [84, 18], [80, 13], [77.5, 8], [75, 13], [72.5, 21],
    [68, 23.5], [62, 25], [56.5, 26.5], [50, 30], [48, 29.5], [51, 25],
    [56.2, 26], [59.5, 22.5], [53, 16.5], [43.5, 12.7], [40, 20],
    [35, 29.5], [34.5, 31.5], [36, 36.5], [30, 36.5], [27, 38],
  ],
  // Sri Lanka
  [
    [80, 9.7], [81.8, 7.5], [80.7, 6], [79.8, 7.5],
  ],
  // Taiwan
  [
    [121.5, 25.2], [121.6, 22.8], [120.7, 22], [120.2, 23.8],
  ],
  // Japan - Hokkaido
  [
    [141.5, 45.3], [145.5, 43.3], [143.5, 42], [140.2, 41.6], [140.5, 43.5],
  ],
  // Japan - Honshu & Kyushu
  [
    [141, 41.2], [141.8, 38.5], [140.8, 35.6], [136.5, 34.2], [131.5, 33.8],
    [130.5, 31.3], [129.8, 33.4], [133.5, 35.5], [137.5, 37.3], [140, 40],
  ],
  // Philippines - Luzon & Mindanao
  [
    [120.5, 18.4], [122.4, 17], [123.5, 13.5], [121, 13.8], [119.8, 16],
  ],
  [
    [123.5, 9.5], [126.3, 8.8], [125.5, 6], [122.3, 7],
  ],
  // Sumatra
  [
    [95.3, 5.5], [99, 3.5], [103.5, 0], [105.8, -5.8], [103.5, -5.3],
    [99.5, -1], [96.5, 3.2],
  ],
  // Java
  [
    [105.5, -6.2], [111, -6.8], [114.5, -8.2], [110, -8.1], [106, -7.2],
  ],
  // Borneo
  [
    [116.8, 6.8], [119, 4.8], [117.5, 1], [116.2, -3.5], [111.5, -3.2],
    [109.2, 1.5], [113.5, 3.8],
  ],
  // Sulawesi
  [
    [119.5, 1], [125, 1.5], [122.5, -1.5], [122.5, -5], [119.3, -5.2],
    [118.8, -2.5],
  ],
  // Papua New Guinea
  [
    [131, -1.5], [136, -2], [141, -2.6], [147, -6], [150.5, -10.3],
    [146, -9], [141, -8.5], [136.5, -4.8], [132.5, -3.5],
  ],
  // Australia
  [
    [114, -22], [122, -18], [129, -14.5], [136, -12.3], [136, -15.5],
    [141, -16], [142.5, -11], [145.5, -16], [149.5, -21], [153.5, -27],
    [151.3, -34], [149.8, -37.5], [145, -38.5], [140, -37.5], [136, -34.5],
    [131, -31.8], [124, -33.5], [115, -34.2], [113.5, -26],
  ],
  // Tasmania
  [
    [144.8, -40.8], [148.2, -41], [147.2, -43.4], [145.4, -42.6],
  ],
  // New Zealand - North Island
  [
    [172.8, -34.6], [178.4, -37.7], [176.8, -40.5], [175, -41.4],
    [173.8, -39.2], [174.6, -37],
  ],
  // New Zealand - South Island
  [
    [172.8, -40.8], [174.2, -41.5], [170.5, -45.8], [167.2, -46.2],
    [166.7, -45], [170.5, -43],
  ],
  // Fiji (Viti Levu & Vanua Levu)
  [
    [177.2, -17.5], [178.6, -17.6], [178.4, -18.2], [177.4, -18.1],
  ],
];

function ringToSvgPath(ring: Ring): string {
  return (
    ring
      .map(([lon, lat], index) => {
        const pt = projectLonLat(lon, lat);
        return `${index === 0 ? 'M' : 'L'}${pt.x},${pt.y}`;
      })
      .join(' ') + ' Z'
  );
}

// Compute Dec 4 solar terminator at 00:30 UTC (solar declination -22.2 deg, subsolar lon +172.5E).
function buildSolarTerminator(): {
  readonly nightPath: string;
  readonly curvePath: string;
  readonly dawnPt: ProjectedPoint;
  readonly daylightPt: ProjectedPoint;
  readonly nightPt: ProjectedPoint;
} {
  const declinationRad = -22.2 * DEG;
  const subsolarLonDeg = 172.5;
  const tanDecl = Math.tan(declinationRad);

  const curvePoints: ProjectedPoint[] = [];
  for (let lon = LON_MIN; lon <= LON_MAX; lon += 2) {
    const hourAngleRad = (lon - subsolarLonDeg) * DEG;
    const latRad = Math.atan(-Math.cos(hourAngleRad) / tanDecl);
    const latDeg = Math.max(LAT_MIN, Math.min(LAT_MAX, latRad / DEG));
    curvePoints.push(projectLonLat(lon, latDeg));
  }

  const curvePath = curvePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x},${pt.y}`)
    .join(' ');

  // In December (declination < 0), latitudes north of the terminator curve are in night.
  const first = curvePoints[0]!;
  const last = curvePoints[curvePoints.length - 1]!;
  const nightPath = `${curvePath} L${last.x},0 L${first.x},0 Z`;

  const dawnPt = projectLonLat(74, -18);
  const daylightPt = projectLonLat(106, -45);
  const nightPt = projectLonLat(-12, -22);

  return { nightPath, curvePath, dawnPt, daylightPt, nightPt };
}

function buildGraticule(): string {
  const lines: string[] = [];
  for (let lon = -150; lon <= 180; lon += 30) {
    const top = projectLonLat(lon, LAT_MAX);
    const bottom = projectLonLat(lon, LAT_MIN);
    const isPrime = lon === 0;
    lines.push(
      `<line x1="${top.x}" y1="${top.y}" x2="${bottom.x}" y2="${bottom.y}" stroke="${isPrime ? '#94A3B8' : '#CBD5E1'}" stroke-width="${isPrime ? '0.8' : '0.55'}" ${isPrime ? 'stroke-dasharray="3 3"' : ''} opacity="${isPrime ? '0.8' : '0.75'}" />`,
    );
  }
  for (let lat = -30; lat <= 60; lat += 30) {
    const left = projectLonLat(LON_MIN, lat);
    const right = projectLonLat(LON_MAX, lat);
    const isEquator = lat === 0;
    lines.push(
      `<line x1="${left.x}" y1="${left.y}" x2="${right.x}" y2="${right.y}" stroke="${isEquator ? '#94A3B8' : '#CBD5E1'}" stroke-width="${isEquator ? '0.85' : '0.55'}" ${isEquator ? 'stroke-dasharray="4 3"' : ''} opacity="${isEquator ? '0.85' : '0.75'}" />`,
    );
  }
  return lines.join('\n');
}

function renderWorldMapSvg(dispatches: readonly MapDispatch[]): string {
  const graticule = buildGraticule();
  const landPaths = LAND_POLYGONS.map(
    (ring) =>
      `<path d="${ringToSvgPath(ring)}" fill="#F5F1E8" stroke="#94A3B8" stroke-width="0.75" stroke-linejoin="round" />`,
  ).join('\n');

  const terminator = buildSolarTerminator();

  // Distinct offset sky-blue/slate spiral cyclone mark beside Fiji (pin 12)
  const fijiPt = projectLonLat(178.0, -17.8);
  const cycloneDecoration = `
    <g transform="translate(${fijiPt.x - 13.5}, ${fijiPt.y - 6.5})" opacity="0.92">
      <path d="M-2.2,-2.2 C1.5,-7.5 8.5,-6.5 10.5,-1.5" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" />
      <path d="M2.2,2.2 C-1.5,7.5 -8.5,6.5 -10.5,1.5" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" />
      <path d="M-1.8,-1.8 C1.2,-6.8 7.8,-6.0 9.8,-1.2" fill="none" stroke="#0284C7" stroke-width="1.35" stroke-linecap="round" />
      <path d="M1.8,1.8 C-1.2,6.8 -7.8,6.0 -9.8,1.2" fill="none" stroke="#475569" stroke-width="1.35" stroke-linecap="round" />
      <circle cx="0" cy="0" r="2.2" fill="#E4EEF6" stroke="#0284C7" stroke-width="1.25" />
    </g>
  `;

  // Render regular pins first, spotlight pins (1-3) on top for visual dominance
  const ordered = [...dispatches].sort((a, b) => {
    if (Boolean(a.spotlight) !== Boolean(b.spotlight)) {
      return a.spotlight ? 1 : -1;
    }
    return a.pin - b.pin;
  });

  const pinLayers = ordered
    .map((d) => {
      const beat = BEATS[d.beat];
      const { anchor, badge, radius } = getPinBadgePosition(d);
      const hasLeader =
        Math.hypot(badge.x - anchor.x, badge.y - anchor.y) > 2;

      const leaderSvg = hasLeader
        ? `<line x1="${anchor.x}" y1="${anchor.y}" x2="${badge.x}" y2="${badge.y}" stroke="#0F172A" stroke-width="1.15" opacity="0.75" />
           <circle cx="${anchor.x}" cy="${anchor.y}" r="2.3" fill="${beat.color}" stroke="#FAF7F2" stroke-width="0.9" />`
        : '';

      const spotlightRing = d.spotlight
        ? `<circle cx="${badge.x}" cy="${badge.y}" r="${radius + 2.4}" fill="none" stroke="#D97706" stroke-width="1.35" />`
        : '';

      const fontSize = d.pin >= 10 ? 8.6 : d.spotlight ? 10 : 9.2;

      return `
        <g data-pin="${d.pin}">
          ${leaderSvg}
          ${spotlightRing}
          <circle cx="${badge.x}" cy="${badge.y}" r="${radius}" fill="${beat.color}" stroke="#FAF7F2" stroke-width="1.65" />
          <text x="${badge.x}" y="${badge.y + 0.5}" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="'Bahnschrift', 'Segoe UI', sans-serif" font-size="${fontSize}" font-weight="700">${d.pin}</text>
        </g>
      `;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" role="img" aria-label="Global Meridian World Map for 4 December 2026">
  <defs>
    <clipPath id="map-clip">
      <rect x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" />
    </clipPath>
    <linearGradient id="ocean-wash" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#D5E4F0" />
      <stop offset="50%" stop-color="#E4EEF6" />
      <stop offset="100%" stop-color="#D5E4F0" />
    </linearGradient>
    <linearGradient id="night-wash" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0F172A" stop-opacity="0.21" />
      <stop offset="100%" stop-color="#1E293B" stop-opacity="0.13" />
    </linearGradient>
  </defs>
  <g clip-path="url(#map-clip)">
    <rect x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="url(#ocean-wash)" />
    ${graticule}
    ${landPaths}
    <path d="${terminator.nightPath}" fill="url(#night-wash)" />
    <path d="${terminator.curvePath}" fill="none" stroke="#D97706" stroke-width="1.45" stroke-dasharray="4 3" opacity="0.86" />
    <text x="${terminator.dawnPt.x - 7}" y="${terminator.dawnPt.y + 4}" fill="#92400E" font-family="'Consolas', monospace" font-size="8.0" font-weight="700" letter-spacing="0.9" transform="rotate(-69 ${terminator.dawnPt.x - 7} ${terminator.dawnPt.y + 4})" opacity="0.88">DAWN</text>
    <text x="${terminator.nightPt.x}" y="${terminator.nightPt.y}" text-anchor="middle" fill="#334155" font-family="'Consolas', monospace" font-size="7.8" font-weight="700" letter-spacing="0.7" opacity="0.76">PRE-DAWN</text>
    <text x="${terminator.daylightPt.x}" y="${terminator.daylightPt.y}" text-anchor="middle" fill="#92400E" font-family="'Consolas', monospace" font-size="8" font-weight="700" letter-spacing="0.75" opacity="0.82">FRI · DEC 4 DAYLIGHT</text>
    ${cycloneDecoration}
    ${pinLayers}
  </g>
  <rect x="0.5" y="0.5" width="${MAP_WIDTH - 1}" height="${MAP_HEIGHT - 1}" fill="none" stroke="#CBD5E1" stroke-width="1" />
</svg>`;
}

module.exports = {
  MAP_WIDTH,
  MAP_HEIGHT,
  projectLonLat,
  getPinBadgePosition,
  renderWorldMapSvg,
};
