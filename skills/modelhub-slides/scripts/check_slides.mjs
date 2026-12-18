// QA for built slides (layouts "stage" and "sidebar"). usage: node check_slides.mjs <deck.html> [outDir]
//   every slide: screenshot, text outside the stage, clipped text, small text (under 13 px)
//   devices: stage whole and 16:9 on tablets, a phone and a laptop;  PDF: one page per slide
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { req, chromePath, sleep } from './lib.mjs';
const puppeteer = req('puppeteer-core');
const [file, outArg] = process.argv.slice(2);
if (!file) { console.error('usage: node check_slides.mjs <deck.html> [outDir]'); process.exit(2); }
const url = pathToFileURL(path.resolve(file)).href, out = path.resolve(outArg || path.join(path.dirname(file), 'qa'));
fs.mkdirSync(out, { recursive: true });
const fails = [], warn = [];
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--hide-scrollbars'] });
const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080 });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto(url + '?still', { waitUntil: 'load' }); await sleep(1200);
const of = (await page.evaluate(() => window.Slides.state())).of;
for (let k = 1; k <= of; k++) {
  await page.evaluate(i => window.Slides.go(i - 1), k); await sleep(500);
  const l = await page.evaluate(() => {
    const on = document.querySelector('#stage > .slide.on'), st = document.getElementById('stage').getBoundingClientRect(), s = st.width / 1920, bad = [], small = [], clipped = [];
    const name = el => (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()) + ' "' + (el.textContent || '').trim().slice(0, 36) + '"';
    for (const el of on.querySelectorAll('*')) {
      if (el.closest('svg') && el.tagName !== 'svg' || el.closest('aside.notes')) continue;
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const r = el.getBoundingClientRect(); if (r.width < 2) continue;
      if (r.left < st.left - 1 || r.top < st.top - 1 || r.right > st.right + 1 || r.bottom > st.bottom + 1) bad.push(name(el));
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 13) small.push(name(el) + ' ' + fs + 'px');
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') clipped.push(name(el));
    }
    // content running under the footer
    const foot = on.querySelector('.foot'), body = on.querySelector('.body'); let under = false;
    if (foot && body) { const fb = foot.getBoundingClientRect(); for (const c of body.children) if (c.getBoundingClientRect().bottom > fb.top + 2) under = true; }
    return { bad: bad.slice(0, 5), small: small.slice(0, 5), clipped: clipped.slice(0, 5), under };
  });
  if (l.bad.length) fails.push(`slide ${k}: text outside the stage: ${l.bad.join('; ')}`);
  if (l.clipped.length) fails.push(`slide ${k}: clipped text: ${l.clipped.join('; ')}`);
  if (l.under) fails.push(`slide ${k}: content overlaps the footer; cut content or use class "dense"`);
  if (l.small.length) warn.push(`slide ${k}: text under 13 px: ${l.small.join('; ')}`);
  await page.screenshot({ path: path.join(out, `slide-${String(k).padStart(2, '0')}.png`) });
}
console.log(`${of} slides checked`);
if (errors.length) fails.push('page errors: ' + [...new Set(errors)].slice(0, 5).join(' | '));
await page.emulateMediaType('print');
const pages = await page.evaluate(() => document.querySelectorAll('#stage > .slide').length);
await page.pdf({ path: path.join(out, 'deck.pdf'), width: '1920px', height: '1080px', printBackground: true });
console.log(`PDF: ${pages} pages`);
await page.close();
for (const [name, w, h, dpr, mobile] of [['ipad-landscape', 1180, 760, 2, true], ['ipad-portrait', 820, 1106, 2, true], ['android-tab-landscape', 1280, 712, 2, true], ['phone-landscape', 844, 340, 3, true], ['laptop-1366', 1366, 768, 1, false]]) {
  const p = await browser.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, isLandscape: w > h });
  await p.goto(url + '?still#2', { waitUntil: 'load' }); await sleep(900);
  const r = await p.evaluate(() => { const b = document.getElementById('stage').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, innerWidth]; });
  if (!(r[0] >= -1 && r[1] >= -1 && r[2] <= w + 1 && r[3] <= h + 1 && Math.abs((r[2] - r[0]) / (r[3] - r[1]) - 16 / 9) < .01 && Math.abs(r[4] - w) < 2)) fails.push(`${name} (${w}x${h}): stage ${r.slice(0, 4).map(Math.round)}, window reported ${r[4]}`);
  if (name === 'ipad-portrait') await p.screenshot({ path: path.join(out, 'device-ipad-portrait.png') });
  await p.close();
}
console.log('devices: checked 5 screen sizes');
await browser.close();
warn.forEach(w => console.log('WARN', w)); fails.forEach(f => console.log('FAIL', f));
console.log(fails.length ? `\n${fails.length} check(s) failed. Screenshots: ${out}` : `\nAll checks passed. Now look at the screenshots in ${out}`);
process.exit(fails.length ? 1 : 0);
