#!/usr/bin/env node
// Usage: node capture.mjs <shots.json> <outDir>
// { "base": "http://localhost:4000", "width": 430, "height": 900, "locale": "ms-MY",
//   "storage": {"theme": "light"}, "login": {"url": "/api/login", "data": {...}}, "css": "",
//   "shots": [{ "name": "home", "url": "/", "steps": [["click","text=Start"],["fill","#q","..."],["wait",800]], "at": "h2", "h": 690 }] }
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './env.mjs';

const [file, out] = process.argv.slice(2);
if (!file || !out) { console.error('usage: capture.mjs <shots.json> <outDir>'); process.exit(1); }
const c = JSON.parse(readFileSync(file, 'utf8')); mkdirSync(out, { recursive: true });
const width = c.width || 430, height = c.height || 900;
const b = await launch();
const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 3, isMobile: width < 700, hasTouch: width < 700, locale: c.locale || 'ms-MY' });
await ctx.addInitScript(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, c.storage || {});
if (c.login) { const r = await ctx.request.post(c.base + c.login.url, { data: c.login.data }); if (!r.ok()) { console.error('login failed: ' + r.status()); process.exit(1); } }
const p = await ctx.newPage(); let failed = 0;
for (const s of c.shots) {
  try {
    await p.goto(new URL(s.url, c.base).href, { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '::-webkit-scrollbar{display:none}*{animation:none!important;transition:none!important;caret-color:transparent!important}' + (c.css || '') });
    await p.waitForTimeout(600);
    for (const [act, a, v] of s.steps || []) {
      if (act === 'click') await p.locator(a).first().click();
      else if (act === 'fill') await p.locator(a).first().fill(v);
      else if (act === 'wait') await p.waitForTimeout(a);
      else throw new Error('unknown step ' + act);
    }
    const y = s.at ? Math.max(0, await p.locator(s.at).first().evaluate(e => e.getBoundingClientRect().top + scrollY) - (s.pad ?? 14)) : 0;
    await p.screenshot({ path: join(out, s.name + '.png'), fullPage: true, clip: { x: 0, y, width, height: s.h || height } });
    console.log('ok ' + s.name);
  } catch (e) { failed++; console.log(`FAILED ${s.name}: ${e.message.split('\n')[0]}`); }
}
await b.close(); process.exit(failed ? 1 : 0);
