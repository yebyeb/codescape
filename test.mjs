import { renderLandscape, SCENES, TIMES_OF_DAY } from './src/index.mjs';
let n = 0;
for (const s of SCENES) for (const time of TIMES_OF_DAY) for (const seed of [0, 1]) {
  const a = renderLandscape(s, { time, seed }), b = renderLandscape(s, { time, seed });
  if (!a.startsWith('<svg') || !a.endsWith('</svg>')) throw new Error(`bad svg ${s} ${time}`);
  if (a !== b) throw new Error(`not deterministic ${s} ${time} ${seed}`);
  if (/NaN|undefined/.test(a)) throw new Error(`NaN/undefined in ${s} ${time} ${seed}`);
  n++;
}
console.log(`ok: ${SCENES.length} scenes, ${n} renders`);
{ const a = renderLandscape('lake', { seed: 0 }), b = renderLandscape('beach', { seed: 0 });
  const ids = s => new Set([...s.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const A = ids(a); for (const x of ids(b)) if (A.has(x)) throw new Error('id clash ' + x);
  for (const m of a.matchAll(/url\(#([^)]+)\)/g)) if (!A.has(m[1])) throw new Error('dangling ref ' + m[1]);
  console.log('ok: ids unique across scenes'); }
