// QA for a built deck. Plays every click-through slide in real time and reports problems.
// usage: node check_deck.mjs <deck.html> [outDir]
//   1. play test: each slide must reach its hold; a screenshot of every held state goes to outDir
//   2. layout: visible elements outside the 1920x1080 stage, clipped text, text under 14 px
//   3. devices: the stage must show whole and 16:9 on tablets and a phone (both orientations)
//   4. PDF: one page per click-through slide, cover first
// Exit code 1 when a check fails. Look at the screenshots yourself as well: the script cannot judge design.
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { req, chromePath, sleep } from './lib.mjs';
const puppeteer = req('puppeteer-core');
const [file, outArg] = process.argv.slice(2);
if (!file) { console.error('usage: node check_deck.mjs <deck.html> [outDir]'); process.exit(2); }
const url = pathToFileURL(path.resolve(file)).href, out = path.resolve(outArg || path.join(path.dirname(file), 'qa'));
fs.mkdirSync(out, { recursive: true });
const fails = [], warn = [];
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--hide-scrollbars', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'] });

// ---- 1 + 2: play every slide, check layout at each hold
const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080 });
const errors = []; page.on('pageerror', e => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ').slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(url, { waitUntil: 'load' }); await sleep(1500);
const state = () => page.evaluate(() => window.Deck.state());
const of = (await state()).of;
await page.screenshot({ path: path.join(out, 'slide-01-cover.png') });
const layout = () => page.evaluate(() => {
  const on = document.querySelector('#stage > .slide.on'), bad = [], small = [], clipped = [];
  const vis = el => { for (let e = el; e && e !== on.parentNode; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < .05) return false; } return true; };
  const name = el => (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()) + ' "' + (el.textContent || '').trim().slice(0, 40) + '"';
  for (const el of on.querySelectorAll('*')) {
    if (!vis(el) || el.closest('svg') && el.tagName !== 'svg' || el.tagName === 'CANVAS') continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const text = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (text) {
      if (r.left < -1 || r.top < -1 || r.right > 1921 || r.bottom > 1081) bad.push(name(el));
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14) small.push(name(el) + ' ' + fs + 'px');
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') clipped.push(name(el));
    }
  }
  return { bad: bad.slice(0, 6), small: small.slice(0, 6), clipped: clipped.slice(0, 6) };
});
const t0 = Date.now();
for (let k = 2; k <= of; k++) {
  await page.keyboard.press('ArrowRight');
  const s = Date.now(); let st;
  while ((st = await state()).playing && Date.now() - s < 120000) await sleep(150);
  if (st.playing) fails.push(`slide ${k}: still playing after 120 s`);
  if (st.viewerSlide !== k) fails.push(`slide ${k}: the deck shows slide ${st.viewerSlide}`);
  await sleep(1300);   // let the last transition and count-up settle
  const l = await layout();
  if (l.bad.length) fails.push(`slide ${k}: text outside the stage: ${l.bad.join('; ')}`);
  if (l.clipped.length) fails.push(`slide ${k}: clipped text: ${l.clipped.join('; ')}`);
  if (l.small.length) warn.push(`slide ${k}: text under 14 px: ${l.small.join('; ')}`);
  console.log(`slide ${String(k).padStart(2)}/${of}: held after ${((Date.now() - s - 1300) / 1000).toFixed(1)} s`);
  await page.screenshot({ path: path.join(out, `slide-${String(k).padStart(2, '0')}.png`) });
}
console.log(`played in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (errors.length) fails.push('page errors: ' + [...new Set(errors)].slice(0, 5).join(' | '));
// navigation: back to the cover and forward again
await page.keyboard.press('Home'); await sleep(400); await page.keyboard.press('ArrowLeft'); await sleep(600);
if ((await state()).viewerSlide !== 1) fails.push('Prev from slide 2 does not return to the cover');

// ---- 4: PDF
await page.emulateMediaType('print');
const pages = await page.evaluate(() => [...document.querySelectorAll('#stage > .slide')].filter(s => getComputedStyle(s).display !== 'none').length);
await page.pdf({ path: path.join(out, 'deck.pdf'), width: '1920px', height: '1080px', printBackground: true });
if (pages !== of) fails.push(`PDF has ${pages} pages, expected ${of} (one per click-through slide, cover first)`); else console.log(`PDF: ${pages} pages`);
await page.close();

// ---- 3: devices
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
for (const [name, w, h, dpr, ua] of [['ipad-landscape', 1180, 760, 2, IPAD], ['ipad-portrait', 820, 1106, 2, IPAD], ['android-tab-landscape', 1280, 712, 2, ANDROID],
  ['android-tab-portrait', 800, 1192, 2, ANDROID], ['phone-landscape', 844, 340, 3, IPAD.replace('iPad', 'iPhone')], ['laptop-1366', 1366, 768, 1, null]]) {
  const p = await browser.newPage(); if (ua) await p.setUserAgent(ua);
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: !!ua, hasTouch: !!ua, isLandscape: w > h });
  await p.goto(url + '?still#2@end', { waitUntil: 'load' }); await sleep(1500);
  const r = await p.evaluate(() => { const b = document.getElementById('stage').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, innerWidth, innerHeight]; });
  const ok = r[0] >= -1 && r[1] >= -1 && r[2] <= w + 1 && r[3] <= h + 1 && Math.abs((r[2] - r[0]) / (r[3] - r[1]) - 16 / 9) < .01 && Math.abs(r[4] - w) < 2;
  if (!ok) fails.push(`${name} (${w}x${h}): stage ${r.slice(0, 4).map(Math.round)} in a window reported as ${r[4]}x${r[5]}`);
  if (name === 'ipad-portrait' || name === 'ipad-landscape') await p.screenshot({ path: path.join(out, `device-${name}.png`) });
  await p.close();
}
console.log('devices: checked 6 screen sizes');
await browser.close();
warn.forEach(w => console.log('WARN', w));
fails.forEach(f => console.log('FAIL', f));
console.log(fails.length ? `\n${fails.length} check(s) failed. Screenshots: ${out}` : `\nAll checks passed. Now look at the screenshots in ${out}`);
process.exit(fails.length ? 1 : 0);
