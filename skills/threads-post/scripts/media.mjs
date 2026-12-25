#!/usr/bin/env node
// Prepare media for a post. Usage:
//   media.mjs new <dir>                      copy the starter carousel
//   media.mjs cards <file.html> <outDir>     each .p element -> 1.png, 2.png ... plus sheet.png and a layout check
//   media.mjs record <clip.json> <out.mp4>   silent phone recording of a real app (format below)
//   media.mjs shrink <in.mp4> [maxMB]        copy under the upload limit (default 9.5 MB)
//   media.mjs peek <video> <out.png>         12 frames in one picture, to see what a video shows
//
// clip.json: { "base": "http://localhost:4000", "url": "/", "width": 393, "height": 786, "locale": "ms-MY",
//   "storage": {"theme":"light"}, "login": {"url":"/api/login","data":{}}, "css": "",
//   "steps": [["hold",0.8],["scroll",400,1],["tap","text=Start"],["waitFor",".question"],["hold",1.5]] }   seconds and CSS px
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const die = m => { console.error('ERROR: ' + m); process.exit(1); };
const envFile = join(HERE, '..', '..', 'marketing-video', 'scripts', 'env.mjs');
if (!existsSync(envFile)) die('the marketing-video skill must be installed beside this one: ' + envFile);
const { findFfmpeg, launch } = await import(pathToFileURL(envFile).href);

const [cmd, a, b] = process.argv.slice(2);
if (!cmd || !a) die('usage: new <dir> | cards <html> <outDir> | record <json> <out.mp4> | shrink <in> [MB] | peek <video> <out.png>');
const FF = findFfmpeg() || die('ffmpeg not found, set FFMPEG');
const ff = (args, cwd) => { const r = spawnSync(FF, ['-hide_banner', '-y', ...args], { cwd, encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) die('ffmpeg: ' + r.stderr.slice(-1200)); return r.stderr; };
const seconds = f => { const r = spawnSync(FF, ['-hide_banner', '-i', f], { encoding: 'utf8' }); const m = r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/) || die('cannot read ' + f); return m[1] * 3600 + m[2] * 60 + +m[3]; };

if (cmd === 'new') {
  const out = join(resolve(a), 'cards.html');
  if (existsSync(out)) die(out + ' already exists');
  mkdirSync(resolve(a), { recursive: true }); cpSync(join(HERE, '..', 'assets', 'cards.html'), out); console.log(out);
} else if (cmd === 'cards') {
  if (!b) die('cards needs an output folder');
  const out = resolve(b); mkdirSync(out, { recursive: true });
  const br = await launch(), p = await br.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1.5 });
  const errors = []; p.on('requestfailed', r => errors.push(r.url()));
  await p.goto(pathToFileURL(resolve(a)).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  if (errors.length) { await br.close(); die('failed to load: ' + errors.join(', ')); }
  const cards = await p.$$('.p'); if (!cards.length) die('no .p elements in ' + a);
  let bad = 0;
  for (const [i, c] of cards.entries()) {
    await c.screenshot({ path: join(out, `${i + 1}.png`) });
    for (const m of await c.evaluate(card => {
      const C = card.getBoundingClientRect(), foot = card.querySelector('.ft')?.getBoundingClientRect(), res = [];
      for (const e of card.querySelectorAll('*')) {
        if (e.closest('svg,.ft') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), t = e.textContent.trim().slice(0, 40);
        if (r.left < C.left + 20 || r.right > C.right - 20 || r.top < C.top + 20 || r.bottom > C.bottom - 20) res.push(`leaves the card: "${t}"`);
        else if (foot && r.bottom > foot.top) res.push(`runs into the footer: "${t}"`);
        if (parseFloat(getComputedStyle(e).fontSize) < 24) res.push(`too small for a phone: "${t}"`);
      }
      return res;
    })) { bad++; console.log(`CHECK card ${i + 1} ${m}`); }
  }
  await br.close();
  const n = cards.length, cols = Math.min(n, 4);
  ff(['-start_number', '1', '-i', '%d.png', '-vf', `trim=end_frame=${n},scale=540:-1,tile=${cols}x${Math.ceil(n / cols)}:padding=10`, '-frames:v', '1', 'sheet.png'], out);
  console.log(`${n} cards in ${out}${bad ? '' : ', layout check passed'}`);
} else if (cmd === 'record') {
  if (!b) die('record needs an output file');
  const c = JSON.parse(readFileSync(a, 'utf8')), br = await launch();
  const ctx = await br.newContext({ viewport: { width: c.width || 393, height: c.height || 786 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: c.locale || 'ms-MY' });
  const css = '::-webkit-scrollbar{display:none}*{animation:none!important;transition:none!important;caret-color:transparent!important}' + (c.css || '');
  await ctx.addInitScript(([s, css]) => {
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    addEventListener('DOMContentLoaded', () => document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })));
  }, [c.storage || {}, css]);
  if (c.login) { const r = await ctx.request.post(c.base + c.login.url, { data: c.login.data }); if (!r.ok()) die('login failed: ' + r.status()); }
  const p = await ctx.newPage();
  await p.goto(new URL(c.url || '/', c.base).href, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  // The page clock moves one frame at a time, so app timers match the video.
  await p.clock.install(); 
  const f = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
    '-vf', 'scale=1080:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', resolve(b)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => f.on('close', r));
  const frames = async k => { for (let i = 0; i < k; i++) { await p.clock.runFor(i % 3 === 2 ? 34 : 33); if (!f.stdin.write(await p.screenshot({ type: 'jpeg', quality: 95 }))) await new Promise(r => f.stdin.once('drain', r)); } };
  const scroll = async (d, s) => {
    const k = Math.max(1, Math.round(s * 30));
    for (let i = 1; i <= k; i++) {
      const e = t => 1 - (1 - t) ** 3;
      await p.evaluate(y => { const m = [...document.querySelectorAll('main,[data-scroll]')].find(e => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) || document.scrollingElement; window.__y0 ??= m.scrollTop; m.scrollTop = window.__y0 + y; }, d * e(i / k));
      await frames(1);
    }
    await p.evaluate(() => { delete window.__y0; });
  };
  const H = c.height || 786;
  try {
    for (const [act, x, y] of c.steps) {
      if (act === 'hold') await frames(Math.round(x * 30));
      else if (act === 'scroll') await scroll(x, y || 1);
      else if (act === 'waitFor') { const l = p.locator(x).first(); let n = 0; while (!await l.isVisible()) { if (++n > 240) throw new Error('never appeared: ' + x); await frames(1); } }
      else if (act === 'tap') {
        const l = p.locator(x).first(); let r = await l.boundingBox({ timeout: 5000 });
        if (r.y < 60 || r.y + r.height > H - 40) { await scroll(r.y - H / 2, .8); r = await l.boundingBox(); }
        await p.evaluate(([x, y]) => document.body.appendChild(Object.assign(document.createElement('div'), { id: '__tap', style: `position:fixed;left:${x - 19}px;top:${y - 19}px;width:38px;height:38px;border-radius:50%;background:rgba(90,90,110,.38);border:2px solid rgba(255,255,255,.75);z-index:999999;pointer-events:none` })), [r.x + r.width / 2, r.y + r.height / 2]);
        await frames(5); await l.click({ timeout: 5000 }); await frames(3); await p.evaluate(() => document.getElementById('__tap')?.remove());
      } else throw new Error('unknown step ' + act);
    }
  } catch (e) { f.stdin.end(); await closed; await br.close(); rmSync(resolve(b), { force: true }); die(e.message.split('\n')[0]); }
  f.stdin.end(); if (await closed !== 0) die('ffmpeg failed'); await br.close();
  console.log(`${resolve(b)}  ${seconds(b).toFixed(1)}s  ${(statSync(b).size / 1e6).toFixed(1)} MB`);
} else if (cmd === 'shrink') {
  const mb = Number(b || 9.5), d = seconds(a), out = resolve(a).replace(/\.\w+$/, '') + '-threads.mp4';
  if (existsSync(out)) die(out + ' already exists');
  const k = Math.min(6000, Math.floor(mb * 8000 * .94 / d - 128)); if (!(k > 400)) die(`${d}s is too long for ${mb} MB`);
  const log = join(process.env.TEMP || '/tmp', 'shrink' + process.pid), v = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', k + 'k', '-r', '30', '-pix_fmt', 'yuv420p', '-passlogfile', log];
  ff(['-i', resolve(a), ...v, '-pass', '1', '-an', '-f', 'null', '-']); ff(['-i', resolve(a), ...v, '-pass', '2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
  for (const s of ['-0.log', '-0.log.mbtree']) rmSync(log + s, { force: true });
  console.log(`${out}  ${(statSync(out).size / 1e6).toFixed(1)} MB  ${k} kbps`);
} else if (cmd === 'peek') {
  if (!b) die('peek needs an output picture');
  ff(['-i', resolve(a), '-vf', `fps=12/${seconds(a)},scale=320:-1,tile=6x2:padding=6`, '-frames:v', '1', resolve(b)]); console.log(resolve(b));
} else die('unknown command ' + cmd);
