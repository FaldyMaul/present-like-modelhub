// Render one animated slide of a built deck to a 1920x1080 MP4, frame by frame on a virtual clock.
// usage: node record_slide.mjs <deck.html> <outDir> <slide number, or "all"> [--workers 4] [--ending 12] [--last-ending 15] [--fps 30]
//
// Why frame by frame: capturing the live screen drops frames and lets timers drift from the animation (visible stutter).
// Here timers, requestAnimationFrame, performance.now, Math.random and every CSS animation advance only when the
// script steps the clock, so each frame is exact whatever the machine load.
// Why several workers: one Chrome renders about one frame a second with 3D on screen. Each worker is its OWN Chrome
// process (pages inside one Chrome do not run in parallel), replays the same deterministic timeline from the start
// and captures only its own range of frames. Frames go to disk and ONE ffmpeg encodes them (one encoder per worker
// runs out of memory).
// Output per slide: slideN.mp4, posterN.jpg (first frame) and slideN.json (duration). Slide 1 starts on the cover.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { req, chromePath, sleep } from './lib.mjs';
const puppeteer = req('puppeteer-core'), FF = req('ffmpeg-static');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? +argv.splice(i, 2)[1] : d; };
const WORKERS = opt('workers', 4), ENDING = opt('ending', 12), LAST_ENDING = opt('last-ending', 15), FPS = opt('fps', 30);
const [file, outDir, which] = argv;
if (!file || !outDir || !which) { console.error('usage: node record_slide.mjs <deck.html> <outDir> <slide number|all> [--workers 4] [--ending 12] [--last-ending 15]'); process.exit(2); }
const url = pathToFileURL(path.resolve(file)).href + '?rec', COVER_HOLD = 1.2, LEAD = 0.25;
fs.mkdirSync(outDir, { recursive: true });
const launch = () => puppeteer.launch({ executablePath: chromePath(), headless: 'new',
  args: ['--window-size=1920,1080', '--hide-scrollbars', '--ignore-gpu-blocklist', '--enable-gpu', '--force-device-scale-factor=1'] });

const VT = () => {   // runs inside the page before any deck code
  let now = 0, timers = [], rafs = [], id = 1, first = true; const base = 1765000000000;
  let seed = 20261215; Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const nraf = window.requestAnimationFrame.bind(window); (function keep() { nraf(keep); })();   // keeps the compositor producing frames
  performance.now = () => now; Date.now = () => base + now;
  window.setTimeout = (fn, d, ...a) => { timers.push({ id: id, at: now + Math.max(0, +d || 0), fn, a }); return id++; };
  window.setInterval = (fn, d, ...a) => { const ev = Math.max(1, +d || 0); timers.push({ id: id, at: now + ev, ev, fn, a }); return id++; };
  window.clearTimeout = window.clearInterval = k => { timers = timers.filter(x => x.id !== k); };
  window.requestAnimationFrame = fn => { rafs.push({ id: id, fn }); return id++; };
  window.cancelAnimationFrame = k => { rafs = rafs.filter(x => x.id !== k); };
  const run = f => { try { f(); } catch (e) { console.error(e); } };
  window.__vt = { step(ms) {
    if (first) { first = false; for (const a of document.getAnimations()) run(() => { a.pause(); a.currentTime = 0; }); }
    const target = now + ms;
    for (;;) {
      let x = null; for (const t of timers) if (t.at <= target && (!x || t.at < x.at)) x = t;
      if (!x) break;
      now = Math.max(now, x.at); if (x.ev) x.at += x.ev; else timers = timers.filter(t => t !== x);
      run(() => typeof x.fn === 'function' && x.fn(...x.a));
    }
    now = target;
    const q = rafs; rafs = []; for (const r of q) run(() => r.fn(now));
    for (const a of document.getAnimations()) run(() => {
      if (a.playState === 'finished') return;
      const ct = a.currentTime || 0; a.pause(); a.currentTime = ct + ms;
      const end = a.effect && a.effect.getComputedTiming().endTime;
      if (isFinite(end) && a.currentTime >= end) a.finish();
    });
  } };
};

async function worker(i, k, total, FR) {
  const a = Math.floor(total * k / WORKERS), b = Math.floor(total * (k + 1) / WORKERS);
  const browser = await launch(), page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(VT);
  await page.goto(url, { waitUntil: 'load' }); await sleep(2500);   // real time: fonts and images
  const cdp = await page.target().createCDPSession();
  const step = () => page.evaluate(ms => window.__vt.step(ms), 1000 / FPS);
  for (let s = 0; s < 45; s++) await step();                        // engine starts, 3D scenes compile
  let g = 0;
  const frames = async n => {
    for (let s = 0; s < n && g <= b; s++, g++) {
      await step();
      if (g >= a && g <= b) {                                       // frame b is also captured, as a seam check against the next worker
        if (g === b && b >= total) break;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
        fs.writeFileSync(path.join(FR, (g === b ? 'check' : 'f') + String(g).padStart(5, '0') + '.jpg'), Buffer.from(data, 'base64'));
      }
    }
  };
  if (i === 0) { await frames(Math.round(COVER_HOLD * FPS)); await page.evaluate(() => window.__deck.begin()); }
  else { await page.evaluate(x => window.__deck.show(x), i); for (let s = 0; s < 20; s++) await step(); await frames(Math.round(LEAD * FPS)); await page.evaluate(x => window.__deck.play(x), i); }
  await frames(total);
  await browser.close();
}

const probe = await launch(), pp = await probe.newPage(); await pp.goto(url, { waitUntil: 'load' }); await pp.waitForFunction('window.__deck');
const n = await pp.evaluate(() => window.__deck.n), durs = await pp.evaluate(() => [...Array(window.__deck.n).keys()].map(k => window.__deck.dur(k))); await probe.close();
const list = which === 'all' ? [...Array(n).keys()] : [+which - 1];
for (const i of list) {
  if (!(i >= 0 && i < n)) { console.error(`slide ${i + 1} does not exist (deck has ${n} animated slides)`); process.exit(2); }
  const ending = i === n - 1 ? LAST_ENDING : ENDING, lead = i === 0 ? Math.round(COVER_HOLD * FPS) : Math.round(LEAD * FPS);
  const total = lead + Math.round((durs[i] + ending) * FPS), FR = path.join(outDir, `frames${i + 1}`), t0 = Date.now();
  fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
  await Promise.all([...Array(WORKERS).keys()].map(k => worker(i, k, total, FR)));
  const written = fs.readdirSync(FR).filter(f => f.startsWith('f')).length;
  if (written !== total) { console.error(`slide ${i + 1}: ${written} of ${total} frames written`); process.exit(1); }
  const out = path.join(outDir, `slide${i + 1}.mp4`);
  const r = spawnSync(FF, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FR, 'f%05d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-vf', 'scale=1920:1080', '-movflags', '+faststart', out], { stdio: 'inherit' });
  if (r.status) { console.error('ffmpeg failed'); process.exit(1); }
  fs.copyFileSync(path.join(FR, 'f00000.jpg'), path.join(outDir, `poster${i + 1}.jpg`));
  fs.writeFileSync(path.join(outDir, `slide${i + 1}.json`), JSON.stringify({ slide: i + 1, animation_s: durs[i], ending_s: ending, frames: total, fps: FPS, duration_ms: Math.round(total / FPS * 1000) }));
  console.log(`slide ${i + 1}: animation ${durs[i]} s + ending ${ending} s = ${(total / FPS).toFixed(1)} s, ${total} frames, ${WORKERS} workers, rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${out}`);
  console.log(`  check the joins: python seamcheck.py "${FR}"   (then delete that folder)`);
}
