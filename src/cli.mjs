#!/usr/bin/env node
// Usage: codescape <scene|all> [--time day|sunrise|sunset] [--seed N] [--out dir]
import fs from 'fs'; import path from 'path';
import { renderLandscape, SCENES } from './index.mjs';
const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const scene = a[0];
if (!scene || scene === '--help') { console.log('codescape <scene|all|list> [--time day|sunrise|sunset] [--seed N] [--out dir]'); process.exit(0); }
if (scene === 'list') { console.log(SCENES.join('\n')); process.exit(0); }
const time = opt('--time') || 'day', seed = +(opt('--seed') || 0), out = opt('--out') || '.';
fs.mkdirSync(out, { recursive: true });
for (const s of scene === 'all' ? SCENES : [scene]) { const f = path.join(out, `${s}-${time}-${seed}.svg`); fs.writeFileSync(f, renderLandscape(s, { time, seed })); console.log(f); }
