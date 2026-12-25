#!/usr/bin/env node
// Usage: node video.mjs doctor | new <dir> | sheet <dir> [t...] | frame <dir> <t> | music <dir> | render <dir>
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { cpus } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findFfmpeg, findPython, launch } from './env.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const [cmd, dirArg, ...rest] = process.argv.slice(2);
const die = m => { console.error('ERROR: ' + m); process.exit(1); };
const W = 1080, H = 1920;

if (cmd === 'doctor') {
  let ok = true;
  const say = (n, v, fix) => { console.log(`${v ? 'ok     ' : 'MISSING'} ${n}${v ? '' : ' -> ' + fix}`); if (!v) ok = false; };
  say('ffmpeg', findFfmpeg(), 'install ffmpeg or set FFMPEG');
  say('python + numpy + scipy', findPython(), 'python -m pip install numpy scipy, or set PYTHON');
  let why = ''; try { await (await launch()).close(); } catch (e) { why = e.message.split('\n')[0]; }
  say('chrome', !why, `${why} (run npm install in ${HERE})`);
  process.exit(ok ? 0 : 1);
}

if (!dirArg) die('usage: doctor | new <dir> | sheet <dir> [t...] | frame <dir> <t> | music <dir> | render <dir>');
const DIR = resolve(dirArg);

if (cmd === 'new') {
  if (existsSync(join(DIR, 'index.html'))) die(`${DIR} already has a video`);
  mkdirSync(DIR, { recursive: true });
  cpSync(join(HERE, '..', 'assets', 'template'), DIR, { recursive: true });
  console.log('created ' + DIR);
  process.exit(0);
}

const cfg = JSON.parse(readFileSync(join(DIR, 'video.json'), 'utf8'));
if (!/^[\w.-]+$/.test(cfg.name)) die('video.json "name" may use only letters, digits, dot, dash and underscore');
if (!(cfg.duration > 0)) die('video.json "duration" must be a positive number of seconds');
const D = cfg.duration, FPS = cfg.fps || 60;
const out = join(DIR, 'out'); mkdirSync(out, { recursive: true });
const FF = findFfmpeg() || die('ffmpeg not found, run doctor');
const ff = (args, opt = {}) => {
  const r = spawnSync(FF, ['-hide_banner', '-y', ...args], { cwd: out, encoding: 'utf8', maxBuffer: 1 << 26, ...opt });
  if (r.status !== 0) die('ffmpeg: ' + (r.stderr || r.error).toString().slice(-1500));
  return r.stderr;
};

async function openPage(browser) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('requestfailed', r => errors.push('failed to load ' + r.url()));
  await p.goto(pathToFileURL(join(DIR, 'index.html')).href, { waitUntil: 'networkidle' });
  await p.evaluate(() => window.ready).catch(e => errors.push(e.message));
  if (errors.length) { await browser.close(); die('page problems:\n  ' + errors.join('\n  ')); }
  return p;
}

// Text that leaves the frame, is covered or clipped, or does not fit its own box.
const layoutProblems = () => [...document.querySelectorAll('.c,.pill,[data-check]')].flatMap(e => {
  if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
  let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity;
  if (o < .95) return [];
  const g = document.createRange(); g.selectNodeContents(e);
  const r = g.getBoundingClientRect(), name = e.textContent.trim().slice(0, 40), bad = [];
  if (!r.width) return [];
  if (r.left < 24 || r.right > 1056 || r.top < 24 || r.bottom > 1896) bad.push(`outside the frame: "${name}"`);
  const seen = [.1, .3, .5, .7, .9].filter(f => { const h = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2); return h && (e.contains(h) || h.contains(e) && getComputedStyle(e).pointerEvents === 'none'); }).length;
  if (seen < 4) bad.push(`covered or clipped: "${name}"`);
  if (e.scrollWidth > e.clientWidth + 4) bad.push(`wider than its box: "${name}"`);
  return bad;
});

async function stills(times, prefix, label) {
  const b = await launch(), p = await openPage(b), found = new Map();
  for (const [i, t] of times.entries()) {
    await p.evaluate(t => window.render(t), t);
    for (const m of await p.evaluate(layoutProblems)) found.set(m, [...(found.get(m) || []), t]);
    if (label) await p.evaluate(t => {
      const d = document.getElementById('__t') || document.body.appendChild(Object.assign(document.createElement('div'), { id: '__t' }));
      d.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#000;color:#fff;font:700 56px sans-serif;padding:6px 18px';
      d.textContent = t + 's';
    }, t);
    await p.screenshot({ path: join(out, `${prefix}${String(i).padStart(2, '0')}.png`) });
  }
  await b.close();
  for (const [m, ts] of found) console.log(`CHECK ${m} at ${ts.join(', ')}s`);
  if (!found.size) console.log('layout check: all text is in the frame and uncovered');
}

function music() {
  const py = findPython() || die('python with numpy and scipy not found, run doctor');
  const r = spawnSync(py, [join(HERE, 'music.py'), join(DIR, 'video.json'), join(out, 'music.wav')], { encoding: 'utf8' });
  if (r.status !== 0) die('music: ' + r.stderr);
  console.log(r.stdout.trim());
}

if (cmd === 'sheet') {
  const n = 21;
  const times = rest.length ? rest.map(Number) : [...Array(n)].map((_, i) => +((i + .5) * D / n).toFixed(2));
  if (times.some(t => !(t >= 0 && t <= D))) die(`times must be from 0 to ${D}`);
  await stills(times, 's', true);
  ff(['-start_number', '0', '-i', 's%02d.png', '-frames:v', '1', '-vf', `trim=end_frame=${times.length},scale=300:-1,tile=7x${Math.ceil(times.length / 7)}:padding=6`, 'sheet.png']);
  for (let i = 0; i < 100; i++) rmSync(join(out, `s${String(i).padStart(2, '0')}.png`), { force: true });
  console.log(join(out, 'sheet.png'));
} else if (cmd === 'frame') {
  const t = Number(rest[0]); if (!(t >= 0 && t <= D)) die(`time must be from 0 to ${D}`);
  await stills([t], 'frame', false);
  console.log(join(out, 'frame00.png'));
} else if (cmd === 'music') {
  music();
} else if (cmd === 'render') {
  const t0 = Date.now(); music();
  const N = Math.round(D * FPS), workers = Math.max(1, Math.min(6, Math.floor(cpus().length / 2)));
  const b = await launch();
  await Promise.all([...Array(workers)].map(async (_, w) => {
    const p = await openPage(b), a = Math.floor(N * w / workers), z = Math.floor(N * (w + 1) / workers);
    const f = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `seg${w}.mp4`], { cwd: out, stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise(r => f.on('close', r));
    for (let i = a; i < z; i++) {
      await p.evaluate(t => window.render(t), i / FPS);
      if (!f.stdin.write(await p.screenshot({ type: 'jpeg', quality: 96 }))) await new Promise(r => f.stdin.once('drain', r));
    }
    f.stdin.end();
    if (await closed !== 0) die(`segment ${w} failed`);
  }));
  await b.close();
  writeFileSync(join(out, 'list.txt'), [...Array(workers)].map((_, w) => `file 'seg${w}.mp4'`).join('\n'));
  const full = `${cfg.name}.mp4`, share = `${cfg.name}-share.mp4`, limit = cfg.shareLimitMB || 10;
  ff(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-i', 'music.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-t', D, '-movflags', '+faststart', full]);
  const fullKbps = statSync(join(out, full)).size * 8 / 1000 / D;
  const kbps = Math.floor(Math.min(6000, fullKbps, limit * 8000 * .92 / D - 128));
  if (limit * 8000 * .92 / D < 628) die(`the video is too long for a ${limit} MB copy`);
  const two = ['-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-b:v', kbps + 'k', '-pix_fmt', 'yuv420p'];
  ff(['-i', full, ...two, '-pass', '1', '-an', '-f', 'null', '-']);
  ff(['-i', full, ...two, '-pass', '2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', share]);
  for (const n of [full, share]) {
    const log = ff(['-i', n, '-af', 'ebur128', '-f', 'null', '-']);
    const mb = statSync(join(out, n)).size / 1e6, I = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1], dur = log.match(/Duration: ([\d:.]+)/)?.[1];
    console.log(`${join(out, n)}  ${mb.toFixed(1)} MB  ${dur}  ${I} LUFS`);
    if (n === share && mb > limit) console.log(`CHECK the share copy is over ${limit} MB`);
  }
  for (let w = 0; w < workers; w++) rmSync(join(out, `seg${w}.mp4`), { force: true });
  for (const n of ['list.txt', 'ffmpeg2pass-0.log', 'ffmpeg2pass-0.log.mbtree']) rmSync(join(out, n), { force: true });
  console.log(`done in ${Math.round((Date.now() - t0) / 1000)}s`);
} else die('unknown command ' + cmd);
