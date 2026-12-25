// House Rules: the craft box. Wax crayon, cut paper, cardboard, tape and hand lettering, all drawn in code.
// Nothing here runs during a fight: every texture, letter and sprite is drawn once to its own canvas and reused.
window.HRArt = (() => {
  const INK = '#2b2340', PAPER = '#fffdf6', KRAFT = '#cd9a62', KRAFTD = '#9a6a3c', ME = '#ffc61f', MED = '#e08e00', THEM = '#f8402f', THEMD = '#9c1626';
  const DPR = Math.min(3, window.devicePixelRatio || 1);
  const rng = s => { let a = (s * 2654435761) | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  /* ---------- textures, in device pixels ---------- */
  function noise(n, blur, seed) { // tiling soft noise, 0..1
    const r = rng(seed); let a = Float32Array.from({ length: n * n }, r);
    for (let pass = 0; pass < 2; pass++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const b = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -blur; k <= blur; k++) s += a[((y + dy * k + n) % n) * n + (x + dx * k + n) % n]; b[y * n + x] = s / (blur * 2 + 1); } a = b; }
    let lo = 1, hi = 0; for (const v of a) { if (v < lo) lo = v; if (v > hi) hi = v; } return a.map(v => (v - lo) / (hi - lo));
  }
  const tile = (n, f) => { const c = mk(n, n), x = c.getContext('2d'), d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) f(d.data, i * 4, i % n, Math.floor(i / n), i); x.putImageData(d, 0, 0); return c; };
  const N = 256, fine = noise(N, DPR > 1.5 ? 1 : 0, 3), soft = noise(N, 6, 8), mid = noise(N, 2, 5);
  // where the wax misses the paper
  const TOOTH = tile(N, (d, o, x, y, i) => { const v = fine[i] * .62 + mid[i] * .38; d[o + 3] = Math.max(0, Math.min(1, (v - .52) * 5.5)) * 255; });
  // paper fibers, drawn over flat color
  const FIBER = tile(N, (d, o, x, y, i) => { const v = (fine[i] - .5) * .55 + (soft[i] - .5) * .45, up = v > 0; d[o] = d[o + 1] = d[o + 2] = up ? 255 : 40; d[o + 3] = Math.min(1, Math.abs(v)) * (up ? 80 : 62); });
  const flute = 4 * DPR;
  const BOARD = tile(N, (d, o, x, y, i) => { const w = Math.sin(x / N * Math.round(N / flute) * Math.PI * 2), v = w * .2 + (soft[(i * 3) % (N * N)] - .5) * .5 + (fine[i] - .5) * .55, up = v > 0; d[o] = up ? 255 : 74; d[o + 1] = up ? 226 : 40; d[o + 2] = up ? 178 : 12; d[o + 3] = Math.min(1, Math.abs(v)) * 105; });
  const over = (c, t) => { c.save(); const p = c.createPattern(t, 'repeat'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = p; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };

  /* ---------- shapes: plain lists of points ---------- */
  const C = (x, y, a, b = a, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2 + .3; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; });
  const V = (s, closed = true) => { const p = Array.isArray(s) ? s : s.trim().split(/\s+/).map(q => q.split(',').map(Number)), out = []; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); out.push(a, a); for (let k = 1; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } if (!closed) out.push(p[p.length - 1], p[p.length - 1]); return out; };
  const B = (x, y, w, h, r = 2) => { r = Math.min(r, w / 2, h / 2); return V([[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]]).filter((p, i, a) => i === 0 || p !== a[i - 1]); };
  const arc = (x, y, r, a, b, n = 10, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * ry]; });
  const star = (x, y, R, r, n = 5, t = -Math.PI / 2) => V(Array.from({ length: n * 2 }, (_, i) => { const a = t + i * Math.PI / n, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
  const move = (pts, x, y, k = 1, t = 0) => pts.map(([a, b]) => [x + (a * Math.cos(t) - b * Math.sin(t)) * k, y + (a * Math.sin(t) + b * Math.cos(t)) * k]);
  function trace(pts, closed) { const p = new Path2D(), n = pts.length; if (!n) return p; if (closed) { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) p.quadraticCurveTo(...pts[i], ...m(pts[i], pts[(i + 1) % n])); p.closePath(); } else { p.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); p.lineTo(...pts[n - 1]); } return p; }

  /* ---------- the pen ---------- */
  let T = mk(4, 4), TX = T.getContext('2d');
  class Pen {
    constructor(c, seed = 1, wob = .45) { this.c = c; this.r = rng(seed); this.w = wob; }
    shake(pts, k = 1) { const w = this.w * k; let ox = 0, oy = 0; return pts.map(([x, y]) => { ox = ox * .5 + (this.r() - .5) * w * 1.6; oy = oy * .5 + (this.r() - .5) * w * 1.6; return [x + ox, y + oy]; }); }
    // draw something on a scrap of paper the size of the shape, rub the tooth out of it, then lay it down
    scrap(pts, pad, press, f) {
      const m = this.c.getTransform(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) for (const sx of [-pad, pad]) for (const sy of [-pad, pad]) { const a = m.a * (x + sx) + m.c * (y + sy) + m.e, b = m.b * (x + sx) + m.d * (y + sy) + m.f; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.c.canvas.width, Math.ceil(x1)); y1 = Math.min(this.c.canvas.height, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return;
      if (T.width < w || T.height < h) { T = mk(Math.max(w, T.width), Math.max(h, T.height)); TX = T.getContext('2d'); } else { TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, w + 1, h + 1); }
      TX.save(); TX.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); f(TX); TX.restore();
      if (press < 1) { TX.save(); TX.setTransform(1, 0, 0, 1, 0, 0); TX.globalCompositeOperation = 'destination-out'; TX.globalAlpha = 1 - press; TX.fillStyle = TX.createPattern(TOOTH, 'repeat'); TX.translate(this.r() * 200 | 0, this.r() * 200 | 0); TX.fillRect(-256, -256, w + 512, h + 512); TX.restore(); }
      this.c.save(); this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.drawImage(T, 0, 0, w, h, x0, y0, w, h); this.c.restore();
    }
    fill(pts, col, o = {}) { // colored in: a flat wash of wax with the strokes showing
      const q = this.shake(pts), path = trace(q, true), a = o.a ?? -.7 + (this.r() - .5) * .3, g = o.gap || 2.3; let X = 0, Y = 0, R = 0; for (const p of q) { X += p[0] / q.length; Y += p[1] / q.length; } for (const p of q) R = Math.max(R, Math.hypot(p[0] - X, p[1] - Y)); R += 2;
      const lo = mix(col, o.dark || INK, o.hatch || .16), hi = mix(col, '#ffffff', .3); if (!o.bare) { this.c.fillStyle = mix(col, '#ffffff', .4); this.c.fill(path); } // white paper shows through the wax, not whatever is behind it
      this.scrap(q, 2, o.press ?? .55, c => { c.fillStyle = col; c.globalAlpha = o.base ?? .9; c.fill(path); c.save(); c.clip(path); c.translate(X, Y); c.rotate(a); c.lineCap = 'round'; for (let y = -R; y < R; y += g * (.7 + this.r() * .6)) { c.globalAlpha = .28 + this.r() * .42; c.strokeStyle = this.r() < (o.hatch ? .62 : .5) ? lo : hi; c.lineWidth = g * (.45 + this.r() * .55); c.beginPath(); c.moveTo(-R, y + (this.r() - .5) * g); c.quadraticCurveTo(0, y + (this.r() - .5) * g * 1.6, R, y + (this.r() - .5) * g); c.stroke(); } c.restore(); }); return q;
    }
    line(pts, col = INK, w = 1.6, o = {}) { // one waxy line, never quite even
      const q = o.raw ? pts : this.shake(pts, .7); this.scrap(q, w + 1, o.press ?? .6, c => { c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = .92; c.lineWidth = w * .82; c.stroke(trace(q, o.closed)); c.globalAlpha = .6; c.lineWidth = w * .5; const j = w * .28; for (let k = 0; k < 2; k++) c.stroke(trace(q.map(([x, y]) => [x + (this.r() - .5) * j * 2, y + (this.r() - .5) * j * 2]), o.closed)); });
    }
    art(pts, col, w = 1.5, o = {}) { const q = this.fill(pts, col, o); this.line(q, o.ink || INK, w, { closed: true, raw: true }); return q; }
    cut(pts, col, o = {}) { // a piece cut out of colored paper or card
      const c = this.c, q = this.shake(pts, o.wob ?? .7), path = trace(q, true); if (o.shadow !== 0) { c.save(); c.translate((o.shadow ?? 1.4) * .5, o.shadow ?? 1.4); c.fillStyle = o.sc || '#1d163340'; c.fill(path); c.restore(); }
      c.save(); c.fillStyle = col; c.fill(path); c.clip(path); over(c, o.card ? BOARD : FIBER); if (o.lip !== 0) { c.strokeStyle = o.edge || '#ffffff90'; c.lineWidth = o.lip || 1.1; c.stroke(path); } c.restore(); return q;
    }
    dot(x, y, r, col = INK) { const c = this.c; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    tape(x, y, w, h, t = 0, col = '#fff2b8') { const c = this.c, r = this.r; c.save(); c.translate(x, y); c.rotate(t); c.globalAlpha = .82; c.fillStyle = col; c.beginPath(); const n = 4; c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); for (let i = 1; i <= n * 2; i++) c.lineTo(w / 2 - (i % 2 ? h * .16 : 0), -h / 2 + h * i / (n * 2)); c.lineTo(-w / 2, h / 2); for (let i = 1; i <= n * 2; i++) c.lineTo(-w / 2 + (i % 2 ? h * .16 : 0), h / 2 - h * i / (n * 2)); c.fill(); c.globalAlpha = .4; c.fillStyle = '#fff'; c.fillRect(-w / 2 + 2, -h * .3, w - 4, h * .16); c.globalAlpha = .12; c.fillStyle = '#7a4a00'; c.fillRect(w * (r() - .5) * .5, -h / 2, w * .14, h); c.restore(); }
    waves(x, y, w, h, col = KRAFT) { // the wavy inside of cardboard, seen from the edge
      const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = mix(col, '#3a1c05', .62); c.fillRect(x, y, w, h); c.strokeStyle = mix(col, '#ffffff', .28); c.lineWidth = h * .2; c.beginPath(); const s = h * .62; for (let i = 0, a = x - s; a < x + w + s; a += s, i++) { const b = i % 2 ? y + h * .14 : y + h * .86; i ? c.bezierCurveTo(a - s / 2, i % 2 ? y + h * .86 : y + h * .14, a - s / 2, b, a, b) : c.moveTo(a, b); } c.stroke(); c.fillStyle = mix(col, '#ffffff', .22); c.fillRect(x, y, w, h * .16); c.fillStyle = mix(col, '#3a1c05', .25); c.fillRect(x, y + h * .84, w, h * .16); c.restore();
    }
  }

  /* ---------- lettering: single strokes on a 14-high grid, so a crayon can write them ---------- */
  const F = { // width, then strokes. ~ means a curve
    A: '9|0,14 4.5,0 9,14|1.8,9 7.2,9', B: '8|0,0 0,14|~0,0 5,0 7.2,3.2 4.6,6.4 0,6.6|~0,6.6 6,6.8 8.2,10.4 5.6,13.8 0,14', C: '8.5|~8.2,2.4 5,-.2 1.2,2.4 0,7 1.4,12 5,14.2 8.5,11.6', D: '8.5|0,0 0,14|~0,0 5,.6 8.6,4 8.4,9.6 5,13.6 0,14', E: '7|7,0 0,0 0,14 7.2,14|0,6.8 5.6,6.8', F: '7|7,0 0,0 0,14|0,6.8 5.6,6.8', G: '9|~8.6,2.4 5,-.2 1.2,2.4 0,7 1.4,12 5,14.2 8.6,12 8.8,8|8.8,8 5.2,8', H: '8.5|0,0 0,14|8.5,0 8.5,14|0,7 8.5,7', I: '1.4|.7,0 .7,14', J: '6.5|~6,0 6.2,9 4.6,13.6 1.6,14 0,11', K: '8|0,0 0,14|7.6,0 0,8|2.6,5.8 8,14', L: '6.6|0,0 0,14 6.6,14', M: '10.5|0,14 1,0 5.2,8.6 9.6,0 10.5,14', N: '8.6|0,14 0,0 8.6,14 8.6,0', O: '10|~5,0 1,2.4 0,7 1.2,11.8 5,14 8.9,11.6 10,7 8.8,2.2 5,0', P: '7.8|0,14 0,0|~0,0 5.6,0 8,3.6 5.6,7.4 0,7.6', Q: '10|~5,0 1,2.4 0,7 1.2,11.8 5,14 8.9,11.6 10,7 8.8,2.2 5,0|6.4,10 10,14.6', R: '8.2|0,14 0,0|~0,0 5.6,0 8,3.4 5.6,7 0,7.2|3.6,7.2 8.4,14', S: '8|~7.4,2 4.4,-.2 .9,1.4 .8,4.8 4,6.8 7.4,8.6 7.6,12 4.4,14.2 0,12.2', T: '9|0,0 9,0|4.5,0 4.5,14', U: '8.6|~0,0 0,8.6 1.2,12.8 4.3,14.2 7.6,12.8 8.6,8.6 8.6,0', V: '9|0,0 4.5,14 9,0', W: '12.5|0,0 3.2,14 6.2,5 9.4,14 12.5,0', X: '8.6|0,0 8.6,14|8.6,0 0,14', Y: '8.6|0,0 4.4,7|8.6,0 4.4,7 4.2,14', Z: '8|0,0 8,0 0,14 8.2,14',
    0: '8.4|~4.2,0 .8,2.6 0,7 .9,11.6 4.2,14 7.6,11.6 8.4,7 7.6,2.4 4.2,0', 1: '4.4|0,3 3,0 3,14', 2: '7.8|~.2,3 2,.2 5.4,0 7.4,2.6 6.4,6.4 0,14|0,14 8,14', 3: '7.6|~.4,1.6 3.6,-.2 6.8,1.4 6.4,5.2 3,6.6|~3,6.6 7,7.4 7.6,11 4.4,14.2 0,12.6', 4: '8.6|6,14 6,0 0,9.6 8.8,9.6', 5: '7.6|7,0 1,0 .5,6|~.5,6 4,5 7.4,7.4 7.2,11.8 3.8,14.2 0,12.6', 6: '8|~6.6,.4 2.4,3.4 .2,8.6 1.4,13 4.4,14.2 7.6,12 7.4,8.2 4.2,6.6 .8,8.8', 7: '7.6|0,0 7.6,0 2.8,14', 8: '8|~4,6.4 .8,4.4 1.2,1 4,-.2 7,1.2 7,4.6 4,6.4 .4,9 .6,12.8 4,14.2 7.6,12.6 7.6,9 4,6.4', 9: '8|~7.4,5.4 4,7.6 .6,5.8 .6,2 4,-.2 7.2,1.8 7.6,5.4 6.6,10.6 4,14',
    '!': '1.6|.8,0 .8,9|.8,13.4 .8,13.8', '?': '7|~.2,2.8 2,.2 5.4,.2 7,3 5.4,6.2 3.4,8 3.4,9.6|3.4,13.4 3.4,13.8', '.': '1.4|.7,13.4 .7,13.8', ',': '1.6|1,12.8 .2,15.6', '’': '1.6|1.2,0 .4,3.2', "'": '1.6|1.2,0 .4,3.2', '-': '4.4|0,7.4 4.4,7.2', ':': '1.4|.7,4.4 .7,4.8|.7,11.6 .7,12', '+': '6.4|0,7.4 6.4,7.4|3.2,4.2 3.2,10.6', '/': '6|0,14 6,0', ' ': '4|' };
  const GL = {}; for (const k in F) { const [w, ...s] = F[k].split('|'); GL[k] = { w: +w, s: s.filter(Boolean).map(q => { const curve = q[0] === '~', p = (curve ? q.slice(1) : q).split(' ').map(v => v.split(',').map(Number)); if (!curve) return { p, c: 0 }; const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d; for (let t = 0; t < 1; t += .25) out.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))); } out.push(p[p.length - 1]); return { p: out, c: 1 }; }) }; }
  const GAP = 3.1, clean = t => String(t).toUpperCase().replace(/[^A-Z0-9!?.,’'\-:+/ ]/g, ''), wide = t => [...t].reduce((n, ch) => n + GL[ch].w + GAP, -GAP);
  function wrap(t, max) { const out = ['']; for (const w of clean(t).split(' ')) { const n = out.length - 1, j = out[n] ? out[n] + ' ' + w : w; if (out[n] && wide(j) > max) out.push(w); else out[n] = j; } if (out.length === 2 && wide(out[0]) > wide(out[1]) * 1.9) { const w = clean(t).split(' '); let best = out, bd = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(wide(a), wide(b)); if (m <= max && m < bd) { bd = m; best = [a, b]; } } return best; } return out; }
  // letters(text, height in css px, ...) -> canvas with .w and .h in css px
  function letters(t, size, o = {}) {
    const k = size / 14, th = (o.weight || 2.5), pad = (o.halo ? (o.haloW || 3) + 1 : 1) + th * k, lines = wrap(t, (o.max || 9999) / k - th * 2), lead = o.lead || 19.5, W = Math.max(...lines.map(wide)) * k + pad * 2, H = ((lines.length - 1) * lead + 15) * k + pad * 2 + 2, d = o.dpr || DPR, c = mk(W * d, H * d), x = c.getContext('2d'), r = rng(t.length * 7 + (o.seed || 1)), cols = o.cols;
    x.scale(d, d); x.translate(pad, pad); x.scale(k, k); const p = new Pen(x, 5 + t.length + (o.seed || 0), .5), ink = [];
    lines.forEach((ln, j) => { let a = o.align === 'left' ? 0 : ((W - pad * 2) / k - wide(ln)) / 2; [...ln].forEach((ch, i) => { const g = GL[ch], up = (r() - .5) * 1.5, tl = (r() - .5) * .11, s = 1 + (r() - .5) * .1; g.s.forEach(q => ink.push([p.shake(move(q.c ? q.p : V(q.p, false), a + g.w / 2, j * lead + 7 + up, s, tl).map(([u, v]) => [u - g.w / 2 * Math.cos(tl) * s + 7 * Math.sin(tl), v - g.w / 2 * Math.sin(tl) * s - 7 * Math.cos(tl)]), .5), cols ? cols[i % cols.length] : o.col || INK])); a += g.w + GAP; }); });
    if (o.halo) { x.strokeStyle = o.halo; x.lineCap = x.lineJoin = 'round'; x.lineWidth = th + (o.haloW || 3) * 2 / k; if (o.drop) { x.save(); x.translate(0, o.drop / k); x.globalAlpha = .3; x.strokeStyle = '#1d1633'; ink.forEach(([q]) => x.stroke(trace(q))); x.restore(); } ink.forEach(([q]) => x.stroke(trace(q))); }
    if (o.edge) ink.forEach(([q]) => p.line(q, o.edge, th + 1.5, { raw: true, press: .85 }));
    ink.forEach(([q, col]) => p.line(q, col, th, { raw: true, press: o.press ?? .62 })); c.w = W; c.h = H; return c;
  }

  /* ---------- a cut-out: the drawing, plus the paper left around it ---------- */
  function halo(src, r, col, over) { const w = src.width, h = src.height, m = mk(w, h), x = m.getContext('2d'), out = mk(w, h), y = out.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) y.drawImage(m, Math.cos(i * .314) * r, Math.sin(i * .314) * r); y.drawImage(m, 0, 0); if (!over) y.drawImage(src, 0, 0); return out; }
  function tint(src, col) { const m = mk(src.width, src.height), x = m.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, m.width, m.height); return m; }
  // sheet(units box, pixels per unit, seed, draw) -> canvas that remembers where its origin is
  function sprite([x, y, w, h], k, seed, draw, o = {}) { let c = mk(w * k, h * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(-x, -y); draw(new Pen(g, seed, o.wob ?? .45)); if (o.halo) c = halo(c, o.haloW * k, o.halo); c.box = [x, y, w, h]; return c; }

  return { INK, PAPER, KRAFT, KRAFTD, ME, MED, THEM, THEMD, DPR, rng, mk, mix, over, FIBER, BOARD, TOOTH, C, V, B, arc, star, move, trace, Pen, letters, wide: t => wide(clean(t)), halo, tint, sprite };
})();
