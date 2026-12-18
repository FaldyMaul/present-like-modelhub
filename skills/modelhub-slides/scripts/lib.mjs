// Shared helpers for the skill's Node scripts: find the npm packages and a Chrome to drive.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

export function req(name) {
  const roots = [import.meta.url, path.join(process.cwd(), 'x.js')];
  if (process.env.MH_NODE_MODULES) roots.push(path.join(process.env.MH_NODE_MODULES, 'x.js'));
  for (const r of roots) { try { return createRequire(r)(name); } catch (e) {} }
  console.error(`Missing npm package "${name}". Run "npm install" in the repo root (or in your project), or set MH_NODE_MODULES to a node_modules folder that has it.`);
  process.exit(2);
}
export function chromePath() {
  const c = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  const hit = c.find(p => fs.existsSync(p));
  if (!hit) { console.error('Chrome not found. Set CHROME_PATH to a Chrome, Chromium or Edge executable.'); process.exit(2); }
  return hit;
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
