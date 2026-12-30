// The moving scene behind each project. Each one draws the project's own data (scenes-data.js).
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const random = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(v))},${a})`;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const CREAM = [251, 240, 222], GOLD = [240, 184, 96], RED = [214, 62, 74], SAND = [201, 188, 172];
const turn = ([x, y, z], a, b) => {
  const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a);
  return [X, y * Math.cos(b) - Z * Math.sin(b), y * Math.sin(b) + Z * Math.cos(b)];
};
const glow = (g, x, y, r, c, a) => {
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, rgb(c, a)); f.addColorStop(1, rgb(c, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
};
// headline text in the drawings is heavier and a bit smaller
const face = (size, head) => head ? `600 ${size * .8}px Site,Arial,sans-serif` : `450 ${size}px Site,Arial,sans-serif`;
const text = (g, s, x, y, size, c, a, serif, align = 'center') => {
  g.font = face(size, serif);
  g.textAlign = align; g.fillStyle = rgb(c, a); g.fillText(s, x, y);
};
// where the drawing sits: right of the title on a wide scene and above it on a phone. A scene without a title (data-fill) uses all the room it has, except for the line of its button on a phone.
let fill = false, under = 0;
const area = (w, h, roomy) => fill ? (w > 820 ? { x: w * .07, y: 32, w: w * .86, h: h - 72, wide: true } : { x: 22, y: 22, w: w - 44, h: h - 44 - under, wide: !!roomy && w > 540 })
  : w > 820 ? { x: w * .43, y: 34, w: Math.min(w * .57 - 56, 940), h: h - 34 - 84, wide: true } : { x: 18, y: 20, w: w - 36, h: h * .57 - 20, wide: false };
const lines = (g, s, width, size, serif) => {
  g.font = face(size, serif);
  const out = ['']; s.split(' ').forEach(k => { const n = out.length - 1, next = out[n] ? out[n] + ' ' + k : k; g.measureText(next).width > width ? out.push(k) : out[n] = next; }); return out;
};
// `even` gives the lines a similar length, so the last one isn't a single word
const evened = new Map(), evenly = (g, s, width, size, serif) => {
  g.font = face(size, serif); const k = [s, width | 0, g.measureText(s).width | 0].join('|'); // measured again when the typeface loads
  if (!evened.has(k)) { let L = lines(g, s, width, size, serif); const n = L.length; for (let w = width - 6; n > 1; w -= 6) { const next = lines(g, s, w, size, serif); if (next.length > n) break; L = next; } evened.set(k, L); }
  return evened.get(k);
};
const block = (g, s, x, y, width, size, c, a, serif, even) => { const L = (even ? evenly : lines)(g, s, width, size, serif); L.forEach((l, i) => text(g, l, x, y + i * size * 1.22, size, c, a, serif, 'left')); return L.length * size * 1.22; };
const dot = (g, x, y, r, c, a) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = rgb(c, a); g.fill(); };
const wire = (g, A, B, c, a, width = 1) => { const m = (A[0] + B[0]) / 2; g.beginPath(); g.moveTo(...A); g.bezierCurveTo(m, A[1], m, B[1], ...B); g.strokeStyle = rgb(c, a); g.lineWidth = width; g.stroke(); };
const along = (A, B, u) => { const m = (A[0] + B[0]) / 2, v = 1 - u; return [v * v * v * A[0] + 3 * v * v * u * m + 3 * v * u * u * m + u * u * u * B[0], v * v * v * A[1] + 3 * v * v * u * A[1] + 3 * v * u * u * B[1] + u * u * u * B[1]]; };
const column = (n, x, top, bottom) => Array.from({ length: n }, (_, i) => [x, n < 2 ? (top + bottom) / 2 : mix(top, bottom, i / (n - 1))]);

/* A layered network. A signal (0 to 1) crosses it from left to right along `path`, one lit set of nodes per layer. */
function net(g, layers, path, signal, c, size, base = .055) {
  const steps = layers.length - 1, at = signal * steps;
  for (let k = 0; k < steps; k++) layers[k].forEach((A, i) => layers[k + 1].forEach((B, j) => {
    const hot = path[k].includes(i) && path[k + 1].includes(j), u = clamp(at - k);
    wire(g, A, B, CREAM, base);
    if (!hot || u <= 0) return;
    wire(g, A, B, c, .5 * ease(u) * (signal < 1 ? 1 : .8), 1.3);
    if (u < 1) { const [x, y] = along(A, B, u); glow(g, x, y, size * 3, c, .5); dot(g, x, y, size * .5, [255, 255, 255], 1); }
  }));
  layers.forEach((L, k) => L.forEach(([x, y], i) => {
    const hot = path[k].includes(i) ? ease((at - k + .15) * 5) : 0;
    if (hot) glow(g, x, y, size * 4, c, .4 * hot);
    dot(g, x, y, size * (1 + .3 * hot), blend(CREAM, c, hot), .4 + .6 * hot);
  }));
}
const some = (r, n, k) => { const s = new Set(); while (s.size < k) s.add(Math.floor(r() * n)); return [...s]; };

/* Spotify: a review goes in, the network decides what it is about, and that subject moves up the list. */
function spotify() {
  const D = DATA.reviews, GREEN = [84, 204, 120], total = D.areas.map(([n, s]) => [n === 'Other' ? 'Something else' : n, s.reduce((a, b) => a + b)]).filter(x => x[0] !== 'Something else').concat([['Something else', 9771]]);
  const r = random(5), paths = DATA.quotes.map(([, to]) => [some(r, 9, 5), some(r, 12, 4), some(r, 10, 3), [total.findIndex(x => x[0] === to)]]);
  const play = (g, x, y, s) => { dot(g, x, y, s, GREEN, 1); g.beginPath(); g.moveTo(x - s * .3, y - s * .45); g.lineTo(x + s * .5, y); g.lineTo(x - s * .3, y + s * .45); g.closePath(); g.fillStyle = '#0d1410'; g.fill(); };
  return (g, w, h, t) => {
    const a = area(w, h), big = a.wide, beat = t / 4, i = Math.floor(beat) % paths.length, ph = beat % 1, sig = clamp((ph - .12) / .5), done = clamp((t % 52) / 36), show = ease(ph * 9) * ease((1 - ph) * 9), read = Math.round(D.total * ease(done));
    glow(g, a.x + a.w * .3, a.y + a.h * .5, a.h * .8, [30, 120, 66], .24);
    // the review being read
    const qs = big ? 27 : 20; text(g, 'Reading a review', a.x, a.y + 12, big ? 15 : 13, GREEN, 1, false, 'left');
    block(g, `“${DATA.quotes[i][0]}”`, a.x, a.y + (big ? 46 : 36), a.w, qs, CREAM, show, true, true);
    // the network, and the subjects as a playlist
    const top = a.y + (big ? 92 : 92), bottom = a.y + a.h - (big ? 66 : 44), lx = a.x + a.w * (big ? .54 : .42), step = (bottom - top) / total.length, rows = total.map((_, k) => [lx, top + step * (k + .5)]);
    const L = [column(9, a.x + 6, top + 6, bottom - 6), column(12, mix(a.x, lx, .36), top, bottom), column(10, mix(a.x, lx, .68), top + 4, bottom - 4), rows];
    net(g, L, paths[i], sig, GREEN, big ? 4.6 : 3);
    total.forEach(([name, n], k) => {
      const on = k === paths[i][3][0] ? ease((sig - .92) * 14) * ease((1 - ph) * 9) : 0, y = rows[k][1], fs = big ? 18 : 14, c = blend(CREAM, GREEN, on), x = lx + (big ? 26 : 14);
      if (on > .02) { g.fillStyle = rgb(CREAM, .08 * on); g.fillRect(lx + 10, y - step * .46, a.x + a.w - lx - 10, step * .92); }
      if (big) { if (on > .5) for (let b = 0; b < 4; b++) { const H = 4 + 11 * Math.abs(Math.sin(t * (5 + b * 1.7) + b)); g.fillStyle = rgb(GREEN); g.fillRect(x + b * 4, y + 6 - H, 2.6, H); } else text(g, String(k + 1), x + 7, y + 6, 15, SAND, .8); }
      text(g, name, x + (big ? 32 : 0), y + fs * .33, fs, c, 1, false, 'left');
      text(g, Math.round(n * ease(done)).toLocaleString('en-US'), a.x + a.w - 8, y + fs * .33, fs, c, .95, false, 'right');
      const bw = a.x + a.w - 8 - x - (big ? 32 : 0); g.fillStyle = rgb(CREAM, .1); g.fillRect(x + (big ? 32 : 0), y + fs * .75, bw, 2.5); g.fillStyle = rgb(GREEN, .55 + .45 * on); g.fillRect(x + (big ? 32 : 0), y + fs * .75, bw * n / total[0][1] * ease(done), 2.5);
    });
    // the player
    const y = a.y + a.h - (big ? 20 : 12), s = big ? 17 : 12, x = a.x + s * 2 + 14, right = big ? 176 : 118; play(g, a.x + s, y, s);
    g.fillStyle = rgb(CREAM, .2); g.fillRect(x, y - 2, a.x + a.w - x - right, 4); g.fillStyle = rgb(GREEN); g.fillRect(x, y - 2, (a.x + a.w - x - right) * ease(done), 4); dot(g, x + (a.x + a.w - x - right) * ease(done), y, 6, CREAM, 1);
    text(g, `${read.toLocaleString('en-US')} reviews`, a.x + a.w - 4, y + 5, big ? 17 : 13, CREAM, 1, false, 'right');
  };
}

/* Wiki: a question goes through every page, the pages that answer it light up, and the answer names them. */
function wiki() {
  const { nodes, links, pos } = DATA.wiki, P = pos.map(p => { const l = Math.hypot(...p) / 100; return p.map(v => v / 100 * l ** -.45); }), near = nodes.map(() => []);
  links.forEach(([a, b]) => { near[a].push(b); near[b].push(a); });
  const order = nodes.map(([, kind], i) => (kind ? 100 : 0) - near[i].length);
  const asks = DATA.asks.map(q => ({ ...q, on: q.on.map(n => nodes.findIndex(x => x[0] === n)) }));
  return (g, w, h, t, mx, my) => {
    const A = area(w, h), big = A.wide, T = 11, beat = t / T, q = asks[Math.floor(beat) % asks.length], u = (beat % 1) * T, out = ease((T - u) * 2), fs = big ? 28 : 20;
    const typed = q.q.slice(0, Math.ceil(clamp(u / 1.5) * q.q.length)), scan = clamp((u - 1.4) / 2), lit = ease((u - 3.2) * 1.6) * out, say = ease((u - 4.6) * 1.5) * out;
    text(g, 'Question', A.x, A.y + 12, big ? 15 : 13, GOLD, 1, false, 'left'); block(g, typed, A.x, A.y + (big ? 46 : 36), A.w, fs, CREAM, out, true);
    const top = A.y + (big ? 86 : 72), bottom = A.y + A.h - (big ? 104 : 96), s = { x: A.x + A.w * .5, y: (top + bottom) / 2, r: (bottom - top) / 2 }, a = Math.sin(t * .1) * .7 + mx * .6, b = .16 + my * .3;
    glow(g, s.x, s.y, s.r * 2, [190, 60, 70], .36);
    const p = P.map(v => { const [x, y, z] = turn(v, a, b), f = 3 / (3 - z); return [s.x + x * f * (big ? Math.min(A.w * .46, s.r * 2.1) : A.w * .42), s.y - y * f * s.r * .92, z, f]; }), sx = A.x + scan * A.w;
    const hot = i => q.on.includes(i) ? lit : 0, wave = i => scan > 0 && scan < 1 ? clamp(1 - Math.abs(p[i][0] - sx) / (A.w * .1)) : 0;
    links.forEach(([i, j]) => {
      const F = p[i], G = p[j], on = Math.max(hot(i), hot(j)), v = Math.max(wave(i), wave(j)) * .4;
      g.beginPath(); g.moveTo(F[0], F[1]); g.lineTo(G[0], G[1]); g.strokeStyle = rgb(on ? GOLD : CREAM, .1 + v + .55 * on); g.lineWidth = on ? 1.6 : 1; g.stroke();
      if (on > .2) { const [X, Y] = hot(i) ? [G, F] : [F, G], k = (t * .7 + i * .13) % 1; dot(g, mix(X[0], Y[0], k), mix(X[1], Y[1], k), 2.4, [255, 255, 255], on); }
    });
    nodes.map((_, i) => i).sort((i, j) => hot(i) - hot(j) || p[i][2] - p[j][2]).forEach(i => {
      const [x, y, z, f] = p[i], [name, kind] = nodes[i], on = hot(i), v = wave(i), d = clamp((z + 1.1) / 2), r = [8, 5, 4][kind] * f * (big ? 1 : .7) * (1 + on * .8);
      glow(g, x, y, r * (3.4 + 3 * on), on ? GOLD : CREAM, .14 + .3 * Math.max(on, v)); dot(g, x, y, r, blend(kind ? CREAM : GOLD, GOLD, on), Math.max(on, v, .4 + .5 * d));
    });
    const taken = [];
    nodes.map((_, i) => i).sort((i, j) => hot(j) - hot(i) || order[i] - order[j]).forEach(i => {
      const [x, y, z, f] = p[i], [name, kind] = nodes[i], on = hot(i), see = Math.max(on, kind ? big ? .62 - .3 * lit : 0 : .95 - .25 * lit); if (see < .05) return;
      const size = on ? big ? 21 : 15 : kind ? 13 : big ? 20 : 14, serif = !kind || on > .5; g.font = face(size, serif);
      const e = g.measureText(name).width / 2, X = clamp(x, A.x + e, A.x + A.w - e), Y = y - 6 * f - 6, box = [X - e - 5, Y - size, X + e + 5, Y + 5];
      if (taken.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) return; taken.push(box);
      g.fillStyle = rgb([70, 15, 27], .72 * see); g.beginPath(); g.roundRect(X - e - 4, Y - size * .92, e * 2 + 8, size * 1.24, 3); g.fill(); g.shadowColor = '#3a0b15'; g.shadowBlur = 9; text(g, name, X, Y, size, on ? [255, 220, 150] : CREAM, see, serif); g.shadowBlur = 0;
    });
    const y = A.y + A.h - (big ? 72 : 70); text(g, u < 3.2 ? 'Looking through the notes' : q.on.length ? 'Answer, from the notes that are lit' : 'Answer', A.x, y, big ? 15 : 13, GOLD, u < 1.4 ? 0 : 1, false, 'left');
    block(g, q.a, A.x, y + (big ? 28 : 21), A.w, big ? 20 : 15.5, CREAM, say, false, true);
  };
}

/* Language model: the words go in, and it says how likely each next word is. Before and after training. */
function words() {
  const M = DATA.model, r = random(11), N = [10, 12, 12, 10], hid = M.map(() => [0, 1].map(() => N.map(n => some(r, n, 4))));
  return (g, w, h, t) => {
    const A = area(w, h), big = A.wide, T = 11, beat = t / T, m = M[Math.floor(beat) % M.length], q = Math.floor(beat) % M.length, u = (beat % 1) * T, after = u > 4.6, v = after ? u - 4.6 : u, sig = clamp((v - .5) / 1.7), res = after ? m.after : m.before, out = ease((T - u) * 2), grow = ease((v - 2.1) / .7), W = m.s.split(' ');
    glow(g, A.x + A.w * .4, A.y + A.h * .55, A.h * .8, [120, 84, 48], .34);
    text(g, after ? 'After training' : 'Before training', A.x, A.y + 12, big ? 15 : 13, GOLD, 1, false, 'left');
    const fs = big ? 27 : 20, last = lines(g, m.s, A.w - (big ? 90 : 60), fs, true), lw = g.measureText(last[last.length - 1] + ' ').width, ly = A.y + (big ? 46 : 36) + (last.length - 1) * fs * 1.22;
    block(g, m.s, A.x, A.y + (big ? 46 : 36), A.w - (big ? 90 : 60), fs, CREAM, out, true);
    if (after && grow > .5) text(g, res[0][0], A.x + lw, ly, fs, GOLD, grow * out, true, 'left'); else { g.fillStyle = rgb(GOLD, .8 * out); g.fillRect(A.x + lw, ly + 4, big ? 70 : 46, 2); }
    const top = A.y + (big ? 104 : 96), bottom = A.y + A.h - (big ? 34 : 30), x0 = A.x + (big ? 92 : 62), x1 = A.x + A.w * (big ? .68 : .62), y0 = top + (bottom - top) * .04;
    const input = column(W.length, x0, y0, bottom - (y0 - top)), output = column(5, x1, top + (bottom - top) * .12, bottom - (bottom - top) * .12), H = (big ? N : N.slice(0, 2)).map((n, k, all) => column(n, mix(x0, x1, (k + 1) / (all.length + 1)), top, bottom));
    const best = after ? [0] : [0, 1, 2, 3, 4], set = hid[q][+after].slice(0, H.length);
    net(g, [input, ...H, output], [W.map((_, i) => i), ...set, best], sig * out, GOLD, big ? 4.6 : 3, .05);
    W.forEach((k, i) => text(g, k, x0 - (big ? 14 : 9), input[i][1] + 5, big ? 16 : 12.5, CREAM, clamp(v * 5 - i * .3) * out, false, 'right'));
    res.forEach(([k, p], i) => {
      const [x, y] = output[i], hot = after && !i, c = hot ? GOLD : CREAM, bx = x + (big ? 18 : 12), bw = A.x + A.w - bx - (big ? 62 : 40);
      text(g, k, bx, y + 1, big ? hot ? 24 : 18 : 14, c, grow * out, hot, 'left'); text(g, p < 1 ? '<1%' : Math.round(p) + '%', A.x + A.w, y + 12, big ? 16 : 12.5, c, grow * out, false, 'right');
      g.fillStyle = rgb(CREAM, .12 * out); g.fillRect(bx, y + 8, bw, 4); g.fillStyle = rgb(c, .9 * out); g.fillRect(bx, y + 8, bw * p / 100 * grow, 4);
    });
    if (big) { text(g, 'Words so far', x0, bottom + 28, 14, SAND, .9); text(g, 'The network', (x0 + x1) / 2, bottom + 28, 14, SAND, .9); text(g, 'Next word', x1 + 18, bottom + 28, 14, SAND, .9, false, 'left'); }
  };
}

/* Alta: a flight over the course of the Big Alta 50K, on its real terrain, with the climb profile and the aid stations. */
function alta() {
  const D = FLY, W = D.w, H = D.h, C = D.cell, UP = 1.45, raw = atob(D.z), Z = new Float32Array(W * H), hx = i => (i - W / 2) * C;
  for (let j = 0, first = D.first; j < H; j++) for (let i = 0, z = 0; i < W; i++) { const d = raw.charCodeAt(j * W + i) << 24 >> 24; if (!i) z = first += d; else z += d; Z[j * W + i] = z; }
  const ground = (x, y) => { x = clamp(x / C + W / 2, 0, W - 1.01); y = clamp(y / C + H / 2, 0, H - 1.01); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * W + i; return ((Z[k] * (1 - u) + Z[k + 1] * u) * (1 - v) + (Z[k + W] * (1 - u) + Z[k + W + 1] * u) * v) * UP; };
  // the camera follows a calmer version of the course
  const R = D.route.map(([u, v, e]) => [(u - W / 2) * C, (v - H / 2) * C, e]), n = R.length, calm = (P, s) => P.map((_, i) => { let a = 0, b = 0, w = 0; for (let k = -s * 2; k <= s * 2; k++) { const p = P[clamp(i + k, 0, n - 1)], g = Math.exp(-k * k / s / s); a += p[0] * g; b += p[1] * g; w += g; } return [a / w, b / w]; });
  const way = calm(R, 16), dir = calm(way.map((p, i) => { const a = way[Math.max(0, i - 14)], b = way[Math.min(n - 1, i + 14)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), 26);
  const at = (P, s) => { const i = clamp(s | 0, 0, n - 2), u = s - i; return P[i].map((v, k) => mix(v, P[i + 1][k], u)); };
  const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const eye = (s, orbit, lift) => { const p = at(way, s), d = unit([...at(dir, s), 0]), c = Math.cos(orbit), q = Math.sin(orbit), f = [d[0] * c - d[1] * q, d[0] * q + d[1] * c], E = [p[0] - f[0] * 1350, 0, p[1] - f[1] * 1350]; let top = 0; for (let k = 0; k <= 6; k++) top = Math.max(top, ground(mix(E[0], p[0], k / 7), mix(E[2], p[1], k / 7)) - k * 70); E[1] = Math.max(top + 230, ground(...p) + 520) + lift; return [E, [p[0] + f[0] * 500, ground(...p) + 20, p[1] + f[1] * 500]]; };
  const heights = Array.from({ length: n }, (_, i) => eye(i, 0, 0)[0][1]), level = heights.map((_, i) => { let a = 0, w = 0; for (let k = -24; k <= 24; k++) { const g = Math.exp(-k * k / 200); a += heights[clamp(i + k, 0, n - 1)] * g; w += g; } return a / w; });

  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: true, preserveDrawingBuffer: true }), wide = gl && gl.getExtension('OES_element_index_uint'), SKY = [.87, .78, .66];
  let draw3;
  if (wide) {
    const sun = unit([-.62, .5, -.6]), V = new Float32Array(W * H * 7), I = new Uint32Array((W - 1) * (H - 1) * 6);
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, l = Z[j * W + Math.max(0, i - 1)], r = Z[j * W + Math.min(W - 1, i + 1)], t = Z[Math.max(0, j - 1) * W + i], b = Z[Math.min(H - 1, j + 1) * W + i], N = unit([(l - r) * UP, 2 * C, (t - b) * UP]);
      let lit = 1; for (let m = 1; m < 26; m++) { const x = i + sun[0] * m * 1.3, y = j + sun[2] * m * 1.3; if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) break; lit = Math.min(lit, 1 - clamp((Z[(y | 0) * W + (x | 0)] - Z[k] - sun[1] * m * 1.3 * C / UP) / 40)); }
      const around = (l + r + t + b) / 4 - Z[k]; V.set([hx(i), Z[k] * UP, (j - H / 2) * C, N[0], N[2], lit, around], k * 7);
      if (i < W - 1 && j < H - 1) { I.set([k, k + W, k + 1, k + 1, k + W, k + W + 1], o); o += 6; }
    }
    // the course, as a ribbon on the ground
    const S = 6, T = []; for (let i = 0; i < (n - 1) * S; i++) { const p = at(R, i / S), q = at(R, Math.min(n - 1.001, i / S + .4)), d = unit([q[0] - p[0], q[1] - p[1], 0]); [-1, 1].forEach(e => { const x = p[0] - d[1] * e * 13, y = p[1] + d[0] * e * 13; T.push(x, Math.max(ground(x, y), ground(p[0], p[1])) + 9, y, i / S, e); }); }
    const make = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'precision highp float;' + fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('flyover: ' + gl.getProgramInfoLog(p) + [...gl.getAttachedShaders(p)].map(s => gl.getShaderInfoLog(s))); return p; };
    const air = `vec3 air(vec3 c,float d){return mix(c,vec3(${SKY}),1.-exp(-pow(d/8200.,1.8)));}`;
    const land = make('attribute vec3 p;attribute vec4 a;uniform mat4 m;uniform vec3 e;varying vec3 w;varying vec4 v;varying float d;void main(){w=p;v=a;d=distance(p,e);gl_Position=m*vec4(p,1.);}', `varying vec3 w;varying vec4 v;varying float d;${air}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 g=w.xz;float big=s(g/420.),mid=s(g/110.),fine=s(g/24.),near=exp(-d/2600.);
vec3 n=normalize(vec3(v.x,sqrt(max(.02,1.-v.x*v.x-v.y*v.y)),v.y));n=normalize(n+near*vec3(s(g/20.)-.5,0,s(g/20.+40.)-.5)*.5);
float tree=smoothstep(.42,.62,.34+clamp(-v.y,-.4,.5)*.55+clamp(v.w,-6.,9.)*.035+big*.28+mid*.2-.12);tree*=mix(1.,.62+.38*smoothstep(.2,.7,s(g/13.)),near);
vec3 grass=mix(vec3(.60,.50,.30),vec3(.45,.45,.25),big*.7+mid*.3)*(.9+.2*fine),wood=mix(vec3(.13,.19,.12),vec3(.24,.29,.16),fine);
float l=max(0.,dot(n,vec3(${sun})))*v.z;vec3 c=mix(grass,wood,tree)*(vec3(.36,.40,.47)+vec3(1.18,.98,.72)*l*1.25);vec2 b=vec2(${(W / 2 * C).toFixed(1)},${(H / 2 * C).toFixed(1)})-abs(g);c=mix(vec3(${SKY}),air(c,d),smoothstep(0.,1900.,min(b.x,b.y)));gl_FragColor=vec4(c,1.);}`);
    const trail = make('attribute vec3 p;attribute vec2 a;uniform mat4 m;uniform vec3 e;varying vec2 v;varying float d;void main(){v=a;d=distance(p,e);gl_Position=m*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}', `varying vec2 v;varying float d;uniform float at;${air}
void main(){float o=smoothstep(1.,.55,abs(v.y)),f=step(v.x,at);vec3 c=mix(vec3(1.,.96,.88),vec3(.62,.10,.17),f);gl_FragColor=vec4(mix(c,air(c,d),.55),o*mix(.78,1.,f));}`);
    const buf = (k, d) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, gl.STATIC_DRAW); return b; }, vb = buf(gl.ARRAY_BUFFER, V), ib = buf(gl.ELEMENT_ARRAY_BUFFER, I), tb = buf(gl.ARRAY_BUFFER, new Float32Array(T));
    const run = (P, b, size, m, e) => { gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, b); [['p', 3, 0], ['a', size, 12]].forEach(([k, c, o]) => { const l = gl.getAttribLocation(P, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 12 + size * 4, o); }); gl.uniformMatrix4fv(gl.getUniformLocation(P, 'm'), false, m); gl.uniform3fv(gl.getUniformLocation(P, 'e'), e); };
    draw3 = (w, h, m, e, s) => {
      const k = Math.min(devicePixelRatio || 1, 1.5), cw = Math.round(w * k), ch = Math.round(h * k); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      run(land, vb, 4, m, e); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); run(trail, tb, 2, m, e); gl.uniform1f(gl.getUniformLocation(trail, 'at'), s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, T.length / 5);
    };
  }
  const stops = [['Start', 0], ...D.aid, ['Finish', D.km]], low = Math.min(...R.map(p => p[2])), high = Math.max(...R.map(p => p[2])), LAP = 110;
  return (g, w, h, t, mx, my) => {
    const big = w > 820, s = clamp((t % LAP - 2) / (LAP - 6)) * (n - 1.001), km = s / (n - 1) * D.km, [E, L] = eye(s, Math.sin(t * .05) * .22 + mx * .9, 0); E[1] = mix(level[s | 0], level[Math.min(n - 1, (s | 0) + 1)], s % 1) - my * 260;
    const F = unit(sub(L, E)), X = unit(cross(F, [0, 1, 0])), U = cross(X, F), f = 1 / Math.tan(big ? .46 : .56), A = w / h, near = 40, far = 26000, shift = big && !fill ? .2 : 0, lift = big || fill ? 0 : .34;
    const col = [[X[0], U[0], -F[0]], [X[1], U[1], -F[1]], [X[2], U[2], -F[2]], [-dotp(X, E), -dotp(U, E), dotp(F, E)]], a = (far + near) / (near - far), b = 2 * far * near / (near - far);
    const m = new Float32Array(col.flatMap(([x, y, z], i) => [x * f / A - z * shift, y * f - z * lift, z * a + (i === 3 ? b : 0), -z]));
    const put = (x, y, z) => { const q = [0, 1, 2, 3].map(r => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]); return [(q[0] / q[3] * .5 + .5) * w, (.5 - q[1] / q[3] * .5) * h, q[3]]; };
    if (draw3) { const hz = put(E[0] + F[0] * 20000, E[1] - 700, E[2] + F[2] * 20000)[1], v = g.createLinearGradient(0, 0, 0, Math.max(40, hz)); v.addColorStop(0, '#7f8f9a'); v.addColorStop(.6, '#c2b7a6'); v.addColorStop(1, rgb(SKY.map(x => x * 255 | 0))); g.fillStyle = v; g.fillRect(0, 0, w, h); draw3(w, h, m, E, s); g.drawImage(cv, 0, 0, w, h); }
    // aid stations and me
    g.shadowColor = '#17120f'; g.shadowBlur = 10;
    D.aid.forEach(([name, k]) => { const p = at(R, k / D.km * (n - 1)), y = ground(p[0], p[1]), q = put(p[0], y, p[1]), o = put(p[0], y + 170, p[1]), al = clamp((7500 - q[2]) / 2500) * clamp((q[2] - 250) / 300); if (al <= 0 || !draw3) return; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(o[0], o[1]); g.strokeStyle = rgb(CREAM, al); g.lineWidth = 1.5; g.stroke(); dot(g, q[0], q[1], 4, CREAM, al); text(g, name, o[0], o[1] - 8, big ? 18 : 15, CREAM, al * clamp((Math.min(o[0], w - o[0]) - 80) / 30)); });
    const me = at(R, s), M = put(me[0], ground(me[0], me[1]) + 12, me[1]); if (draw3) { dot(g, M[0], M[1], big ? 9 : 7, [255, 255, 255], 1); g.shadowBlur = 0; dot(g, M[0], M[1], big ? 6 : 4.5, [158, 26, 44], 1); }
    g.shadowBlur = 0;
    // the climb profile
    const Q = big ? { x: w * .5, w: w * .5 - 170, y: h - 92, h: 62 } : { x: 18, w: w - 36, y: 74, h: 44 }, px = k => Q.x + k / D.km * Q.w, py = e => Q.y + Q.h - (e - low) / (high - low) * Q.h;
    if (big) { const v = g.createLinearGradient(0, h - 210, 0, h); v.addColorStop(0, 'rgba(15,9,8,0)'); v.addColorStop(1, 'rgba(15,9,8,.72)'); g.fillStyle = v; g.fillRect(0, h - 210, w, 210); }
    else { const v = g.createLinearGradient(0, 0, 0, 170); v.addColorStop(0, 'rgba(15,9,8,.72)'); v.addColorStop(1, 'rgba(15,9,8,0)'); g.fillStyle = v; g.fillRect(0, 0, w, 170); }
    const area2 = (to, c, al) => { g.beginPath(); g.moveTo(px(0), Q.y + Q.h); for (let i = 0; i <= to; i += 3) g.lineTo(px(i / (n - 1) * D.km), py(R[i][2])); g.lineTo(px(to / (n - 1) * D.km), Q.y + Q.h); g.closePath(); g.fillStyle = rgb(c, al); g.fill(); };
    area2(n - 1, CREAM, .34); area2(s | 0, CREAM, .95); dot(g, px(km), py(me[2]), 5, [255, 255, 255], 1);
    const next = stops.find(x => x[1] > km + .05) || stops[stops.length - 1], ty = Q.y - 18;
    text(g, `Km ${Math.round(km)} of ${Math.round(D.km)}`, Q.x, ty, big ? 19 : 16, CREAM, 1, false, 'left'); text(g, `${big ? 'Elevation ' : ''}${Math.round(me[2])} m`, Q.x + Q.w * (big ? .3 : .36), ty, big ? 17 : 15, CREAM, .9, false, 'left'); text(g, `Next: ${next[0]}`, Q.x + Q.w, ty, big ? 17 : 15, CREAM, .9, false, 'right');
  };
}

/* Golf: the app follows the body through the swing, measures it, picks one problem and builds a plan for it. */
function golf() {
  const key = [[0, 0, 0, 0], [.9, 0, 0, 0], [2.3, -2.75, -1.55, -1], [2.55, -2.75, -1.6, -1], [3.02, .04, 0, .35], [3.75, 2.75, 1.75, 1], [5.4, 2.8, 1.8, 1], [6.2, 0, 0, 0]];
  const at = t => { const k = key.findIndex((x, i) => i && t <= x[0]), A = key[k - 1], B = key[k], e = (t - A[0]) / (B[0] - A[0]), u = k === 4 ? e * e : k === 5 ? 1 - (1 - e) * (1 - e) : ease(e); return A.map((v, i) => mix(v, B[i], u)); };
  const pose = t => {
    const [, arm, wrist, hip] = at(t), sway = hip > 0 ? hip * .07 : hip * .025, sh = [sway * .7, -.42], open = .19 * (1 - .45 * Math.abs(hip)), tip = clamp(arm / 2.8, -1, 1) * -.07;
    const hands = [sh[0] + Math.sin(arm) * .53, sh[1] + Math.cos(arm) * .53], dir = arm + wrist, head = [hands[0] + Math.sin(dir) * .81, hands[1] + Math.cos(dir) * .81], L = [sh[0] + open, sh[1] + tip], R = [sh[0] - open, sh[1] - tip], bend = (a, k) => [(a[0] + hands[0]) / 2 + k * .1 * Math.abs(arm) / 2.8, (a[1] + hands[1]) / 2 + .07 * Math.abs(arm) / 2.8];
    const hl = [sway + .12, .1], hr = [sway - .12, .1], lift = Math.max(0, hip);
    return { head, hands, body: [[sh[0] * .8, -.72], [sh[0], -.52], L, R, bend(L, arm > 0 ? 1 : .2), bend(R, arm < 0 ? -1 : -.2), hands, hl, hr, [.21 + sway * .5, .5], [-.2 + sway * 1.4, .5], [.27, .92], [-.27 + lift * .1, .92 - lift * .07]] };
  };
  const bones = [[0, 1], [1, 2], [1, 3], [2, 4], [4, 6], [3, 5], [5, 6], [2, 7], [3, 8], [7, 8], [7, 9], [8, 10], [9, 11], [10, 12], [2, 8], [3, 7], [1, 7], [1, 8]];
  // what gets measured, with example numbers: name, value, target, when it shows, in range or not
  const facts = [['Shoulder turn', '92°', '80° to 105°', 2.35, true], ['Tempo', '3.0 to 1', '2.7 to 3.3', 3.02, true], ['Hips open at impact', '14°', '25° to 50°', 3.3, false]];
  // then the plan: name, what to do, start, length of one swing, how many
  const plan = [['Feel it', 'Slow, without a ball', 9.6, 3, 1], ['Groove it', 'Half speed, with a ball', 12.6, 2.4, 1], ['Own it', 'Full speed', 15, 1.8, 1], ['Test it', '4 of the next 5 swings in range', 16.8, 1.3, 5]], END = 24.6;
  const GREEN = [150, 196, 128], passed = [true, true, false, true, true];
  return (g, w, h, t) => {
    const A = area(w, h, true), big = A.wide, c = t % END, stage = plan.findLastIndex(x => c >= x[2]), P = plan[stage], reps = P ? (c - P[2]) / P[3] : 0, rep = P ? Math.min(P[4], reps) : 0, q = rep >= (P ? P[4] : 1) ? 1 : rep % 1;
    // the swing: once while it gets measured, back to impact to show the problem, then once per step of the plan
    const u = P ? q < .72 ? mix(.9, 3.75, q / .72) : mix(5.4, 6.2, (q - .72) / .28) : c < 5.2 ? c : c < 5.4 ? mix(5.2, 3.75, (c - 5.2) / .2) : mix(3.75, 3.02, ease((c - 5.4) / 1.3));
    const H = big ? A.h : A.h * .62, s = Math.min(H / 2.6, big ? Math.min(A.w * .335, (A.w - 250) * .62) / 1.33 : A.w / 2.3), cx = A.x + (big ? Math.min(A.w * .25, (A.w - 250) * .38) : A.w * .5), cy = A.y + H - s * .97, p = v => [cx + v[0] * s, cy + v[1] * s], now = pose(u), problem = P ? 0 : ease((c - 7) * 2);
    glow(g, cx, cy, s * 1.6, [60, 110, 74], .34); g.strokeStyle = rgb(CREAM, .25); g.lineWidth = 1; g.beginPath(); g.moveTo(cx - s * 1.1, cy + s * .97); g.lineTo(cx + s * 1.1, cy + s * .97); g.stroke();
    // the path of the hands, which is what the app follows
    const n = 90, fade = ease((P ? 6.2 - u : 7.4 - c) * 1.6); let last;
    if (u > .9 && fade) for (let k = 0; k <= n; k++) { const v = mix(.9, Math.min(u, 3.75), k / n), Q = p(pose(v).hands), down = v > 2.55; if (last) { g.beginPath(); g.moveTo(...last); g.lineTo(...Q); g.strokeStyle = rgb(down ? GOLD : CREAM, (down ? .95 : .5) * fade); g.lineWidth = down ? 3 : 1.8; g.stroke(); } last = Q; }
    const B = now.body.map(p);
    g.beginPath(); g.moveTo(...p(now.hands)); g.lineTo(...p(now.head)); g.strokeStyle = rgb(CREAM, .4); g.lineWidth = 1.6; g.stroke(); dot(g, ...p(now.head), 3.5, CREAM, .5);
    bones.forEach(([a, b], k) => { g.beginPath(); g.moveTo(...B[a]); g.lineTo(...B[b]); g.strokeStyle = rgb(CREAM, k < 14 ? .8 : .22); g.lineWidth = k < 14 ? 2.6 : 1; g.stroke(); });
    B.forEach(([x, y], k) => { glow(g, x, y, k ? 16 : 34, GOLD, .4); dot(g, x, y, k ? big ? 5.5 : 4 : s * .085, k ? GOLD : CREAM, 1); });
    if (problem) [7, 8].forEach(k => { glow(g, ...B[k], 34, RED, .7 * problem); dot(g, ...B[k], big ? 8 : 6, [236, 96, 88], problem); });
    const f = clamp((u - 3.02) / (P ? .5 : 1.2)), side = P ? .9 : 1; if (stage !== 0 && f < 1) dot(g, ...p([.02 + f * 1.1 * side, .93 - Math.sin(f * 1.7) * .95]), Math.max(2, 4.5 - f * 2.5), [255, 255, 255], 1 - f);
    // beside it, or below it on a phone
    const x = big ? A.x + Math.min(A.w * .585, A.w - 250) : A.x, W = A.x + A.w - x, y0 = big ? A.y + A.h * .1 : A.y + H + 26, out = P ? ease((c - 9.6) * 3) : 0, gone = ease((END - c) * 3);
    text(g, P || problem ? '' : u < .9 ? 'Set-up' : u < 2.3 ? 'Backswing' : u < 2.6 ? 'Top' : u < 3.02 ? 'Downswing' : u < 3.3 ? 'Impact' : 'Finish', big ? cx : A.x, big ? Math.max(A.y + 6, cy - s * 1.36) : A.y + 14, big ? 24 : 19, CREAM, 1, true, big ? 'center' : 'left');
    if (!P) {
      if (big) text(g, 'What it measures', x, y0, 15, GOLD, 1, false, 'left');
      facts.forEach(([name, value, target, when, good], k) => {
        const a = ease((c - when) * 3) * (good ? 1 - .55 * problem : 1), col = good ? GREEN : [240, 128, 112], y = y0 + (big ? 48 + k * 82 : k * 30); if (a <= 0) return;
        dot(g, x + 5, y - 5, 5, col, a); text(g, name, x + 20, y, big ? 18 : 14, CREAM, a, false, 'left');
        text(g, value, x + (big ? 20 : W), y + (big ? 34 : 1), big ? 30 : 19, col, a, true, big ? 'left' : 'right');
        text(g, big ? 'Target ' + target : target, x + (big ? 128 : W - 66), y + (big ? 32 : 0), big ? 15 : 12, SAND, a, false, big ? 'left' : 'right');
      });
      if (problem) text(g, 'Work on this one first', x + (big ? 20 : 0), y0 + (big ? 48 + 2 * 82 + 78 : 94), big ? 24 : 18, CREAM, problem, true, 'left');
    } else {
      text(g, 'The plan for the hips', x, y0, big ? 15 : 13, GOLD, out * gone, false, 'left');
      plan.forEach(([name, what], k) => {
        const on = k === stage, y = y0 + (big ? 48 + k * 68 : 26 + k * 25), a = (on ? 1 : k < stage ? .7 : .4) * out * gone;
        if (on) glow(g, x + 5, y - 5, 20, GOLD, .5 * a); dot(g, x + 5, y - 5, 5, k <= stage ? GOLD : CREAM, a);
        text(g, name, x + 20, y + 1, big ? 24 : 17, CREAM, a, true, 'left'); text(g, what, x + (big ? 20 : 88), y + (big ? 23 : 0), big ? 15 : 12.5, SAND, a, false, 'left');
      });
      if (stage === 3) passed.forEach((ok, k) => { const a = ease((reps - k - .5) * 6) * gone, X = x + (big ? 28 : 28) + k * (big ? 32 : 26), Y = y0 + (big ? 48 + 3 * 68 + 52 : 26 + 3 * 25 + 22), R = big ? 10 : 7; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.strokeStyle = rgb(CREAM, .5 * gone); g.lineWidth = 1.2; g.stroke(); if (a > 0) dot(g, X, Y, R, ok ? GREEN : [240, 128, 112], a); });
    }
  };
}

/* Adamanta Ops, first area: the demo's walls and their inspection status, with made-up data. */
function wall() {
  const r = random(21), C = 26, L = 11, pts = [], tris = [], holds = [];
  const zones = [['Kids', 'inspected', [150, 172, 128]], ['Main boulder', 'inspected', [150, 172, 128]], ['Roped routes', 'due this week', GOLD], ['45° training', 'closed, being repaired', [226, 82, 74]]];
  const Z = (x, y) => .34 * Math.sin(x * 2.1 + .6) + .55 * Math.exp(-((x - 1.55) ** 2) * 1.6) * (y + 1) * .75 + .2 * Math.sin(x * 4.3 + y * 1.7);
  for (let j = 0; j <= L; j++) for (let i = 0; i <= C; i++) {
    const x = mix(-3.1, 3.1, (i + (j % 2 ? .5 : 0) + (r() - .5) * .55) / C), y = mix(-1.15, 1.25, clamp((j + (j && j < L ? (r() - .5) * .5 : 0)) / L));
    pts.push([x, y, Z(x, y) + (r() - .5) * .17]);
  }
  for (let j = 0; j < L; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, c = a + C + 1; j % 2 ? tris.push([a, a + 1, c + 1], [a, c + 1, c]) : tris.push([a, a + 1, c], [a + 1, c + 1, c]); }
  const depth = (x, y) => { // surface height under a hold
    for (const [a, b, c] of tris) { const A = pts[a], B = pts[b], D = pts[c], d = (B[1] - D[1]) * (A[0] - D[0]) + (D[0] - B[0]) * (A[1] - D[1]), u = ((B[1] - D[1]) * (x - D[0]) + (D[0] - B[0]) * (y - D[1])) / d, v = ((D[1] - A[1]) * (x - D[0]) + (A[0] - D[0]) * (y - D[1])) / d; if (u >= -.01 && v >= -.01 && u + v <= 1.01) return u * A[2] + v * B[2] + (1 - u - v) * D[2]; }
    return Z(x, y);
  };
  const colors = [[232, 132, 36], [243, 232, 210], [170, 44, 62], [96, 124, 116], [240, 190, 90]], routes = [];
  for (let k = 0; k < 11; k++) {
    let x = -2.75 + k * .55; const route = [];
    for (let y = -.98; y < 1.18; y += .17 + r() * .09) {
      x = clamp(x + (r() - .5) * .34, -2.95, 2.95);
      const n = 6 + Math.floor(r() * 3), size = .035 + r() * .05, shape = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, d = size * (.65 + r() * .6); return [Math.cos(a) * d * 1.25, Math.sin(a) * d]; });
      const o = { p: [x, y, depth(x, y) + .03], shape, c: colors[k % 5], k, n: route.length }; route.push(o); holds.push(o);
    }
    routes.push(route);
  }
  const climbs = [6, 5, 7, 4].map(k => routes[k]);
  return (g, w, h, t, mx, my) => {
    const wide = w > 820, a = Math.sin(t * .16) * .26 - .14 + mx * .3, b = -.05 + my * .12, R = Math.max(h * (wide ? .46 : .4), w * .195), cx = w * .5, cy = h * (wide ? .5 : fill ? .58 : .4);
    const put = p => { const [x, y, z] = turn(p, a, b), f = 4.2 / (4.2 - z); return [cx + x * f * R, cy - y * f * R, z, f]; };
    const q = pts.map(put), lx = Math.sin(t * .35) * 2.2, build = ease(t / 2.2);
    tris.map(v => [v, q[v[0]][2] + q[v[1]][2] + q[v[2]][2]]).sort((m, n) => m[1] - n[1]).forEach(([[i, j, k]]) => {
      const A = pts[i], B = pts[j], D = pts[k], U = B.map((v, n) => v - A[n]), W = D.map((v, n) => v - A[n]);
      let N = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]]; const l = Math.hypot(...N) || 1; N = N.map(v => v / l);
      const m = [(A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3, (A[2] + B[2] + D[2]) / 3], S = [lx - m[0], 1.5 - m[1], 2 - m[2]], sl = Math.hypot(...S);
      const light = clamp((N[0] * S[0] + N[1] * S[1] + N[2] * S[2]) / sl) * 5 / (1.6 + sl * sl * .62), shown = clamp(build * 2.4 - (m[0] + 3.1) / 6.2 * 1.4);
      if (shown <= 0) return;
      const zone = zones[clamp(Math.floor((m[0] + 3.1) / 1.55), 0, 3)], closed = zone === zones[3] ? .16 + .07 * Math.sin(t * 2) : 0;
      const col = blend(blend([40, 32, 27], [238, 208, 168], clamp(light * .62)), [190, 48, 48], closed);
      g.beginPath(); g.moveTo(q[i][0], q[i][1]); g.lineTo(q[j][0], q[j][1]); g.lineTo(q[k][0], q[k][1]); g.closePath();
      g.fillStyle = g.strokeStyle = rgb(col, shown); g.lineWidth = .7; g.fill(); g.stroke();
    });
    const beat = t / 6, route = climbs[Math.floor(beat) % climbs.length], ph = beat % 1, up = clamp((ph - .06) / .66) * (route.length - 1), fade = ease(ph * 8) * ease((1 - ph) * 7);
    const on = o => o.k === route[0].k ? fade : 0;
    holds.forEach(o => {
      const [x, y, , f] = put(o.p), s = f * R * (1 + .35 * on(o) * (o.n <= up ? 1 : 0)), show = clamp(build * 2.4 - (o.p[0] + 3.1) / 6.2 * 1.4 - .3), hot = on(o) * (o.n <= up ? 1 : .25);
      if (show <= 0) return;
      const near = clamp(1.35 - Math.abs(lx - o.p[0]) * .32, .42, 1);
      if (hot > .3) glow(g, x, y, s * .15, GOLD, .32 * hot);
      const path = (dx, dy) => { g.beginPath(); o.shape.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](x + u * s + dx, y - v * s + dy)); g.closePath(); };
      path(s * .012, s * .022); g.fillStyle = `rgba(12,8,6,${.5 * show})`; g.fill();
      path(0, 0); g.fillStyle = rgb(blend(o.c.map(v => v * near), GOLD, hot * .6), show); g.fill();
    });
    g.beginPath(); let last;
    route.forEach((o, i) => { if (i > up + 1) return; let p = put(o.p); if (i > up) { const u = ease(up % 1); p = [mix(last[0], p[0], u), mix(last[1], p[1], u)]; } g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); last = p; });
    g.lineJoin = 'round'; g.shadowColor = rgb(GOLD); g.shadowBlur = 16; g.strokeStyle = rgb(CREAM, .95 * fade); g.lineWidth = 2.5; g.stroke();
    if (last) { g.beginPath(); g.arc(last[0], last[1], 6.5, 0, TAU); g.fillStyle = rgb([255, 255, 255], fade); g.fill(); }
    g.shadowBlur = 0;
    zones.forEach(([name, status, c], i) => {
      if (wide ? !fill && !i : i !== 2) return;
      const x0 = -3.1 + (i + .5) * 1.55; let [x, y] = put([x0, (w > 820 ? [.62, .42, .62, .3][i] : .5), Z(x0, 1) + .25]), al = ease((t - 1.8 - i * .25) / .8);
      g.font = face(15); const line = `${name}: ${status}`, tw = g.measureText(line).width; x = clamp(x, tw / 2 + 38, w - tw / 2 - 26); y = Math.max(y, wide ? 132 : 104);
      g.fillStyle = `rgba(24,18,15,${.86 * al})`; g.beginPath(); g.rect(x - tw / 2 - 26, y - 17, tw + 40, 34); g.fill();
      g.beginPath(); g.arc(x - tw / 2 - 11, y, 5, 0, TAU); g.fillStyle = rgb(c, al); g.fill(); text(g, line, x + 3, y + 5, 15, CREAM, al);
    });
  };
}

/* The areas of the demo take turns: walls, members and payments, suppliers, shifts. */
function ops() {
  const walls = wall(), T = 10, r = random(4), GREEN = [150, 186, 128], BAD = [226, 92, 80];
  const views = [['Walls', 'Every wall has an inspection date. If something breaks, it closes until it’s fixed.'], ['Members and payments', 'Every membership gets checked at the door. If it expired, they renew and pay right there.'], ['Suppliers', 'When something runs low, the system starts the purchase, from the request to the bill.'], ['Shifts', 'Who works each day in each area, and which shifts still need someone.']];
  const label = (g, s, x, y, size, c = CREAM, a = 1, align = 'center') => s.split('\n').forEach((l, i) => text(g, l, x, y + i * size * 1.2, size, c, a, false, align));
  const person = (g, x, y, s, c, a = 1) => { dot(g, x, y - s * .95, s * .48, c, a); g.beginPath(); g.arc(x, y + s * .5, s * .8, Math.PI, 0); g.closePath(); g.fillStyle = rgb(c, a); g.fill(); };
  const check = (g, x, y, s, c, a) => { g.beginPath(); g.moveTo(x - s * .5, y); g.lineTo(x - s * .1, y + s * .4); g.lineTo(x + s * .55, y - s * .45); g.strokeStyle = rgb(c, a); g.lineWidth = s * .22; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; };
  const members = (g, b, u, big) => {
    const s = big ? 15 : 9, X = k => b.x + b.w * k, Y = k => b.y + b.h * k, desk = [X(.38), Y(.36)], inn = [X(.84), Y(.36)], pay = [X(.5), Y(.84)], fs = big ? 18 : 13;
    const road = (P, c, a) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.strokeStyle = rgb(c, a); g.lineWidth = 2; g.stroke(); }, go = (P, k) => { const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = L.reduce((x, y) => x + y); let d = k * all; for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [mix(P[i][0], P[i + 1][0], d / L[i]), mix(P[i][1], P[i + 1][1], d / L[i])]; d -= L[i]; } return P[P.length - 1]; };
    const start = [X(0), Y(.36)], good = [start, desk, inn], bad = [start, desk, [X(.38), Y(.84)], pay, [X(.66), Y(.84)], [X(.66), Y(.36)], inn];
    road(bad, BAD, .4); road(good, GREEN, .45);
    [[desk, 'Membership\ncheck', CREAM], [pay, 'Renew and pay', GOLD], [inn, 'Climbing', GREEN]].forEach(([p, n, c], i) => { const S = s * (i === 2 ? 2.6 : 2.1); glow(g, ...p, S * 2.2, c, .3); dot(g, ...p, S, [38, 30, 25], 1); g.beginPath(); g.arc(...p, S, 0, TAU); g.strokeStyle = rgb(c); g.lineWidth = 2; g.stroke(); label(g, n, p[0], i === 1 ? p[1] + S + fs * 1.3 : p[1] - S - fs * (i ? .7 : 1.9), fs); });
    for (let k = -4; k < 9; k++) {
      const ex = (k + 8) % 3 === 1, d = (u - k * 1.15) / (ex ? 7 : 4.2); if (d <= 0 || d >= 1) continue;
      const [x, y] = go(ex ? bad : good, d), seen = d > (ex ? .22 : .47), paid = ex && d > .56, c = !seen ? CREAM : ex && !paid ? BAD : GREEN;
      person(g, x, y, s, c); if (seen && big) text(g, ex ? paid ? 'Paid' : 'Expired' : 'Active', x, y - s * 1.9, 14, c, 1);
    }
  };
  const stock = [['Chalk', .82], ['Harnesses', .62], ['40 m rope', .5], ['Holds', .9], ['Shoes', .7]], chain = ['Purchase\nrequest', 'Order to the\nsupplier', 'Delivered', 'Bill\nto pay'];
  const buying = (g, b, u, big) => {
    const bh = b.h * .5, bw = b.w / stock.length, fs = big ? 16 : 12, v = u - .6, at = k => clamp((v - 2 - k * 1.45) * 1.6), base = b.y + bh, low = base - bh * .3;
    stock.forEach(([n, f], i) => {
      const it = i === 2, lev = it ? mix(mix(f, .16, ease(v / 1.8)), .92, ease((v - 5.6) * 1.2)) : f - .02 * Math.max(0, v) * (1 + i % 2), x = b.x + bw * i + bw * .2, short = lev < .3, c = short ? BAD : it && v > 5.4 ? GREEN : SAND;
      g.fillStyle = rgb(CREAM, .08); g.fillRect(x, base - bh, bw * .6, bh); g.fillStyle = rgb(c, .95); g.fillRect(x, base - bh * lev, bw * .6, bh * lev); label(g, n, x + bw * .3, base + fs * 1.4, fs, it ? GOLD : CREAM);
      if (short) label(g, 'Low', x + bw * .3, base - bh * lev - 8, fs, BAD);
    });
    g.setLineDash([5, 5]); g.beginPath(); g.moveTo(b.x, low); g.lineTo(b.x + b.w, low); g.strokeStyle = rgb(BAD, .7); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]);
    const y = b.y + b.h * (big ? .8 : .79), s = big ? 17 : 11, px = k => b.x + b.w * (.12 + .253 * k), from = [b.x + bw * 2.5, base + fs * 2];
    g.beginPath(); g.moveTo(...from); g.bezierCurveTo(from[0], y - 30, px(0), y - s * 3.4, px(0), y - s); g.strokeStyle = rgb(GOLD, .15 + .6 * at(0)); g.lineWidth = 1.6; g.stroke();
    chain.forEach((n, k) => {
      const on = at(k), x = px(k); if (k) { g.beginPath(); g.moveTo(px(k - 1) + s, y); g.lineTo(x - s, y); g.strokeStyle = rgb(CREAM, .2); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(px(k - 1) + s, y); g.lineTo(mix(px(k - 1) + s, x - s, on), y); g.strokeStyle = rgb(GOLD); g.stroke(); }
      if (on) glow(g, x, y, s * 2.6, GOLD, .45 * on); dot(g, x, y, s, blend([48, 38, 32], GOLD, on), 1); g.beginPath(); g.arc(x, y, s, 0, TAU); g.strokeStyle = rgb(GOLD, .6); g.lineWidth = 1.5; g.stroke(); check(g, x, y, s * .8, [38, 28, 20], on); label(g, n, x, y + s + fs * 1.4, fs, CREAM, .5 + .5 * on);
    });
  };
  const roles = ['Front desk', 'Coaches', 'Route setters', 'Rope techs'], gaps = [[0, 5], [1, 2], [3, 6], [2, 4]], tint = roles.map(() => Array.from({ length: 7 }, () => r()));
  const shifts = (g, b, u, big) => {
    const fs = big ? 17 : 12.5, lx = big ? 124 : 80, cw = (b.w - lx) / 7, ch = Math.min(b.h / 4.7, 74), top = b.y + ch * .5;
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => label(g, d, b.x + lx + cw * (i + .5), b.y + ch * .25, fs * .92, SAND));
    roles.forEach((n, j) => { label(g, n, b.x, top + ch * (j + .5) + 5, fs, CREAM, 1, 'left'); for (let i = 0; i < 7; i++) {
      const k = gaps.findIndex(([a, c]) => a === j && c === i), show = clamp(u * 9 - i * 2 - j), fill = k < 0 ? 1 : ease((u - 3.4 - k * 1.1) * 2.4), x = b.x + lx + cw * i + 3, y = top + ch * j + 3, c = k < 0 ? blend([108, 92, 76], [166, 142, 112], tint[j][i]) : blend([90, 34, 32], GREEN, fill);
      if (show <= 0) continue; g.fillStyle = rgb(c, show); g.fillRect(x, y, cw - 6, ch - 6); const px = x + (cw - 6) / 2, py = y + (ch - 6) / 2 + 3, s = Math.min(cw, ch) * .19;
      if (k >= 0 && fill < 1) { if (big) label(g, 'Open', px, py + 2, 14, [255, 190, 180], show * (1 - fill)); g.strokeStyle = rgb(BAD, (1 - fill) * (.6 + .4 * Math.sin(u * 6))); g.lineWidth = 2; g.strokeRect(x, y, cw - 6, ch - 6); }
      if (fill > 0) person(g, px, py - (1 - fill) * 40, s, [40, 30, 24], fill * show);
    } });
  };
  return (g, w, h, t, mx, my) => {
    const A = area(w, h), big = A.wide, k = Math.floor(t / T) % 4, u = t % T, fade = ease(u * 2.5) * ease((T - u) * 2.5), fs = big ? 17 : 15;
    g.save(); g.globalAlpha = fade;
    if (!k) { walls(g, w, h, u + 2.2 + Math.floor(t / T) * 3, mx, my); const f = g.createLinearGradient(0, 0, 0, big ? 190 : 130); f.addColorStop(0, 'rgba(18,13,10,.94)'); f.addColorStop(.55, 'rgba(18,13,10,.7)'); f.addColorStop(1, 'rgba(18,13,10,0)'); g.fillStyle = f; g.fillRect(0, 0, w, big ? 190 : 130); }
    else { glow(g, A.x + A.w * .5, A.y + A.h * .6, A.h * .8, [120, 84, 48], .3); [members, buying, shifts][k - 1](g, { x: A.x, y: A.y + (big ? 112 : 88), w: A.w, h: A.h - (big ? 112 : 88) }, u, big); }
    block(g, views[k][1], A.x, A.y + (big ? 48 : 36), A.w, big ? 20 : 15, CREAM, 1, false, true);
    g.restore();
    // which area is showing
    if (big) { let x = A.x; views.forEach(([n], i) => { text(g, n, x, A.y + 8, fs, i === k ? GOLD : SAND, i === k ? 1 : .75, false, 'left'); const W = g.measureText(n).width; if (i === k) { g.fillStyle = rgb(GOLD, .3); g.fillRect(x, A.y + 17, W, 2); g.fillStyle = rgb(GOLD); g.fillRect(x, A.y + 17, W * u / T, 2); } x += W + 28; }); }
    else { text(g, views[k][0], A.x, A.y + 12, fs, GOLD, 1, false, 'left'); views.forEach((_, i) => dot(g, A.x + A.w - 6 - (3 - i) * 15, A.y + 7, 4, i === k ? GOLD : CREAM, i === k ? 1 : .35)); }
  };
}

/* Tuck-in: the books of ten companies add up to one P&L. Then the switch of one more purchase is turned on. All numbers are the demo's own. */
function roll() {
  const GREEN = [140, 196, 150], STOP = [236, 104, 92], BLUE = [150, 182, 226];
  // sales of November 2026. The last group row is what's left after costs.
  const list = [['Chill Bill’s Air', 1348503], ['Hot Mess Heating', 816414], ['Fan Favorites', 708056], ['Airs & Graces', 549936], ['Heat Wave Goodbye', 457564], ['Pipe Dreams', 839558], ['Plumb Crazy', 801931], ['Leak Week', 632326], ['Sink or Swim', 540555], ['Drain or Shine', 440139]];
  const INTER = 53000, COSTS = 6229829, next = [['EBITDA in 2027', 15051447, 16493000], ['Debt at the end of 2027', 19707360, 23798208]];
  const T = 17, from = i => .6 + i * .5, FLY = 1.1, full = n => Math.round(n).toLocaleString('en-US'), short = n => '$' + (n / 1e6).toFixed(1) + 'M';
  return (g, w, h, t) => {
    const A = area(w, h), big = A.wide, roomy = A.w > 640, u = t % T, out = ease(u * 3) * ease((T - u) * 2), fs = roomy ? 17 : big ? 14 : 12.5, right = A.x + A.w, top = A.y + (big ? 40 : 28), bottom = A.y + A.h - (big ? 168 : 118), step = (bottom - top) / list.length;
    const x0 = A.x + (roomy ? 250 : big ? 128 : 116), px = A.x + A.w * (roomy ? .53 : .47), mid = (top + bottom) / 2, gap = Math.min(step * 1.7, big ? 52 : 34);
    glow(g, px, mid, A.h * .8, [44, 84, 150], .3);
    text(g, roomy ? 'Sales by company, November 2026' : 'Ten companies', A.x, A.y + 12, big ? 16 : 12.5, BLUE, 1, false, 'left');
    text(g, roomy ? 'The group, in one P&L' : 'One P&L', px + (big ? 24 : 14), A.y + 12, big ? 16 : 12.5, BLUE, 1, false, 'left');
    let sum = 0;
    const join = [px, mid - gap * 2];
    list.forEach(([name, n], i) => {
      const y = top + step * (i + .5), v = clamp((u - from(i)) / FLY), a = [x0 + 12, y];
      sum += n * ease((v - .85) * 7);
      text(g, name, A.x, y + fs * .33, fs, CREAM, out * (v > 0 ? 1 : .55), false, 'left');
      if (roomy) text(g, full(n), x0, y + fs * .33, fs, SAND, out * (v > 0 ? 1 : .55), false, 'right');
      wire(g, a, join, CREAM, .13 * out); if (v <= 0) return;
      const end = ease(v); g.beginPath(); for (let k = 0; k <= 30; k++) { const p = along(a, join, end * k / 30); g[k ? 'lineTo' : 'moveTo'](...p); } g.strokeStyle = rgb(GREEN, .5 * out); g.lineWidth = 1.5; g.stroke();
      if (v < 1) { const p = along(a, join, end); glow(g, ...p, big ? 18 : 11, GREEN, .5 * out); dot(g, ...p, big ? 5 : 3.5, GREEN, out); }
    });
    // the group's P&L
    const less = ease((u - 6.7) * 2), cost = ease((u - 7.5) * 2), left = ease((u - 8.3) * 2), lx = px + (big ? 24 : 14);
    [['Added up', full(sum), CREAM, 1], [roomy ? 'Sold to each other' : 'To each other', '(' + full(INTER) + ')', STOP, less], [roomy ? 'Sales of the group' : 'Sales', full(sum - INTER), CREAM, less], ['Costs', '(' + full(COSTS) + ')', CREAM, cost], ['EBITDA', full(sum - INTER - COSTS), GREEN, left]].forEach(([s, n, c, a], k) => {
      const y = mid + (k - 2) * gap; if (k === 2 || k === 4) { g.fillStyle = rgb(CREAM, .35 * a * out); g.fillRect(lx, y - gap * .55, right - lx, 1); }
      text(g, s, lx, y + fs * .33, fs, c, (.25 + .75 * a) * out, false, 'left'); text(g, n, right, y + fs * .33, fs + (k === 4 && roomy ? 3 : 0), c, a * out, false, 'right');
    });
    // the switch of the next purchase
    const y = bottom + (big ? 44 : 30), on = ease((u - 10) * 2.5), move = ease((u - 10.3) * .9), W = big ? 42 : 32, H = big ? 24 : 18;
    g.fillStyle = rgb(CREAM, .22 * out); g.fillRect(A.x, bottom + (big ? 16 : 10), A.w, 1);
    g.beginPath(); g.roundRect(A.x, y - H * .5, W, H, H / 2); g.fillStyle = rgb(blend([92, 98, 112], [70, 134, 92], on), out); g.fill(); dot(g, mix(A.x + H / 2, A.x + W - H / 2, on), y, H * .36, CREAM, out);
    text(g, on > .5 ? 'Buying Cool Story Air' : 'Buy Cool Story Air?', A.x + W + 12, y + fs * .33, fs, blend(CREAM, GREEN, on), out, false, 'left');
    next.forEach(([s, a, b], k) => {
      const Y = y + (big ? 42 : 30) + k * (big ? 38 : 26), bx = A.x + (roomy ? 230 : big ? 176 : 148), bw = right - bx - (big ? 76 : 56), c = k ? GOLD : GREEN, V = mix(a, b, move), B = big ? 14 : 10, most = 24.5e6;
      text(g, s, A.x, Y + fs * .33, fs, CREAM, out, false, 'left'); g.fillStyle = rgb(CREAM, .1 * out); g.fillRect(bx, Y - B / 2, bw, B);
      g.fillStyle = rgb(c, .45 * out); g.fillRect(bx, Y - B / 2, bw * a / most, B); g.fillStyle = rgb(c, out); g.fillRect(bx + bw * a / most, Y - B / 2, bw * (V - a) / most, B);
      text(g, short(V), right, Y + fs * .35, big ? 18 : 13, c, out, false, 'right');
    });
  };
}

const make = { 'tuck-in': roll, spotify, wiki, 'language-model': words, 'ops-walls': ops, alta, golf };
// In a card (data-clip) a picture plays the seconds that explain it best, from the first number to the second, and rests on the last one.
// It goes on while the pointer is over it and rests again at the same point. The third number is how long the whole loop takes.
const clip = { 'tuck-in': [7.6, 12.8, 17], spotify: [32, 39, 52], wiki: [3, 8, 11], 'language-model': [4.7, 9.4, 11], 'ops-walls': [2.2, 7.2, 40], alta: [16, 21, 110], golf: [3.4, 8.4, 24.6] };
document.querySelectorAll('.scene').forEach(el => {
  const top = el.querySelector('canvas'), g = top.getContext('2d'), button = el.querySelector('.pause'), full = 'fill' in el.dataset, part = 'clip' in el.dataset && clip[el.dataset.scene];
  let draw, w = 0, h = 0, t = still ? part ? part[1] : 502.9 : part ? part[0] : 0, then = 0, seen = false, paused = still, rest = false, over = false, mx = 0, my = 0, tx = 0, ty = 0, frame;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  // a window that is still opening can be a few pixels wide: nothing is drawn until it has room
  const paint = () => { mx += (tx - mx) * .06; my += (ty - my) * .06; fill = full; under = button ? 42 : 0; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); draw && w > 99 && h > 99 && draw(g, w, h, t, mx, my); };
  const loop = now => {
    frame = 0; if (!seen || paused || rest) return; const was = t; t += clamp((now - then) / 1000, 0, .05); then = now;
    if (part && !over && was % part[2] < part[1] && t % part[2] >= part[1]) rest = true;
    paint(); if (!rest) frame = requestAnimationFrame(loop);
  };
  const go = () => { if (!frame && seen && !paused && !rest) { then = performance.now(); frame = requestAnimationFrame(loop); } };
  const label = () => { if (button) button.textContent = paused ? 'Play' : 'Pause'; };
  new ResizeObserver(() => {
    w = el.clientWidth; h = el.clientHeight; if (!w) return;
    top.width = w * dpr; top.height = h * dpr;
    if (seen || draw) paint();
  }).observe(el);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting; if (!seen) { if (part && !still) { t = part[0]; rest = false; } return; }
    if (!draw) { draw = make[el.dataset.scene](); paint(); } go();
  }, { threshold: part ? .35 : .05 }).observe(el);
  el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; });
  if (part) { const card = el.closest('.card'); card.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; over = true; rest = false; go(); }); card.addEventListener('pointerleave', () => { over = false; tx = ty = 0; }); }
  if (button) button.addEventListener('click', () => { paused = !paused; label(); go(); });
  document.fonts && document.fonts.load('20px Site').then(() => draw && paint(), () => {});
  label();
});
})();
