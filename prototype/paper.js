// House Rules: paper for the page itself. Buttons, notes and signs are cut to the exact size of the element they sit behind,
// then kept, so a hundred taps cost no more drawing than the first one.
window.HRPaper = (() => {
  const A = window.HRArt, T = window.HRToys, { INK, PAPER, KRAFT, KRAFTD, ME, B, V, C, arc, star, mix, mk, DPR, Pen, over, letters } = A, PAD = 7, D = Math.min(3, DPR);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- skins: (pen, width, height) ---------- */
  const sheet = (p, w, h, col, o = {}) => p.cut(B(0, 0, w, h, o.r ?? 3), col, { shadow: 3, sc: '#2a130233', wob: 1.1, lip: 1.4, ...o });
  const SKIN = {
    card: (p, w, h) => { sheet(p, w, h, PAPER); },
    note: (p, w, h) => { sheet(p, w, h, PAPER); p.c.strokeStyle = '#9cc4ea66'; p.c.lineWidth = 1; for (let y = 24; y < h - 5; y += 18) { p.c.beginPath(); p.c.moveTo(3, y); p.c.lineTo(w - 3, y + .6); p.c.stroke(); } p.tape(w / 2 + (p.r() - .5) * w * .3, 0, 58, 13, (p.r() - .5) * .1); },
    kid: (p, w, h) => { sheet(p, w, h, PAPER); p.line(B(4, 4, w - 8, h - 8, 5), '#7cc7f2', 2, { closed: true, press: .4 }); p.tape(16, 5, 40, 12, -.6); p.tape(w - 16, 5, 40, 12, .6); },
    toy: (p, w, h) => { sheet(p, w, h, PAPER, { r: 5 }); p.fill(B(3, h - 23, w - 6, 20, 3), '#ffe27a', { press: .5 }); },
    box: (p, w, h) => { sheet(p, w, h, mix(KRAFT, KRAFTD, .3), { card: true, r: 4, shadow: 1, lip: 0 }); p.line([[4, h * .5], [w - 4, h * .5 + 1]], mix(KRAFT, KRAFTD, .7), 1.4); p.tape(w / 2, h * .5, h * .34, 14, Math.PI / 2, '#e9cf9c'); },
    buy: (p, w, h) => { sheet(p, w, h, PAPER, { r: 5 }); },
    on: (p, w, h) => { sheet(p, w, h, '#bfe4ff', { r: 5, shadow: 1 }); p.line(B(2.5, 2.5, w - 5, h - 5, 4), '#3f8fe0', 2.4, { closed: true }); },
    pick: (p, w, h) => { sheet(p, w, h, PAPER, { r: 5 }); p.line(B(4, 4, w - 8, h - 8, 5), ME, 2.6, { closed: true, press: .5 }); },
    x: (p, w, h) => { sheet(p, w, h, '#ffd9cf', { r: 6 }); },
    go: (p, w, h) => { p.cut(B(0, 0, w, h, 9), ME, { shadow: 5, sc: '#2a130255', wob: 1.4, lip: 0 }); p.fill(B(1, 1, w - 2, h - 2, 9), ME, { gap: 5, press: .6 }); p.line(B(1, 1, w - 2, h - 2, 9), INK, 2.6, { closed: true }); },
    plain: (p, w, h) => { sheet(p, w, h, PAPER, { r: 8 }); p.line(B(2, 2, w - 4, h - 4, 8), INK, 1.8, { closed: true, press: .4 }); },
    slot: (p, w, h) => { p.c.fillStyle = '#6b431f55'; p.c.fill(A.trace(p.shake(B(1, 1, w - 2, h - 2, 8)), true)); p.line(B(1.5, 1.5, w - 3, h - 3, 8), '#7a4d26', 1.7, { closed: true, press: .4 }); },
    slotx: (p, w, h) => { p.cut(B(1, 1, w - 2, h - 2, 8), '#ffe9a6', { shadow: 1.5 }); },
    hint: (p, w, h) => { p.cut(V([[0, 0], [w, 0], [w, h - 12], [w - 12, h], [0, h]]), '#fff9dc', { shadow: 2.5, wob: 1 }); p.cut(V([[w, h - 12], [w - 12, h], [w - 11, h - 11]]), '#e9dba6', { shadow: 0, wob: .2 }); },
    tag: (p, w, h) => { p.cut(B(0, 0, w, h, 4), '#ffffff', { shadow: 2 }); },
    tab: (p, w, h) => { p.cut(B(0, 0, w, h, 5), '#efe3cf', { shadow: 1 }); }, tabon: (p, w, h) => { p.cut(B(0, 0, w, h, 5), '#bfe4ff', { shadow: 1 }); p.line(B(2, 2, w - 4, h - 4, 4), '#3f8fe0', 2.2, { closed: true }); },
    panel: (p, w, h) => { p.cut(V([[-9, 4], [w * .2, 4], [w * .5, 4], [w * .8, 4], [w + 9, 4], [w + 9, h + 9], [-9, h + 9]]), KRAFT, { card: true, shadow: 0, lip: 0, wob: .8 }); p.waves(-8, 0, w + 16, 7); p.c.fillStyle = '#2a13021f'; p.c.fillRect(-8, 7, w + 16, 3); },
    hud: (p, w, h) => { p.cut(V([[-9, -9], [w + 9, -9], [w + 9, h - 5], [w * .6, h - 4], [w * .3, h - 5], [-9, h - 4]]), KRAFT, { card: true, shadow: 2, lip: 0 }); p.waves(-8, h - 7, w + 16, 6); },
    sheet: (p, w, h) => { p.cut(V([[-9, 5], [w * .3, 3], [w * .7, 6], [w + 9, 4], [w + 9, h + 9], [-9, h + 9]]), KRAFT, { card: true, shadow: 0, lip: 0 }); p.waves(-8, 1, w + 16, 8); },
  };
  const store = new Map();
  function skin(kind, w, h, seed = 0) { const key = kind + w + 'x' + h + '.' + seed; let c = store.get(key); if (c) { store.delete(key); store.set(key, c); return c; } const d = w * h > 60000 ? Math.min(2, D) : D; c = mk((w + PAD * 2) * d, (h + PAD * 2) * d); const g = c.getContext('2d'); g.scale(d, d); g.translate(PAD, PAD); SKIN[kind](new Pen(g, w * 3 + h * 7 + seed * 31, .8), w, h); store.set(key, c); if (store.size > 90) store.delete(store.keys().next().value); return c; }

  /* ---------- pictures inside the page ---------- */
  const PIC = {}; // name -> (ctx, w, h, arg)
  const cr = (t, z, o = '') => `<span class="cr" data-t="${t}" data-z="${z}" ${o}></span>`;
  const pic = (name, w, h, arg = '', cls = '') => `<canvas class="pic ${cls}" data-pic="${name}" data-arg="${arg}" width="1" height="1" style="width:${w}px;height:${h}px"></canvas>`;
  function dress(root) {
    root.querySelectorAll('.cr').forEach(e => { if (e.done === e.dataset.t) return; e.done = e.dataset.t; const d = e.dataset, max = +d.max || e.parentElement.clientWidth || 300, c = letters(d.t, +d.z, { col: d.col || INK, halo: d.halo, haloW: +d.halow || 3, drop: d.halo ? 3 : 0, align: d.align || 'left', max, weight: +d.w || 2.5, cols: d.cols ? d.cols.split(',') : null }); c.style.width = c.w + 'px'; c.style.height = c.h + 'px'; c.setAttribute('aria-hidden', 'true'); const s = document.createElement('span'); s.className = 'sr'; s.textContent = d.t; e.replaceChildren(c, s); });
    root.querySelectorAll('canvas.pic').forEach(e => { const w = parseFloat(e.style.width) || e.parentElement.clientWidth, h = parseFloat(e.style.height), k = e.dataset.pic + e.dataset.arg + w; if (e.done === k) return; e.done = k; e.width = w * D; e.height = h * D; const g = e.getContext('2d'); g.scale(D, D); PIC[e.dataset.pic](g, w, h, e.dataset.arg); });
    const todo = [...root.querySelectorAll('[data-skin]')]; if (root.dataset && root.dataset.skin) todo.push(root);
    todo.map((e, i) => [e, e.offsetWidth, e.offsetHeight, i]).forEach(([e, w, h, i]) => { if (!w || !h) return; const seed = +(e.dataset.seed ?? i % 3), key = e.dataset.skin + w + 'x' + h + seed; if (e.skinned === key) return; e.skinned = key; const src = skin(e.dataset.skin, w, h, seed); let c = e.querySelector(':scope > .bg'); if (!c) { c = document.createElement('canvas'); c.className = 'bg'; c.setAttribute('aria-hidden', 'true'); e.prepend(c); } c.width = src.width; c.height = src.height; c.style.width = w + PAD * 2 + 'px'; c.style.height = h + PAD * 2 + 'px'; c.getContext('2d').drawImage(src, 0, 0); });
  }
  PIC.icon = (g, w, h, id) => { const s = T.icon(id, Math.ceil(w * D)); g.drawImage(s, 0, 0, w, w * 46 / 44); };
  PIC.coin = (g, w) => g.drawImage(T.coin(Math.ceil(w * D)), 0, 0, w, w);
  PIC.face = (g, w, h, a) => { const [id, mood, cut] = a.split(':'); g.drawImage(T.face(id, mood || 'happy', w * D / 74, cut ? '#ffffff' : ''), 0, 0, w, w * 78 / 74); };
  const FIT = { S: [1.25, 5], P: [1.12, 8], R: [.98, 7], B: [1.12, 7], X: [.62, 6] };
  PIC.toy = (g, w, h, a) => { const [k, st, s, f] = a.split(':'), z = h / 46, snug = !st ? 1 : k === 'R' ? .8 : k === 'P' || k === 'B' ? .84 : .94, [q, y] = [FIT[k][0] * snug, FIT[k][1] + (k === 'R' && st ? 3 : k === 'P' && st ? 2 : 0)]; g.save(); T.show(g, k, s || 'me', st || '', w / 2 - (k === 'B' ? 1 : 0), h / 2 + y * z, q * z, f ? +f : s === 'them' ? Math.PI : 0); g.restore(); };
  PIC.shade = (g, w, h, k) => { PIC.toy(g, w, h, k); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7a4d26'; g.fillRect(0, 0, 9999, 9999); };
PIC.tower = (g, w, h, a) => { const [kind, up, s] = a.split(':'), k = Math.min(h / 74, w / 50), a0 = up === 'lob' ? -.35 : up === 'long' ? .5 : .35; g.translate(w / 2, h * .74); T.building(g, s || 'me', kind, up || '', 0, 0, k, a0); };
  PIC.tier = (g, w, h, i) => { const p = new Pen(g, 5, .7); T.home(p, i === 'x' ? 0 : +i + 1, w / 2, h - 3, h / 62, 'now'); };
  PIC.walls = (g, w, h, a) => { const [n, m] = a.split(',').map(Number), q = Math.min(30, (w - 6) / m), k = Math.min(1.15, h / 42); g.translate(2, h - 9 * k); g.scale(k, k); for (let i = 0; i < m; i++) T.put(g, T.wall('me', 24, i < n ? 0 : 3, i), i * 26, 0); };
  PIC.arrow = (g, w, h) => { const p = new Pen(g, 3, .8); g.lineCap = 'round'; for (const [c, s] of [['#ffffff', 11], ['#e93a2e', 5.4]]) { const o = { raw: true, press: c === '#ffffff' ? 1 : .7 }; p.line([[w * .5, 5], [w * .42, h * .3], [w * .56, h * .55], [w * .5, h - 8]], c, s, o); p.line([[w * .5 - 11, h - 20], [w * .5, h - 7], [w * .5 + 12, h - 19]], c, s, o); } };
  PIC.street = (g, w, h, a) => { const N = window.HR.STREET.length, Z = N - 1; // the homes up the hill, and where you are
    const [now, won] = a.split(',').map(Number), p = new Pen(g, 12, .6), X = i => 26 + (w - 62) * i / Z + (i === Z ? 2 : 0), Y = i => h - 24 - i * h * .042 - (i % 2 ? h * .07 : 0);
    const path = []; for (let i = 0; i < N; i++) path.push([X(i) - 14, Y(i) + 13], [X(i) + 12, Y(i) + 13]); path.unshift([-12, h - 6]); path.push([w + 12, Y(Z) + 8]); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 23; g.strokeStyle = '#fffdf4'; g.stroke(A.trace(path)); g.lineWidth = 18; g.strokeStyle = '#8f96b4'; g.stroke(A.trace(path)); p.line(path, '#7a81a2', 7, { press: .4, raw: true }); g.setLineDash([7, 9]); g.lineWidth = 2.2; g.strokeStyle = '#ffffff'; g.stroke(A.trace(path)); g.setLineDash([]);
    const k = Math.min(1, w / 380) * Math.min(1.15, h / 128); for (let i = 0; i < N; i++) T.home(p, i, X(i), Y(i), k * (i === Z ? .86 : i === now ? .98 : .76), i < now ? 'done' : i === now ? 'now' : 'todo');
    if (now < N && !won) T.show(g, 'S', 'me', '', X(now) - 14, Y(now) + 13, 1.05); };

  /* ---------- whole screens of crayon ---------- */
  const SKY = { day: ['#c3e9fb', ['#9ad6f5', '#b4e1f8', '#8accf0'], '#7ebf47', ['#6fb63f', '#8fcb50', '#5da336']], won: ['#ffe9a8', ['#ffd76a', '#ffc79a', '#ffe08a'], '#7ebf47', ['#6fb63f', '#8fcb50', '#5da336']], lost: ['#cfd0ea', ['#b3b4dc', '#c2c3e6', '#a6a8d4'], '#7a9a86', ['#6a8b78', '#8aa995', '#5f7e6d']], room: ['#ffe3c2', ['#ffd2a2', '#ffdcb6', '#ffc994'], '#d9a878', ['#cf9a66', '#e2b588', '#c48d58']] };
  function scene(w, h, kind, land = .8) {
    const key = 'scene' + kind + w + 'x' + h + land; let c = store.get(key); if (c) return c; const d = Math.min(2, D); c = mk(w * d, h * d); const g = c.getContext('2d'); g.scale(d, d); const p = new Pen(g, 17, .8), title = kind === 'title', [sky, wax, grass, gw] = SKY[title ? 'day' : kind], Y = h * land;
    g.fillStyle = sky; g.fillRect(0, 0, w, h); T.scribble(p, w, Math.min(h, Y + 30), wax, Math.round(w * h / 1500), 60, title ? .5 : .32);
    const cloud = (x, y, k) => { for (const [a, b, r] of [[-20, 4, 13], [0, -4, 18], [21, 4, 14]]) p.fill(C(x + a * k, y + b * k, r * k), '#ffffff', { press: .75, dark: '#9cb8d8' }); }; if (title || kind === 'day') { cloud(w * .2, h * (title ? .07 : .05), .9); cloud(w * .74, h * (title ? .33 : .17), title ? .8 : .7); }
    if (title) { g.save(); g.translate(w - 6, 8); for (let i = 0; i < 8; i++) { const a = 1.62 + i * .21; p.line([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a) * (i % 2 ? 78 : 92), Math.sin(a) * (i % 2 ? 78 : 92)]], '#ffb01f', 5); } p.art(C(0, 0, 54, 54, 20), '#ffd23a', 2.6, { gap: 4 }); g.restore(); }
    const hill = [[-20, Y + 14], [w * .18, Y - 8], [w * .5, Y + 4], [w * .8, Y - 12], [w + 20, Y], [w + 60, h + 120], [-60, h + 120]]; const path = A.trace(hill, true); g.save(); g.fillStyle = '#ffffff'; g.translate(0, -4); g.fill(path); g.restore(); g.save(); g.fillStyle = grass; g.fill(path); g.clip(path); g.translate(0, Y - 30); T.scribble(p, w, h - Y + 40, gw, Math.round(w * (h - Y + 40) / 420), 40, .6); g.restore();
    if (title) paintTitle(p, w, h, Y); else if (kind === 'lost') for (let i = 0; i < 46; i++) { const x = p.r() * w, y = p.r() * Y; p.line([[x, y], [x - 3, y + 11]], '#6f86c9', 1.8, { press: .4 }); } else if (kind === 'won') { const cols = [ME, '#e93a2e', '#3f8fe0', '#5fae3f', '#8a5fd6', '#ffffff']; for (let i = 0; i < 70; i++) p.cut(A.move(V('-3,-5 3,-4 3,5 -3,4'), p.r() * w, p.r() * h, .6 + p.r() * .7, p.r() * 6), cols[i % 6], { shadow: 1 }); }
    over(g, A.FIBER); store.set(key, c); return c;
  }
  function paintTitle(p, w, h, Y) {
    let k = Math.min(w / 390, h / 640);
    const g = p.c, cols = ['#e93a2e', ME, '#3f8fe0', '#5fae3f', '#f58fb0']; const hs = .62 * k; for (let i = 0; i < 8; i++) T.home(p, i, w * (.08 + i * .12), Y + 2 - (i % 2) * 5, hs * (i === 7 ? .8 : .84), 'todo');
    const a = letters('House', 78 * k, { cols, halo: '#ffffff', haloW: 8 * k, drop: 7, weight: 3.1, seed: 2, dpr: Math.min(2, D) }), b = letters('Rules', 78 * k, { cols: ['#3f8fe0', '#5fae3f', '#f58fb0', '#e93a2e', ME], halo: '#ffffff', haloW: 8 * k, drop: 7, weight: 3.1, seed: 5, dpr: Math.min(2, D) }), top = Math.max(h * .05, (Y - 210 * k) * .42);
    for (const [l, y, t] of [[a, top, -.045], [b, top + 92 * k, .02]]) { g.save(); g.translate(w / 2 - (t < 0 ? 10 * k : -6), y + l.h / 2); g.rotate(t); g.drawImage(l, -l.w / 2, -l.h / 2, l.w, l.h); g.restore(); }
    k *= 1.32; const y = Y + 66 * k; for (const s of ['me', 'them']) { const m = s === 'me', x = m ? 6 : w - 6 - 66 * k; for (let i = 0; i < 2; i++) T.put(g, T.wall(s, 32, m ? 0 : i ? 1 : 0, i), x + i * 33 * k, y, k * 1.05); T.put(g, T.flag(s, m ? 5 : 8), m ? x + 40 * k : x + 8 * k, y - 20 * k, k); }
    const z = 1.25 * k, toy = (t, s, x, yy, q, st) => { g.fillStyle = '#1d163333'; g.beginPath(); g.ellipse(x, yy + 9 * q, 13 * q, 4 * q, 0, 0, 7); g.fill(); T.show(g, t, s, st || '', x, yy, q, s === 'me' ? 1.3 : -1.3); };
    toy('X', 'them', w * .69, y - 4 * k, 1.05 * k, 'roar'); toy('R', 'me', w * .33, y + 6 * k, z * .95); toy('S', 'me', w * .45, y + 22 * k, z, 'shield'); toy('S', 'them', w * .575, y + 26 * k, z); toy('B', 'me', w * .24, y + 37 * k, z); toy('P', 'them', w * .82, y + 32 * k, z); T.put(g, T.fx('pow'), w * .515, y + 6 * k, 1 * k);
  }
  return { dress, cr, pic, PIC, scene, calm, D };
})();
