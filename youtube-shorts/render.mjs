// Renders an episode folder to MP4 (1080x1920, 30 fps) with Playwright + ffmpeg.
//   node render.mjs 02-breaker-panel                      -> 02-breaker-panel/<folder>.mp4
//   node render.mjs 02-breaker-panel --stills 3,12 --out /tmp/x  -> PNG stills (review / thumbnails)
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const ep = args[0];
if (!ep) { console.error('usage: node render.mjs <episode-folder> [--stills 1,2,3 --out dir]'); process.exit(1); }
const dir = path.join(root, ep);
const FPS = 30;
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : dir;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
await page.goto('file://' + path.join(dir, 'index.html'));
await page.evaluate(() => window.ready);
const grab = async (t, type, q) => {
  const url = await page.evaluate(([t, type, q]) => { renderFrame(t); return document.getElementById('c').toDataURL(type, q); }, [t, type, q]);
  return Buffer.from(url.split(',')[1], 'base64');
};

if (stillsArg) {
  for (const s of stillsArg.split(',').map(Number))
    writeFileSync(path.join(outDir, `${path.basename(ep)}_${String(s.toFixed(1)).padStart(5, '0')}.png`), await grab(s, 'image/png'));
} else {
  const duration = await page.evaluate(() => window.DURATION);
  const out = path.join(dir, `${path.basename(ep)}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(duration * FPS);
  for (let i = 0; i < n; i++) {
    const buf = await grab(i / FPS, 'image/jpeg', 0.95);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 600 === 0) console.log(`${ep}: frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close();
