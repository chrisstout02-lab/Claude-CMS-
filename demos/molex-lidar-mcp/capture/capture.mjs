// Captures real-site screenshots for the legacy section of the demo.
// Runs a VISIBLE Chrome window on your computer. You stay in control:
// if a site shows a cookie banner, captcha or sign-in, handle it yourself,
// get the page to the view you want, then press Enter in this terminal.
//
//   cd demos/molex-lidar-mcp/capture
//   PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
//   npm run capture            # all shots
//   npm run capture -- agg     # just one (by key)
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, '..', 'assets');
mkdirSync(assets, { recursive: true });

// key = page key in index.html (SCREENSHOTS[key]); url = starting point; tip = what to show
const SHOTS = [
  { key: 'catalog',  file: 'molex-catalog.png',      url: 'https://www.molex.com/en-us/products/connectors/wire-to-board-connectors',
    tip: 'Apply filters such as Automotive + Sealed so the result count and filter panel are visible.' },
  { key: 'pdfspec',  file: 'molex-pdf-spec.png',     url: 'https://www.molex.com/en-us/search?q=MX150',
    tip: 'Open a product page, then its Product Specification PDF (first page).' },
  { key: 'pdfcurve', file: 'molex-pdf-derating.png', url: null,
    tip: 'In the same PDF, scroll to the current-derating / temperature-rise graph.' },
  { key: 'pdfdraw',  file: 'molex-drawing.png',      url: 'https://www.molex.com/en-us/search?q=SlimStack',
    tip: 'Open a SlimStack product page, then its Sales Drawing PDF.' },
  { key: 'login',    file: 'molex-cad.png',          url: 'https://www.molex.com/en-us/search?q=MX150',
    tip: 'Open a product page and go to its CAD / 3D model download (sign-in screen is fine).' },
  { key: 'distA',    file: 'distributor.png',        url: 'https://www.digikey.com/en/products/result?keywords=molex%20mx150',
    tip: 'Search results or a product page for a Molex MX150 part, with stock and pricing visible.' },
  { key: 'agg',      file: 'aggregator.png',         url: 'https://octopart.com/search?q=molex%20mx150',
    tip: 'Results for the same part with the seller / stock / price table visible (OEMsecrets also works).' },
];

const only = process.argv.slice(2);
const todo = only.length ? SHOTS.filter(s => only.includes(s.key)) : SHOTS;
const rl = createInterface({ input: process.stdin, output: process.stdout });

// A dedicated, persistent profile in your real Chrome: sign-ins and cookie choices are kept between runs.
const ctx = await chromium.launchPersistentContext(join(here, '.chrome-profile'), {
  channel: 'chrome', headless: false, viewport: { width: 1280, height: 800 },
});
const page = ctx.pages()[0] || await ctx.newPage();

const mapFile = join(assets, 'screenshots.js');
const map = existsSync(mapFile)
  ? JSON.parse(readFileSync(mapFile, 'utf8').replace(/^window\.DEMO_SCREENSHOTS\s*=\s*/, '').replace(/;\s*$/, ''))
  : {};

for (const s of todo) {
  if (s.url) await page.goto(s.url, { waitUntil: 'domcontentloaded' }).catch(e => console.log('  (navigation note:', e.message.split('\n')[0], ')'));
  console.log(`\n[${s.key}] ${s.tip}`);
  const ans = (await rl.question('  Press Enter to capture, "s" to skip: ')).trim().toLowerCase();
  if (ans === 's') continue;
  // A PDF may open in a new tab: capture whichever tab is in front.
  const front = ctx.pages().at(-1);
  await front.bringToFront();
  await front.screenshot({ path: join(assets, s.file) });
  map[s.key] = `assets/${s.file}`;
  console.log(`  saved assets/${s.file}`);
}

writeFileSync(mapFile, `window.DEMO_SCREENSHOTS = ${JSON.stringify(map, null, 2)};\n`);
console.log(`\nWrote assets/screenshots.js (${Object.keys(map).length} screenshots). Reload index.html to see them.`);
rl.close();
await ctx.close();
