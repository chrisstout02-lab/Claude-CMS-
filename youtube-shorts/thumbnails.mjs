// Builds thumbnails for each episode from its "All the parts" frame + a bold headline.
//   node thumbnails.mjs  ->  NN-name/thumbnail-vertical.jpg  (1080x1920, Shorts cover)
//                            NN-name/thumbnail-landscape.jpg (1280x720, standard thumbnail)
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.dirname(fileURLToPath(import.meta.url));

// headline lines; the line at index `hi` is drawn in the accent colour
const SPEC = {
  '01-ac-outdoor-unit': { ep: 1, lines: ["WHAT'S INSIDE", 'YOUR AC?'], hi: 1, color: '#56c8ff' },
  '02-breaker-panel': { ep: 2, lines: ['WHY DO', 'BREAKERS', 'TRIP?'], hi: 2, color: '#ffc857' },
  '03-washing-machine': { ep: 3, lines: ["WHAT'S INSIDE", 'YOUR WASHER?'], hi: 1, color: '#56c8ff' },
  '04-water-heater': { ep: 4, lines: ['HOW YOUR', 'WATER HEATER', 'WORKS'], hi: 1, color: '#ff8a3d' },
};

const browser = await chromium.launch();
for (const [ep, spec] of Object.entries(SPEC)) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.join(root, ep, 'index.html'));
  await page.evaluate(() => window.ready);
  const out = await page.evaluate((spec) => {
    const T = window.TIMELINE; renderFrame(T.SUMMARY + 2.6);
    const src = document.getElementById('c'), F = 'Inter, sans-serif';
    const bg = (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1324'); gr.addColorStop(1, '#060a14'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
    const fit = (g, text, size, maxW) => { let s = size; do { g.font = `700 ${s}px ${F}`; s -= 4; } while (g.measureText(text).width > maxW && s > 40); return s + 4; };
    const pill = (g, text, x, y, size, fill, ink, align = 'left') => {
      g.font = `700 ${size}px ${F}`; const w = g.measureText(text).width + size * 1.4, h = size * 1.9, x0 = align === 'center' ? x - w / 2 : x;
      g.beginPath(); g.roundRect(x0, y, w, h, h / 2); g.fillStyle = fill; g.fill();
      g.fillStyle = ink; g.textAlign = 'left'; g.fillText(text, x0 + size * 0.7, y + h * 0.68); return w;
    };
    const headline = (g, x, y, size, lh, maxW, align) => {
      g.textAlign = align; g.lineJoin = 'round';
      spec.lines.forEach((l, i) => {
        const s = Math.min(size, fit(g, l, size, maxW)); g.font = `700 ${s}px ${F}`;
        g.lineWidth = s * 0.16; g.strokeStyle = '#060a14'; g.strokeText(l, x, y + i * lh);
        g.fillStyle = i === spec.hi ? spec.color : '#ffffff'; g.fillText(l, x, y + i * lh);
      });
    };

    // ---- vertical 1080x1920 ----
    const v = document.createElement('canvas'); v.width = 1080; v.height = 1920; const g = v.getContext('2d');
    bg(g, 1080, 1920);
    const n = spec.lines.length, top = n === 3 ? 820 : 720;
    g.drawImage(src, 0, 320, 1080, 1600, 0, top, 1080, 1600);
    const fade = g.createLinearGradient(0, top - 10, 0, top + 140); fade.addColorStop(0, 'rgba(11,19,36,1)'); fade.addColorStop(1, 'rgba(11,19,36,0)');
    g.fillStyle = fade; g.fillRect(0, top - 10, 1080, 150);
    g.font = `700 38px ${F}`; g.letterSpacing = '8px'; g.fillStyle = '#56c8ff'; g.textAlign = 'center';
    g.fillText(`KNOW YOUR HOME · EP. ${spec.ep}`, 540, 170); g.letterSpacing = '0px';
    headline(g, 540, 320, 128, 140, 980, 'center');
    pill(g, 'EVERY PART EXPLAINED', 540, 320 + (n - 1) * 140 + 70, 40, spec.color, '#0a1020', 'center');

    // ---- landscape 1280x720 ----
    const L = document.createElement('canvas'); L.width = 1280; L.height = 720; const h = L.getContext('2d');
    bg(h, 1280, 720);
    const sy = 290, sh = 1300, sc = 720 / sh, dw = 1080 * sc, dx = 1280 - dw;
    h.drawImage(src, 0, sy, 1080, sh, dx, 0, dw, 720);
    const lf = h.createLinearGradient(dx, 0, dx + 40, 0); lf.addColorStop(0, 'rgba(11,19,36,1)'); lf.addColorStop(1, 'rgba(11,19,36,0)');
    h.fillStyle = lf; h.fillRect(dx - 2, 0, 42, 720);
    h.font = `700 26px ${F}`; h.letterSpacing = '6px'; h.fillStyle = '#56c8ff'; h.textAlign = 'left';
    h.fillText(`KNOW YOUR HOME · EP. ${spec.ep}`, 60, n === 3 ? 120 : 170); h.letterSpacing = '0px';
    headline(h, 56, n === 3 ? 225 : 285, 96, 108, 600, 'left');
    pill(h, 'EVERY PART EXPLAINED', 60, (n === 3 ? 225 : 285) + (n - 1) * 108 + 62, 30, spec.color, '#0a1020');

    return [v.toDataURL('image/jpeg', 0.9), L.toDataURL('image/jpeg', 0.92)];
  }, spec);
  writeFileSync(path.join(root, ep, 'thumbnail-vertical.jpg'), Buffer.from(out[0].split(',')[1], 'base64'));
  writeFileSync(path.join(root, ep, 'thumbnail-landscape.jpg'), Buffer.from(out[1].split(',')[1], 'base64'));
  console.log('thumbnails:', ep);
  await page.close();
}
await browser.close();
