import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const works = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: 'ignore' }); return !r.error && r.status === 0; };

export function findFfmpeg() {
  const list = [process.env.FFMPEG, 'ffmpeg'];
  const tools = join(process.env.LOCALAPPDATA || '', 'hermes', 'tools');
  if (existsSync(tools)) for (const d of readdirSync(tools)) if (d.startsWith('ffmpeg')) list.push(join(tools, d, 'bin', 'ffmpeg.exe'));
  return list.find(f => f && works(f, ['-version']));
}

export function findPython() {
  return [process.env.PYTHON, 'python', 'python3'].find(p => p && works(p, ['-c', 'import numpy, scipy']));
}

export async function launch() {
  const { chromium } = await import('playwright-core');
  const opts = { headless: true, args: ['--allow-file-access-from-files'] };
  if (process.env.CHROME) return chromium.launch({ ...opts, executablePath: process.env.CHROME });
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ ...opts, channel }); } catch {}
  }
  throw new Error('Chrome or Edge not found. Set CHROME to the browser executable.');
}
