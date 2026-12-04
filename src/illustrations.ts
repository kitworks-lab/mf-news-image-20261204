function renderSpotlightIllustration(pin: number): string {
  switch (pin) {
    case 1:
      return renderBitcoinEncryptionArt();
    case 2:
      return renderKyivMourningArt();
    case 3:
      return renderKimDawnTrainArt();
    default:
      throw new Error(`No spotlight illustration defined for pin ${pin}`);
  }
}

// Spotlight [1]: Fractured gold crypto padlock + plunging crimson -14% candlestick chart.
function renderBitcoinEncryptionArt(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92" width="92" height="92" role="img" aria-label="Fractured gold encryption padlock and plunging Bitcoin chart">
  <defs>
    <linearGradient id="sp1-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#1E293B" />
    </linearGradient>
    <linearGradient id="sp1-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FCD34D" />
      <stop offset="55%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#92400E" />
    </linearGradient>
  </defs>
  <rect width="92" height="92" fill="url(#sp1-bg)" />
  <!-- Subtle technical cipher grid -->
  <g stroke="#334155" stroke-width="0.6" opacity="0.55">
    <line x1="0" y1="22" x2="92" y2="22" />
    <line x1="0" y1="46" x2="92" y2="46" />
    <line x1="0" y1="70" x2="92" y2="70" />
    <line x1="23" y1="0" x2="23" y2="92" />
    <line x1="46" y1="0" x2="46" y2="92" />
    <line x1="69" y1="0" x2="69" y2="92" />
  </g>
  <!-- Faint cobalt lattice ring behind padlock -->
  <circle cx="34" cy="48" r="24" fill="none" stroke="#3B82F6" stroke-width="1" stroke-dasharray="2.5 2.5" opacity="0.45" />
  <!-- Broken Padlock Shackle -->
  <path d="M23 39 V28 C23 20.5 28.5 16 34.5 16 C39 16 42.5 18.5 44.2 22.5" fill="none" stroke="#FBBF24" stroke-width="4.2" stroke-linecap="round" />
  <path d="M46.5 28.5 V39" fill="none" stroke="#D97706" stroke-width="4.2" stroke-linecap="round" />
  <!-- Padlock Body (left & right fractured halves) -->
  <path d="M16 39 H35.5 L32 50 L37 58 L33 74 H16 C14.3 74 13 72.7 13 71 V42 C13 40.3 14.3 39 16 39 Z" fill="url(#sp1-gold)" />
  <path d="M39.5 39 H52 C53.7 39 55 40.3 55 42 V71 C55 72.7 53.7 74 52 74 H37 L41 58 L36 50 Z" fill="url(#sp1-gold)" opacity="0.92" />
  <!-- Electric crack lightning bolt -->
  <path d="M37.5 35 L33.8 49.5 L39 58 L35 76" fill="none" stroke="#93C5FD" stroke-width="1.6" stroke-linejoin="round" />
  <!-- Crisp Bitcoin B emblem etched onto left half -->
  <text x="24" y="61" text-anchor="middle" fill="#0F172A" font-family="'Georgia', serif" font-size="16" font-weight="700">₿</text>
  <!-- $52K dashed threshold -->
  <line x1="50" y1="53" x2="90" y2="53" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="2.5 2" />
  <rect x="64" y="6" width="24" height="11" rx="1.5" fill="#1E293B" stroke="#475569" stroke-width="0.6" />
  <text x="76" y="14" text-anchor="middle" fill="#E2E8F0" font-family="'Consolas', monospace" font-size="7.2" font-weight="700">$52K</text>
  <!-- Plunging Crimson Candlesticks -->
  <g>
    <line x1="58" y1="22" x2="58" y2="39" stroke="#F87171" stroke-width="1.2" />
    <rect x="55" y="25" width="6" height="10" fill="#EF4444" rx="0.5" />
    <line x1="68" y1="31" x2="68" y2="51" stroke="#F87171" stroke-width="1.2" />
    <rect x="65" y="34" width="6" height="13" fill="#DC2626" rx="0.5" />
    <line x1="78" y1="44" x2="78" y2="73" stroke="#FCA5A5" stroke-width="1.3" />
    <rect x="75" y="48" width="6" height="20" fill="#B91C1C" stroke="#FCA5A5" stroke-width="0.6" rx="0.5" />
  </g>
  <!-- Sharp downward plunge arrow -->
  <path d="M55 21 L78 70 M72 68 L78.5 71 L80.5 64" fill="none" stroke="#F87171" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
  <!-- Compact -14% ticker badge -->
  <rect x="53" y="75" width="35" height="13" rx="2" fill="#B91C1C" />
  <text x="70.5" y="84" text-anchor="middle" fill="#FFFFFF" font-family="'Consolas', monospace" font-size="8.8" font-weight="700">-14%</text>
  <rect x="0.5" y="0.5" width="91" height="91" fill="none" stroke="#334155" stroke-width="1" />
</svg>`;
}

// Spotlight [2]: Memorial candle silhouette against a cracked Kyiv skyline with warm amber glow.
function renderKyivMourningArt(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92" width="92" height="92" role="img" aria-label="Memorial candle against a cracked Kyiv skyline">
  <defs>
    <linearGradient id="sp2-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="68%" stop-color="#1E293B" />
      <stop offset="100%" stop-color="#334155" />
    </linearGradient>
    <radialGradient id="sp2-glow" cx="50%" cy="38%" r="44%">
      <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.55" />
      <stop offset="48%" stop-color="#B45309" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#0F172A" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="sp2-wax" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="60%" stop-color="#E2E8F0" />
      <stop offset="100%" stop-color="#CBD5E1" />
    </linearGradient>
  </defs>
  <rect width="92" height="92" fill="url(#sp2-sky)" />
  <rect width="92" height="92" fill="url(#sp2-glow)" />
  <!-- Subtle dawn-mourning horizon band -->
  <rect x="0" y="62" width="92" height="30" fill="#172033" />
  <!-- Kyiv Skyline Silhouette: Domes (St. Sophia / Lavra) & Residential Blocks -->
  <g fill="#0B1220">
    <!-- Left tower block -->
    <rect x="3" y="47" width="13" height="45" />
    <!-- Cathedral domes left-mid -->
    <rect x="18" y="54" width="16" height="38" />
    <path d="M21 54 C21 47 26 44 26 44 C26 44 31 47 31 54 Z" />
    <line x1="26" y1="40" x2="26" y2="45" stroke="#0B1220" stroke-width="1.2" />
    <!-- Distant right belltower & block -->
    <rect x="59" y="52" width="12" height="40" />
    <path d="M61 52 C61 46 65 43 65 43 C65 43 69 46 69 52 Z" />
    <rect x="73" y="42" width="16" height="50" />
    <rect x="76" y="36" width="9" height="6" />
  </g>
  <!-- Stark architectural fracture across right skyline -->
  <path d="M77 35 L73 46 L79 54 L71 66 L76 78" fill="none" stroke="#DC2626" stroke-width="1.35" opacity="0.85" />
  <!-- Subtle illuminated windows on left block -->
  <g fill="#FDE68A" opacity="0.35">
    <rect x="6" y="52" width="2.2" height="3" />
    <rect x="11" y="58" width="2.2" height="3" />
    <rect x="6" y="64" width="2.2" height="3" />
  </g>
  <!-- Rising wisp of smoke -->
  <path d="M46 21 C44 16 49 13 46.5 8" fill="none" stroke="#94A3B8" stroke-width="1" stroke-linecap="round" opacity="0.55" />
  <!-- Outer amber flame -->
  <path d="M46 21 C51.5 29 52.2 37.5 46 42 C39.8 37.5 40.5 29 46 21 Z" fill="#F59E0B" />
  <!-- Inner bright flame -->
  <path d="M46 27.5 C49 32.5 49.2 37.8 46 40.5 C42.8 37.8 43 32.5 46 27.5 Z" fill="#FEF3C7" />
  <!-- Wick -->
  <line x1="46" y1="40.5" x2="46" y2="45.5" stroke="#1E293B" stroke-width="1.2" />
  <!-- Memorial Vigil Candle Body -->
  <rect x="38.5" y="45" width="15" height="44" rx="1.5" fill="url(#sp2-wax)" />
  <!-- Wax drip detail -->
  <path d="M38.5 46 C40.5 49.5 42 54 43 51 C44 48 45.5 55.5 47 52 C48.5 49 51 48 53.5 46 Z" fill="#FFFFFF" opacity="0.9" />
  <!-- Crimson mourning ribbon band at base -->
  <rect x="35" y="81" width="22" height="4.5" rx="1" fill="#B91C1C" />
  <rect x="0.5" y="0.5" width="91" height="91" fill="none" stroke="#334155" stroke-width="1" />
</svg>`;
}

// Spotlight [3]: Dark-green armored train crossing a river bridge into a rising dawn sun.
function renderKimDawnTrainArt(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92" width="92" height="92" role="img" aria-label="Armored dark-green train crossing a border bridge at dawn">
  <defs>
    <linearGradient id="sp3-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E293B" />
      <stop offset="48%" stop-color="#334155" />
      <stop offset="82%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#FDE68A" />
    </linearGradient>
    <linearGradient id="sp3-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#1E293B" />
    </linearGradient>
  </defs>
  <!-- Dawn sky -->
  <rect x="0" y="0" width="92" height="62" fill="url(#sp3-sky)" />
  <!-- Radiating editorial dawn rays -->
  <g stroke="#FDE68A" stroke-width="1" opacity="0.32">
    <line x1="72" y1="54" x2="48" y2="12" />
    <line x1="72" y1="54" x2="64" y2="6" />
    <line x1="72" y1="54" x2="82" y2="8" />
    <line x1="72" y1="54" x2="92" y2="24" />
    <line x1="72" y1="54" x2="32" y2="28" />
  </g>
  <!-- Rising Sun Disc -->
  <circle cx="72" cy="54" r="14" fill="#FDE68A" />
  <circle cx="72" cy="54" r="10.5" fill="#FEF3C7" />
  <!-- Distant border mountain ridge -->
  <path d="M0 58 L16 47 L31 53 L47 45 L62 56 L92 52 V62 H0 Z" fill="#1E293B" opacity="0.88" />
  <!-- Dark river below -->
  <rect x="0" y="62" width="92" height="30" fill="url(#sp3-water)" />
  <!-- Shimmering dawn water reflections -->
  <g stroke="#F59E0B" stroke-width="1.3" stroke-linecap="round" opacity="0.72">
    <line x1="63" y1="71" x2="81" y2="71" />
    <line x1="66" y1="75.5" x2="78" y2="75.5" />
    <line x1="68" y1="80" x2="76" y2="80" />
    <line x1="69.5" y1="84.5" x2="74.5" y2="84.5" />
  </g>
  <!-- Bridge piers -->
  <rect x="17" y="64" width="6" height="28" fill="#0F172A" />
  <rect x="52" y="64" width="6" height="28" fill="#0F172A" />
  <!-- Steel-truss border bridge -->
  <g stroke="#CBD5E1" stroke-width="1.15" fill="none">
    <line x1="0" y1="64" x2="92" y2="64" stroke-width="2" />
    <line x1="0" y1="50" x2="92" y2="50" stroke-width="1.2" opacity="0.78" />
    <polyline points="2,64 12,50 22,64 32,50 42,64 52,50 62,64 72,50 82,64 90,50" opacity="0.78" />
  </g>
  <!-- Dark-green armored train crossing bridge toward dawn -->
  <g>
    <!-- Coach 1 (rear) -->
    <rect x="1" y="52.5" width="23" height="10" rx="1" fill="#14532D" stroke="#052E16" stroke-width="0.7" />
    <!-- Coach 2 (middle) -->
    <rect x="26" y="52.5" width="24" height="10" rx="1" fill="#166534" stroke="#052E16" stroke-width="0.7" />
    <!-- Armored Locomotive (front) -->
    <path d="M52 52.5 H70 L74 56.5 V62.5 H52 Z" fill="#14532D" stroke="#052E16" stroke-width="0.7" />
    <!-- Signature gold horizontal stripe -->
    <line x1="1" y1="59.2" x2="73.5" y2="59.2" stroke="#F59E0B" stroke-width="1.35" />
    <!-- Small armored windows -->
    <g fill="#FEF08A" opacity="0.82">
      <rect x="5" y="55" width="4" height="2.2" />
      <rect x="12" y="55" width="4" height="2.2" />
      <rect x="19" y="55" width="3" height="2.2" />
      <rect x="29" y="55" width="4" height="2.2" />
      <rect x="36" y="55" width="4" height="2.2" />
      <rect x="43" y="55" width="4" height="2.2" />
      <rect x="61" y="54.8" width="5.5" height="2.4" />
    </g>
    <!-- Headlight beam cutting forward -->
    <polygon points="74,58 91,54.5 91,62.5" fill="#FEF08A" opacity="0.32" />
    <circle cx="73.5" cy="58.5" r="1.4" fill="#FFFBEB" />
  </g>
  <rect x="0.5" y="0.5" width="91" height="91" fill="none" stroke="#334155" stroke-width="1" />
</svg>`;
}

module.exports = {
  renderSpotlightIllustration,
};
