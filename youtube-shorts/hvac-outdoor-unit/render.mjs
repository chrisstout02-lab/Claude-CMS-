// Renders scene.html to an MP4 (1080x1920, 30 fps) using Playwright + ffmpeg.
//   node render.mjs                -> hvac-outdoor-unit.mp4
//   node render.mjs --stills 3,12  -> PNG stills at the given seconds (for review)
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const args = process.argv.slice(2);
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : dir;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto('file://' + path.join(dir, 'scene.html'));
await page.evaluate(() => window.ready);
const grab = async (t, type, q) => {
  const url = await page.evaluate(([t, type, q]) => { renderFrame(t); return document.getElementById('c').toDataURL(type, q); }, [t, type, q]);
  return Buffer.from(url.split(',')[1], 'base64');
};

if (stillsArg) {
  for (const s of stillsArg.split(',').map(Number)) {
    writeFileSync(path.join(outDir, `still_${String(s).padStart(5, '0')}.png`), await grab(s, 'image/png'));
  }
} else {
  const duration = await page.evaluate(() => window.DURATION);
  const out = path.join(dir, 'hvac-outdoor-unit.mp4');
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(duration * FPS);
  for (let i = 0; i < n; i++) {
    const buf = await grab(i / FPS, 'image/jpeg', 0.95);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close();
