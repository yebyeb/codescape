/* Manzara çekirdeği: 28+ doğa sahnesi, tek kaynak. Node (premium.mjs → WebP) ve tarayıcı (oyun, çalışma anında SVG → canvas) aynı kodu kullanır. Dosya/ağ erişimi yok. */
const W = 375, H = 812, n = v => Math.round(v * 10) / 10;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const kar = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

function arac(tohum) { const defs = []; let say = 0; const id = () => 'a' + (say++).toString(36);
  let t0 = tohum; const R = () => { t0 = t0 + 0x6D2B79F5 | 0; let x = Math.imul(t0 ^ t0 >>> 15, 1 | t0); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const st = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const lin = (x1, y1, x2, y2, s) => { const i = id(); defs.push(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${st(s)}</linearGradient>`); return `url(#${i})`; };
  const rad = (cx, cy, r, s) => { const i = id(); defs.push(`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}">${st(s)}</radialGradient>`); return `url(#${i})`; };
  const blur = s => { const i = id(); defs.push(`<filter id="${i}" filterUnits="userSpaceOnUse" x="-100" y="-100" width="${W + 200}" height="${H + 200}"><feGaussianBlur stdDeviation="${s}"/></filter>`); return `filter="url(#${i})"`; };
  const kes = d => { const i = id(); defs.push(`<clipPath id="${i}"><path d="${d}"/></clipPath>`); return `clip-path="url(#${i})"`; };
  return { defs, R, lin, rad, blur, kes }; }
const P = pts => 'M' + pts.map(q => q.map(n).join(' ')).join(' L');

/* orta nokta kaydırma: a→b arası pürüzlü çizgi */
function kaydir(A, a, b, puruz, derin = 5) { let p = [a, b]; let s = puruz; for (let d = 0; d < derin; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, k = (A.R() - .5) * s * L / 60; q.push([(x0 + x1) / 2 + nx * k, (y0 + y1) / 2 + ny * k], p[i]); } p = q; s *= .55; } return p; }

/* premium dağ */
function dag(A, g, x, taban, h, w, T, karSiniri = .42) { const { R, lin, kes, blur } = A; const tepe = [x + (R() - .5) * w * .1, taban - h];
  const sol = kaydir(A, [x - w, taban], tepe, 26), sag = kaydir(A, tepe, [x + w, taban], 26);
  const sirt = kaydir(A, tepe, [x + w * (.1 + R() * .15), taban], 30);
  const sil = P([...sol, ...sag.slice(1)]) + 'Z', k = kes(sil);
  let o = `<path d="${sil}" fill="${lin(x - w, taban - h, x + w * .3, taban, [[0, T.isik], [1, T.orta]])}"/>`;
  /* gölge yüzü: sırtın sağı */
  o += `<g ${k}><path d="${P([...sirt, [x + w + 10, taban + 2], [x + w + 10, taban - h - 10], ...sag.slice().reverse().slice(0, 1)])}Z" fill="${lin(x, taban - h, x + w, taban, [[0, T.golge], [1, kar(T.golge, T.sis, .3)]])}"/>`;
  /* yarıklar: ışıklı yüzde sırttan sola inen kollar */
  for (let i = 0; i < 4; i++) { const t = .15 + i * .18 + R() * .06, j = Math.floor(t * (sirt.length - 1)), s0 = sirt[j], uc = [s0[0] - w * (.25 + R() * .3), s0[1] + h * (.2 + R() * .2)], kol = kaydir(A, s0, uc, 20, 4);
    o += `<path d="${P(kol)}" stroke="${kar(T.orta, T.golge, .5)}" stroke-width="${n(1.6 + R())}" fill="none" stroke-linecap="round" opacity=".7"/><path d="${P(kol.map(([a, b]) => [a - 1.4, b - 1]))}" stroke="${T.isik}" stroke-width="1" fill="none" opacity=".55"/>`; }
  /* kar: pürüzlü sınırın üstü */
  if (karSiniri > 0) { const ky = taban - h * (1 - karSiniri); const sinir = []; for (let xx = x - w, i = 0; xx <= x + w; xx += 5 + R() * 5, i++) sinir.push([xx, ky + (i % 2 ? 6 + R() * 12 : R() * 4) + Math.abs(xx - tepe[0]) * .05]); const kd = P([[x - w, taban - h - 20], [x + w, taban - h - 20], ...sinir.slice().reverse()]) + 'Z';
    o += `<g ${kes(kd)}><rect x="${x - w}" y="${taban - h - 20}" width="${2 * w}" height="${h}" fill="${lin(x - w, 0, x + w, 0, [[0, '#ffffff'], [.5, '#f4f8ff'], [1, '#dce8fa']])}"/><path d="${P([...sirt, [x + w + 10, taban], [x + w + 10, taban - h - 20]])}Z" fill="${T.karGolge}"/></g>`; }
  /* etek pusu + ışıklı sırt kenarı */
  o += `<rect x="${x - w}" y="${n(taban - h * .45)}" width="${2 * w}" height="${n(h * .45 + 2)}" fill="${lin(0, taban - h * .45, 0, taban, [[0, T.sis, 0], [1, T.sis, .55]])}"/></g>`;
  o += `<path d="${P(sol)}" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".55" stroke-linejoin="round"/>`;
  g.push(o); }

/* premium çam: katman başına geçiş, katman altında yumuşak gölge, sol kenarda ışık */
function cam(A, g, x, y, h, T) { const { lin, R } = A; let o = `<rect x="${n(x - h * .03)}" y="${n(y - h * .14)}" width="${n(h * .06)}" height="${n(h * .14)}" fill="${lin(x - h * .03, 0, x + h * .03, 0, [[0, T.gov[0]], [1, T.gov[1]]])}"/>`;
  const k = 4; for (let i = 0; i < k; i++) { const t = i / k, yy = y - h * .1 - t * h * .72, w = h * (.36 - t * .2), hh = h * .34;
    const d = `M${n(x)} ${n(yy - hh)} Q${n(x - w * .3)} ${n(yy - hh * .45)} ${n(x - w)} ${n(yy)} Q${n(x - w * .5)} ${n(yy + hh * .1)} ${n(x)} ${n(yy + hh * .06)} Q${n(x + w * .5)} ${n(yy + hh * .1)} ${n(x + w)} ${n(yy)} Q${n(x + w * .3)} ${n(yy - hh * .45)} ${n(x)} ${n(yy - hh)}Z`;
    o += `<ellipse cx="${n(x)}" cy="${n(yy + hh * .06)}" rx="${n(w * .9)}" ry="${n(hh * .12)}" fill="#000" opacity=".22"/>`;
    o += `<path d="${d}" fill="${lin(x - w, yy - hh, x + w, yy, [[0, T.ton[0]], [.5, T.ton[1]], [1, T.ton[2]]])}"/>`;
    o += `<path d="M${n(x)} ${n(yy - hh)} Q${n(x - w * .3)} ${n(yy - hh * .45)} ${n(x - w)} ${n(yy)}" stroke="${T.ton[3]}" stroke-width="1.2" fill="none" opacity=".8"/>`;
    if (T.kar) o += `<path d="M${n(x)} ${n(yy - hh)} Q${n(x - w * .2)} ${n(yy - hh * .55)} ${n(x - w * .62)} ${n(yy - hh * .28)} Q${n(x - w * .3)} ${n(yy - hh * .36)} ${n(x - w * .1)} ${n(yy - hh * .3)} Q${n(x + w * .15)} ${n(yy - hh * .4)} ${n(x + w * .5)} ${n(yy - hh * .32)} Q${n(x + w * .2)} ${n(yy - hh * .55)} ${n(x)} ${n(yy - hh)}Z" fill="${lin(x - w, 0, x + w, 0, [[0, '#ffffff'], [1, '#d4e2f6']])}"/>`; }
  g.push(o); }
function camSirasi(A, g, y, boy, ara, T, gen = 6) { const { R } = A; const xs = []; for (let x = -10; x < W + 10; x += ara * (.6 + R() * .8)) xs.push([x, y + (R() - .5) * gen, boy * (.6 + R() * .6)]); xs.sort((a, b) => a[1] - b[1]); for (const [x, yy, h] of xs) cam(A, g, x, yy, h, T); }
/* çayır tepesi: geçiş + üst kenar ışığı + doku */
function tepe(A, g, y, gen, T) { const { R, lin } = A; const f = R() * 6, yAt = x => y - gen * Math.sin(x / W * 3 + f) - gen * .35 * Math.sin(x / W * 7.3 + f * 2); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]);
  g.push(`<path d="${P(ust)} L${W + 10} ${H + 10} L-10 ${H + 10}Z" fill="${lin(0, y - gen, 0, y + 220, [[0, T[0]], [1, T[1]]])}"/><path d="${P(ust)}" stroke="${T[2]}" stroke-width="2" fill="none" opacity=".8"/>`);
  for (let i = 0; i < 60; i++) { const x = R() * W, yy = yAt(x) + 8 + R() * 200; g.push(`<path d="M${n(x)} ${n(yy)} q2 -6 1 -11 M${n(x + 3)} ${n(yy)} q-1 -5 2 -8" stroke="${R() < .5 ? T[2] : kar(T[1], '#000000', .15)}" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>`); }
  return yAt; }
function bulut(A, g, x, y, s, T = ['#ffffff', '#e4ecf8']) { if (HAVA) return; const { lin, blur, R } = A; let d = ''; const k = [[-1, .1, .5], [-.45, -.25, .7], [.2, -.4, .78], [.8, -.15, .6], [1.3, .1, .42]]; for (const [a, b, r] of k) d += `M${n(x + a * s - r * s)} ${n(y + b * s)} a${n(r * s)} ${n(r * s)} 0 1 0 ${n(2 * r * s)} 0 a${n(r * s)} ${n(r * s)} 0 1 0 ${n(-2 * r * s)} 0Z`;
  d += `M${n(x - 1.45 * s)} ${n(y + .12 * s)} Q${n(x - 1.6 * s)} ${n(y + .5 * s)} ${n(x - 1.1 * s)} ${n(y + .5 * s)} L${n(x + 1.5 * s)} ${n(y + .5 * s)} Q${n(x + 1.85 * s)} ${n(y + .45 * s)} ${n(x + 1.7 * s)} ${n(y + .1 * s)}Z`;
  g.push(`<path d="${d}" fill="${lin(0, y - s, 0, y + s * .5, [[0, T[0]], [1, T[1]]])}" ${blur(.6)}/>`); }


/* ---- premium ek biçimler ---- */
const LX = -.6, LY = -.8;
function yaprakAgac(A, g, x, y, h, T) { const { R, lin, rad } = A; let o = `<ellipse cx="${n(x + h * .05)}" cy="${n(y + 1)}" rx="${n(h * .16)}" ry="${n(h * .024)}" fill="${rad(x + h * .05, y + 1, h * .16, [[0, '#000000', .22], [1, '#000000', 0]])}"/>`;
  const tw = h * .06; o += `<path d="M${n(x - tw * 1.9)} ${n(y)} Q${n(x - tw * 1.05)} ${n(y - h * .02)} ${n(x - tw)} ${n(y - h * .06)} L${n(x + tw)} ${n(y - h * .06)} Q${n(x + tw * 1.05)} ${n(y - h * .02)} ${n(x + tw * 1.9)} ${n(y)}Z" fill="${T.gov[1]}"/><path d="M${n(x - tw)} ${n(y)} Q${n(x - tw * .5)} ${n(y - h * .3)} ${n(x - tw * .3)} ${n(y - h * .5)} L${n(x + tw * .3)} ${n(y - h * .5)} Q${n(x + tw * .5)} ${n(y - h * .3)} ${n(x + tw)} ${n(y)}Z" fill="${lin(x - tw, 0, x + tw, 0, [[0, T.gov[0]], [1, T.gov[1]]])}"/>`;
  const cx = x, cy = y - h * .68, rx = h * .36, ry = h * .3, kk = []; for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = Math.sqrt(R()); kk.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, h * (.08 + R() * .06)]); }
  kk.sort((p, q) => (q[0] * LX + q[1] * LY) - (p[0] * LX + p[1] * LY));
  for (const [kx, ky, kr] of kk) { const l = Math.max(0, Math.min(1, ((kx - cx) / rx * LX + (ky - cy) / ry * LY + 1) / 2)); const c = l < .4 ? T.ton[2] : l < .7 ? T.ton[1] : T.ton[0];
    o += `<circle cx="${n(kx)}" cy="${n(ky)}" r="${n(kr)}" fill="${lin(kx + LX * kr, ky + LY * kr, kx - LX * kr, ky - LY * kr, [[0, kar(c, '#ffffff', .18)], [1, kar(c, '#000000', .18)]])}"/>`; }
  for (let i = 0; i < 10; i++) { const a = Math.atan2(LY, LX) + (R() - .5) * 1.6, d = .7 + R() * .25; o += `<ellipse cx="${n(cx + Math.cos(a) * rx * d)}" cy="${n(cy + Math.sin(a) * ry * d)}" rx="${n(h * .03)}" ry="${n(h * .018)}" fill="${T.ton[3]}" opacity=".7"/>`; }
  g.push(o); }
function tasCiz(A, o, cx, y, ww, hh, T) { const { R, lin } = A; const k = 7, pts = [[cx - ww / 2, y]];
  for (let i = 1; i < k; i++) { const a = Math.PI + i / k * Math.PI, r = .8 + R() * .24; pts.push([cx + Math.cos(a) * ww / 2 * r, y + Math.sin(a) * hh * r]); }
  pts.push([cx + ww / 2, y]); let ti = 1; pts.forEach((p, i) => { if (p[1] < pts[ti][1]) ti = i; });
  const m = [cx + ww * (.06 + R() * .1), y - hh * (.3 + R() * .15)];
  o.push(`<path d="${P(pts)}Z" fill="${lin(cx - ww / 2, y - hh, cx + ww / 2, y, [[0, T[0]], [.55, T[1]], [1, T[2]]])}"/>`);
  o.push(`<path d="${P([pts[ti], m, [cx + ww * .12, y], ...pts.slice(ti + 1).reverse()])}Z" fill="${T[2]}" opacity=".45"/>`);
  o.push(`<path d="${P(pts.slice(0, ti + 1).map(([a, b]) => [a + 1.2, b + 1.2]))}" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".45" stroke-linejoin="round"/>`);
  o.push(`<path d="${P([m, [m[0] - ww * .15, m[1] + hh * .25]])}" stroke="${T[2]}" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>`); }
function kayaP(A, g, x, y, w, h, T = ['#c4ccd8', '#98a4b8', '#6a7890']) { const { R } = A; const o = [`<ellipse cx="${n(x + w * .1)}" cy="${n(y + 1)}" rx="${n(w * .8)}" ry="${n(h * .12)}" fill="#000" opacity=".18"/>`];
  const yon = R() < .5 ? -1 : 1; tasCiz(A, o, x, y, w, h, T); tasCiz(A, o, x + yon * w * .45, y + 2, w * .45, h * .42, T); tasCiz(A, o, x - yon * w * .5, y + 3, w * .16, h * .16, T); g.push(o.join('')); }
function kumulP(A, g, y, gen, T, lee = 0) { const { R, lin } = A; const f = R() * 6, yAt = x => y - gen * Math.sin(x / W * 2.6 + f) - gen * .3 * Math.sin(x / W * 6 + f); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]);
  g.push(`<path d="${P(ust)} L${W + 10} ${H + 10} L-10 ${H + 10}Z" fill="${lin(0, y - gen, 0, y + 260, [[0, T[0]], [1, T[1]]])}"/><path d="${P(ust)}" stroke="${T[2]}" stroke-width="2" fill="none" opacity=".9"/>`);
  if (lee) { const alt = ust.map(([x, yy]) => [x, yy + 6 + lee * (.5 + .5 * Math.sin(x / W * 5 + f))]); g.push(`<path d="${P([...ust, ...alt.reverse()])}Z" fill="${kar(T[1], '#000000', .25)}" opacity=".2"/>`); }
  for (let i = 0; i < 24; i++) { const off = 18 + Math.pow(R(), .9) * 240, L = 30 + R() * 70 + off * .25, x0 = R() * (W + 60) - 60, pts = []; for (let s = 0; s <= 10; s++) { const xx = x0 + s / 10 * L; pts.push([xx, yAt(xx) + off - Math.sin(s / 10 * Math.PI) * (3 + L * .03) + Math.sin(xx * .06 + i) * 1.5]); } const sw = .8 + off / 160;
    g.push(`<path d="${P(pts)}" stroke="${T[2]}" stroke-width="${n(sw)}" fill="none" opacity=".55" stroke-linecap="round"/><path d="${P(pts.map(([a, b]) => [a, b + sw + 1]))}" stroke="${kar(T[1], '#000000', .18)}" stroke-width="${n(sw * .8)}" fill="none" opacity=".25" stroke-linecap="round"/>`); }
  return yAt; }
function cali(A, g, x, y, s, T = ['#9aa858', '#6a7a34', '#4a5424']) { const { R, lin } = A; let o = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(s * .9)}" ry="${n(s * .12)}" fill="#000" opacity=".16"/>`;
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .26 + (R() - .5) * .2, L = s * (.6 + R() * .5); o += `<path d="M${n(x)} ${n(y)} Q${n(x + Math.cos(a) * L * .5)} ${n(y + Math.sin(a) * L * .6)} ${n(x + Math.cos(a) * L)} ${n(y + Math.sin(a) * L)}" stroke="${T[2]}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`; }
  for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2, d = s * (.3 + R() * .6), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * .8, r = s * (.12 + R() * .1); o += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${lin(cx - r, cy - r, cx + r, cy + r, [[0, T[0]], [1, T[1]]])}"/>`; }
  g.push(o); }
function kopuk(g, yAt, x0 = -10, x1 = W + 10) { const a = [], b = []; for (let x = x0; x <= x1; x += 5) { a.push([x, yAt(x) - 2 + Math.sin(x * .09) * 1.5]); b.push([x, yAt(x) - 9 + Math.sin(x * .05 + 1) * 3]); }
  g.push(`<path d="${P(b)}" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/><path d="${P(a)}" stroke="#ffffff" stroke-width="3.2" fill="none" opacity=".85" stroke-linecap="round"/>`); }
function butteP(A, g, x, y, w, h, T) { const { R, lin, kes } = A; const pts = [[x - w * .62, y]]; for (let i = 0; i <= 3; i++) pts.push([x - w * (.62 - i * .05) + (R() - .5) * 4, y - h * (.12 + i * .1)]);
  pts.push([x - w * .44, y - h * .52], [x - w * .46, y - h * .9], [x - w * .4, y - h]); for (let i = 1; i < 9; i++) pts.push([x - w * .4 + w * .8 * i / 9, y - h - (R() < .3 ? R() * 6 : 0)]);
  pts.push([x + w * .4, y - h], [x + w * .44, y - h * .88], [x + w * .42, y - h * .5]); for (let i = 3; i >= 0; i--) pts.push([x + w * (.62 - i * .05) + (R() - .5) * 4, y - h * (.12 + i * .1)]); pts.push([x + w * .62, y]);
  const d = P(pts) + 'Z'; let o = `<path d="${d}" fill="${lin(x - w, 0, x + w, 0, [[0, T[0]], [.5, T[1]], [1, T[2]]])}"/><g ${kes(d)}><rect x="${n(x + w * .08)}" y="${n(y - h - 10)}" width="${n(w)}" height="${n(h + 10)}" fill="${T[2]}" opacity=".55"/>`;
  for (let i = 0; i < 7; i++) { const yy = y - h * (.15 + i * .12); o += `<path d="M${n(x - w)} ${n(yy)} Q${n(x)} ${n(yy - 3)} ${n(x + w)} ${n(yy + 2)}" stroke="${kar(T[1], '#000000', .22)}" stroke-width="${n(1.5 + R() * 2.5)}" fill="none" opacity=".45"/>`; }
  o += `<rect x="${n(x - w)}" y="${n(y - h - 3)}" width="${n(w * 2)}" height="6" fill="${kar(T[0], '#ffffff', .3)}"/><rect y="${n(y - h * .35)}" x="${n(x - w)}" width="${n(w * 2)}" height="${n(h * .35)}" fill="${lin(0, y - h * .35, 0, y, [[0, T[3] || '#ffd0a0', 0], [1, T[3] || '#ffd0a0', .45]])}"/></g>`;
  o += `<path d="${P(pts.slice(0, 8))}" stroke="${kar(T[0], '#ffffff', .4)}" stroke-width="1.4" fill="none" opacity=".8"/>`; g.push(o); }
function palmiyeP(A, g, x, y, h, yon = 1, T = { ton: ['#6ae07a', '#34b058', '#1e7a3e'], gov: ['#d8a868', '#8a5a2a'] }) { const { lin } = A; const tx = x + yon * h * .28, ty = y - h; let o = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(h * .14)}" ry="${n(h * .03)}" fill="#000" opacity=".2"/>`;
  for (let i = 0; i < 9; i++) { const t0 = i / 9, t1 = (i + 1) / 9, x0 = x + (tx - x) * t0 * t0, y0 = y + (ty - y) * t0, x1 = x + (tx - x) * t1 * t1, y1 = y + (ty - y) * t1, w = h * .045 * (1 - t0 * .35); o += `<path d="M${n(x0 - w)} ${n(y0)} L${n(x1 - w * .92)} ${n(y1 + 1)} L${n(x1 + w * .92)} ${n(y1 + 1)} L${n(x0 + w)} ${n(y0)}Z" fill="${lin(x0 - w, 0, x0 + w, 0, [[0, T.gov[0]], [1, T.gov[1]]])}"/><path d="M${n(x1 - w * .92)} ${n(y1 + 1)} L${n(x1 + w * .92)} ${n(y1 + 1)}" stroke="${T.gov[1]}" stroke-width="1.2"/>`; }
  for (let i = 0; i < 7; i++) { const a = -Math.PI * .98 + i * Math.PI / 6.2, L = h * (.4 + (i % 2) * .06), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .4 + L * .34, mx = tx + Math.cos(a) * L * .5, my = ty + Math.sin(a) * L * .5 - L * .1;
    o += `<path d="M${n(tx)} ${n(ty)} Q${n(mx)} ${n(my - L * .08)} ${n(ex)} ${n(ey)} Q${n(mx)} ${n(my + L * .14)} ${n(tx)} ${n(ty + 4)}Z" fill="${lin(tx, ty, ex, ey, [[0, T.ton[1]], [.6, T.ton[0]], [1, T.ton[2]]])}"/><path d="M${n(tx)} ${n(ty + 2)} Q${n(mx)} ${n(my + 2)} ${n(ex)} ${n(ey)}" stroke="${T.ton[2]}" stroke-width="1.1" fill="none" opacity=".7"/>`; }
  o += `<circle cx="${n(tx - 4)}" cy="${n(ty + 6)}" r="4.5" fill="${lin(tx - 8, 0, tx, 0, [[0, '#a87a3a'], [1, '#5a3a1a']])}"/><circle cx="${n(tx + 4)}" cy="${n(ty + 8)}" r="4.5" fill="${lin(tx, 0, tx + 8, 0, [[0, '#a87a3a'], [1, '#5a3a1a']])}"/>`; g.push(o); }
function su(A, g, y, T, isikX) { const { lin, R } = A; g.push(`<rect y="${y}" width="${W}" height="${H - y}" fill="${lin(0, y, 0, H, [[0, T[0]], [1, T[1]]])}"/><rect y="${y}" width="${W}" height="2.5" fill="#ffffff" opacity=".6"/>`);
  for (let i = 0; i < 46; i++) { const yy = y + 6 + Math.pow(R(), 1.6) * (H - y - 10), w = 10 + (yy - y) / (H - y) * 50, x = isikX != null && R() < .5 ? isikX + (R() - .5) * 60 : R() * W; g.push(`<rect x="${n(x - w / 2)}" y="${n(yy)}" width="${n(w)}" height="${n(1 + (yy - y) / H * 2)}" rx="1" fill="#ffffff" opacity="${n(.2 + R() * .35)}"/>`); } }
function cicekler(A, g, y0, y1, k, renk = ['#ffffff', '#ffe066', '#ff7aa0', '#b48aff']) { const { R } = A; for (let i = 0; i < k; i++) { const x = R() * W, y = y0 + R() * (y1 - y0), r = 1.6 + (y - y0) / (y1 - y0) * 1.6, c = renk[i % renk.length]; g.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/><circle cx="${n(x - r * .3)}" cy="${n(y - r * .3)}" r="${n(r * .35)}" fill="#fff" opacity=".8"/>`); } }
let SAAT_AN = '';
function gok(A, g, st) { if (SAAT_AN === 'gece') st = [[0, '#1e2c8a'], [.55, '#3a52b8'], [1, '#6a7ed0']]; if (SAAT_AN === 'safak') st = [[0, '#7a9ae0'], [.45, '#e8b8d8'], [.8, '#ffc8b0'], [1, '#ffe4b8']]; if (SAAT_AN === 'aksam') st = [[0, '#4a62c0'], [.45, '#d89ab4'], [.8, '#ffb48a'], [1, '#ffd890']]; g.push(`<rect width="${W}" height="${H}" fill="${A.lin(0, 0, 0, 380, st)}"/>`); if (SAAT_AN === 'gece') { let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 110; i++) g.push(`<circle cx="${n(r() * W)}" cy="${n(r() * 280)}" r="${n(.4 + r() * 1.1)}" fill="#ffffff" opacity="${n(.4 + r() * .6)}"/>`); } if (HAVA) hava(A, g); }
function gunes(A, g, x, y, r, c = '#fffbe8') { const { rad } = A; if (SAAT_AN === 'gece') return ay(A, g, x, y, Math.min(r, 20) * 1.1); if (HAVA) return; g.push(`<circle cx="${x}" cy="${y}" r="${r * 6}" fill="${rad(x, y, r * 6, [[0, c, .6], [1, c, 0]])}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffef6"/>`); }
function ay(A, g, x, y, r) { const { rad } = A; g.push(`<circle cx="${x}" cy="${y}" r="${r * 5}" fill="${rad(x, y, r * 5, [[0, '#dfe8ff', .35], [1, '#dfe8ff', 0]])}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${rad(x - r * .3, y - r * .3, r * 1.3, [[0, '#ffffff'], [1, '#e4e6ee']])}"/><circle cx="${n(x - r * .3)}" cy="${n(y - r * .1)}" r="${n(r * .22)}" fill="#d4d6e0" opacity=".7"/><circle cx="${n(x + r * .3)}" cy="${n(y + r * .35)}" r="${n(r * .15)}" fill="#d4d6e0" opacity=".6"/>`); }
function yildiz(A, g, k, y1 = 300) { const { R } = A; for (let i = 0; i < k; i++) g.push(`<circle cx="${n(R() * W)}" cy="${n(R() * y1)}" r="${n(.4 + R() * 1.1)}" fill="#fff" opacity="${n(.4 + R() * .6)}"/>`); }
function serit(A, g) { const { blur } = A; for (const [c, y, w, op] of [['#5affc8', 110, 34, .5], ['#b47aff', 160, 24, .4], ['#7affe0', 70, 16, .4]]) g.push(`<path d="M-40 ${y} C60 ${y - 50} 140 ${y + 30} 200 ${y - 10} S330 ${y - 60} 420 ${y - 20}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round" ${blur(w * .35)}/>`); }
const CAM_Y = { ton: ['#2a8a5a', '#1e6e46', '#124a30', '#7ad89a'], gov: ['#5a3a2a', '#3a2418'] }, CAM_U = { ton: ['#3a9a8a', '#2e8070', '#1e5a52', '#8ad8c0'], gov: ['#5a3a2a', '#3a2418'] };
const CAM_K = { ton: ['#2e8a80', '#226a66', '#164a4a', '#8ad8d0'], gov: ['#5a3a2a', '#3a2418'], kar: true };
const MAV = { T1: { isik: '#9ab0e0', orta: '#7088c4', golge: '#55679e', sis: '#cfe2f2', karGolge: '#bccdec' }, T2: { isik: '#7a98cc', orta: '#566fae', golge: '#3c4f88', sis: '#b4d0e6', karGolge: '#aabde4' } };
/* ---- HAVA: ortama ve saate göre gök, güneş, bulut (ürün sahibi: "hepsine aynı bulut aynı güneş aynı hava yapma") ----
   Sahne gok() çağırınca tarif uygulanır: güneş + bulut göğün hemen üstüne, dağların arkasına çizilir; sahnedeki gunes()/bulut() çağrıları o zaman susar. */
let HAVA = null;
function kumulus(A, g, x, y, s, T = ['#ffffff', '#dfe8f4', '#b4c4dc']) { const { R, lin, blur } = A; let d = ''; const top = [];
  for (let i = 0; i < 9; i++) { const t = i / 8, cx = x + (t - .5) * s * 3.2, h = Math.sin(t * Math.PI) * (.7 + R() * .5), r = s * (.35 + h * .45); top.push([cx, y - r * .6, r]); }
  for (let i = 0; i < 5; i++) { const t = .2 + R() * .6, cx = x + (t - .5) * s * 2.4; top.push([cx, y - s * (.7 + R() * .5), s * (.35 + R() * .25)]); }
  for (const [cx, cy, r] of top) d += `M${n(cx - r)} ${n(cy)} a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0 a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
  d += `M${n(x - s * 1.7)} ${n(y)} L${n(x + s * 1.7)} ${n(y)} L${n(x + s * 1.5)} ${n(y - s * .4)} L${n(x - s * 1.5)} ${n(y - s * .4)}Z`;
  g.push(`<path d="${d}" fill="${lin(0, y - s * 1.4, 0, y + 2, [[0, T[0]], [.6, T[1]], [1, T[2]]])}" ${blur(.5)}/><path d="M${n(x - s * 1.6)} ${n(y)} L${n(x + s * 1.6)} ${n(y)}" stroke="${T[2]}" stroke-width="${n(s * .12)}" opacity=".5" ${blur(1.2)}/>`); }
function sirrus(A, g, x, y, L) { const { R, blur } = A; let o = ''; for (let i = 0; i < 5; i++) { const yy = y + i * 5 + R() * 4, x0 = x + R() * 20, x1 = x0 + L * (.5 + R() * .5); o += `<path d="M${n(x0)} ${n(yy)} Q${n((x0 + x1) / 2)} ${n(yy - 6 - R() * 8)} ${n(x1)} ${n(yy - 2)}" stroke="#ffffff" stroke-width="${n(1.5 + R() * 2.5)}" fill="none" opacity="${n(.35 + R() * .3)}" stroke-linecap="round"/>`; } g.push(`<g ${blur(1.4)}>${o}</g>`); }
function katman(A, g, y, k, op = .55) { const { R, blur } = A; let o = ''; for (let i = 0; i < k; i++) { const yy = y + i * 14 + R() * 6, x0 = -40 + R() * 120, w = 220 + R() * 220; o += `<ellipse cx="${n(x0 + w / 2)}" cy="${n(yy)}" rx="${n(w / 2)}" ry="${n(4 + R() * 5)}" fill="#ffffff" opacity="${n(op * (.6 + R() * .4))}"/>`; } g.push(`<g ${blur(3)}>${o}</g>`); }
function mercek(A, g, x, y, w) { const { lin, blur } = A; let o = ''; for (let i = 0; i < 3; i++) { const ww = w * (1 - i * .22), yy = y - i * 7; o += `<path d="M${n(x - ww / 2)} ${n(yy)} Q${n(x)} ${n(yy - 12)} ${n(x + ww / 2)} ${n(yy)} Q${n(x)} ${n(yy + 5)} ${n(x - ww / 2)} ${n(yy)}Z" fill="${lin(0, yy - 12, 0, yy + 5, [[0, '#ffffff'], [1, '#d4dcec']])}" opacity="${n(.92 - i * .12)}"/>`; } g.push(`<g ${blur(.6)}>${o}</g>`); }
function hava(A, g) { const H2 = HAVA, saat = SAAT_AN, { rad, blur } = A; const alcak = saat === 'aksam' || saat === 'safak';
  const gx = alcak ? (H2.gx > 187 ? 300 : 75) : H2.gx, gy = alcak ? 230 + (H2.gy % 30) : H2.gy, gr = alcak ? H2.gr * 1.7 : H2.gr, gc = saat === 'aksam' ? '#ffb070' : saat === 'safak' ? '#ffc8a0' : (H2.renk || '#fffbe8');
  if (H2.gunes !== false) { g.push(`<circle cx="${gx}" cy="${gy}" r="${n(gr * (H2.pus ? 9 : 6))}" fill="${rad(gx, gy, gr * (H2.pus ? 9 : 6), [[0, gc, H2.pus ? .7 : .55], [1, gc, 0]])}"/>`);
    if (H2.isin) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI + .2 + (gx > 187 ? .3 : -.1); g.push(`<path d="M${gx} ${gy} L${n(gx + Math.cos(a) * 520 - 18)} ${n(gy + Math.sin(a) * 520)} L${n(gx + Math.cos(a) * 520 + 18)} ${n(gy + Math.sin(a) * 520)}Z" fill="${gc}" opacity=".09" ${blur(6)}/>`); }
    g.push(`<circle cx="${gx}" cy="${gy}" r="${n(gr)}" fill="${saat === 'aksam' ? '#fff0d0' : '#fffef6'}" ${H2.pus ? blur(1.5) : ''}/>`); }
  const R0 = A.R; const b = H2.bulut || 'yok';
  if (b === 'kumulus') { kumulus(A, g, 90, 150, 22); kumulus(A, g, 300, 200, 15); }
  if (b === 'kule') { kumulus(A, g, 70, 280, 34); kumulus(A, g, 260, 286, 28); kumulus(A, g, 360, 284, 18); }
  if (b === 'dagnik') for (const [x, y, s] of [[60, 120, 10], [150, 170, 7], [250, 110, 12], [330, 190, 8], [200, 230, 6]]) kumulus(A, g, x + (R0() - .5) * 20, y, s);
  if (b === 'sirrus') { sirrus(A, g, 20, 90, 180); sirrus(A, g, 180, 150, 200); }
  if (b === 'katman') katman(A, g, 190, 5, .5);
  if (b === 'mercek') { mercek(A, g, 110, 130, 150); mercek(A, g, 290, 170, 110); }
  if (b === 'sis') katman(A, g, 250, 6, .45);
  if (H2.pus) g.push(`<rect y="160" width="${W}" height="180" fill="${A.lin(0, 160, 0, 340, [[0, '#ffffff', 0], [1, H2.pusR || '#fff4e0', .55]])}"/>`); }
const HAVA_TARIF = {
  dag: { gx: 80, gy: 90, gr: 14, bulut: 'mercek' }, gol: { gx: 300, gy: 80, gr: 12, bulut: 'sirrus' }, orman: { gx: 70, gy: 110, gr: 14, bulut: 'dagnik', isin: true },
  sonbahar: { gx: 290, gy: 150, gr: 15, bulut: 'katman', pus: true, pusR: '#ffe0c0', renk: '#fff0c8' }, kis: { gx: 90, gy: 130, gr: 11, bulut: 'katman', pus: true, pusR: '#eef4fc' },
  col: { gx: 260, gy: 110, gr: 18, bulut: 'yok', pus: true, pusR: '#ffe8c0', renk: '#fff4d0' }, kanyon: { gx: 290, gy: 90, gr: 12, bulut: 'sirrus' }, kumsal: { gx: 290, gy: 90, gr: 15, bulut: 'kule' },
  tropik: { gx: 70, gy: 80, gr: 14, bulut: 'kumulus' }, savana: { gx: 190, gy: 250, gr: 34, bulut: 'katman', renk: '#fff0b0' }, lavanta: { gx: 270, gy: 190, gr: 16, bulut: 'sirrus', pus: true, pusR: '#ffe8f0' },
  kutup: { gx: 290, gy: 140, gr: 12, bulut: 'mercek' }, gecegolu: { gx: 110, gy: 230, gr: 16, bulut: 'sis', pus: true, pusR: '#ffe4dc' }, sakura: { gx: 290, gy: 110, gr: 13, bulut: 'dagnik' },
  selale: { gx: 80, gy: 80, gr: 13, bulut: 'kumulus', isin: true }, aycicegi: { gx: 300, gy: 90, gr: 15, bulut: 'kule' }, bambu: { gx: 290, gy: 100, gr: 13, bulut: 'yok', pus: true, pusR: '#eafcf0', isin: true },
  karst: { gx: 300, gy: 90, gr: 13, bulut: 'sis', pus: true, pusR: '#f0f8f4' }, teras: { gx: 80, gy: 100, gr: 13, bulut: 'dagnik' }, fiyort: { gx: 300, gy: 80, gr: 12, bulut: 'katman' },
  baobab: { gx: 190, gy: 270, gr: 30, bulut: 'sirrus', renk: '#fff0b0' }, sazlik: { gx: 290, gy: 110, gr: 13, bulut: 'kumulus' }, buzul: { gx: 300, gy: 90, gr: 13, bulut: 'mercek' },
  volkan2: { gx: 80, gy: 90, gr: 13, bulut: 'sirrus' }, kayalik: { gx: 90, gy: 100, gr: 13, bulut: 'kule' }, renkli: { gx: 290, gy: 100, gr: 14, bulut: 'sirrus' } };
/* kaya yüzü dokusu: düzenli çizgi yerine düzensiz çıkıntı, dikey yarık, gölge yüzü (ders §12: çizgili defter görünümü yasak) */
function kayaYuzu(A, x0, y0, x1, y1, koyu, acik, yog = 1, cik = 1) { const { R } = A; let o = '';
  for (let i = 0; i < 7 * yog; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), w = 5 + R() * 10, h = 40 + R() * 90; o += `<path d="M${n(x)} ${n(y)} Q${n(x + w * 1.4)} ${n(y + h * .4)} ${n(x + w * .6)} ${n(y + h)} Q${n(x - w * .4)} ${n(y + h * .5)} ${n(x)} ${n(y)}Z" fill="${koyu}" opacity="${n(.1 + R() * .12)}"/>`; }
  for (let i = 0; i < 6 * yog; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0) * .8, L = 20 + R() * 70, p = kaydir(A, [x, y], [x + (R() - .5) * 10, y + L], 10, 3); o += `<path d="${P(p)}" stroke="${koyu}" stroke-width="${n(1 + R() * 1.4)}" fill="none" opacity=".4" stroke-linecap="round"/><path d="${P(p.map(([a, b]) => [a + 1.3, b]))}" stroke="${acik}" stroke-width=".9" fill="none" opacity=".45"/>`; }
  for (let i = 0; i < 5 * yog * cik; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), L = 14 + R() * 40, p = kaydir(A, [x, y], [x + L, y + (R() - .5) * 8], 8, 3); o += `<path d="${P(p)}" stroke="${acik}" stroke-width="1.6" fill="none" opacity=".5" stroke-linecap="round"/><path d="${P(p.map(([a, b]) => [a, b + 2.2]))}" stroke="${koyu}" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round"/>`; }
  return o; }

const SAHNE = {
  dag: { tohum: 11, ciz(A, g) { const { lin, rad, R } = A;
    gok(A, g, [[0, '#2f7fe8'], [.45, '#7cc0f4'], [.8, '#cde9f8'], [1, '#eef6f4']]);
    bulut(A, g, 250, 90, 22); bulut(A, g, 90, 160, 14, ['#ffffff', '#e8eef8']);
    const T1 = { isik: '#9ab0e0', orta: '#7088c4', golge: '#55679e', sis: '#cfe2f2', karGolge: '#bccdec' };
    const T2 = { isik: '#7a98cc', orta: '#566fae', golge: '#3c4f88', sis: '#b4d0e6', karGolge: '#aabde4' };
    dag(A, g, 90, 300, 150, 150, T1, .26); dag(A, g, 290, 300, 190, 170, T1, .28);
    dag(A, g, 190, 316, 120, 150, T2, .22); dag(A, g, -10, 316, 100, 110, T2, .2); dag(A, g, 380, 316, 110, 110, T2, .2);
    g.push(`<rect y="280" width="${W}" height="60" fill="${lin(0, 280, 0, 340, [[0, '#e8f4f8', 0], [1, '#e8f4f8', .7]])}"/>`);
    const CU = { ton: ['#3a9a8a', '#2e8070', '#1e5a52', '#8ad8c0'], gov: ['#5a3a2a', '#3a2418'] }, CO = { ton: ['#2a8a5a', '#1e6e46', '#124a30', '#7ad89a'], gov: ['#5a3a2a', '#3a2418'] };
    camSirasi(A, g, 334, 34, 10, CU, 4);
    const y1 = tepe(A, g, 350, 8, ['#7ed46a', '#4ea84e', '#c8f4a0']);
    cam(A, g, 26, y1(26) + 8, 210, CO); cam(A, g, 70, y1(70) + 6, 130, CO); cam(A, g, 352, y1(352) + 8, 240, CO); cam(A, g, 306, y1(306) + 6, 140, CO);
    const y2 = tepe(A, g, 580, 12, ['#5cbc5a', '#3a9446', '#a8e88a']);
    kayaP(A, g, 30, y2(30) + 6, 60, 40); kayaP(A, g, 350, y2(350) + 6, 70, 46);
    const y3 = tepe(A, g, 770, 10, ['#46a84a', '#2a7a3a', '#90dc7a']);
    cam(A, g, 34, y3(34) + 10, 170, CO); cam(A, g, 344, y3(344) + 10, 180, CO);
    for (let i = 0; i < 30; i++) { const x = R() * W, y = 380 + R() * 420, c = ['#ffffff', '#ffe066', '#ff7aa0', '#b48aff'][i % 4]; g.push(`<circle cx="${n(x)}" cy="${n(y)}" r="2.2" fill="${c}"/><circle cx="${n(x - .6)}" cy="${n(y - .6)}" r=".8" fill="#fff" opacity=".8"/>`); } } },
  gol: { tohum: 21, ciz(A, g) { const { R } = A; gok(A, g, [[0, '#2a86ec'], [.5, '#86cbf4'], [1, '#e4f4f6']]); gunes(A, g, 300, 90, 14); bulut(A, g, 90, 110, 20);
    dag(A, g, 80, 290, 140, 150, MAV.T1, .26); dag(A, g, 280, 290, 170, 160, MAV.T1, .28); dag(A, g, 180, 304, 100, 140, MAV.T2, .2);
    camSirasi(A, g, 312, 30, 9, CAM_U, 3); su(A, g, 314, ['#5ab4e0', '#1e6ea8'], 300);
    const y2 = tepe(A, g, 600, 12, ['#6ccc62', '#3a9a48', '#b8f094']); cam(A, g, 24, y2(24) + 8, 220, CAM_Y); cam(A, g, 352, y2(352) + 8, 240, CAM_Y); cam(A, g, 70, y2(70) + 6, 130, CAM_Y);
    kayaP(A, g, 300, y2(300) + 10, 60, 34); const y3 = tepe(A, g, 780, 10, ['#4aac4c', '#2a7a3a', '#94e07a']); cicekler(A, g, 620, 800, 26); } },
  orman: { tohum: 5, ciz(A, g) { const { R } = A; gok(A, g, [[0, '#3aa4f0'], [.5, '#9ad8f4'], [1, '#e8f8e8']]); gunes(A, g, 80, 100, 14); bulut(A, g, 260, 80, 22);
    dag(A, g, 190, 300, 90, 190, { isik: '#a8c8e0', orta: '#86aed0', golge: '#6a90b8', sis: '#d4ecf0', karGolge: '#c4d8ec' }, 0);
    camSirasi(A, g, 318, 30, 9, CAM_U, 4); const y1 = tepe(A, g, 340, 8, ['#86da70', '#52ac52', '#d0f8a8']);
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] };
    yaprakAgac(A, g, 36, y1(36) + 8, 230, TY); yaprakAgac(A, g, 340, y1(340) + 8, 250, TY); yaprakAgac(A, g, 96, y1(96) + 6, 120, TY);
    const y2 = tepe(A, g, 590, 12, ['#62c25a', '#3a9446', '#b0ec8c']); kayaP(A, g, 50, y2(50) + 8, 70, 46); kayaP(A, g, 330, y2(330) + 8, 56, 36);
    const y3 = tepe(A, g, 780, 10, ['#46a84a', '#2a7a3a', '#90dc7a']); yaprakAgac(A, g, 20, y3(20) + 14, 170, TY); yaprakAgac(A, g, 360, y3(360) + 14, 180, TY); cicekler(A, g, 360, 800, 40); } },
  sonbahar: { tohum: 8, ciz(A, g) { gok(A, g, [[0, '#4a9cf0'], [.5, '#bcdcf0'], [1, '#ffe6c4']]); gunes(A, g, 290, 110, 14, '#fff0c8'); bulut(A, g, 90, 90, 20);
    dag(A, g, 190, 300, 100, 200, { isik: '#e0b4a0', orta: '#c4927e', golge: '#a07068', sis: '#f4dcc8', karGolge: '#e8d0c0' }, 0);
    const TG = { ton: ['#ffb040', '#f07a2a', '#c04a1e', '#ffe08a'], gov: ['#6a4430', '#3e2818'] }, TK = { ton: ['#ff7a4a', '#e0482a', '#a02a1e', '#ffc08a'], gov: ['#6a4430', '#3e2818'] };
    for (let i = 0; i < 9; i++) yaprakAgac(A, g, i * 46 - 10, 336, 50 + (i % 3) * 8, i % 2 ? TG : TK);
    const y1 = tepe(A, g, 346, 8, ['#d8b860', '#b08a3a', '#ffe4a0']); yaprakAgac(A, g, 36, y1(36) + 8, 230, TK); yaprakAgac(A, g, 342, y1(342) + 8, 250, TG); yaprakAgac(A, g, 98, y1(98) + 6, 120, TG);
    const y2 = tepe(A, g, 590, 12, ['#c8a04a', '#9a7432', '#f4d48a']); kayaP(A, g, 50, y2(50) + 8, 70, 46); const y3 = tepe(A, g, 780, 10, ['#b08a3a', '#7a5a26', '#e8c478']);
    yaprakAgac(A, g, 22, y3(22) + 14, 170, TK); yaprakAgac(A, g, 358, y3(358) + 14, 180, TG); cicekler(A, g, 360, 800, 40, ['#ff7a2a', '#ffc040', '#e84a2a', '#a8502a']); } },
  kis: { tohum: 17, ciz(A, g) { const { R } = A; gok(A, g, [[0, '#4a8ae0'], [.5, '#a8cef0'], [1, '#eef4fc']]); gunes(A, g, 80, 120, 12);
    dag(A, g, 90, 298, 160, 160, MAV.T1, .55); dag(A, g, 290, 298, 180, 170, MAV.T1, .6); dag(A, g, 190, 312, 110, 140, MAV.T2, .45);
    camSirasi(A, g, 320, 30, 9, CAM_K, 3); const y1 = tepe(A, g, 340, 8, ['#ffffff', '#dce8f8', '#ffffff']);
    cam(A, g, 26, y1(26) + 8, 220, CAM_K); cam(A, g, 352, y1(352) + 8, 240, CAM_K); cam(A, g, 70, y1(70) + 6, 130, CAM_K); cam(A, g, 306, y1(306) + 6, 140, CAM_K);
    const y2 = tepe(A, g, 590, 12, ['#f4f8ff', '#d0def4', '#ffffff']); kayaP(A, g, 50, y2(50) + 8, 70, 40, ['#d4dcec', '#a8b4cc', '#7a88a4']);
    const y3 = tepe(A, g, 780, 10, ['#e8f0fc', '#c4d4ee', '#ffffff']); cam(A, g, 34, y3(34) + 10, 170, CAM_K); cam(A, g, 344, y3(344) + 10, 180, CAM_K);
    for (let i = 0; i < 120; i++) g.push(`<circle cx="${n(R() * W)}" cy="${n(R() * H)}" r="${n(.8 + R() * 1.8)}" fill="#fff" opacity="${n(.5 + R() * .5)}"/>`); } },
  kumsal: { tohum: 41, ciz(A, g) { gok(A, g, [[0, '#2a90e8'], [.5, '#8ad0f4'], [1, '#e4f8f8']]); gunes(A, g, 280, 110, 15); bulut(A, g, 90, 100, 22); bulut(A, g, 230, 200, 12);
    su(A, g, 300, ['#3ad0e0', '#1a8ac0'], 280); const y1 = kumulP(A, g, 420, 10, ['#fff0c8', '#f4d8a0', '#ffffff']); kopuk(g, y1);
    palmiyeP(A, g, 30, y1(30) + 4, 290, 1); palmiyeP(A, g, 348, y1(348) + 4, 260, -1);
    const y2 = kumulP(A, g, 620, 14, ['#ffe4b0', '#eac88a', '#fff6dc']); kayaP(A, g, 60, y2(60) + 8, 80, 44, ['#d8c0a0', '#b09878', '#7a6448']); kayaP(A, g, 320, y2(320) + 8, 60, 34, ['#d8c0a0', '#b09878', '#7a6448']);
    kumulP(A, g, 790, 10, ['#f4d898', '#dcbc78', '#fff0c8']); } },
  denizalti: { tohum: 31, ciz(A, g) { const { R, lin, blur } = A; g.push(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, [[0, '#4ae4f4'], [.35, '#18b0e4'], [.75, '#0a74c4'], [1, '#08489a']])}"/>`);
    for (let i = 0; i < 7; i++) { const x = 30 + i * 56; g.push(`<path d="M${x} -10 L${x + 22} -10 L${x - 70} ${H} L${x - 120} ${H}Z" fill="${lin(x, 0, x - 70, H, [[0, '#ffffff', .22], [.7, '#ffffff', 0]])}" ${blur(3)}/>`); }
    const mercan = (x, y, s, c) => { let o = ''; const dal = (x0, y0, a, L, k) => { if (!k) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; o += `<path d="M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}" stroke="${lin(x0, y0, x1, y1, [[0, kar(c, '#000000', .25)], [1, kar(c, '#ffffff', .2)]])}" stroke-width="${n(L * .3)}" stroke-linecap="round"/>`; dal(x1, y1, a - .5 - R() * .2, L * .72, k - 1); dal(x1, y1, a + .45 + R() * .2, L * .7, k - 1); }; dal(x, y, -Math.PI / 2, s, 5); g.push(o); };
    const yosun = (x, y, L, c) => { let sl = [], sg = []; for (let i = 0; i <= 16; i++) { const t = i / 16, yy = y - t * L, xx = x + Math.sin(t * 7 + x) * 10 * t, w = 9 * (1 - t * .7); sl.push([xx - w, yy]); sg.push([xx + w, yy]); } g.push(`<path d="${P([...sl, ...sg.reverse()])}Z" fill="${lin(x - 10, 0, x + 10, 0, [[0, kar(c, '#ffffff', .2)], [1, kar(c, '#000000', .25)]])}"/>`); };
    const y1 = kumulP(A, g, 600, 14, ['#3a7ac4', '#24569a', '#7ab4e8']); kayaP(A, g, 40, y1(40) + 8, 110, 130, ['#6a9ad8', '#3e6aa8', '#24467a']); kayaP(A, g, 340, y1(340) + 8, 120, 150, ['#6a9ad8', '#3e6aa8', '#24467a']);
    const y2 = kumulP(A, g, 780, 10, ['#ffe0a0', '#e8c078', '#fff4d0']);
    yosun(14, y2(14) + 10, 340, '#3ed88a'); yosun(44, y2(44) + 10, 230, '#2ec070'); yosun(362, y2(362) + 10, 360, '#3ed88a'); yosun(330, y2(330) + 10, 250, '#2ec070');
    mercan(40, y2(40) + 6, 44, '#ff6a9a'); mercan(96, y2(96) + 6, 30, '#ffb03a'); mercan(336, y2(336) + 6, 48, '#ff7a5a'); mercan(282, y2(282) + 6, 28, '#c07aff');
    kayaP(A, g, 160, y2(160) + 8, 46, 24, ['#9aa8e0', '#6a7ab8', '#4a5a90']);
    for (let i = 0; i < 40; i++) { const x = R() * W, y = 80 + R() * 680, r = 2 + R() * 5; g.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#e8fcff" fill-opacity=".15" stroke="#e8fcff" stroke-width="1" opacity=".8"/><circle cx="${n(x - r * .35)}" cy="${n(y - r * .35)}" r="${n(r * .28)}" fill="#fff" opacity=".9"/>`); } } },
  kutup: { tohum: 73, ciz(A, g) { const { R, lin } = A; gok(A, g, [[0, '#3a8ae0'], [.5, '#a8d4f4'], [1, '#eaf6fc']]); gunes(A, g, 290, 120, 13); bulut(A, g, 90, 110, 20);
    dag(A, g, 90, 300, 150, 160, MAV.T1, .55); dag(A, g, 290, 300, 170, 170, MAV.T1, .6); dag(A, g, 190, 314, 100, 130, MAV.T2, .45);
    camSirasi(A, g, 322, 26, 9, CAM_K, 3);
    su(A, g, 324, ['#5ac8e0', '#1a6aa8'], 290);
    for (const [x, y, w] of [[90, 380, 60], [250, 420, 80], [150, 500, 100], [310, 560, 70], [60, 600, 90]]) { const h = w * .16; g.push(`<ellipse cx="${x + 3}" cy="${n(y + h * .6)}" rx="${n(w * .52)}" ry="${n(h * .5)}" fill="#0e4a7a" opacity=".25"/><path d="M${n(x - w / 2)} ${n(y)} Q${n(x - w * .3)} ${n(y - h)} ${n(x)} ${n(y - h * 1.1)} Q${n(x + w * .35)} ${n(y - h)} ${n(x + w / 2)} ${n(y)} Q${n(x)} ${n(y + h * .5)} ${n(x - w / 2)} ${n(y)}Z" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, '#ffffff'], [.6, '#e4f2fc'], [1, '#a8d0ec']])}"/><path d="M${n(x - w / 2)} ${n(y)} Q${n(x)} ${n(y + h * .5)} ${n(x + w / 2)} ${n(y)}" stroke="#7ac0e8" stroke-width="2" fill="none" opacity=".7"/>`); }
    const y2 = tepe(A, g, 640, 12, ['#ffffff', '#d4e4f6', '#ffffff']);
    cam(A, g, 26, y2(26) + 8, 240, CAM_K); cam(A, g, 352, y2(352) + 8, 260, CAM_K); kayaP(A, g, 300, y2(300) + 8, 50, 28, ['#d4dcec', '#a8b4cc', '#7a88a4']); tepe(A, g, 790, 8, ['#eef4fc', '#c8d8ee', '#ffffff']); } },
  gecegolu: { tohum: 13, ciz(A, g) { const { lin, blur } = A; gok(A, g, [[0, '#6aa0e0'], [.45, '#c4d4f0'], [.8, '#ffd8c8'], [1, '#ffe8d4']]); gunes(A, g, 110, 230, 16, '#fff0dc'); bulut(A, g, 270, 110, 20, ['#ffffff', '#f4e0ec']);
    const PM = { isik: '#d8c0dc', orta: '#b8a0cc', golge: '#9480b4', sis: '#f4e0e8', karGolge: '#e8dcf4' }; dag(A, g, 70, 300, 120, 140, PM, .3); dag(A, g, 300, 300, 140, 150, PM, .32);
    camSirasi(A, g, 318, 30, 9, CAM_U, 3);
    su(A, g, 322, ['#a8cce8', '#3a7ab8'], 110); g.push(`<rect y="314" width="${W}" height="40" fill="${lin(0, 314, 0, 354, [[0, '#ffffff', .55], [1, '#ffffff', 0]])}"/>`);
    const y2 = tepe(A, g, 650, 12, ['#7ad06a', '#3e9a48', '#c4f4a0']);
    cam(A, g, 26, y2(26) + 8, 250, CAM_Y); cam(A, g, 352, y2(352) + 8, 270, CAM_Y); cam(A, g, 72, y2(72) + 6, 140, CAM_Y); kayaP(A, g, 300, y2(300) + 8, 54, 30); cicekler(A, g, 670, 800, 26); } },
  sakura: { tohum: 101, ciz(A, g) { gok(A, g, [[0, '#4aa8f4'], [.5, '#bcdcf6'], [1, '#ffe8f0']]); gunes(A, g, 290, 110, 13); bulut(A, g, 90, 100, 20);
    dag(A, g, 190, 300, 120, 200, MAV.T1, .3);
    const TS = { ton: ['#ffd0e4', '#ff9ac4', '#e06a9c', '#ffffff'], gov: ['#6a4038', '#3e2420'] };
    for (let i = 0; i < 8; i++) yaprakAgac(A, g, 20 + i * 48, 334, 48 + (i % 3) * 8, TS);
    const y1 = tepe(A, g, 342, 8, ['#8ae07a', '#52b052', '#d0f8a8']); yaprakAgac(A, g, 34, y1(34) + 8, 240, TS); yaprakAgac(A, g, 344, y1(344) + 8, 260, TS);
    const y2 = tepe(A, g, 600, 12, ['#6ccc62', '#3a9a48', '#b8f094']); kayaP(A, g, 320, y2(320) + 8, 60, 34);
    tepe(A, g, 780, 10, ['#4aac4c', '#2a7a3a', '#94e07a']); for (let i = 0; i < 50; i++) { const x = A.R() * W, y = 100 + A.R() * 680; g.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="3" ry="1.8" fill="#ffc4dc" transform="rotate(${n(A.R() * 180)} ${n(x)} ${n(y)})"/>`); } } },
  col: { tohum: 29, ciz(A, g) { gok(A, g, [[0, '#3a8ae8'], [.45, '#9cd0f0'], [.8, '#ffe8c0'], [1, '#ffd8a0']]); gunes(A, g, 290, 120, 15, '#fff4d0');
    const UZ = ['#f8c8b0', '#eab0a0', '#d09890', '#ffe4d0'], BT = ['#ffb48a', '#e8845e', '#b85a40', '#ffd0a0'];
    for (const [x, w, h] of [[40, 40, 30], [150, 30, 22], [236, 46, 36], [340, 36, 26]]) butteP(A, g, x, 304, w, h, UZ);
    const y1 = kumulP(A, g, 310, 6, ['#ffdca0', '#f4bc78', '#fff2c8']);
    butteP(A, g, 84, y1(84) + 8, 64, 120, BT); butteP(A, g, 152, y1(152) + 6, 28, 56, BT); butteP(A, g, 300, y1(300) + 8, 70, 150, BT);
    const y2 = kumulP(A, g, 430, 22, ['#ffd08a', '#eca45a', '#fff0c0'], 26); kayaP(A, g, 66, y2(66) + 8, 66, 38, ['#f0a070', '#c87048', '#8a4430']); cali(A, g, 316, y2(316) + 6, 22);
    const y3 = kumulP(A, g, 620, 26, ['#ffc070', '#e0904a', '#ffe0a0'], 34); cali(A, g, 40, y3(40) + 6, 28); kayaP(A, g, 330, y3(330) + 10, 80, 46, ['#e89060', '#b86040', '#7a3a24']);
    kumulP(A, g, 790, 12, ['#f4b060', '#d08a3a', '#ffd890'], 14); } },
  kanyon: { tohum: 43, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#3a7ae0'], [.5, '#a8d4f4'], [.85, '#ffd8b0'], [1, '#ffc090']]); gunes(A, g, 270, 110, 14, '#fff4d8');
    for (const [x, w, h] of [[176, 26, 40], [210, 22, 30]]) butteP(A, g, x, 318, w, h, ['#ffc0a0', '#f0a080', '#c87a66', '#ffe0c8']);
    g.push(`<rect y="314" width="${W}" height="${H - 314}" fill="${lin(0, 314, 0, H, [[0, '#f4b07a'], [1, '#c8703e']])}"/>`);
    const VY = 318, SP = H + 20 - VY, ex = t => 190 + Math.sin(t * 4.2 + .6) * 40 * t, hw = t => 3 + t * t * 70 + t * 15, yt = t => VY + SP * Math.pow(t, 1.5), ty = y => Math.pow(Math.max(0, (y - VY) / SP), 1 / 1.5);
    const sol = [], sag = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = yt(t); sol.push([ex(t) - hw(t), y]); sag.push([ex(t) + hw(t), y]); }
    const nd = P([...sol, ...sag.slice().reverse()]) + 'Z';
    g.push(`<path d="${nd}" fill="${lin(0, VY, 0, H, [[0, '#a8e4ec'], [.3, '#4ab4c8'], [1, '#1a5e80']])}"/>`);
    let par = ''; for (let i = 0; i < 40; i++) { const t = .1 + R() * .9, y = yt(t), w = 4 + t * 30; par += `<rect x="${n(ex(t) + (R() - .5) * hw(t) * 1.4 - w / 2)}" y="${n(y)}" width="${n(w)}" height="${n(1 + t * 1.5)}" rx="1" fill="#ffffff" opacity="${n(.25 + R() * .35)}"/>`; } g.push(`<g ${kes(nd)}>${par}</g>`);
    g.push(`<path d="${P(sol)}" stroke="#ffe8c8" stroke-width="2" fill="none" opacity=".8"/><path d="${P(sag)}" stroke="#ffe8c8" stroke-width="2" fill="none" opacity=".8"/>`);
    const duvar = (yan, T) => { const ic = []; for (let y = 130, i = 0; y <= H + 10; y += 22, i++) { const t = ty(y), b = y < VY ? 70 + (198 - 70) * (y - 130) / (VY - 130) : Math.max(ex(t) - hw(t) - 24 - t * 10, 198 - (y - VY) * .9), x = (yan < 0 ? b : W - b + (y < VY ? 0 : 2 * (ex(t) - 190))) + yan * ((i % 2) * 7 + (R() - .5) * 6); ic.push([x, y]); }
      if (yan > 0) for (let i = 0; i < ic.length; i++) { const y = ic[i][1], t = ty(y); if (y >= VY) ic[i][0] = Math.min(ex(t) + hw(t) + 24 + t * 10, 182 + (y - VY) * .9) + (i % 2) * 7 + (R() - .5) * 6; }
      const kx = yan < 0 ? -10 : W + 10, d = P([[kx, H + 10], [kx, 136], [kx - yan * 30, 128], ...ic]) + 'Z'; let o = `<path d="${d}" fill="${lin(yan < 0 ? 0 : W, 130, yan < 0 ? 200 : W - 200, H, [[0, T[0]], [.5, T[1]], [1, T[2]]])}"/><g ${kes(d)}>`;
      o += kayaYuzu(A, yan < 0 ? -10 : W - 200, 140, yan < 0 ? 200 : W + 10, H, kar(T[2], '#000000', .25), kar(T[0], '#ffffff', .4), 3, 0);
      o += `</g>`; g.push(o); };
    duvar(-1, ['#d87048', '#b0502e', '#7a321e']); duvar(1, ['#ffb07a', '#f08a5a', '#c0603a']);
  } },
  tropik: { tohum: 37, ciz(A, g) { const { lin, kes } = A; gok(A, g, [[0, '#1ab0f8'], [.5, '#86dcfa'], [1, '#d8fcf4']]); gunes(A, g, 80, 90, 14); bulut(A, g, 260, 90, 24);
    const ust = []; for (let i = 0; i <= 160; i++) { const t = i / 160, x = 128 + t * 184, tep = Math.sin(t * Math.PI), y = 305 - tep * 54 * (1 - Math.abs(t - .42) * .4) - Math.abs(Math.sin(t * Math.PI * 11)) * 4 * Math.min(1, tep * 3); ust.push([x, y]); }
    const ada = P(ust) + 'Z'; g.push(`<path d="${ada}" fill="${lin(140, 250, 300, 312, [[0, '#6ad47a'], [.55, '#2e9a54'], [1, '#1a6a3e']])}"/><g ${kes(ada)}><path d="M236 240 Q214 284 244 318 L330 318 L330 240Z" fill="#0e4a2a" opacity=".28"/><rect x="120" y="284" width="200" height="22" fill="${lin(0, 290, 0, 312, [[0, '#1a6a3e', 0], [1, '#0e4a2a', .35]])}"/></g><path d="${P(ust.slice(4, 80))}" stroke="#b4f0a0" stroke-width="1.4" fill="none" opacity=".6"/>`);
    g.push(`<path d="M116 311 Q220 297 324 311Z" fill="${lin(0, 304, 0, 316, [[0, '#fff2cc'], [1, '#e8d098']])}"/>`);
        su(A, g, 310, ['#2adcd8', '#0e8ab8']); g.push(`<ellipse cx="220" cy="311" rx="104" ry="2.4" fill="#ffffff" opacity=".7"/>`);
    const y1 = kumulP(A, g, 440, 10, ['#fff0c8', '#f0d8a0', '#ffffff']); kopuk(g, y1);
    palmiyeP(A, g, 26, y1(26) + 4, 300, 1); palmiyeP(A, g, 300, y1(300) + 6, 180, -1); palmiyeP(A, g, 352, y1(352) + 4, 280, -1);
    const y2 = kumulP(A, g, 640, 14, ['#ffe4b0', '#e8c88a', '#fff6dc']); kayaP(A, g, 70, y2(70) + 8, 70, 40, ['#d8c0a0', '#b09878', '#7a6448']);
    kumulP(A, g, 790, 10, ['#f4d898', '#dcbc78', '#fff0c8']); } },
  savana: { tohum: 23, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#ff9a5a'], [.45, '#ffc87a'], [.8, '#ffe6a8'], [1, '#fff0c0']]); gunes(A, g, 190, 250, 34, '#fff0b0');
    dag(A, g, 120, 300, 40, 200, { isik: '#e8a878', orta: '#d08a60', golge: '#b07050', sis: '#ffd0a0', karGolge: '#fff' }, 0); dag(A, g, 320, 300, 30, 150, { isik: '#e8a878', orta: '#d08a60', golge: '#b07050', sis: '#ffd0a0', karGolge: '#fff' }, 0);
    const y1 = tepe(A, g, 320, 6, ['#e8c060', '#c89a3a', '#ffe090']);
    const akasya = (x, y, h) => { const G = ['#7a4e2e', '#4a2e18']; let o = `<ellipse cx="${x}" cy="${n(y)}" rx="${n(h * .4)}" ry="${n(h * .04)}" fill="#000" opacity=".18"/>`;
      o += `<path d="M${n(x - h * .035)} ${n(y)} Q${n(x - h * .02)} ${n(y - h * .25)} ${n(x - h * .012)} ${n(y - h * .45)} L${n(x + h * .012)} ${n(y - h * .45)} Q${n(x + h * .02)} ${n(y - h * .25)} ${n(x + h * .035)} ${n(y)}Z" fill="${lin(x - 6, 0, x + 6, 0, [[0, G[0]], [1, G[1]]])}"/>`;
      for (const [bx, by] of [[-.34, -.8], [-.14, -.86], [.08, -.85], [.3, -.79]]) o += `<path d="M${x} ${n(y - h * .42)} Q${n(x + bx * h * .2)} ${n(y - h * .7)} ${n(x + bx * h)} ${n(y + by * h)}" stroke="${G[1]}" stroke-width="${n(h * .034)}" fill="none" stroke-linecap="round"/>`;
      for (const [k, c0, c1, dy, sp] of [[24, '#6a9a32', '#3e6a20', 0, .5], [18, '#b4d860', '#7aa83a', -h * .03, .42]]) for (let i = 0; i < k; i++) { const a = R(), cx = x - h * sp + a * h * sp * 2 - (dy ? h * .02 : 0), cy = y - h * .84 + dy - Math.sin(a * Math.PI) * h * .05 + (R() - .5) * h * .03, r = h * (.05 + R() * .03); o += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 1.6)}" ry="${n(r * .6)}" fill="${lin(cx, cy - r, cx, cy + r, [[0, c0], [1, c1]])}"/>`; }
      g.push(o); };
    akasya(262, y1(262) + 3, 40); akasya(46, y1(46) + 6, 190); akasya(330, y1(330) + 6, 210); akasya(112, y1(112) + 4, 62);
    const y2 = tepe(A, g, 590, 12, ['#d8a848', '#a87a2e', '#f4d080']); kayaP(A, g, 60, y2(60) + 8, 76, 46, ['#c89070', '#9a6a4a', '#6a4430']); cali(A, g, 320, y2(320) + 6, 24, ['#b0a050', '#7a6a30', '#5a4a20']);
    tepe(A, g, 780, 10, ['#c08a3a', '#8a5e24', '#e8b860']); } },
  lavanta: { tohum: 71, ciz(A, g) { const { R, lin, kes } = A; gok(A, g, [[0, '#5a9af0'], [.5, '#c4c8f4'], [1, '#ffe8dc']]); gunes(A, g, 270, 190, 16, '#fff4dc'); bulut(A, g, 90, 110, 18);
    const LV = { isik: '#b4b0e4', orta: '#9a94d0', golge: '#7e78b8', sis: '#e4dcf4', karGolge: '#fff' }; dag(A, g, 110, 306, 70, 170, LV, 0); dag(A, g, 300, 306, 52, 150, LV, 0);
    g.push(`<rect y="270" width="${W}" height="40" fill="${lin(0, 270, 0, 310, [[0, '#f4ecf8', 0], [1, '#f4ecf8', .7]])}"/>`);
    const TY = { ton: ['#9ad870', '#5aac4a', '#2e7a36', '#e0ffb0'], gov: ['#7a5034', '#4a2e1c'] };
    const servi = (x, y, h) => g.push(`<ellipse cx="${n(x + 2)}" cy="${n(y)}" rx="${n(h * .14)}" ry="${n(h * .03)}" fill="#000" opacity=".18"/><path d="M${n(x)} ${n(y - h)} Q${n(x + h * .16)} ${n(y - h * .45)} ${n(x + h * .07)} ${n(y)} L${n(x - h * .07)} ${n(y)} Q${n(x - h * .16)} ${n(y - h * .45)} ${n(x)} ${n(y - h)}Z" fill="${lin(x - h * .15, 0, x + h * .15, 0, [[0, '#6aac5a'], [.5, '#3a7a3e'], [1, '#1e4a2a']])}"/>`);
    const tarla = (yTop, gen, f, VX, VY, ar, Z, C) => { const yAt = x => yTop - gen * Math.sin(x / W * 2.2 + f) - gen * .3 * Math.sin(x / W * 5 + f); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]);
      const d = P(ust) + ` L${W + 10} ${H + 10} L-10 ${H + 10}Z`; let o = `<path d="${d}" fill="${lin(0, yTop - gen, 0, yTop + 200, [[0, Z[0]], [1, Z[1]]])}"/><g ${kes(d)}>`; const sp = [];
      for (let k = 0, off = 3; yTop + off - gen * 2 < H + 20; k++) { const th = ar * .5 * (1 + k * .1), cz = (x, e) => yAt(x) + off + e + VX * (x - 190) * Math.min(1, k * .04), u = [], a2 = []; for (let x = -10; x <= W + 10; x += 6) { u.push([x, cz(x, 0)]); a2.push([x, cz(x, th)]); }
        o += `<path d="${P([...u, ...a2.reverse()])}Z" fill="${lin(0, yTop, 0, H, [[0, C[0]], [1, C[1]]])}"/>`; const s = Math.min(1, th / (ar * 1.6));
        for (let j = 0; j < 70; j++) { const x = R() * (W + 20) - 10; sp.push([x, cz(x, th * (.4 + R() * .6)), s * 1.6]); } off += th + ar * .28 * (1 + k * .1); }
      sp.sort((a, b) => a[1] - b[1]); for (const [x, y, s] of sp) o += `<path d="M${n(x)} ${n(y)} l${n((R() - .5) * 2 * s)} -${n(2 + s * ar * .2)}" stroke="${C[2 + Math.floor(R() * 3)]}" stroke-width="${n(.5 + s * ar * .035)}" stroke-linecap="round"/>`;
      o += `<rect x="-10" y="${n(yTop - gen * 1.4)}" width="${W + 20}" height="${n(gen * 2.4 + 30)}" fill="${lin(0, yTop - gen, 0, yTop + gen + 30, [[0, Z[2], .55], [1, Z[2], 0]])}"/></g><path d="${P(ust)}" stroke="${Z[2]}" stroke-width="2" fill="none" opacity=".8"/>`; g.push(o); return yAt; };
    const y0 = tarla(316, 4, 1, .05, 0, 7, ['#9ab870', '#7a9a58', '#e8ecf4'], ['#c8b8ec', '#a088d8', '#d8ccf4', '#b8a4e8', '#9a84d8']);
    for (const [x, h] of [[20, 50], [44, 34]]) yaprakAgac(A, g, x, y0(x) + 4, h, TY); for (const x of [318, 332, 346]) servi(x, y0(x) + 3, 34 + (x % 3) * 4);
    const y1 = tarla(420, 16, 2.4, -.12, 0, 13, ['#8ab060', '#5a8a40', '#e4f0d8'], ['#b494e8', '#8a5ad4', '#d8c0ff', '#a878f0', '#7c4cd0']);
    for (const x of [300, 318]) servi(x, y1(x) + 3, 70 + (x % 2) * 14); yaprakAgac(A, g, 352, y1(352) + 5, 90, TY); servi(30, y1(30) + 3, 64);
    tarla(590, 20, 4.2, .1, 0, 24, ['#7aa850', '#4a7a34', '#e0f0c8'], ['#a880e8', '#6a3cc0', '#e0ccff', '#a070f0', '#6a3cc0']); } },
  selale: { tohum: 103, ciz(A, g) { const { lin, R, blur, kes } = A; gok(A, g, [[0, '#2a9ae8'], [.5, '#8ad4f4'], [1, '#e0f8f0']]); gunes(A, g, 80, 80, 13); bulut(A, g, 290, 80, 18);
    { const SM = { isik: '#a8c0d8', orta: '#8aa6c4', golge: '#6e8aac', sis: '#dceaf2', karGolge: '#e4eef8' }; dag(A, g, 120, 136, 70, 150, SM, .35); dag(A, g, 290, 132, 84, 150, SM, .4);
      camSirasi(A, g, 140, 22, 8, CAM_U, 3);
    }
    const solT = kaydir(A, [-10, 96], [138, 112], 12, 4), solI = kaydir(A, [138, 112], [146, 334], 14, 4), sagT = kaydir(A, [386, 90], [244, 112], 12, 4), sagI = kaydir(A, [244, 112], [236, 334], 14, 4);
    const sd = P([[-10, 334], ...solT, ...solI.slice(1)]) + 'Z', rd = P([[386, 334], ...sagT, ...sagI.slice(1)]) + 'Z';
    const kaya = (d, x0, x1, T) => { let o = `<path d="${d}" fill="${lin(x0, 130, x1, 334, [[0, T[0]], [.6, T[1]], [1, T[2]]])}"/><g ${kes(d)}>`; for (let yy = 156; yy < 334; yy += 14 + R() * 10) o += `<path d="M-10 ${n(yy)} Q100 ${n(yy + (R() - .5) * 8)} 200 ${n(yy + (R() - .5) * 6)} T400 ${n(yy)}" stroke="${T[2]}" stroke-width="${n(1.2 + R() * 2)}" fill="none" opacity=".4"/>`;
      for (let i = 0; i < 7; i++) { const x = x0 + R() * (x1 - x0), y = 160 + R() * 150; o += `<path d="M${n(x)} ${n(y)} l${n((R() - .5) * 6)} ${n(14 + R() * 20)}" stroke="${T[2]}" stroke-width="1.4" opacity=".45" stroke-linecap="round"/>`; }
      for (let i = 0; i < 16; i++) { const px = x0 + R() * (x1 - x0), py = 150 + Math.pow(R(), 1.6) * 170; for (let k = 0; k < 7; k++) { const cx = px + (R() - .5) * 26, cy = py + (R() - .5) * 10, rr = 3 + R() * 5; o += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rr)}" fill="${lin(cx - rr, cy - rr, cx + rr, cy + rr, [[0, '#8ac860'], [1, '#3e7a34']])}" opacity=".9"/>`; } }
      o += `<rect x="-10" y="270" width="400" height="66" fill="${lin(0, 270, 0, 336, [[0, '#d8f0f8', 0], [1, '#d8f0f8', .55]])}"/></g>`; g.push(o); };
    kaya(sd, -10, 146, ['#b0ac94', '#8a8a74', '#5e6250']); kaya(rd, 236, 386, ['#a4a08a', '#7e806a', '#565a48']);
    for (const T of [solT, sagT]) { g.push(`<path d="${P(T)}" stroke="#3e9a44" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${P(T.map(([a, b]) => [a, b - 3]))}" stroke="#9ae070" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      for (let i = 2; i < T.length - 2; i += 3) g.push(`<path d="M${n(T[i][0])} ${n(T[i][1] + 3)} q${n((R() - .5) * 3)} ${n(5 + R() * 9)} ${n((R() - .5) * 2)} ${n(10 + R() * 8)}" stroke="#3e9a44" stroke-width="2" fill="none" stroke-linecap="round"/>`); }
    for (const [T] of [[solT], [sagT]]) for (let i = 1; i < T.length - 1; i++) { if (R() < .15) continue; const [vx, vy] = T[i];
      for (let q = 0; q < 1 + Math.floor(R() * 3); q++) { const L2 = 25 + Math.pow(R(), .8) * 150, sx = vx + (R() - .5) * 6, f = R() * 6, m = Math.ceil(L2 / 7), pts = []; for (let k = 0; k <= m; k++) { const t = k / m; pts.push([sx + Math.sin(t * 5 + f) * 3 * t + t * (R() - .5) * 2, vy + 2 + L2 * t]); }
        let o = `<path d="${P(pts)}" stroke="#2a6a2e" stroke-width="${n(1 + R() * .8)}" fill="none" stroke-linecap="round" opacity=".9"/>`;
        for (let k = 1; k <= m; k++) { const [lx, ly] = pts[k], t = k / m, rr = 2.6 + (1 - t) * 2.4 + R() * 1.5; for (const s2 of [-1, 1]) { if (R() < .25) continue; const cx = lx + s2 * rr * .8, c = ['#3e8a3a', '#5ab048', '#7acc58', '#9ae070'][Math.floor(R() * 4)]; o += `<ellipse cx="${n(cx)}" cy="${n(ly + rr * .3)}" rx="${n(rr)}" ry="${n(rr * .55)}" transform="rotate(${n(s2 * (30 + R() * 40))} ${n(cx)} ${n(ly)})" fill="${c}"/>`; } }
        g.push(o); } }
    const yOn = (T, x) => T.reduce((b, p) => Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b)[1];
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] };
    for (const [x, h, T] of [[14, 66, solT], [62, 46, solT], [104, 36, solT], [268, 40, sagT], [306, 68, sagT], [356, 54, sagT]]) yaprakAgac(A, g, x, yOn(T, x) + 2, h, TY);
    const sd2 = `M138 112 Q191 104 244 112 L236 332 L146 332Z`; g.push(`<path d="${sd2}" fill="${lin(0, 146, 0, 332, [[0, '#f4feff'], [.5, '#d4f4fc'], [1, '#b0e8f6']])}"/>`);
    let ak = ''; for (let i = 0; i < 22; i++) { const x = 142 + R() * 98, c = R() < .3 ? '#8ad4ec' : '#ffffff'; ak += `<path d="M${n(x)} 112 Q${n(x + (R() - .5) * 5)} 230 ${n(x + (R() - .5) * 4 + (x - 191) * .04)} 332" stroke="${c}" stroke-width="${n(1 + R() * 2.5)}" fill="none" opacity="${n(.4 + R() * .5)}"/>`; } g.push(`<g ${kes(sd2)}>${ak}</g><path d="M138 112 Q191 104 244 112" stroke="#ffffff" stroke-width="3" fill="none" opacity=".9"/>`);
    su(A, g, 330, ['#4ac0e0', '#1a7ab0'], 190); for (const x of [16, 70, 120, 262, 318, 368]) cali(A, g, x, 334, 20 + R() * 10, ['#8ad860', '#3e9a3a', '#2a6a2a']);
    for (const [cx, cy, rx, ry, op] of [[191, 332, 110, 20, .9], [150, 326, 40, 18, .7], [232, 326, 44, 16, .7], [191, 346, 140, 12, .6]]) g.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" opacity="${op}" ${blur(6)}/>`);
    for (let i = 0; i < 4; i++) g.push(`<ellipse cx="191" cy="${352 + i * 9}" rx="${70 + i * 26}" ry="${5 + i * 2}" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="${n(.45 - i * .08)}"/>`);
    const y2 = tepe(A, g, 600, 12, ['#6ccc62', '#3a9a48', '#b8f094']); yaprakAgac(A, g, 30, y2(30) + 10, 200, TY); yaprakAgac(A, g, 346, y2(346) + 10, 220, TY); kayaP(A, g, 104, y2(104) + 8, 50, 30);
    tepe(A, g, 780, 10, ['#4aac4c', '#2a7a3a', '#94e07a']); cicekler(A, g, 620, 800, 24); } },
  aycicegi: { tohum: 107, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#2a8af0'], [.5, '#8ad0f8'], [1, '#fff4d0']]); gunes(A, g, 300, 100, 14); bulut(A, g, 100, 110, 22); bulut(A, g, 240, 190, 12);
    dag(A, g, 130, 306, 56, 190, { isik: '#a8c4d8', orta: '#8aaac4', golge: '#7090b0', sis: '#e0f0f0', karGolge: '#fff' }, 0);
    const y0 = tepe(A, g, 308, 5, ['#9ad870', '#5ab04a', '#d8f8a8']); const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] };
    for (const [x, h] of [[18, 56], [44, 40], [334, 44], [360, 62]]) yaprakAgac(A, g, x, y0(x) + 5, h, TY);
    g.push(`<rect y="318" width="${W}" height="${H - 318}" fill="${lin(0, 318, 0, H, [[0, '#7ac050'], [1, '#2e6a26']])}"/>`);
    let o = ''; for (let i = 0; i < 520; i++) { const y = 318 + Math.pow(R(), 1.3) * 50, x = R() * W; o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(.8 + (y - 318) / 50 * 1.8)}" fill="${R() < .5 ? '#ffd02a' : '#f0aa18'}"/>`; } g.push(o);
    const cic = []; for (let i = 0; i < 230; i++) { const u = Math.pow(R(), 1.5), y = 362 + u * (H + 40 - 362); cic.push([R() * (W + 40) - 20, y, 3.5 + u * 22]); } cic.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of cic) { let c = `<path d="M${n(x)} ${n(y)} Q${n(x + r * .2)} ${n(y + r * 2)} ${n(x)} ${n(y + r * 3.6)}" stroke="#3a8a2a" stroke-width="${n(r * .18)}" fill="none"/>`;
      for (const s of [-1, 1]) c += `<ellipse cx="${n(x + s * r * .55)}" cy="${n(y + r * 1.7)}" rx="${n(r * .6)}" ry="${n(r * .22)}" transform="rotate(${s * 24} ${n(x + s * r * .55)} ${n(y + r * 1.7)})" fill="${lin(x - r, 0, x + r, 0, [[0, '#7ad050'], [1, '#2e7a26']])}"/>`;
      const ang = (R() - .5) * 30, sx = .78 + R() * .2; let p = ''; for (let k = 0; k < 14; k++) { const a = (k + .5) * Math.PI / 7; p += `<ellipse cx="${n(Math.cos(a) * r * .6)}" cy="${n(Math.sin(a) * r * .6)}" rx="${n(r * .38)}" ry="${n(r * .15)}" transform="rotate(${n(a * 57.3)} ${n(Math.cos(a) * r * .6)} ${n(Math.sin(a) * r * .6)})" fill="#e89810"/>`; }
      for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; p += `<ellipse cx="${n(Math.cos(a) * r * .72)}" cy="${n(Math.sin(a) * r * .72)}" rx="${n(r * .42)}" ry="${n(r * .17)}" transform="rotate(${n(a * 57.3)} ${n(Math.cos(a) * r * .72)} ${n(Math.sin(a) * r * .72)})" fill="${k % 3 ? '#ffd02a' : '#ffc01a'}"/>`; }
      p += `<circle r="${n(r * .48)}" fill="${lin(-r * .5, -r * .5, r * .5, r * .5, [[0, '#9a6a30'], [1, '#3e2410']])}"/><circle r="${n(r * .3)}" fill="none" stroke="#2a1608" stroke-width="${n(r * .06)}" opacity=".5"/>`;
      g.push(c + `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)}) scale(${n(sx)} 1)">${p}</g>`); } } },
  bambu: { tohum: 109, ciz(A, g) { const { lin, R, blur, kes } = A; gok(A, g, [[0, '#7ad0c8'], [.5, '#d0f0e0'], [1, '#f4fcec']]);
    const VX = 190, VY = 300, yaprak = (x, y, L, wd, a, T) => `<path d="M0 0 Q${n(L * .35)} ${n(-wd)} ${n(L)} 0 Q${n(L * .35)} ${n(wd * .5)} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="${T}"/>`;
    g.push(`<path d="M-10 ${VY} L${W + 10} ${VY} L${W + 10} ${H + 10} L-10 ${H + 10}Z" fill="${lin(0, VY, 0, H, [[0, '#a8c890'], [1, '#4a7a3a']])}"/>`);
    g.push(`<path d="M${VX - 4} ${VY} L${VX + 4} ${VY} L${VX + 110} ${H + 10} L${VX - 110} ${H + 10}Z" fill="${lin(0, VY, 0, H, [[0, '#e8e0c4'], [1, '#c8b488']])}"/><path d="M${VX - 4} ${VY} L${VX - 110} ${H + 10}" stroke="#8a9a5a" stroke-width="3" opacity=".5"/><path d="M${VX + 4} ${VY} L${VX + 110} ${H + 10}" stroke="#8a9a5a" stroke-width="3" opacity=".5"/>`);
    const saplar = []; for (let i = 0; i < 90; i++) { const d = Math.pow(R(), 1.2), yan = R() < .5 ? -1 : 1, x = VX + yan * (10 + d * 125 + R() * (24 + d * 150)), y = VY + d * (H - VY + 40), w = 1.2 + d * 16; saplar.push([d, x, y, w]); }
    saplar.sort((p, q) => p[0] - q[0]);
    for (const [d, x, y, w] of saplar) { const sis = Math.max(0, .75 - d * 1.1), c0 = kar('#a8d870', '#e4f4e4', sis), c1 = kar('#6aa040', '#dcecd8', sis), c2 = kar('#3e7a2a', '#d0e4cc', sis); let o = `<rect x="${n(x - w / 2)}" y="-10" width="${n(w)}" height="${n(y + 10)}" fill="${lin(x - w / 2, 0, x + w / 2, 0, [[0, c0], [.45, c1], [1, c2]])}"/>`;
      for (let yy = y - w * 3.6; yy > -10; yy -= w * 3.6 + 8 + d * 30) o += `<rect x="${n(x - w * .6)}" y="${n(yy)}" width="${n(w * 1.2)}" height="${n(Math.max(1, w * .22))}" rx="1" fill="${c2}"/>`;
      if (d > .25) for (let k = 0; k < 3; k++) { const yy = 20 + R() * 160, yn = x < VX ? 1 : -1; for (let j = 0; j < 4; j++) o += yaprak(x, yy, w * (5 + R() * 3) + 6, w * .8 + 1.5, yn > 0 ? 20 + j * 14 : 160 - j * 14, kar(j % 2 ? '#5ab04a' : '#8ad060', '#e4f4e4', sis)); }
      o += `<ellipse cx="${n(x + w * .3)}" cy="${n(y)}" rx="${n(w * 1.2)}" ry="${n(w * .2)}" fill="#1e3a14" opacity="${n(.25 * (1 - sis))}"/>`; g.push(o); }
    let o = ''; for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * 90 - 10 + Math.abs(x - VX) * .25, yn = R() < .5 ? -1 : 1, L = 14 + R() * 18; o += yaprak(x, y, L, 3.4, yn > 0 ? 10 + R() * 60 : 110 + R() * 60, ['#4a9a3a', '#6ab84a', '#8ad060', '#3a7a2e'][i % 4]); } g.push(o);
    g.push(`<rect y="${VY - 60}" width="${W}" height="120" fill="${lin(0, VY - 60, 0, VY + 60, [[0, '#f0faf0', 0], [.5, '#f0faf0', .55], [1, '#f0faf0', 0]])}"/>`);
    { let o = ''; for (let i = 0; i < 140; i++) { const d = R(), y = VY + 20 + d * (H - VY), kx = (y - VY) / (H - VY) * 110 + 4, x = VX + (R() < .5 ? -1 : 1) * (kx + R() * 40 * (.3 + d)); o += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(1.4 + d * 4)}" ry="${n(.6 + d * 1.6)}" transform="rotate(${n(R() * 180)} ${n(x)} ${n(y)})" fill="${['#c8b878', '#a89a5a', '#8ab050', '#d8c890'][i % 4]}" opacity=".8"/>`; } g.push(o); }
    for (const [x, y, s2] of [[96, 560, 30], [292, 590, 34], [40, 740, 54], [338, 770, 58]]) egrelti(A, g, x, y, s2, ['#7ac860', '#3e9a3a', '#2a6a2a']); } },
  karst: { tohum: 113, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#6ab8e8'], [.5, '#cce8f0'], [1, '#f0f8f0']]); gunes(A, g, 300, 90, 13); bulut(A, g, 90, 120, 18);
    const kule = (x, y, w, h, T, V) => { const k = [[x - w / 2, y], [x - w * .56, y - h * .35], [x - w * .44, y - h * .78], [x - w * .18, y - h], [x + w * .12, y - h * 1.01], [x + w * .38, y - h * .82], [x + w * .5, y - h * .4], [x + w / 2, y]]; let pts = [k[0]]; for (let i = 1; i < k.length; i++) pts = pts.concat(kaydir(A, k[i - 1], k[i], 8, 3).slice(1));
      const d = P(pts) + 'Z'; let o = `<path d="${d}" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, T[0]], [.6, T[1]], [1, T[2]]])}"/><g ${kes(d)}><path d="M${n(x + w * .08)} ${n(y - h - 4)} Q${n(x - w * .02)} ${n(y - h * .5)} ${n(x + w * .14)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w)} ${n(y - h - 4)}Z" fill="${T[2]}" opacity=".35"/>`;
      for (let i = 0; i < 4; i++) { const xx = x + (R() - .5) * w * .7; o += `<path d="M${n(xx)} ${n(y - h * (.5 + R() * .4))} l${n((R() - .5) * 4)} ${n(h * (.15 + R() * .2))}" stroke="${T[2]}" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>`; }
      if (V) for (const [px, py, s] of [[x - w * .06, y - h * .96, 1], [x - w * .42, y - h * .62, .6], [x + w * .38, y - h * .52, .5]]) for (let i = 0; i < 9 * s; i++) { const cx = px + (R() - .5) * w * .4 * s, cy = py + (R() - .5) * h * .08, r = w * (.05 + R() * .05); o += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${lin(cx - r, cy - r, cx + r, cy + r, [[0, V[0]], [1, V[1]]])}"/>`; }
      o += `<rect x="${n(x - w)}" y="${n(y - h * .3)}" width="${n(w * 2)}" height="${n(h * .3 + 2)}" fill="${lin(0, y - h * .3, 0, y, [[0, T[3], 0], [1, T[3], .7]])}"/></g>`; g.push(o); };
    for (const [x, w, h] of [[20, 44, 90], [84, 40, 130], [150, 50, 100], [214, 44, 150], [280, 50, 110], [346, 46, 140]]) kule(x, 300, w, h, ['#c4dcd8', '#b0ccc8', '#9cbcb8', '#e4f2ec']);
    g.push(`<rect y="240" width="${W}" height="66" fill="${lin(0, 240, 0, 306, [[0, '#f0f8f4', 0], [1, '#f0f8f4', .65]])}"/>`);
    for (const [x, w, h] of [[44, 60, 150], [126, 48, 100], [250, 54, 130], [326, 60, 170]]) kule(x, 314, w, h, ['#8ab8a4', '#6a9e88', '#4e806c', '#d4ece4'], ['#9ad88a', '#5aa058']);
    g.push(`<rect y="280" width="${W}" height="38" fill="${lin(0, 280, 0, 318, [[0, '#f0f8f4', 0], [1, '#f0f8f4', .45]])}"/>`);
    for (const [x, w, h] of [[8, 84, 220], [370, 84, 240]]) kule(x, 322, w, h, ['#5a9a7a', '#3e7c5e', '#285a44', '#a8d4c4'], ['#7ac86a', '#2e7038']);
    su(A, g, 322, ['#6ac0c0', '#2a7a8a'], 300); const y2 = tepe(A, g, 620, 12, ['#6ccc62', '#3a9a48', '#b8f094']);
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] }; yaprakAgac(A, g, 30, y2(30) + 10, 180, TY); yaprakAgac(A, g, 350, y2(350) + 10, 200, TY); kayaP(A, g, 290, y2(290) + 8, 50, 28); tepe(A, g, 790, 8, ['#4aac4c', '#2a7a3a', '#94e07a']); } },
  teras: { tohum: 127, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#3a9ae8'], [.5, '#a4d8f0'], [1, '#e8f8e0']]); gunes(A, g, 80, 100, 13); bulut(A, g, 270, 110, 20);
    const G1 = { isik: '#a4ccb4', orta: '#84b49a', golge: '#68987e', sis: '#dcf0e4', karGolge: '#fff' }, G2 = { isik: '#88b89c', orta: '#6a9e80', golge: '#4e8266', sis: '#cce8d8', karGolge: '#fff' };
    dag(A, g, 100, 300, 120, 170, G1, 0); dag(A, g, 300, 300, 90, 160, G1, 0); dag(A, g, 200, 312, 70, 170, G2, 0);
    g.push(`<rect y="268" width="${W}" height="50" fill="${lin(0, 268, 0, 318, [[0, '#eef8f0', 0], [1, '#eef8f0', .7]])}"/>`);
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] };
    for (let i = 0; i < 16; i++) { const y = 306 + i * i * 2.1 + i * 10, gen = 6 + i * 1.6, yAt = x => y - gen * Math.sin(x / W * 2.4 + 1.1 + i * .1) - gen * .25 * Math.sin(x / W * 6.5 + i * .4); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]);
      const c = i % 2 ? ['#9ae070', '#5ab04a'] : ['#b4ec7a', '#7ac458'], bw = 3 + i * .8;
      g.push(`<path d="${P(ust)} L${W + 10} ${H + 10} L-10 ${H + 10}Z" fill="${lin(0, y - gen, 0, y + 40, [[0, c[0]], [1, c[1]]])}"/><path d="${P([...ust.map(([a, b]) => [a, b + 3]), ...ust.map(([a, b]) => [a, b + 3 + bw]).reverse()])}Z" fill="#c8f0e8" opacity=".45"/><path d="${P(ust)}" stroke="#4a8a3a" stroke-width="${n(1.5 + i * .25)}" fill="none"/><path d="${P(ust.map(([a, b]) => [a, b + 2.5]))}" stroke="#e8ffc0" stroke-width="1" fill="none" opacity=".7"/>`);
      if (i % 3 === 1) { let o = ''; for (let k = 0; k < 10; k++) { const x = R() * W, yy = yAt(x) + 8 + bw + R() * 8; o += `<path d="M${n(x)} ${n(yy)} l0 -${n(4 + i * .4)}" stroke="#3a8a2a" stroke-width="1.2"/>`; } g.push(o); }
      if (i === 4) yaprakAgac(A, g, 34, yAt(34) + 4, 70, TY); if (i === 9) yaprakAgac(A, g, 344, yAt(344) + 4, 110, TY); if (i === 13) yaprakAgac(A, g, 24, yAt(24) + 4, 150, TY); } } },
  tuzgolu: { tohum: 131, ciz(A, g) { const { lin, R } = A; g.push(`<rect width="${W}" height="400" fill="${lin(0, 0, 0, 400, [[0, '#3a6ae0'], [.35, '#86aef2'], [.65, '#f0c8e4'], [.85, '#ffe0d4'], [1, '#ffeedd']])}"/><rect y="400" width="${W}" height="${H - 400}" fill="${lin(0, 400, 0, H, [[0, '#ffeedd'], [.15, '#ffe0d4'], [.35, '#f0c8e4'], [.65, '#86aef2'], [1, '#3a6ae0']])}"/>`);
    const m = []; gunes(A, m, 200, 210, 13, '#fff4e0'); for (const [x, y, s] of [[80, 120, 22], [280, 90, 18]]) bulut(A, m, x, y, s);
    const LV = { isik: '#c8b4e4', orta: '#b09ad4', golge: '#9480c0', sis: '#f4dce8', karGolge: '#f4f0ff' }, LV2 = { isik: '#b4a0dc', orta: '#9a84c8', golge: '#7e6ab0', sis: '#f0d4e4', karGolge: '#f0ecff' };
    dag(A, m, 70, 400, 96, 110, LV, .3); dag(A, m, 300, 400, 120, 120, LV, .32); dag(A, m, 190, 400, 54, 90, LV2, 0);
    const s = m.join(''); g.push(s, `<g transform="translate(0 800) scale(1 -1)" opacity=".5">${s}</g><rect y="399" width="${W}" height="2" fill="#fff" opacity=".7"/>`);
    let o = ''; for (let i = 0; i < 60; i++) { const y = 420 + Math.pow(R(), 1.4) * 380, t = (y - 400) / 400; o += `<path d="M${n(R() * W)} ${n(y)} l${n(8 + t * 50)} ${n((R() - .5) * 2)}" stroke="#ffffff" stroke-width="${n(.6 + t * 1.4)}" opacity="${n(.25 + R() * .3)}" stroke-linecap="round"/>`; } g.push(o); } },
  fiyort: { tohum: 137, ciz(A, g) { gok(A, g, [[0, '#3a7ad8'], [.5, '#9ac4ec'], [1, '#e4f0f8']]); gunes(A, g, 300, 80, 12); bulut(A, g, 110, 100, 20);
    dag(A, g, 196, 318, 150, 110, MAV.T1, .35);
    const KT = { isik: '#86a898', orta: '#5e8676', golge: '#3e6456', sis: '#b8d4dc', karGolge: '#c8dcea' }; dag(A, g, 10, 336, 240, 190, KT, .16); dag(A, g, 366, 336, 250, 190, { ...KT, isik: '#7a9c8c' }, .18);
    camSirasi(A, g, 334, 22, 8, CAM_U, 2); su(A, g, 332, ['#3a8ab8', '#12406a'], 200);
    const y2 = tepe(A, g, 620, 12, ['#5cbc5a', '#3a9446', '#a8e88a']); cam(A, g, 26, y2(26) + 8, 230, CAM_Y); cam(A, g, 352, y2(352) + 8, 250, CAM_Y); kayaP(A, g, 290, y2(290) + 8, 56, 32); tepe(A, g, 790, 8, ['#46a84a', '#2a7a3a', '#90dc7a']); } },
  baobab: { tohum: 139, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#ff8a5a'], [.4, '#ffb070'], [.75, '#ffd890'], [1, '#ffe8b0']]); gunes(A, g, 190, 270, 30, '#fff0b0');
    const y1 = tepe(A, g, 320, 6, ['#d0a060', '#a87a40', '#f4c888']);
    const bao = (x, y, h) => { const w = h * .16; let o = `<ellipse cx="${n(x + w * .4)}" cy="${n(y + 1)}" rx="${n(w * 1.4)}" ry="${n(h * .018)}" fill="${A.rad(x + w * .4, y + 1, w * 1.4, [[0, '#3a1e0a', .28], [1, '#3a1e0a', 0]])}"/><path d="M${n(x - w * 1.35)} ${n(y)} Q${n(x - w)} ${n(y - h * .02)} ${n(x - w * 1.02)} ${n(y - h * .07)} L${n(x + w * 1.02)} ${n(y - h * .07)} Q${n(x + w)} ${n(y - h * .02)} ${n(x + w * 1.35)} ${n(y)}Z" fill="#6a4432"/><path d="M${n(x - w)} ${n(y)} Q${n(x - w * 1.2)} ${n(y - h * .5)} ${n(x - w * .6)} ${n(y - h * .82)} L${n(x + w * .6)} ${n(y - h * .82)} Q${n(x + w * 1.2)} ${n(y - h * .5)} ${n(x + w)} ${n(y)}Z" fill="${lin(x - w, 0, x + w, 0, [[0, '#c89a7a'], [.5, '#9a6a50'], [1, '#6a4432']])}"/>`;
      for (let i = 0; i < 4; i++) { const bx = x + (i - 1.5) * w * .45; o += `<path d="M${n(bx)} ${n(y - h * .06)} Q${n(bx + (R() - .5) * w * .3)} ${n(y - h * .45)} ${n(bx * .7 + x * .3)} ${n(y - h * .8)}" stroke="#5a3a26" stroke-width="1.2" fill="none" opacity=".35"/>`; }
      for (let i = 0; i < 6; i++) { const a = -Math.PI * .9 + i * Math.PI * .16, L = h * (.2 + (i % 2) * .06), ex = x + Math.cos(a) * L, ey = y - h * .82 + Math.sin(a) * L, sx = x + (i - 2.5) * w * .2, mx = (sx + ex) / 2 + (R() - .5) * 8;
        o += `<path d="M${n(sx)} ${n(y - h * .8)} Q${n(mx)} ${n(ey + 8)} ${n(ex)} ${n(ey)}" stroke="#7a5038" stroke-width="${n(w * .28)}" fill="none" stroke-linecap="round"/>`;
        for (let k = 0; k < 5; k++) { const cx = ex + (R() - .5) * h * .1, cy = ey - 3 + (R() - .5) * h * .05, rx = h * (.035 + R() * .025); o += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(rx * .6)}" fill="${lin(cx, cy - rx, cx, cy + rx, [[0, k % 2 ? '#a8d060' : '#86b448'], [1, '#4a7a24']])}"/>`; } }
      g.push(o); };
    bao(120, y1(120) + 2, 46); bao(262, y1(262) + 2, 86); bao(50, y1(50) + 4, 230); bao(330, y1(330) + 4, 260);
    const y2 = tepe(A, g, 600, 12, ['#c89a50', '#9a7034', '#f0c878']); kayaP(A, g, 60, y2(60) + 8, 70, 40, ['#c89070', '#9a6a4a', '#6a4430']); cali(A, g, 318, y2(318) + 6, 24, ['#b0a050', '#7a6a30', '#5a4a20']); tepe(A, g, 780, 10, ['#b08a40', '#7a5e2a', '#e0b868']); } },
  sazlik: { tohum: 149, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#3aa8e0'], [.5, '#a8e0e8'], [1, '#f0fce8']]); gunes(A, g, 290, 110, 13); bulut(A, g, 90, 100, 20);
    dag(A, g, 90, 300, 80, 150, { isik: '#a4c4d8', orta: '#86aac4', golge: '#6a8eac', sis: '#dcf0f0', karGolge: '#e8f0fa' }, .25); dag(A, g, 300, 300, 100, 160, { isik: '#a4c4d8', orta: '#86aac4', golge: '#6a8eac', sis: '#dcf0f0', karGolge: '#e8f0fa' }, .3);
    const m = []; camSirasi(A, m, 302, 30, 10, CAM_U, 3); const s = m.join(''); g.push(s); su(A, g, 304, ['#4ab8c8', '#1a6a80'], 290); g.push(`<g transform="translate(0 610) scale(1 -1)" opacity=".25">${s}</g>`);
    const saz = (x, y, h) => { for (let i = 0; i < 6; i++) { const xx = x + (i - 2.5) * 5, hh = h * (.7 + R() * .4); g.push(`<path d="M${n(xx)} ${n(y)} Q${n(xx + (R() - .5) * 8)} ${n(y - hh * .5)} ${n(xx + (R() - .5) * 6)} ${n(y - hh)}" stroke="${lin(0, y, 0, y - hh, [[0, '#2e6a2a'], [1, '#7ac04a']])}" stroke-width="3" fill="none" stroke-linecap="round"/>`); if (i % 2 === 0) g.push(`<rect x="${n(xx - 3)}" y="${n(y - hh - 4)}" width="6" height="18" rx="3" fill="${lin(xx - 3, 0, xx + 3, 0, [[0, '#a8683a'], [1, '#5a3418']])}"/>`); } };
    const nil = (x, y, r, cic) => { const ry = r * .36, a0 = R() * 6.28; g.push(`<ellipse cx="${n(x + 1)}" cy="${n(y + 2)}" rx="${n(r * 1.05)}" ry="${n(ry * 1.05)}" fill="#0e4a5a" opacity=".25"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.6)}" ry="${n(ry * 1.6)}" stroke="#ffffff" stroke-width="1" fill="none" opacity=".25"/>`);
      const nx = x + Math.cos(a0) * r, ny = y + Math.sin(a0) * ry, n2 = x + Math.cos(a0 + .35) * r, m2 = y + Math.sin(a0 + .35) * ry;
      g.push(`<path d="M${n(x)} ${n(y)} L${n(nx)} ${n(ny)} A${n(r)} ${n(ry)} 0 1 0 ${n(n2)} ${n(m2)}Z" fill="${lin(x - r, y - ry, x + r, y + ry, [[0, '#9ae47a'], [.6, '#4aac52'], [1, '#2a7a3e']])}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(ry)}" fill="none" stroke="#c8f4a0" stroke-width="1" opacity=".5"/>`);
      for (let k = 1; k < 5; k++) { const a = a0 + .3 + k * 1.2; g.push(`<path d="M${n(x)} ${n(y)} L${n(x + Math.cos(a) * r * .8)} ${n(y + Math.sin(a) * ry * .8)}" stroke="#2a7a3e" stroke-width=".8" opacity=".4"/>`); }
      if (cic) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .45, cx = x + Math.cos(a) * r * .2, cy = y - r * .1 + Math.sin(a) * r * .2; g.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * .1)}" ry="${n(r * .2)}" transform="rotate(${n(a * 57.3 + 90)} ${n(cx)} ${n(cy)})" fill="${lin(cx, cy - r * .2, cx, cy + r * .2, [[0, '#ffffff'], [1, '#ff9ac4']])}"/>`); } };
    for (const [x, y, r, c] of [[90, 380, 12, 0], [108, 386, 8, 1], [250, 420, 15, 1], [268, 412, 9, 0], [150, 470, 19, 1], [174, 480, 12, 0], [70, 560, 24, 0], [96, 574, 15, 1], [300, 540, 23, 1], [276, 622, 28, 0], [308, 640, 17, 1], [160, 650, 27, 1]]) nil(x, y, r, c);
    const y2 = tepe(A, g, 670, 12, ['#6ccc62', '#3a9a48', '#b8f094']); const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] };
    yaprakAgac(A, g, 34, y2(34) + 12, 230, TY); for (const [x, h] of [[90, 120], [120, 90], [250, 100], [290, 150], [330, 170], [362, 130]]) saz(x, y2(x) + 8, h); kayaP(A, g, 196, y2(196) + 8, 44, 24); cicekler(A, g, 700, 800, 20); tepe(A, g, 790, 8, ['#4aac4c', '#2a7a3a', '#94e07a']); } },
};

/* ---- yeni manzaralar (dalga 1, docs/manzara-arastirma.md) ---- */
function buzParca(A, g, x, y, w) { const { lin } = A, h = w * .16; g.push(`<ellipse cx="${x + 3}" cy="${n(y + h * .6)}" rx="${n(w * .52)}" ry="${n(h * .5)}" fill="#0e4a7a" opacity=".22"/><path d="M${n(x - w / 2)} ${n(y)} L${n(x - w * .32)} ${n(y - h)} L${n(x + w * .05)} ${n(y - h * 1.2)} L${n(x + w * .36)} ${n(y - h * .8)} L${n(x + w / 2)} ${n(y)} Q${n(x)} ${n(y + h * .45)} ${n(x - w / 2)} ${n(y)}Z" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, '#ffffff'], [.6, '#dff0fc'], [1, '#9ccbe8']])}"/><path d="M${n(x + w * .05)} ${n(y - h * 1.2)} L${n(x + w * .12)} ${n(y + h * .2)} L${n(x + w / 2)} ${n(y)} L${n(x + w * .36)} ${n(y - h * .8)}Z" fill="#7ab4dc" opacity=".45"/>`); }
Object.assign(SAHNE, {
  buzul: { tohum: 151, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#2f7fe8'], [.5, '#9cd0f4'], [1, '#e8f6fa']]); gunes(A, g, 300, 90, 13); bulut(A, g, 90, 100, 20);
    dag(A, g, 40, 306, 210, 170, MAV.T1, .6); dag(A, g, 350, 306, 220, 170, MAV.T1, .6); dag(A, g, 196, 250, 120, 90, MAV.T2, .7);
    const yuz = 'M20 336 L40 316 C80 300 120 282 150 252 C164 236 172 222 178 200 L214 200 C220 222 228 236 242 252 C272 282 312 300 352 316 L372 336Z', k = kes(yuz);
    g.push(`<path d="${yuz}" fill="${lin(60, 206, 322, 336, [[0, '#ffffff'], [.5, '#e4f2fc'], [1, '#b4d8f0']])}"/>`);
    let o = ''; for (let i = 0; i < 34; i++) { const t = Math.pow(R(), .8), y = 206 + t * 100, hw = 20 + t * 150, x = 196 + (R() - .5) * 2 * hw * .9, L = 6 + t * 22, e = (x - 196) / 160 * 8; o += `<path d="M${n(x - L / 2)} ${n(y - e * .3)} Q${n(x)} ${n(y + 1.5 + t * 2.5)} ${n(x + L / 2)} ${n(y + e * .3)} Q${n(x)} ${n(y + .4)} ${n(x - L / 2)} ${n(y - e * .3)}Z" fill="#3a86c8" opacity="${n(.4 + R() * .3)}"/>`; }
    for (let i = 0; i < 6; i++) { const x = 60 + R() * 260, y = 230 + R() * 70; o += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(30 + R() * 40)}" ry="${n(6 + R() * 6)}" fill="#a8d0ee" opacity=".3"/>`; }
    for (let i = 0; i < 9; i++) { const x = 90 + R() * 200, y = 250 + R() * 60; o += `<path d="M${n(x)} ${n(y)} l${n((R() - .5) * 4)} ${n(6 + R() * 10)}" stroke="#4a8ec8" stroke-width="1.4" opacity=".5"/>`; }
    g.push(`<g ${k}>${o}<rect x="0" y="306" width="${W}" height="32" fill="${lin(0, 306, 0, 338, [[0, '#5aa8e0', .15], [1, '#1e5aa0', .85]])}"/></g><path d="${P(Array.from({ length: 36 }, (_, i) => [24 + i * 9.6, 306 + (i % 2 ? 6 : 0) + R() * 3]))}" stroke="#ffffff" stroke-width="2" fill="none" opacity=".8"/>`);
    for (let i = 0; i < 26; i++) { const x = 30 + i * 13 + R() * 6; g.push(`<path d="M${n(x)} 312 L${n(x + (R() - .5) * 3)} 336" stroke="#ffffff" stroke-width="1.2" opacity=".5"/>`); }
    su(A, g, 336, ['#6ad4e0', '#1e78a8'], 300);
    for (const [x, y, w] of [[110, 362, 46], [250, 378, 64], [70, 430, 80], [300, 470, 90], [180, 520, 110]]) buzParca(A, g, x, y, w);
    const y2 = tepe(A, g, 650, 14, ['#a8a090', '#7a7264', '#d4ccbc']); kayaP(A, g, 50, y2(50) + 8, 80, 50, ['#b8b4ac', '#8a8478', '#5a564e']); kayaP(A, g, 320, y2(320) + 8, 64, 38, ['#b8b4ac', '#8a8478', '#5a564e']); cali(A, g, 190, y2(190) + 6, 20, ['#a8b060', '#6a7a34', '#4a5424']);
    tepe(A, g, 790, 8, ['#8a8476', '#6a6458', '#b4ac9c']); } },
  volkan2: { tohum: 157, ciz(A, g) { const { lin, blur, kes } = A; gok(A, g, [[0, '#3a86e8'], [.5, '#a4d4f4'], [1, '#f0f8f4']]); gunes(A, g, 80, 90, 13); bulut(A, g, 300, 80, 18);
    const kon = 'M-30 336 Q110 318 158 176 L222 176 Q270 318 410 336Z'; g.push(`<path d="${kon}" fill="${lin(40, 176, 340, 336, [[0, '#8aa4d8'], [.5, '#6a82bc'], [1, '#4a5e96']])}"/>`);
    g.push(`<g ${kes(kon)}><path d="M190 170 L240 176 Q300 330 420 340 L420 170Z" fill="#3a4c84" opacity=".35"/><path d="M150 176 L230 176 L244 214 L232 208 L222 222 L208 210 L194 226 L182 210 L170 222 L160 208 L146 214Z" fill="${lin(140, 0, 240, 0, [[0, '#ffffff'], [1, '#d4e2f6']])}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${170 + i * 9} 214 Q${160 + i * 12} 270 ${120 + i * 28} 330" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".25"/>`).join('')}</g>`);
    g.push(`<path d="M186 172 Q180 150 194 136 Q206 124 200 108" stroke="#ffffff" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round" ${blur(3)}/>`);
    for (const [x, y, rx] of [[120, 262, 70], [200, 268, 90], [290, 258, 70]]) g.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="12" fill="#ffffff" opacity=".85" ${blur(5)}/>`);
    camSirasi(A, g, 338, 30, 9, CAM_Y, 3); su(A, g, 340, ['#6ab4e0', '#1e5ea0'], 200);
    const y2 = tepe(A, g, 620, 12, ['#7ad06a', '#3e9a48', '#c4f4a0']); const TS = { ton: ['#ffd0e4', '#ff9ac4', '#e06a9c', '#ffffff'], gov: ['#6a4038', '#3e2420'] };
    yaprakAgac(A, g, 34, y2(34) + 10, 200, TS); yaprakAgac(A, g, 346, y2(346) + 10, 180, TS); kayaP(A, g, 250, y2(250) + 8, 50, 28); tepe(A, g, 790, 8, ['#4aac4c', '#2a7a3a', '#94e07a']); cicekler(A, g, 640, 800, 22); } },
  kayalik: { tohum: 163, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#2a8ae8'], [.5, '#94d0f4'], [1, '#eaf6f8']]); gunes(A, g, 90, 100, 13); bulut(A, g, 270, 90, 20);
    su(A, g, 300, ['#3ab0d8', '#0e5a96'], 90);
    const sutun = (x, y, w, h) => { const k = [[x - w / 2, y], [x - w * .55, y - h * .4], [x - w * .45, y - h * .85], [x - w * .2, y - h], [x + w * .25, y - h * .97], [x + w * .5, y - h * .7], [x + w * .5, y - h * .3], [x + w / 2, y]]; let p = [k[0]]; for (let i = 1; i < k.length; i++) p = p.concat(kaydir(A, k[i - 1], k[i], 6, 3).slice(1));
      const d = P(p) + 'Z'; let o = `<path d="${d}" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, '#f8d4a0'], [.55, '#e0a468'], [1, '#a86a3a']])}"/><g ${kes(d)}><path d="M${n(x + w * .1)} ${n(y - h - 4)} Q${n(x)} ${n(y - h * .5)} ${n(x + w * .14)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w)} ${n(y - h - 4)}Z" fill="#8a5028" opacity=".3"/>`;
      o += kayaYuzu(A, x - w / 2, y - h, x + w / 2, y, '#7a4420', '#ffe4c0', .5);
      o += `<rect x="${n(x - w)}" y="${n(y - h - 4)}" width="${n(w * 2)}" height="7" fill="#7ac860" opacity=".8"/></g>`;
      for (let i = 0; i < 3; i++) o += `<path d="M${n(x - w * .6 + i * w * .3)} ${n(y)} q${n(w * .15)} -6 ${n(w * .3)} 0" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/>`;
      g.push(o + `<ellipse cx="${x}" cy="${n(y + 2)}" rx="${n(w * .7)}" ry="3" fill="#ffffff" opacity=".55"/>`); };
    sutun(150, 302, 22, 46); sutun(232, 304, 30, 70); sutun(300, 306, 26, 54); sutun(96, 310, 40, 110); sutun(196, 318, 34, 86);
    const ucurum = 'M-10 360 L40 352 L90 372 L120 420 L150 500 L160 600 L150 700 L170 830 L-10 830Z', kk = kes(ucurum);
    g.push(`<path d="${ucurum}" fill="${lin(0, 360, 170, 830, [[0, '#f0c890'], [.6, '#d0905a'], [1, '#8a5430']])}"/><g ${kk}>${kayaYuzu(A, -10, 360, 170, 830, '#7a4420', '#ffe4c0', 2.2)}<path d="M60 360 Q80 500 70 830 L180 830 L170 360Z" fill="#6a3818" opacity=".22"/></g><path d="M-10 356 L40 348 L90 368" stroke="#5aae48" stroke-width="10" fill="none" stroke-linejoin="round"/><path d="M-10 352 L40 344 L90 364" stroke="#9ae070" stroke-width="3" fill="none"/>`);
    for (const y of [420, 520, 640, 760]) g.push(`<path d="M${n(150 + (y - 420) * .02)} ${y} q24 -8 48 0 q24 8 48 0" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>`);
    cali(A, g, 30, 352, 22, ['#8ad860', '#3e9a3a', '#2a6a2a']); } },
  renkli: { tohum: 167, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#3a8ae8'], [.5, '#a4d4f4'], [1, '#f4f4ec']]); gunes(A, g, 290, 100, 13); bulut(A, g, 90, 110, 20);
    dag(A, g, 190, 300, 70, 220, { isik: '#c8b0c8', orta: '#b096b4', golge: '#94809e', sis: '#f0e4ec', karGolge: '#fff' }, 0);
    const B = ['#f0a070', '#e8d098', '#e07a58', '#f4c48a', '#c86a52', '#a8c084', '#f0b07c', '#d8846a'];
    for (const [yy, gen, f, bw, cx] of [[312, 18, 1, 9, 90], [330, 30, 2.6, 12, 290], [420, 46, 4.1, 16, 110], [560, 60, .7, 22, 280], [720, 50, 3.3, 26, 120]]) {
      const yAt = x => yy - gen * Math.exp(-Math.pow((x - cx) / 150, 2)) - gen * .25 * Math.sin(x / W * 5 + f); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]); const d = P(ust) + ` L${W + 10} ${H + 10} L-10 ${H + 10}Z`;
      let o = `<path d="${d}" fill="${B[0]}"/><g ${kes(d)}>`; let off = 0; for (let i = 1; i < 14; i++) { off += bw * (.45 + R() * 1.2); const ff = R() * 6, kal = 3 + R() * 6; o += `<path d="${P(ust.map(([x, y]) => [x, y + off + Math.sin(x * .015 + ff) * kal]))} L${W + 10} ${H + 10} L-10 ${H + 10}Z" fill="${kar(B[(i + Math.round(f)) % B.length], '#f4e4d4', .18)}"/>`; }
      for (let i = 0; i < 9; i++) { const x = R() * W, y0 = yAt(x) + 2, L = 30 + R() * 90, p = kaydir(A, [x, y0], [x + (R() - .5) * 20, y0 + L], 10, 3); o += `<path d="${P(p)}" stroke="#6a2a18" stroke-width="${n(2 + R() * 4)}" fill="none" opacity=".16" stroke-linecap="round"/><path d="${P(p.map(([a, b]) => [a - 2, b]))}" stroke="#fff0dc" stroke-width="1.2" fill="none" opacity=".3"/>`; }
      for (let i = 0; i < 14; i++) { const x = R() * W, y = yAt(x) + 4 + R() * 60, rr = 1.6 + R() * 2.6; o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#6a8a3a" opacity=".75"/>`; }
      o += `<rect x="-10" y="${yy - gen * 1.4}" width="${W + 20}" height="${gen * 2.4 + 60}" fill="${lin(cx - 200, 0, cx + 200, 0, [[0, '#ffffff', .18], [.5, '#ffffff', 0], [1, '#3a1810', .18]])}"/></g><path d="${P(ust)}" stroke="#fff0d8" stroke-width="1.6" fill="none" opacity=".7"/>`; g.push(o);
      if (yy > 400) cali(A, g, cx > 190 ? 40 : 330, yAt(cx > 190 ? 40 : 330) + 6, 16 + gen * .2, ['#a8b060', '#6a7a34', '#4a5424']); } } },
});

/* ---- yeni manzaralar (dalga 2) ---- */
function egrelti(A, g, x, y, s, T = ['#7ad060', '#3e9a3a', '#2a6a2a']) { const { R, lin } = A; let o = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(s * .9)}" ry="${n(s * .1)}" fill="#000" opacity=".18"/>`;
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + (R() - .5) * .15, L = s * (.7 + R() * .4), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * .8 + L * .25, mx = x + Math.cos(a) * L * .5, my = y + Math.sin(a) * L * .55 - L * .08;
    o += `<path d="M${n(x)} ${n(y)} Q${n(mx)} ${n(my)} ${n(ex)} ${n(ey)}" stroke="${T[2]}" stroke-width="1.2" fill="none"/>`;
    for (let k = 1; k < 8; k++) { const t = k / 8, px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey, l = s * .16 * (1 - t * .6); for (const sg of [-1, 1]) o += `<ellipse cx="${n(px + sg * l * .5)}" cy="${n(py + l * .2)}" rx="${n(l * .55)}" ry="${n(l * .2)}" transform="rotate(${n(a * 57.3 + sg * 50)} ${n(px + sg * l * .5)} ${n(py + l * .2)})" fill="${k % 2 ? T[0] : T[1]}"/>`; } }
  g.push(o); }
Object.assign(HAVA_TARIF, { kizilagac: { gx: 250, gy: 40, gr: 12, bulut: 'yok', isin: true, pus: true, pusR: '#f4f0d8' }, mangrov: { gx: 290, gy: 100, gr: 14, bulut: 'kule' }, traverten: { gx: 80, gy: 90, gr: 13, bulut: 'dagnik' }, oluvadi: { gx: 300, gy: 80, gr: 14, bulut: 'yok' } });
Object.assign(SAHNE, {
  kizilagac: { tohum: 193, ciz(A, g) { const { lin, R, blur, kes } = A; gok(A, g, [[0, '#9ad0e8'], [.6, '#d8ecdc'], [1, '#eef4e0']]);
    const govde = (x, w, renk, sis, zy = 830) => { const d = `M${n(x - w * .85)} ${n(zy)} Q${n(x - w * .5)} ${n(zy - w * .3)} ${n(x - w * .5)} ${n(zy - w * 1.2)} L${n(x - w * .4)} -20 L${n(x + w * .4)} -20 L${n(x + w * .5)} ${n(zy - w * 1.2)} Q${n(x + w * .5)} ${n(zy - w * .3)} ${n(x + w * .9)} ${n(zy)}Z`; let o = `<path d="${d}" fill="${lin(x - w / 2, 0, x + w / 2, 0, [[0, renk[0]], [.45, renk[1]], [1, renk[2]]])}"/><g ${kes(d)}>`;
      for (let i = 0; i < Math.max(3, w / 9); i++) { const xx = x - w * .45 + R() * w * .9, p = kaydir(A, [xx, -20], [xx + (R() - .5) * 8, 830], 6, 4); o += `<path d="${P(p)}" stroke="${renk[2]}" stroke-width="${n(1 + R() * w * .03)}" fill="none" opacity=".45"/>`; }
      o += `<rect x="${n(x - w / 2)}" y="-20" width="${n(w * .18)}" height="850" fill="#ffd8b0" opacity=".18"/></g>`; if (sis) o += `<path d="${d}" fill="#e8f0e0" opacity="${sis}"/>`; g.push(o); };
    { let o = ''; for (let i = 0; i < 26; i++) { const x = R() * W, w = 4 + R() * 7; o += `<rect x="${n(x - w / 2)}" y="-10" width="${n(w)}" height="600" fill="${['#a8b498', '#9caa8c', '#b4bea4'][i % 3]}"/>`; } for (let i = 0; i < 40; i++) { const x = R() * W, y = 90 + R() * 170, r = 18 + R() * 26; o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${['#9ab48c', '#8aa67c', '#a8c098'][i % 3]}"/>`; } g.push(`<g opacity=".9">${o}</g><rect width="${W}" height="620" fill="${lin(0, 0, 0, 620, [[0, '#dce8d4', .25], [1, '#dce8d4', .55]])}"/>`); }
    for (const x of [40, 150, 215, 330]) govde(x + (R() - .5) * 20, 12 + R() * 8, ['#c08060', '#a06048', '#7a4434'], .3, 600);
    tepe(A, g, 560, 10, ['#9ab890', '#7a9a70', '#c4dcb4']); for (const x of [60, 150, 240, 320]) egrelti(A, g, x + (R() - .5) * 30, 566, 26, ['#a8c898', '#7aa070', '#5a7a50']);
    g.push(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, [[0, '#e4eedc', .2], [.6, '#dce8d0', .35], [1, '#dce8d0', 0]])}"/>`); tepe(A, g, 610, 10, ['#8aaa6a', '#5a8040', '#b8d898']);
    for (const [x, w] of [[96, 34], [182, 24], [282, 42]]) govde(x + (R() - .5) * 16, w, ['#c47a54', '#9a5436', '#6a3420'], .18, 668);
    let o = ''; for (let i = 0; i < 60; i++) { const x = R() * W, y = R() * 70 - 10, r = 14 + R() * 22; o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${['#2e6a3a', '#3e7a42', '#24582e'][i % 3]}"/>`; } g.push(`<g opacity=".95">${o}</g>`);
    const y2 = tepe(A, g, 640, 10, ['#5a8a3a', '#3a6a2a', '#a8d080']);
    govde(22, 96, ['#d08a5e', '#a05a36', '#5e2e1a'], 0, 840); govde(356, 110, ['#c88058', '#9a5432', '#5a2c18'], 0, 860);
    egrelti(A, g, 110, y2(110) + 8, 60); egrelti(A, g, 270, y2(270) + 8, 70); egrelti(A, g, 190, y2(190) + 14, 44); egrelti(A, g, 60, 800, 80); egrelti(A, g, 320, 810, 90);
    kayaP(A, g, 230, y2(230) + 10, 44, 24, ['#8aa070', '#6a7a54', '#4a5638']); } },
  mangrov: { tohum: 197, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#2a9ae8'], [.5, '#9ad8f0'], [1, '#e8f8ec']]);
    camSirasi(A, g, 314, 22, 8, { ton: ['#4a8a5a', '#3a7048', '#244e34', '#8ac898'], gov: ['#5a4a3a', '#3a2e22'] }, 3);
    su(A, g, 316, ['#7ad0c0', '#1e7a80'], 290);
    const agac = (x, y, h) => { let o = ''; const ty = y - h * .32; for (let i = 0; i < 13; i++) { const t = (i - 6) / 6, bx = x + t * h * .34 + (R() - .5) * 6, kx = x + t * 5, ky = ty + Math.abs(t) * h * .06, tepeY = ty - h * .04 + Math.abs(t) * h * .02; o += `<path d="M${n(kx)} ${n(ky)} C${n(kx + t * h * .08)} ${n(tepeY - h * .06)} ${n(bx - t * h * .05)} ${n(tepeY)} ${n(bx)} ${n(y + (R() - .5) * 3)}" stroke="${i % 2 ? '#5a4230' : '#6e543c'}" stroke-width="${n(2 + R() * 1.6)}" fill="none" stroke-linecap="round"/>`; }
      o += `<path d="M${n(x - 6)} ${n(ty + 2)} L${n(x - 4)} ${n(y - h * .78)} L${n(x + 4)} ${n(y - h * .78)} L${n(x + 6)} ${n(ty + 2)}Z" fill="#5e4632"/>`;
      for (let i = 0; i < 44; i++) { const a = R() * 6.28, d = Math.sqrt(R()), cx = x + Math.cos(a) * h * .46 * d, cy = y - h * .84 + Math.sin(a) * h * .22 * d, r = h * (.07 + R() * .05), l = Math.max(0, Math.min(1, (cx - x) / h * -1.2 + (cy - y + h * .84) / h * -1.2 + .5)); o += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${lin(cx - r, cy - r, cx + r, cy + r, [[0, l > .5 ? '#9ad870' : '#6ab050'], [1, '#2a6a2e']])}"/>`; }
      g.push(o + `<ellipse cx="${x}" cy="${n(y + 2)}" rx="${n(h * .42)}" ry="2.5" fill="#ffffff" opacity=".35"/>`); };
    agac(250, 372, 70); agac(120, 410, 90); agac(330, 470, 120); agac(40, 540, 170); agac(300, 700, 190);
    for (let i = 0; i < 20; i++) { const x = R() * W, y = 420 + R() * 380; g.push(`<path d="M${n(x)} ${n(y)} l0 -${n(4 + R() * 6)}" stroke="#4a7a3a" stroke-width="1.4"/>`); } } },
  traverten: { tohum: 199, ciz(A, g) { const { lin, R, blur } = A; gok(A, g, [[0, '#3a96e8'], [.5, '#a4d6f4'], [1, '#eef8f4']]);
    dag(A, g, 120, 300, 70, 200, { isik: '#a8c4a0', orta: '#88aa80', golge: '#6a8e66', sis: '#e0f0e4', karGolge: '#fff' }, 0); dag(A, g, 320, 300, 50, 150, { isik: '#a8c4a0', orta: '#88aa80', golge: '#6a8e66', sis: '#e0f0e4', karGolge: '#fff' }, 0);
    tepe(A, g, 312, 6, ['#9acc7a', '#6aa050', '#d4f0a8']);
    g.push(`<path d="M-10 340 Q90 318 190 322 Q290 318 395 336 L395 830 L-10 830Z" fill="${lin(0, 320, 0, H, [[0, '#fbfaf4'], [1, '#e4e2d6']])}"/>`);
    for (let r = 0, y = 336; y < H + 40; r++) { const w = 46 + r * 22, h = w * .22, kay = (r % 2) * w * .5, sonra = 14 + r * 7; let o = '';
      for (let x = -w + kay - R() * 10; x < W + w; x += w * (.92 + R() * .16)) { const cx = x + w / 2, yy = y + (R() - .5) * 4;
        o += `<path d="M${n(cx - w / 2)} ${n(yy)} Q${n(cx)} ${n(yy + h * 1.1)} ${n(cx + w / 2)} ${n(yy)} L${n(cx + w / 2)} ${n(yy + sonra)} Q${n(cx)} ${n(yy + sonra + h * .9)} ${n(cx - w / 2)} ${n(yy + sonra)}Z" fill="${lin(0, yy, 0, yy + sonra + h, [[0, '#ffffff'], [1, '#dcd8cc']])}"/>`;
        for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, px = cx - w / 2 + t * w, py = yy + Math.sin(t * Math.PI) * h * 1.05; o += `<path d="M${n(px)} ${n(py)} q${n((R() - .5) * 2)} ${n(sonra * .5)} 0 ${n(sonra * (.6 + R() * .4))}" stroke="#f4f6f2" stroke-width="${n(1 + R() * 1.6)}" stroke-linecap="round" opacity=".85"/><path d="M${n(px + 1.5)} ${n(py + 2)} l0 ${n(sonra * .7)}" stroke="#c8c4b6" stroke-width=".8" opacity=".5"/>`; }
        o += `<path d="M${n(cx - w / 2 + 2)} ${n(yy + 1)} Q${n(cx)} ${n(yy + h)} ${n(cx + w / 2 - 2)} ${n(yy + 1)} Q${n(cx)} ${n(yy - h * .22)} ${n(cx - w / 2 + 2)} ${n(yy + 1)}Z" fill="${lin(0, yy - h * .22, 0, yy + h, [[0, '#a8eef0'], [1, '#34b0c8']])}"/><path d="M${n(cx - w / 2 + 2)} ${n(yy + 1)} Q${n(cx)} ${n(yy - h * .22)} ${n(cx + w / 2 - 2)} ${n(yy + 1)}" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".85"/>`; }
      g.push(o); y += sonra + h * .55; }
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] }; yaprakAgac(A, g, 30, 318, 60, TY); yaprakAgac(A, g, 350, 316, 70, TY); } },
  oluvadi: { tohum: 211, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#1a5ad8'], [.6, '#4a96ec'], [1, '#8ac4f0']]);
    const bez = (p0, p1, p2, p3, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k, u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
    const kumul = (sol, tepe, sag, sirtUc, isik, golge) => { const ust = [...bez(sol, [sol[0] + 60, sol[1] - 20], [tepe[0] - 50, tepe[1] + 30], tepe), ...bez(tepe, [tepe[0] + 40, tepe[1] + 20], [sag[0] - 80, sag[1] - 30], sag).slice(1)], d = P([...ust, [sag[0], 345], [sol[0], 345]]) + 'Z', sirt = bez(tepe, [tepe[0] + 26, tepe[1] + 60], [sirtUc[0] - 30, sirtUc[1] - 70], sirtUc);
      g.push(`<path d="${d}" fill="${lin(0, tepe[1], 0, 345, [[0, golge[0]], [1, golge[1]]])}"/><g ${kes(d)}><path d="${P([...ust.slice(0, ust.findIndex(p => p[0] >= tepe[0]) + 1), ...sirt.slice(1), [sol[0], 345]])}Z" fill="${lin(sol[0], tepe[1], tepe[0], 345, [[0, isik[0]], [1, isik[1]]])}"/></g><path d="${P(sirt)}" stroke="#ffe0c0" stroke-width="1.6" fill="none" opacity=".75"/>`); };
    kumul([-30, 330], [150, 120], [420, 300], [205, 345], ['#ffa060', '#f07a3a'], ['#c04a26', '#902e18']);
    kumul([170, 345], [320, 210], [430, 262], [300, 345], ['#f8904c', '#e06a30'], ['#a83a1e', '#7a2412']);
    g.push(`<rect y="336" width="${W}" height="${H - 336}" fill="${lin(0, 336, 0, H, [[0, '#f4ece0'], [1, '#e0d4c0']])}"/><rect y="334" width="${W}" height="6" fill="#d8c4a8" opacity=".6"/>`);
    let o = ''; for (let r = 0; r < 16; r++) { const v = r / 16, y0 = 344 + Math.pow(v, 1.7) * 490, sk = .15 + v * .85, cw = 26 + v * 70; for (let x = -cw * R(); x < W + cw; x += cw * (.8 + R() * .4)) { const cx = x + (R() - .5) * cw * .4, cy = y0 + (R() - .5) * cw * sk * .3, k = 5 + Math.floor(R() * 3), a0 = R() * 6.28; let pts = []; for (let i = 0; i < k; i++) { const a = a0 + i / k * 6.28 + (R() - .5) * .5, rr = cw * (.62 + R() * .14); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sk * .55]); }
      o += `<path d="${P(pts)}Z" fill="${R() < .5 ? '#f8f2e6' : '#ece2d0'}" stroke="#a89678" stroke-width="${n(.5 + v * 1.4)}" stroke-linejoin="round" opacity=".9"/>`; } } g.push(o);
    const olu = (x, y, h) => { let o = `<ellipse cx="${n(x + h * .2)}" cy="${n(y)}" rx="${n(h * .35)}" ry="${n(h * .03)}" fill="#6a5a4a" opacity=".35"/>`; const dal = (x0, y0, a, L, k, w) => { if (!k) return; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L, mx = (x0 + x1) / 2 + (R() - .5) * L * .3, my = (y0 + y1) / 2; o += `<path d="M${n(x0)} ${n(y0)} Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}" stroke="#1e1612" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/>`; dal(x1, y1, a - .4 - R() * .4, L * .7, k - 1, w * .62); if (R() < .8) dal(x1, y1, a + .35 + R() * .4, L * .65, k - 1, w * .6); };
      dal(x, y, -Math.PI / 2 + (R() - .5) * .3, h * .38, 5, h * .07); g.push(o); };
    olu(80, 470, 150); olu(290, 430, 110); olu(200, 400, 60); olu(330, 640, 200); olu(40, 720, 160); } },
});

/* ---- yeni manzaralar (dalga 3) ---- */
function bulutYigin(A, g, y, k, T = ['#ffffff', '#e4ecf6', '#c4d0e4']) { const { R, lin, blur } = A; let o = ''; for (let i = 0; i < k; i++) { const x = R() * (W + 120) - 60, yy = y + R() * 26, r = 26 + R() * 40; o += `<circle cx="${n(x)}" cy="${n(yy)}" r="${n(r)}" fill="${lin(0, yy - r, 0, yy + r, [[0, T[0]], [.6, T[1]], [1, T[2]]])}"/>`; } g.push(`<g ${blur(1.2)}>${o}</g><rect y="${n(y + 20)}" width="${W}" height="${n(H - y)}" fill="${lin(0, y + 20, 0, y + 120, [[0, T[1]], [1, T[0]]])}"/>`); }
function bonsaiCam(A, g, x, y, s, yon = 1) { const { R, lin } = A; let o = `<path d="M${n(x)} ${n(y)} Q${n(x + yon * s * .3)} ${n(y - s * .4)} ${n(x + yon * s * .9)} ${n(y - s * .55)}" stroke="#4a3426" stroke-width="${n(s * .09)}" fill="none" stroke-linecap="round"/><path d="M${n(x + yon * s * .3)} ${n(y - s * .35)} Q${n(x + yon * s * .2)} ${n(y - s * .7)} ${n(x + yon * s * .45)} ${n(y - s * .9)}" stroke="#4a3426" stroke-width="${n(s * .06)}" fill="none" stroke-linecap="round"/>`;
  for (const [px, py, w] of [[x + yon * s * .9, y - s * .6, s * .5], [x + yon * s * .55, y - s * .92, s * .42], [x + yon * s * .2, y - s * .45, s * .34]]) for (let i = 0; i < 7; i++) { const cx = px + (R() - .5) * w, cy = py + (R() - .5) * w * .18, rx = w * (.22 + R() * .12); o += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(rx * .42)}" fill="${lin(0, cy - rx * .4, 0, cy + rx * .4, [[0, '#5aa06a'], [1, '#1e5034']])}"/>`; }
  g.push(o); }
function granitKule(A, g, x, y, w, h, T) { const { R, lin, kes } = A; const k = [[x - w / 2, y], [x - w * .55, y - h * .5], [x - w * .4, y - h * .9], [x - w * .1, y - h], [x + w * .2, y - h * .98], [x + w * .45, y - h * .8], [x + w * .52, y - h * .4], [x + w / 2, y]]; let p = [k[0]]; for (let i = 1; i < k.length; i++) p = p.concat(kaydir(A, k[i - 1], k[i], 7, 3).slice(1));
  const d = P(p) + 'Z'; g.push(`<path d="${d}" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, T[0]], [.55, T[1]], [1, T[2]]])}"/><g ${kes(d)}><path d="M${n(x + w * .05)} ${n(y - h - 5)} Q${n(x - w * .05)} ${n(y - h * .5)} ${n(x + w * .12)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w)} ${n(y - h - 5)}Z" fill="${T[2]}" opacity=".35"/>${kayaYuzu(A, x - w / 2, y - h, x + w / 2, y, T[2], T[0], .6, .3)}</g>`); }
Object.assign(HAVA_TARIF, { bulutdenizi: { gx: 290, gy: 110, gr: 14, bulut: 'sirrus' }, tepui: { gx: 80, gy: 90, gr: 13, bulut: 'kumulus' }, hus: { gx: 280, gy: 130, gr: 14, bulut: 'katman', pus: true, pusR: '#fff0d0', renk: '#fff4d8' }, yagmur: { gx: 200, gy: 40, gr: 12, bulut: 'yok', isin: true, pus: true, pusR: '#e8f8e0' } });
Object.assign(SAHNE, {
  bulutdenizi: { tohum: 239, ciz(A, g) { gok(A, g, [[0, '#3a7ae0'], [.5, '#a0c8f0'], [1, '#f4ecf0']]);
    for (const [x, w, h] of [[110, 30, 90], [180, 22, 60], [250, 36, 110], [320, 26, 70]]) granitKule(A, g, x, 360, w, h, ['#b4bcc8', '#949eac', '#6e7888']);
    bulutYigin(A, g, 320, 24, ['#ffffff', '#eef2f8', '#d8e0ec']);
    for (const [x, w, h] of [[60, 70, 260], [300, 80, 300]]) granitKule(A, g, x, 520, w, h, ['#a8b0bc', '#848e9c', '#5a6474']);
    bonsaiCam(A, g, 74, 262, 70, 1); bonsaiCam(A, g, 290, 222, 80, -1); bonsaiCam(A, g, 252, 258, 36, 1);
    bulutYigin(A, g, 470, 30, ['#ffffff', '#f4f6fa', '#dce4ee']);
    for (const [x, w, h] of [[20, 110, 260], [360, 120, 300]]) granitKule(A, g, x, 830, w, h, ['#9aa2ae', '#767e8c', '#4a5260']);
    bonsaiCam(A, g, 30, 572, 90, 1); bonsaiCam(A, g, 350, 532, 100, -1); bulutYigin(A, g, 700, 22, ['#ffffff', '#f4f6fa', '#e4eaf2']); } },
  tepui: { tohum: 241, ciz(A, g) { const { lin, R, kes, blur } = A; gok(A, g, [[0, '#2a86e0'], [.5, '#9cd0f0'], [1, '#e8f6f0']]);
    const ust = kaydir(A, [-10, 150], [395, 162], 6, 5), d = P([...ust, [395, 330], [-10, 330]]) + 'Z';
    g.push(`<path d="${d}" fill="${lin(0, 150, 0, 330, [[0, '#b0705a'], [.5, '#8a5244'], [1, '#5a3a3a']])}"/><g ${kes(d)}>${kayaYuzu(A, -10, 150, 395, 330, '#4a2a26', '#e0a888', 2.4, .4)}<rect y="${n(150)}" width="${W}" height="14" fill="#4e8a46"/><rect y="${n(160)}" width="${W}" height="5" fill="#2e5a2e" opacity=".6"/><rect y="230" width="${W}" height="100" fill="${lin(0, 230, 0, 330, [[0, '#dff0e8', 0], [1, '#dff0e8', .75]])}"/></g><path d="${P(ust)}" stroke="#7ac060" stroke-width="3" fill="none"/>`);
    g.push(`<path d="M246 160 Q250 160 252 166 L256 300 L244 300 L246 166Z" fill="${lin(0, 160, 0, 300, [[0, '#ffffff'], [1, '#ffffff', .3]])}"/><ellipse cx="250" cy="300" rx="30" ry="10" fill="#ffffff" opacity=".7" ${blur(5)}/>`);
    g.push(`<ellipse cx="120" cy="236" rx="170" ry="22" fill="#ffffff" opacity=".55" ${blur(9)}/><ellipse cx="320" cy="262" rx="130" ry="18" fill="#ffffff" opacity=".5" ${blur(9)}/>`);
    let o = ''; for (let r = 0; r < 5; r++) { const y = 330 + r * 14; for (let i = 0; i < 16; i++) { const x = R() * W, rr = 10 + r * 3 + R() * 8; o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${lin(x - rr, y - rr, x + rr, y + rr, [[0, ['#6ab070', '#5aa060', '#78bc6a'][i % 3]], [1, '#1e5a34']])}"/>`; } } g.push(`<rect y="340" width="${W}" height="${H - 340}" fill="#2e6a3e"/>${o}`);
    const y2 = tepe(A, g, 620, 14, ['#5ab05a', '#2e7a3e', '#a8e08a']); const TY = { ton: ['#7ac860', '#3e9a48', '#1e6a32', '#c8f4a0'], gov: ['#6a4a34', '#3e2a1c'] };
    yaprakAgac(A, g, 30, y2(30) + 12, 220, TY); yaprakAgac(A, g, 350, y2(350) + 12, 240, TY); egrelti(A, g, 190, y2(190) + 10, 50); tepe(A, g, 790, 8, ['#3e9a48', '#246a34', '#7ac860']); } },
  hus: { tohum: 251, ciz(A, g) { const { lin, R, kes } = A; gok(A, g, [[0, '#5a9ae0'], [.5, '#c4dcf0'], [1, '#fff4dc']]);
    tepe(A, g, 330, 6, ['#c8b070', '#a8904e', '#ecd8a0']);
    const hus = (x, y, h, w, sis) => { const d = `M${n(x - w / 2)} ${n(y)} L${n(x - w * .4)} ${n(y - h)} L${n(x + w * .4)} ${n(y - h)} L${n(x + w / 2)} ${n(y)}Z`; let o = `<path d="${d}" fill="${lin(x - w / 2, 0, x + w / 2, 0, [[0, '#ffffff'], [.6, '#ecebe4'], [1, '#b8b4a8']])}"/><g ${kes(d)}>`;
      for (let i = 0; i < h / 14; i++) { const yy = y - R() * h, L = w * (.3 + R() * .5), xx = x - w / 2 + R() * (w - L); o += `<path d="M${n(xx)} ${n(yy)} q${n(L / 2)} ${n(-1 - R() * 2)} ${n(L)} 0" stroke="#2a2622" stroke-width="${n(1 + R() * w * .06)}" fill="none" stroke-linecap="round" opacity=".85"/>`; }
      o += `</g>`; if (sis) o += `<path d="${d}" fill="#fff4dc" opacity="${sis}"/>`; g.push(o); };
    const tac = (x, y, rx, ry, k, op = 1) => { let o = ''; for (let i = 0; i < k; i++) { const a = R() * 6.28, d = Math.sqrt(R()), cx = x + Math.cos(a) * rx * d, cy = y + Math.sin(a) * ry * d, r = 4 + R() * 6; o += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${['#ffd040', '#f4b020', '#ffe070', '#e89a18'][i % 4]}"/>`; } g.push(`<g opacity="${op}">${o}</g>`); };
    for (let i = 0; i < 9; i++) { const x = 20 + i * 42 + (R() - .5) * 16; hus(x, 334, 150, 7, .45); tac(x, 200, 26, 50, 50, .6); }
    g.push(`<rect y="120" width="${W}" height="220" fill="${lin(0, 120, 0, 340, [[0, '#fff4dc', 0], [1, '#fff4dc', .4]])}"/>`);
    const y1 = tepe(A, g, 600, 12, ['#d8b860', '#b08a3a', '#f4dc90']);
    for (const [x, h, w] of [[30, 640, 30], [120, 560, 18], [300, 600, 22], [356, 660, 34]]) { hus(x, y1(x) + 10, h, w, 0); tac(x + (x < 190 ? 20 : -20), y1(x) - h * .72, 70, 120, 110); }
    let o = ''; for (let i = 0; i < 90; i++) { const x = R() * W, y = 610 + R() * 200; o += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(2.4 + R() * 2)}" ry="${n(1.4 + R())}" transform="rotate(${n(R() * 180)} ${n(x)} ${n(y)})" fill="${['#ffd040', '#f0a020', '#e07a18'][i % 3]}"/>`; } g.push(o); } },
  yagmur: { tohum: 257, ciz(A, g) { const { lin, R, blur } = A; gok(A, g, [[0, '#a8d8e0'], [.6, '#d8f0e0'], [1, '#eaf6e4']]);
    const tac = (y0, y1, k, T, rr) => { let o = ''; for (let i = 0; i < k; i++) { const x = R() * (W + 60) - 30, y = y0 + R() * (y1 - y0), r = rr * (.6 + R() * .7); o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${lin(x - r, y - r, x + r, y + r, [[0, T[0]], [1, T[1]]])}"/>`; } g.push(o); };
    tac(180, 300, 40, ['#a8c8a4', '#88ac88'], 28); g.push(`<rect width="${W}" height="${H}" fill="#e8f4e4" opacity=".35"/>`);
    tac(220, 340, 40, ['#7aac70', '#4a7a4a'], 32); g.push(`<rect y="200" width="${W}" height="200" fill="${lin(0, 200, 0, 400, [[0, '#e8f4e4', 0], [1, '#e8f4e4', .45]])}"/>`);
    tepe(A, g, 470, 10, ['#9ac090', '#7aa070', '#c4e0b4']); tac(452, 490, 30, ['#8ab884', '#5a8a5a'], 22); g.push(`<rect y="300" width="${W}" height="200" fill="${lin(0, 300, 0, 500, [[0, '#e8f4e4', 0], [.5, '#e8f4e4', .3], [1, '#e8f4e4', 0]])}"/>`); tac(500, 570, 30, ['#6aa060', '#3a6a3a'], 26);
    for (const [x, w] of [[86, 26], [286, 32]]) g.push(`<path d="M${x - w * 1.6} 600 Q${x - w * .6} 590 ${x - w * .5} 520 L${x - w * .38} -10 L${x + w * .38} -10 L${x + w * .5} 520 Q${x + w * .6} 590 ${x + w * 1.6} 600Z" fill="${lin(x - w, 0, x + w, 0, [[0, '#a8987a'], [.5, '#8a7a60'], [1, '#5a4c3a']])}"/><path d="M${x - w * .2} 0 L${x - w * .25} 580" stroke="#d8ccb0" stroke-width="2" opacity=".5"/><path d="M${x + w * .15} 0 Q${x + w * .2} 380 ${x + w * .1} 580" stroke="#4a3e2e" stroke-width="1.6" opacity=".5"/>`);
    tac(-20, 90, 50, ['#4a9a4a', '#1e5a2e'], 36);
    let o = ''; for (let i = 0; i < 9; i++) { const x = 20 + R() * 335, L = 120 + R() * 220, pts = []; for (let k = 0; k <= 14; k++) pts.push([x + Math.sin(k * .6 + x) * 4, 40 + L * k / 14]); o += `<path d="${P(pts)}" stroke="#3a6a2e" stroke-width="1.8" fill="none"/>`; for (let k = 2; k <= 14; k += 2) o += `<ellipse cx="${n(pts[k][0] + (k % 4 ? 3 : -3))}" cy="${n(pts[k][1])}" rx="3.4" ry="2" fill="#5aa048"/>`; } g.push(o);
    const y2 = tepe(A, g, 600, 10, ['#4a8a3a', '#2a5a26', '#8ac060']);
    const dev = (x, y, s, a) => { let o = ''; for (let i = 0; i < 5; i++) { const aa = a + (i - 2) * .38, L = s * (.8 + R() * .3), ex = x + Math.cos(aa) * L, ey = y + Math.sin(aa) * L; o += `<path d="M${n(x)} ${n(y)} Q${n(x + Math.cos(aa - .25) * L * .7)} ${n(y + Math.sin(aa - .25) * L * .7)} ${n(ex)} ${n(ey)} Q${n(x + Math.cos(aa + .25) * L * .7)} ${n(y + Math.sin(aa + .25) * L * .7)} ${n(x)} ${n(y)}Z" fill="${lin(x, y, ex, ey, [[0, '#2e7a3a'], [1, '#6ac05a']])}"/><path d="M${n(x)} ${n(y)} L${n(ex)} ${n(ey)}" stroke="#b4e890" stroke-width="1.2" opacity=".6"/>`; } g.push(o); };
    dev(10, 720, 170, -1.1); dev(370, 700, 180, -2.0); dev(60, 820, 140, -1.5); dev(330, 830, 130, -1.7);
    egrelti(A, g, 190, y2(190) + 14, 60); egrelti(A, g, 120, y2(120) + 10, 40); egrelti(A, g, 260, y2(260) + 10, 44); } },
});

/* ---- yeni manzaralar (dalga 4) ---- */
function konturSira(A, g, yTop, gen, f, egim, ar, Z, sira) { const { lin, kes } = A; const yAt = x => yTop - gen * Math.sin(x / W * 2.2 + f) - gen * .3 * Math.sin(x / W * 5 + f); const ust = []; for (let x = -10; x <= W + 10; x += 5) ust.push([x, yAt(x)]);
  const d = P(ust) + ` L${W + 10} ${H + 10} L-10 ${H + 10}Z`; const o = [`<path d="${d}" fill="${lin(0, yTop - gen, 0, yTop + 200, [[0, Z[0]], [1, Z[1]]])}"/><g ${kes(d)}>`];
  for (let k = 0, off = 3; yTop + off - gen * 2 < H + 20; k++) { const th = ar * .5 * (1 + k * .1), cz = (x, e) => yAt(x) + off + e + egim * (x - 190) * Math.min(1, k * .04); sira(o, k, th, cz); off += th + ar * .28 * (1 + k * .1); }
  o.push(`<rect x="-10" y="${n(yTop - gen * 1.4)}" width="${W + 20}" height="${n(gen * 2.4 + 30)}" fill="${lin(0, yTop - gen, 0, yTop + gen + 30, [[0, Z[2], .5], [1, Z[2], 0]])}"/></g><path d="${P(ust)}" stroke="${Z[2]}" stroke-width="2" fill="none" opacity=".8"/>`); g.push(o.join('')); return yAt; }
Object.assign(HAVA_TARIF, { buzdagi: { gx: 290, gy: 150, gr: 12, bulut: 'katman', pus: true, pusR: '#f0f6fc' }, lale: { gx: 290, gy: 100, gr: 14, bulut: 'dagnik' }, cay: { gx: 80, gy: 110, gr: 13, bulut: 'sis', pus: true, pusR: '#f0f8ec' } });
Object.assign(SAHNE, {
  buzdagi: { tohum: 283, ciz(A, g) { const { lin, R, kes, blur } = A; gok(A, g, [[0, '#4a8ad8'], [.5, '#b4d4f0'], [1, '#f0f6fa']]);
    su(A, g, 330, ['#3a8ab8', '#0e3a6a'], 290);
    const dag2 = (x, y, w, h) => { const k = [[x - w / 2, y], [x - w * .35, y - h * .55], [x - w * .1, y - h], [x + w * .12, y - h * .7], [x + w * .3, y - h * .82], [x + w / 2, y]]; let p = [k[0]]; for (let i = 1; i < k.length; i++) p = p.concat(kaydir(A, k[i - 1], k[i], 10, 3).slice(1)); const d = P(p) + 'Z';
      g.push(`<path d="M${n(x - w * .7)} ${n(y)} Q${n(x)} ${n(y + h * .9)} ${n(x + w * .7)} ${n(y)}Z" fill="#6ad0e0" opacity=".35"/><path d="${d}" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, '#ffffff'], [.6, '#e4f2fc'], [1, '#a8d0ec']])}"/><g ${kes(d)}><path d="M${n(x - w * .1)} ${n(y - h - 4)} L${n(x + w * .02)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w)} ${n(y - h - 4)}Z" fill="#7ab4e0" opacity=".45"/>${[0, 1, 2].map(i => `<path d="M${n(x - w * .4 + i * w * .25)} ${n(y - h * .3)} l${n(w * .05)} ${n(h * .25)}" stroke="#6aa8d8" stroke-width="1.4" opacity=".6"/>`).join('')}</g><ellipse cx="${x}" cy="${n(y + 1)}" rx="${n(w * .55)}" ry="2.2" fill="#ffffff" opacity=".7"/><path d="${d}" fill="#ffffff" opacity=".18" transform="translate(0 ${n(2 * y)}) scale(1 -1)"/>`); };
    dag2(110, 334, 110, 60); dag2(290, 336, 70, 40); dag2(220, 340, 40, 20); dag2(50, 420, 140, 110); dag2(330, 480, 170, 150); dag2(170, 640, 120, 70);
    for (const [x, y, w] of [[230, 520, 50], [100, 560, 40], [300, 700, 70]]) buzParca(A, g, x, y, w); } },
  lale: { tohum: 293, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#3a8ae8'], [.5, '#a8d4f4'], [1, '#f0f8f0']]);
    tepe(A, g, 312, 5, ['#8ac870', '#5aa04a', '#c8f0a0']); const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] }; for (const [x, h] of [[30, 56], [60, 40], [330, 50], [356, 64]]) yaprakAgac(A, g, x, 316, h, TY);
    const RENK = [['#ff5a5a', '#c82a3a'], ['#ffd84a', '#e8a020'], ['#ff8ac4', '#d0508a'], ['#ff9a3a', '#d8601a'], ['#ffffff', '#d8d4e8'], ['#c87aff', '#8a3ad0']];
    for (const [yy, gen, f, eg, ar, bas] of [[322, 4, 1, .05, 8, 0], [420, 14, 2.4, -.1, 14, 2], [580, 18, 4.2, .08, 22, 4]]) konturSira(A, g, yy, gen, f, eg, ar, ['#7ab858', '#4a8a3a', '#e0f0c8'], (o, k, th, cz) => { const c = RENK[(bas + Math.floor(k / 3)) % RENK.length], u = [], a2 = []; for (let x = -10; x <= W + 10; x += 6) { u.push([x, cz(x, 0)]); a2.push([x, cz(x, th)]); }
      o.push(`<path d="${P([...u, ...a2.reverse()])}Z" fill="${lin(0, 0, 0, H, [[0, c[0]], [1, c[1]]])}"/>`); const s = Math.min(1, th / 20); if (s > .35) for (let x = R() * 8; x < W; x += 7 + s * 9) { const y = cz(x, th * .5), r = 2 + s * 4; o.push(`<path d="M${n(x - r)} ${n(y - r)} Q${n(x - r)} ${n(y + r * .8)} ${n(x)} ${n(y + r * .8)} Q${n(x + r)} ${n(y + r * .8)} ${n(x + r)} ${n(y - r)} L${n(x + r * .4)} ${n(y - r * .4)} L${n(x)} ${n(y - r * 1.1)} L${n(x - r * .4)} ${n(y - r * .4)}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".6"/>`); } }); } },
  cay: { tohum: 307, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#5aa0e0'], [.5, '#c0e0f0'], [1, '#eef8ee']]);
    dag(A, g, 110, 306, 80, 170, { isik: '#9cc4a8', orta: '#7caa8c', golge: '#5e8e70', sis: '#dcf0e4', karGolge: '#fff' }, 0); dag(A, g, 300, 306, 60, 160, { isik: '#9cc4a8', orta: '#7caa8c', golge: '#5e8e70', sis: '#dcf0e4', karGolge: '#fff' }, 0);
    for (const [yy, gen, f, eg, ar] of [[318, 14, 1.2, .04, 10], [420, 40, 2.8, -.06, 16], [590, 50, .6, .05, 24]]) { konturSira(A, g, yy, gen, f, eg, ar, ['#3a6a2a', '#24461c', '#d8f4c0'], (o, k, th, cz) => { const u = [], a2 = [], tw = 5 + th * .9; for (let x = -10; x <= W + 10; x += 3) { const b = Math.pow(Math.abs(Math.sin((x + k * 7) / tw * Math.PI / 2)), .6) * th * .45; u.push([x, cz(x, -b)]); a2.push([x, cz(x, th * .85)]); }
      o.push(`<path d="${P([...u, ...a2.reverse()])}Z" fill="${lin(0, cz(0, -th), 0, cz(0, th), [[0, '#8ae060'], [.5, '#4eaa3a'], [1, '#2a6a26']])}"/><path d="${P(u)}" stroke="#d0ffa8" stroke-width="1.2" fill="none" opacity=".7"/>`); });
      g.push(`<rect y="${yy - gen * 2 - 20}" width="${W}" height="${gen * 2 + 50}" fill="${lin(0, yy - gen * 2 - 20, 0, yy + 30, [[0, '#f0f8ec', 0], [.6, '#f0f8ec', .3], [1, '#f0f8ec', 0]])}"/>`); }
    const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] }; yaprakAgac(A, g, 40, 600, 150, TY); yaprakAgac(A, g, 330, 430, 90, TY); } },
});

/* ---- yeni manzaralar (dalga 5) ---- */
Object.assign(HAVA_TARIF, { bozkir: { gx: 300, gy: 80, gr: 13, bulut: 'kumulus' }, tundra: { gx: 90, gy: 140, gr: 12, bulut: 'katman', pus: true, pusR: '#fff0e0' }, gokkusagi: { gx: 70, gy: 120, gr: 13, bulut: 'yok' }, vaha: { gx: 280, gy: 90, gr: 16, bulut: 'yok', pus: true, pusR: '#ffeccc', renk: '#fff4d8' } });
Object.assign(SAHNE, {
  bozkir: { tohum: 331, ciz(A, g) { const { lin, R, blur } = A; gok(A, g, [[0, '#2a86e8'], [.55, '#9ad2f4'], [1, '#eaf6f0']]);
    dag(A, g, 120, 304, 36, 220, { isik: '#a8bcd8', orta: '#94aacc', golge: '#7e94bc', sis: '#e0ecf4', karGolge: '#fff' }, 0); dag(A, g, 320, 304, 28, 160, { isik: '#a8bcd8', orta: '#94aacc', golge: '#7e94bc', sis: '#e0ecf4', karGolge: '#fff' }, 0);
    for (const [y, gen, T] of [[312, 8, ['#b4d47a', '#90b85a', '#e4f4b0']], [380, 22, ['#a4cc6a', '#7aac4a', '#d8f0a0']], [480, 34, ['#90c45a', '#5e9a3a', '#c8ec90']], [640, 40, ['#7ab84a', '#4a8a2e', '#b8e480']]]) { const yAt = tepe(A, g, y, gen, T);
      for (let i = 0; i < 2; i++) { const x = 40 + R() * 300, yy = yAt(x) + 20 + R() * 40, w = 80 + R() * 120; g.push(`<ellipse cx="${n(x)}" cy="${n(yy)}" rx="${n(w)}" ry="${n(w * .18)}" fill="#1e3a14" opacity=".2" ${blur(8)}/>`); } }
    cicekler(A, g, 660, 800, 18, ['#ffffff', '#ffe066', '#c8a0ff']); } },
  tundra: { tohum: 337, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#4a8ad8'], [.55, '#b4d0ec'], [1, '#f4ece4']]);
    dag(A, g, 100, 306, 110, 170, MAV.T1, .5); dag(A, g, 300, 306, 130, 160, MAV.T1, .55);
    const yama = (y0, y1, k, s) => { let o = ''; for (let i = 0; i < k; i++) { const x = R() * W, y = y0 + Math.pow(R(), 1.2) * (y1 - y0), sc = s * (.4 + (y - y0) / (y1 - y0)), r = sc * (2 + R() * 3); o += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.6)}" ry="${n(r * .6)}" fill="${['#b8582e', '#c8782e', '#9a4a2a', '#c89a48', '#7a7a3a', '#8a5a2e'][i % 6]}" opacity=".6"/>`; } g.push(o); };
    const y1 = tepe(A, g, 316, 6, ['#b4823e', '#8a5e2a', '#e0b878']); yama(320, 360, 120, 1);
    const gol = (x, y, w) => g.push(`<ellipse cx="${x}" cy="${y}" rx="${n(w * .55)}" ry="${n(w * .12)}" fill="#3a2e1e" opacity=".5"/><ellipse cx="${x}" cy="${y}" rx="${n(w / 2)}" ry="${n(w * .1)}" fill="${lin(0, y - w * .1, 0, y + w * .1, [[0, '#cfe2f4'], [1, '#6aa0d8']])}"/><path d="M${n(x - w * .3)} ${n(y - 1)} l${n(w * .2)} 0" stroke="#ffffff" stroke-width="1.2" opacity=".7"/>`);
    const y2 = tepe(A, g, 420, 18, ['#b06a32', '#8a4a22', '#dca070']); yama(400, 520, 200, 1.6); gol(110, 430, 90); gol(290, 470, 60);
    const y3 = tepe(A, g, 600, 26, ['#a85a2a', '#7a3a1a', '#d8905a']); yama(590, 820, 220, 2.6); gol(240, 650, 160);
    for (const [x, y, w, h] of [[60, 620, 60, 30], [330, 760, 80, 40]]) kayaP(A, g, x, y, w, h, ['#b0b0a4', '#86867a', '#5a5a50']); } },
  gokkusagi: { tohum: 347, ciz(A, g) { const { lin, R, blur } = A; gok(A, g, [[0, '#5a8ac8'], [.5, '#b0c8e0'], [1, '#e4ecec']]);
    g.push(`<ellipse cx="300" cy="120" rx="160" ry="60" fill="#8a96a8" opacity=".65" ${blur(14)}/><ellipse cx="260" cy="90" rx="110" ry="40" fill="#a4aebe" opacity=".6" ${blur(10)}/>`);
    let o = ''; for (let i = 0; i < 18; i++) { const x = 200 + i * 10 + R() * 6; o += `<path d="M${n(x)} 140 L${n(x - 26)} 340" stroke="#8a98b0" stroke-width="${n(2 + R() * 3)}" opacity=".25"/>`; } g.push(`<g ${blur(2)}>${o}</g>`);
    const RG = ['#ff4a4a', '#ff9a3a', '#ffe04a', '#5ad05a', '#4a9aff', '#6a5ae0', '#a05ad0']; o = ''; RG.forEach((c, i) => { const r = 230 - i * 7; o += `<path d="M${n(250 - r)} 360 A${r} ${r * .95} 0 0 1 ${n(250 + r)} 360" stroke="${c}" stroke-width="7.5" fill="none" opacity=".55"/>`; }); g.push(`<g ${blur(1.4)}>${o}</g>`);
    o = ''; RG.forEach((c, i) => { const r = 290 + i * 6; o += `<path d="M${n(250 - r)} 360 A${r} ${r * .95} 0 0 1 ${n(250 + r)} 360" stroke="${c}" stroke-width="5" fill="none" opacity=".18"/>`; }); g.push(`<g ${blur(1.6)}>${o}</g>`);
    g.push(`<path d="M-10 300 Q60 230 140 280 Q190 320 200 340 L-10 340Z" fill="${lin(0, 230, 0, 340, [[0, '#6aac5a'], [1, '#3e7a3a']])}"/><path d="M395 290 Q330 240 260 290 Q220 320 200 340 L395 340Z" fill="${lin(0, 240, 0, 340, [[0, '#5aa04e'], [1, '#2e6a32']])}"/>`);
    const y1 = tepe(A, g, 340, 8, ['#7acc5a', '#4a9a40', '#c0f0a0']); const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([196 + Math.sin(t * 5) * 30 * t, 340 + t * t * 480]); }
    g.push(`<path d="${P([...p.map(([x, y], i) => [x - 2 - i * 1.6, y]), ...p.slice().reverse().map(([x, y], i) => [x + 2 + (20 - i) * 1.6, y])])}Z" fill="${lin(0, 340, 0, H, [[0, '#a8d4e8'], [1, '#4a96c8']])}"/>`);
    const y2 = tepe(A, g, 640, 14, ['#6ac050', '#3a8a3a', '#b8ec90']); const TY = { ton: ['#8ad860', '#4cb048', '#2a7a36', '#d8ffa0'], gov: ['#7a5034', '#4a2e1c'] }; yaprakAgac(A, g, 40, y2(40) + 10, 170, TY); yaprakAgac(A, g, 340, y2(340) + 10, 150, TY); cicekler(A, g, 660, 800, 22); } },
  vaha: { tohum: 349, ciz(A, g) { const { lin, R } = A; gok(A, g, [[0, '#3a90e8'], [.5, '#a8d4f0'], [1, '#ffe8c4']]);
    kumulP(A, g, 300, 10, ['#f8c888', '#e0a060', '#ffe4b8'], 10); const y1 = kumulP(A, g, 360, 20, ['#ffc878', '#e8a050', '#ffe4a8'], 18);
    g.push(`<ellipse cx="190" cy="440" rx="170" ry="34" fill="${lin(0, 406, 0, 474, [[0, '#7ac060'], [1, '#4a8a3a']])}"/><ellipse cx="190" cy="444" rx="138" ry="22" fill="${lin(0, 422, 0, 466, [[0, '#9ad8e8'], [1, '#2a8ab0']])}"/><path d="M90 440 q30 -4 60 0 M200 450 q30 -3 60 0" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".6"/>`);
    palmiyeP(A, g, 70, 430, 150, 1); palmiyeP(A, g, 110, 424, 110, -1); palmiyeP(A, g, 300, 428, 170, -1); palmiyeP(A, g, 260, 420, 100, 1);
    cali(A, g, 40, 448, 20, ['#8ac860', '#4a8a3a', '#2a5a24']); cali(A, g, 340, 452, 22, ['#8ac860', '#4a8a3a', '#2a5a24']);
    kumulP(A, g, 600, 26, ['#ffc070', '#e0904a', '#ffe0a0'], 30); kumulP(A, g, 780, 14, ['#f4b060', '#d08a3a', '#ffd890'], 14); } },
});

const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const hslHex = (h, s, l) => { h = (h % 360 + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join(''); };
const donustur = (svg, saat) => svg.replace(/#[0-9a-f]{6}/gi, c => { const v = hx(c), L = (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255;
  if (saat === 'gece') { if (L > .93) return kar(c, '#f4f0e0', .2); const [h, sa, l] = hsl(hx(kar(c, '#1c2c70', .4))); return hslHex(h, Math.min(1, sa * 1.15), .06 + l * .6); }
  if (saat === 'safak') { return kar(c, L > .6 ? '#ffc4d4' : '#6a5a9a', L > .6 ? .3 : .24); }
  if (saat === 'aksam') { return kar(c, L > .6 ? '#ffb070' : '#8a3a6a', L > .6 ? .28 : .3); } return c; });
export const SAHNE_ADLARI = Object.keys(SAHNE);
export function svgUret(ad, saat = '', t = 0) { const S = SAHNE[ad]; if (!S) return null; const A = arac(S.tohum + t * 977), g = []; SAAT_AN = saat; HAVA = HAVA_TARIF[ad] || null; S.ciz(A, g);
  return donustur(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${A.defs.join('')}</defs>${g.join('')}</svg>`, saat); }
