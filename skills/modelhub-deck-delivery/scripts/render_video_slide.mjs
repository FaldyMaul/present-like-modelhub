// Render a one-slide looping video: the slide's animation layer is rendered frame by frame and the film is
// composited into the slide's video box, with the film's audio, at exactly the film's length.
// usage: node render_video_slide.mjs <slide.html> <film.mp4> <out.mp4> [--workers 6] [--composite]
//   --composite  reuse the rendered loop (out folder/tmp/loop.mp4) and redo only the film composite
// The slide must follow templates/video-slide: every CSS animation lasts L or L divided by a whole number
// (--L in its CSS, 21.25 s), window.__seek(t) shows the loop at t seconds, window.__hole() returns the video box
// in whole pixels, and ?rec hides the <video>. One loop is rendered and repeated for the film's full length.
// Each worker is its own Chrome process; frames go to disk (about 1.2 GB, removed afterwards) and one ffmpeg encodes them.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { req, chromePath } from './lib.mjs';
const puppeteer = req('puppeteer-core'), FF = req('ffmpeg-static');
const argv = process.argv.slice(2), COMPOSITE_ONLY = argv.includes('--composite');
const wi = argv.indexOf('--workers'), WORKERS = wi >= 0 ? +argv[wi + 1] : 6;
const [htmlArg, FILM, outArg] = argv.filter((a, k) => !a.startsWith('--') && !(wi >= 0 && k === wi + 1));
if (!htmlArg || !FILM || !outArg) { console.error('usage: node render_video_slide.mjs <slide.html> <film.mp4> <out.mp4> [--workers 6] [--composite]'); process.exit(2); }
const HTML = path.resolve(htmlArg), OUTFILE = path.resolve(outArg), OUT = path.dirname(OUTFILE), TMP = path.join(OUT, 'tmp');
const FPS = 48, L = 21.25, FRAMES = Math.round(L * FPS);
const FRAMES_DIR = path.join(TMP, 'frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });   // frames go to disk (about 1.2 GB) and one ffmpeg encodes them: one encoder per worker ran out of memory
const film = spawnSync(FF, ['-i', FILM], { encoding: 'utf8' }).stderr;
const [, hh, mm, ss] = film.match(/Duration: (\d+):(\d+):([\d.]+)/); const DUR = +hh * 3600 + +mm * 60 + +ss;
let done = 0;
async function worker(k) {
  const a = Math.floor(FRAMES * k / WORKERS), b = Math.floor(FRAMES * (k + 1) / WORKERS);
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--hide-scrollbars', '--force-device-scale-factor=1'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.goto(pathToFileURL(HTML).href + '?rec', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 500));
  const hole = await page.evaluate(() => window.__hole());
  const cdp = await page.target().createCDPSession();
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.__seek(t), f / FPS);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(FRAMES_DIR, `f${String(f).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
    if (++done % 60 === 0) console.log(`${done}/${FRAMES} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await browser.close();
  return { hole };
}
const t0 = Date.now();
async function holeOnly() {
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--hide-scrollbars', '--force-device-scale-factor=1'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(HTML).href + '?rec', { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
  const hole = await page.evaluate(() => window.__hole()); await browser.close(); return { hole };
}
const parts = COMPOSITE_ONLY ? [await holeOnly()] : await Promise.all([...Array(WORKERS).keys()].map(worker));
console.log(`rendered ${FRAMES} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
const hole = parts[0].hole; if (![hole.x, hole.y, hole.w, hole.h].every(Number.isInteger)) throw new Error('video box not on whole pixels: ' + JSON.stringify(hole));
const run = args => { const r = spawnSync(FF, args, { stdio: 'inherit' }); if (r.status) throw new Error('ffmpeg failed'); };
const loop = path.join(TMP, 'loop.mp4');
if (!COMPOSITE_ONLY) run(['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES_DIR, 'f%04d.png'), '-frames:v', String(FRAMES),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '6', '-pix_fmt', 'yuv444p', '-g', String(FPS), loop]);
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
// rounded-corner mask for the film, drawn at 4x and scaled down for smooth corners
const mask = path.join(TMP, 'mask.png');
spawnSync('python', ['-c', `from PIL import Image, ImageDraw
w,h,r,s=${hole.w},${hole.h},${hole.r},4
im=Image.new('L',(w*s,h*s),0); ImageDraw.Draw(im).rounded_rectangle((0,0,w*s-1,h*s-1),r*s,fill=255)
im.resize((w,h),Image.LANCZOS).save(r'${mask}')`], { stdio: 'inherit' });
const out = OUTFILE;
run(['-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', loop, '-i', FILM, '-loop', '1', '-framerate', String(FPS), '-i', mask,
  '-filter_complex', `[1:v]scale=${hole.w}:${hole.h}:flags=lanczos,fps=${FPS},format=yuva444p[f];[2:v]format=gray[m];[f][m]alphamerge[fm];[0:v][fm]overlay=${hole.x}:${hole.y}:eof_action=endall,format=yuv420p[v]`,
  '-map', '[v]', '-map', '1:a?', '-t', String(DUR), '-r', String(FPS),   // the picture ends with the film's last frame (endall)
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high',
  '-c:a', 'copy', '-movflags', '+faststart', out]);
console.log(`wrote ${out} (${DUR} s, film box ${hole.w}x${hole.h} at ${hole.x},${hole.y}) in ${((Date.now() - t0) / 1000).toFixed(0)} s total`);
