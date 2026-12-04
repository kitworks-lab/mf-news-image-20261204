import { existsSync, readdirSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import editionData from '../src/edition-data.ts';
import layoutMod from '../src/layout.ts';
import validatorMod from '../src/png-validator.ts';
import worldMapMod from '../src/world-map.ts';

const { DISPATCHES } = editionData;
const { buildEditionHtml } = layoutMod;
const { validatePngBuffer } = validatorMod;
const { getPinBadgePosition } = worldMapMod;

function resolveChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheBase = process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA, 'ms-playwright')
    : null;
  if (cacheBase && existsSync(cacheBase)) {
    const entries = readdirSync(cacheBase).sort().reverse();
    for (const entry of entries) {
      if (entry.startsWith('chromium_headless_shell-')) {
        const candidate = join(cacheBase, entry, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
        if (existsSync(candidate)) return candidate;
      }
      if (entry.startsWith('chromium-')) {
        const candidate = join(cacheBase, entry, 'chrome-win64', 'chrome.exe');
        if (existsSync(candidate)) return candidate;
        const legacy = join(cacheBase, entry, 'chrome-win', 'chrome.exe');
        if (existsSync(legacy)) return legacy;
      }
    }
  }
  return undefined;
}

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = dirname(SCRIPT_DIR);
const ENTRY_PNG_PATH = join(REPO_ROOT, 'entry.png');
const QA_DIR = join(REPO_ROOT, 'qa');
const PREVIEW_300_PATH = join(QA_DIR, 'preview-300.png');

function verifyNonOverlappingPins() {
  const positioned = DISPATCHES.map((d) => ({
    pin: d.pin,
    ...getPinBadgePosition(d),
  }));

  for (let i = 0; i < positioned.length; i += 1) {
    for (let j = i + 1; j < positioned.length; j += 1) {
      const a = positioned[i];
      const b = positioned[j];
      const dist = Math.hypot(a.badge.x - b.badge.x, a.badge.y - b.badge.y);
      const minAllowed = a.radius + b.radius + 1.5;
      if (dist < minAllowed) {
        throw new Error(
          `Map pin overlap detected between pin ${a.pin} and pin ${b.pin}: distance=${dist.toFixed(1)}px < ${minAllowed.toFixed(1)}px`,
        );
      }
    }
  }
}

async function main() {
  verifyNonOverlappingPins();

  const playwrightUrl = pathToFileURL('F:/earn-bot/node_modules/playwright/index.mjs').href;
  const { chromium } = await import(playwrightUrl);

  const html = buildEditionHtml();
  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 1024 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const layoutAudit = await page.evaluate(() => {
      const root = document.querySelector('.page');
      const rootRect = root.getBoundingClientRect();
      const issues = [];

      if (Math.round(rootRect.width) !== 1024 || Math.round(rootRect.height) !== 1024) {
        issues.push(`Root size mismatch: ${rootRect.width}x${rootRect.height}`);
      }
      if (root.scrollWidth > 1024 || root.scrollHeight > 1024) {
        issues.push(`Root scroll overflow: ${root.scrollWidth}x${root.scrollHeight}`);
      }

      const checkedSelectors = [
        '.masthead',
        '.hero-band',
        '.atlas-col',
        '.spotlights-col',
        '.spotlight-item',
        '.matrix-band',
        '.matrix-col',
        '.dispatch-item',
        '.colophon',
      ];

      for (const selector of checkedSelectors) {
        for (const el of document.querySelectorAll(selector)) {
          const rect = el.getBoundingClientRect();
          if (el.scrollHeight > el.clientHeight + 1) {
            issues.push(
              `Vertical overflow in ${selector} (pin=${el.getAttribute('data-pin') ?? 'n/a'}): scrollHeight=${el.scrollHeight} > clientHeight=${el.clientHeight}`,
            );
          }
          if (el.scrollWidth > el.clientWidth + 1) {
            issues.push(
              `Horizontal overflow in ${selector} (pin=${el.getAttribute('data-pin') ?? 'n/a'}): scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
            );
          }
          if (rect.right > 1024.5 || rect.bottom > 1024.5 || rect.left < -0.5 || rect.top < -0.5) {
            issues.push(
              `Out-of-bounds element ${selector}: [${rect.left.toFixed(1)}, ${rect.top.toFixed(1)}, ${rect.right.toFixed(1)}, ${rect.bottom.toFixed(1)}]`,
            );
          }
        }
      }

      return {
        issues,
        fontsLoaded: Array.from(document.fonts).map((f) => `${f.family}:${f.status}`),
      };
    });

    if (consoleErrors.length > 0) {
      throw new Error(`Console errors during render: ${consoleErrors.join('; ')}`);
    }
    if (pageErrors.length > 0) {
      throw new Error(`Page errors during render: ${pageErrors.join('; ')}`);
    }
    if (layoutAudit.issues.length > 0) {
      throw new Error(`Layout overflow/clipping detected: ${layoutAudit.issues.join(' | ')}`);
    }

    const pngBuffer = await page.screenshot({
      type: 'png',
      clip: { x: 0, y: 0, width: 1024, height: 1024 },
      animations: 'disabled',
    });

    const meta = validatePngBuffer(pngBuffer);
    if (meta.width !== 1024 || meta.height !== 1024) {
      throw new Error(`Expected 1024x1024 PNG, got ${meta.width}x${meta.height}`);
    }

    await writeFile(ENTRY_PNG_PATH, pngBuffer);

    // Also render a 300x300 downsampled QA preview (gitignored under qa/)
    await mkdir(QA_DIR, { recursive: true });
    const previewPage = await context.newPage();
    await previewPage.setViewportSize({ width: 300, height: 300 });
    const dataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;
    await previewPage.setContent(
      `<!DOCTYPE html><html><body style="margin:0;overflow:hidden;background:#0F172A;"><canvas id="c" width="300" height="300"></canvas><script>
        window.__ready = new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const ctx = document.getElementById('c').getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, 300, 300);
            resolve();
          };
          img.onerror = reject;
          img.src = ${JSON.stringify(dataUrl)};
        });
      </script></body></html>`,
      { waitUntil: 'load' },
    );
    await previewPage.evaluate(() => window.__ready);
    await previewPage.screenshot({
      path: PREVIEW_300_PATH,
      type: 'png',
      clip: { x: 0, y: 0, width: 300, height: 300 },
    });

    const savedBytes = await readFile(ENTRY_PNG_PATH);
    validatePngBuffer(savedBytes);

    console.log(
      `Rendered entry.png: ${meta.width}x${meta.height}, ${meta.byteLength} bytes (${(meta.byteLength / 1024).toFixed(1)} KiB), ${meta.chunks.length} chunks verified.`,
    );
    console.log(`Saved 300x300 QA preview to ${PREVIEW_300_PATH}`);
  } finally {
    await browser.close();
  }
}

await main();
