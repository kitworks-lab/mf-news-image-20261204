const {
  BEAT_ORDER,
  BEATS,
  DISPATCHES,
  EDITION_META,
  KEY_FIGURES,
  MATRIX_COLUMNS,
} = require('./edition-data.ts');
const { renderSpotlightIllustration } = require('./illustrations.ts');
const { renderWorldMapSvg } = require('./world-map.ts');

interface LayoutDispatch {
  readonly pin: number;
  readonly beat: string;
  readonly dateline: string;
  readonly tag: string;
  readonly headline: string;
  readonly summary: string;
  readonly spotlight?: boolean;
  readonly column?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderLegendPills(): string {
  return BEAT_ORDER.map((beatId: string) => {
    const beat = BEATS[beatId];
    return `<span class="legend-pill" style="background:${beat.pillBg};border-color:${beat.color}88;"><span class="legend-dot" style="background:${beat.color};"></span>${escapeHtml(beat.shortLabel)}</span>`;
  }).join('');
}

function renderTicker(): string {
  return EDITION_META.ticker
    .map((item: string, idx: number) => {
      const sep = idx > 0 ? '<span class="ticker-sep">&middot;</span>' : '';
      return `${sep}<span class="ticker-item">${escapeHtml(item)}</span>`;
    })
    .join('');
}

function renderKeyFigures(): string {
  return KEY_FIGURES.map(
    (fig: { value: string; label: string; detail: string; color: string }) => `
      <div class="figure-cell">
        <div class="figure-value" style="color:${fig.color};">${escapeHtml(fig.value)}</div>
        <div class="figure-label">${escapeHtml(fig.label)}</div>
        <div class="figure-detail">${escapeHtml(fig.detail)}</div>
      </div>`,
  ).join('');
}

function renderSpotlightCard(dispatch: LayoutDispatch): string {
  const beat = BEATS[dispatch.beat];
  const artwork = renderSpotlightIllustration(dispatch.pin);
  return `
    <article class="spotlight-item" data-pin="${dispatch.pin}">
      <div class="spotlight-art">${artwork}</div>
      <div class="spotlight-body">
        <div class="spotlight-meta">
          <span class="pin-badge pin-badge--lg" style="background:${beat.color};">${dispatch.pin}</span>
          <span class="spotlight-dateline">${escapeHtml(dispatch.dateline)}</span>
          <span class="spotlight-tag" style="color:${beat.color};">${escapeHtml(dispatch.tag)}</span>
        </div>
        <h2 class="spotlight-headline">${escapeHtml(dispatch.headline)}</h2>
        <p class="spotlight-summary">${escapeHtml(dispatch.summary)}</p>
      </div>
    </article>`;
}

function renderMatrixColumn(colId: string, title: string, range: string, accent: string): string {
  const items: LayoutDispatch[] = DISPATCHES.filter((d: LayoutDispatch) => d.column === colId);
  const rows = items
    .map((d) => {
      const beat = BEATS[d.beat];
      return `
        <article class="dispatch-item" data-pin="${d.pin}">
          <div class="dispatch-meta">
            <span class="dispatch-left">
              <span class="pin-badge" style="background:${beat.color};">${d.pin}</span>
              <span class="dispatch-dateline">${escapeHtml(d.dateline)}</span>
            </span>
            <span class="dispatch-tag">${escapeHtml(d.tag)}</span>
          </div>
          <h3 class="dispatch-headline">${escapeHtml(d.headline)}</h3>
          <p class="dispatch-summary">${escapeHtml(d.summary)}</p>
        </article>`;
    })
    .join('');

  return `
    <section class="matrix-col" data-col="${colId}">
      <header class="col-header" style="border-top-color:${accent};">
        <span class="col-title" style="color:${accent};">${escapeHtml(title)}</span>
        <span class="col-range">${escapeHtml(range)}</span>
      </header>
      <div class="col-list">${rows}</div>
    </section>`;
}

function buildEditionHtml(): string {
  const spotlights: LayoutDispatch[] = DISPATCHES.filter((d: LayoutDispatch) => d.spotlight);
  const worldMapSvg = renderWorldMapSvg(DISPATCHES);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1024, initial-scale=1.0" />
<title>The Meridian Edition — Friday, 4 December 2026</title>
<style>
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #FAF7F2;
    color: #111827;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #FAF7F2;
  }

  /* 1. MASTHEAD (98px) */
  .masthead {
    flex: 0 0 98px;
    height: 98px;
    background: #0F172A;
    border-top: 3px solid #D97706;
    border-bottom: 2px solid #D97706;
    padding: 9px 22px 10px 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .masthead-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .masthead-kicker {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 1.85px;
    color: #F59E0B;
    margin-bottom: 4px;
    line-height: 1;
  }

  .masthead-date {
    font-family: 'Georgia', 'Cambria', serif;
    font-size: 44px;
    font-weight: 700;
    line-height: 0.98;
    letter-spacing: -0.5px;
    color: #F8FAFC;
  }

  .masthead-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    gap: 10px;
  }

  .legend-row {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .legend-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3.5px 8px;
    border-radius: 2px;
    border: 1px solid rgba(148, 163, 184, 0.3);
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 9.8px;
    font-weight: 700;
    letter-spacing: 0.8px;
    color: #F8FAFC;
    line-height: 1;
  }

  .legend-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    display: inline-block;
    border: 1px solid rgba(248, 250, 252, 0.75);
  }

  .ticker-line {
    font-family: 'Consolas', monospace;
    font-size: 10.5px;
    font-weight: 700;
    color: #F1F5F9;
    letter-spacing: 0.15px;
    white-space: nowrap;
    line-height: 1;
  }

  .ticker-sep {
    color: #FBBF24;
    margin: 0 7px;
    font-weight: 700;
  }

  /* 2. UPPER HERO BAND (442px) */
  .hero-band {
    flex: 0 0 442px;
    height: 442px;
    padding: 12px 22px 10px 22px;
    display: grid;
    grid-template-columns: 574px 1px 1fr;
    column-gap: 15px;
    align-items: stretch;
  }

  .hero-divider {
    background: #D6D3CD;
    width: 1px;
  }

  .atlas-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 6px;
    padding-bottom: 4px;
    border-bottom: 1px solid #0F172A;
  }

  .section-title {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.45px;
    color: #0F172A;
    line-height: 1;
  }

  .section-sub {
    font-family: 'Consolas', monospace;
    font-size: 9.6px;
    font-weight: 700;
    color: #64748B;
    line-height: 1;
  }

  .map-wrap {
    width: 574px;
    height: 282px;
    line-height: 0;
  }

  .key-figures {
    margin-top: 8px;
    padding: 7px 0 6px 0;
    border-top: 1px solid #D6D3CD;
    border-bottom: 1px solid #D6D3CD;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
  }

  .figure-cell {
    padding: 0 9px;
    border-right: 1px solid #D6D3CD;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .figure-cell:first-child {
    padding-left: 2px;
  }

  .figure-cell:last-child {
    border-right: none;
    padding-right: 2px;
  }

  .figure-value {
    font-family: 'Consolas', monospace;
    font-size: 19px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.4px;
  }

  .figure-label {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 9.8px;
    font-weight: 700;
    letter-spacing: 0.7px;
    color: #0F172A;
    margin-top: 3px;
    line-height: 1.1;
  }

  .figure-detail {
    font-family: 'Segoe UI', Arial, sans-serif;
    font-size: 9.8px;
    color: #475569;
    margin-top: 1px;
    line-height: 1.15;
  }

  .map-caption {
    margin-top: 6px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: 'Consolas', monospace;
    font-size: 9.4px;
    font-weight: 700;
    color: #475569;
    letter-spacing: 0.35px;
    line-height: 1;
  }

  .map-caption-right {
    color: #B45309;
  }

  /* RIGHT COLUMN: 3 BESPOKE ILLUSTRATED SPOTLIGHTS */
  .spotlights-col {
    display: flex;
    flex-direction: column;
  }

  .spotlights-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .spotlight-item {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    padding: 8px 0;
    border-bottom: 1px solid #D6D3CD;
  }

  .spotlight-item:first-child {
    padding-top: 4px;
  }

  .spotlight-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .spotlight-art {
    flex: 0 0 92px;
    width: 92px;
    height: 92px;
    line-height: 0;
    margin-top: 2px;
  }

  .spotlight-body {
    flex: 1;
    min-width: 0;
  }

  .spotlight-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
  }

  .spotlight-dateline {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 9.8px;
    font-weight: 700;
    letter-spacing: 0.7px;
    color: #0F172A;
    line-height: 1;
  }

  .spotlight-tag {
    margin-left: auto;
    font-family: 'Consolas', monospace;
    font-size: 8.8px;
    font-weight: 700;
    letter-spacing: 0.3px;
    line-height: 1;
  }

  .spotlight-headline {
    font-family: 'Georgia', 'Cambria', serif;
    font-size: 15.8px;
    font-weight: 700;
    line-height: 1.15;
    color: #0F172A;
    margin-bottom: 4px;
  }

  .spotlight-summary {
    font-family: 'Segoe UI', Arial, sans-serif;
    font-size: 11.4px;
    line-height: 1.33;
    color: #334155;
  }

  /* SHARED NUMBERED PIN BADGE */
  .pin-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: #FFFFFF;
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 9.8px;
    font-weight: 700;
    line-height: 1;
    flex-shrink: 0;
  }

  .pin-badge--lg {
    width: 18px;
    height: 18px;
    font-size: 10.2px;
    box-shadow: 0 0 0 1.4px #FAF7F2, 0 0 0 2.5px #D97706;
  }

  /* 3. LOWER EDITORIAL MATRIX (450px) */
  .matrix-band {
    flex: 0 0 450px;
    height: 450px;
    border-top: 2px solid #0F172A;
    padding: 3px 22px 10px 22px;
    display: flex;
    flex-direction: column;
  }

  .matrix-inner {
    flex: 1;
    border-top: 1px solid #D6D3CD;
    padding-top: 9px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .matrix-col {
    display: flex;
    flex-direction: column;
    padding: 0 14px;
    border-right: 1px solid #D6D3CD;
  }

  .matrix-col:first-child {
    padding-left: 0;
  }

  .matrix-col:last-child {
    padding-right: 0;
    border-right: none;
  }

  .col-header {
    border-top: 3px solid #0F172A;
    border-bottom: 1px solid #0F172A;
    padding: 5px 0 5px 0;
    margin-bottom: 3px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }

  .col-title {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 11.4px;
    font-weight: 700;
    letter-spacing: 1.15px;
    line-height: 1;
  }

  .col-range {
    font-family: 'Consolas', monospace;
    font-size: 9.2px;
    font-weight: 700;
    color: #64748B;
    line-height: 1;
  }

  .col-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .dispatch-item {
    padding: 6px 0 7px 0;
    border-bottom: 1px solid #E2DFD7;
  }

  .dispatch-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .dispatch-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 3px;
  }

  .dispatch-left {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .dispatch-dateline {
    font-family: 'Bahnschrift', 'Segoe UI', sans-serif;
    font-size: 10.4px;
    font-weight: 700;
    letter-spacing: 0.65px;
    color: #0F172A;
    line-height: 1;
  }

  .dispatch-tag {
    font-family: 'Consolas', monospace;
    font-size: 8.8px;
    font-weight: 700;
    color: #64748B;
    letter-spacing: 0.3px;
    line-height: 1;
  }

  .dispatch-headline {
    font-family: 'Georgia', 'Cambria', serif;
    font-size: 13.3px;
    font-weight: 700;
    line-height: 1.16;
    color: #0F172A;
    margin-bottom: 3px;
  }

  .dispatch-summary {
    font-family: 'Segoe UI', Arial, sans-serif;
    font-size: 11.2px;
    line-height: 1.34;
    color: #334155;
  }

  /* 4. BOTTOM COLOPHON STRIP (34px) */
  .colophon {
    flex: 0 0 34px;
    height: 34px;
    background: #0F172A;
    border-top: 2px solid #D97706;
    padding: 0 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .colophon-left {
    font-family: 'Consolas', monospace;
    font-size: 9.8px;
    font-weight: 700;
    color: #F8FAFC;
    letter-spacing: 0.35px;
  }

  .colophon-right {
    font-family: 'Consolas', monospace;
    font-size: 9.4px;
    font-weight: 700;
    color: #E2E8F0;
    letter-spacing: 0.25px;
  }
</style>
</head>
<body>
  <main class="page">
    <header class="masthead">
      <div class="masthead-left">
        <div class="masthead-kicker">${escapeHtml(EDITION_META.kicker)}</div>
        <h1 class="masthead-date">${escapeHtml(EDITION_META.mastheadTitle)}</h1>
      </div>
      <div class="masthead-right">
        <div class="legend-row">${renderLegendPills()}</div>
        <div class="ticker-line">${renderTicker()}</div>
      </div>
    </header>

    <section class="hero-band">
      <div class="atlas-col">
        <div class="section-head">
          <span class="section-title">GLOBAL DISPATCH ATLAS</span>
          <span class="section-sub">${escapeHtml(EDITION_META.solarCaption)}</span>
        </div>
        <div class="map-wrap">${worldMapSvg}</div>
        <div class="key-figures">${renderKeyFigures()}</div>
        <div class="map-caption">
          <span>${escapeHtml(EDITION_META.mapCaption)}</span>
          <span class="map-caption-right">GOLD RING = LEAD SPOTLIGHT</span>
        </div>
      </div>

      <div class="hero-divider" aria-hidden="true"></div>

      <div class="spotlights-col">
        <div class="section-head">
          <span class="section-title">LEAD SPOTLIGHTS</span>
          <span class="section-sub">PINS 01–03</span>
        </div>
        <div class="spotlights-list">
          ${spotlights.map(renderSpotlightCard).join('')}
        </div>
      </div>
    </section>

    <section class="matrix-band">
      <div class="matrix-inner">
        ${MATRIX_COLUMNS.map((c: { id: string; title: string; range: string; accent: string }) => renderMatrixColumn(c.id, c.title, c.range, c.accent)).join('')}
      </div>
    </section>

    <footer class="colophon">
      <span class="colophon-left">${escapeHtml(EDITION_META.colophonLeft)}</span>
      <span class="colophon-right">${escapeHtml(EDITION_META.colophonRight)}</span>
    </footer>
  </main>
</body>
</html>`;
}

module.exports = {
  buildEditionHtml,
};
