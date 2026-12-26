// House Rules: every picture in the game, drawn with the pen from art.js.
// Yours are yellow, smiling, in paper hats, on white paper. Theirs are red, scowling, spiky, hatched, on dark paper.
window.HRToys = (() => {
  const A = window.HRArt, { INK, PAPER, KRAFT, KRAFTD, ME, MED, THEM, THEMD, C, V, B, arc, star, move, mix, mk, Pen } = A;
  const side = s => s === 'me' ? { m: ME, d: MED, l: '#ffe58a', o: {}, me: true } : { m: THEM, d: THEMD, l: '#ff9079', o: { hatch: .42, dark: '#9c1626', gap: 3.2 }, me: false };
  const GREY = '#98a3b8', BLUE = '#3f8fe0', SKY = '#7cc7f2', GREEN = '#5fae3f', PINK = '#f58fb0', WOOD = '#e2b170';
  const eyes = (p, me, x, y, g, r) => { p.dot(x - g, y, r); p.dot(x + g, y, r); if (!me) { p.line([[x - g - r * 1.7, y - r * 2.7], [x - g + r * 1.2, y - r * 1.1]], INK, r * .95); p.line([[x + g + r * 1.7, y - r * 2.7], [x + g - r * 1.2, y - r * 1.1]], INK, r * .95); } };
  const mouth = (p, me, x, y, r, w) => p.line(me ? arc(x, y, r, .3, Math.PI - .3, 6) : arc(x, y + r, r, Math.PI + .3, -.3, 6), INK, w);

  /* ---------- toys. Feet near y = r. st = the sticker on them, and you can see it ---------- */
  const TOY = {
    S(p, s, st = '') {
      const c = side(s);
      if (st.includes('stampede')) { p.art(B(-8.5, 6.5, 8, 4.6, 2), c.me ? '#ffffff' : '#ffd0c4', 1.2); p.art(B(1, 6.5, 8.5, 4.6, 2), c.me ? '#ffffff' : '#ffd0c4', 1.2); p.line([[-7, 8.8], [-2, 8.8]], BLUE, 1.2); p.line([[3, 8.8], [8, 8.8]], BLUE, 1.2); }
      else { p.art(B(-6.5, 6, 5.5, 4.4, 1.6), c.d, 1.2); p.art(B(1.2, 6, 5.5, 4.4, 1.6), c.d, 1.2); }
      if (c.me) { p.line([[9.6, 8], [9.6, -15]], WOOD, 2.6); p.art(V('8,-14 9.6,-20 11.2,-14'), INK, .8); } else { p.line([[-9.8, 8], [-9.8, -13]], '#5b3a2a', 2.4); p.line([[-13, -18], [-12.6, -13], [-7, -13], [-6.6, -18]], '#5b3a2a', 1.8); p.line([[-9.8, -13], [-9.8, -18]], '#5b3a2a', 1.8); }
      p.art(V('-6.6,-3 6.6,-3 7.4,7.6 -7.4,7.6'), c.m, 1.5, c.o); p.line([[-6.6, 2.6], [6.6, 2.6]], c.d, 1.8); p.art(C(0, -7.6, 7.2, 6.8), c.l, 1.5, c.o); eyes(p, c.me, 0, -6.4, 2.8, 1.15); mouth(p, c.me, 0, -5, 2.4, 1);
      if (c.me) { p.art(V('-10,-10.4 -5,-13 0,-21 5,-13 10,-10.4 0,-9.2'), '#ffffff', 1.4, { hatch: .1, dark: '#8fa6c8' }); p.line([[-6, -11.6], [6, -11.6]], c.d, 1.4); } else { p.art(V('-8,-9.6 -7.6,-14 -2.4,-17 0,-24 2.4,-17 7.6,-14 8,-9.6'), c.d, 1.4, { hatch: .3, dark: INK }); }
      if (st.includes('pile')) { p.art(V('-7.4,-3.4 7.4,-3.4 7,0 -7,0'), BLUE, 1.2); p.art(V('3,-1 8,-.4 9.4,6 5,5.4'), BLUE, 1.2); }
      if (st.includes('peel')) { const x = c.me ? -10 : 10; p.art(V([[x - 5, 9], [x - 3, 3], [x, 0], [x + 3, 3], [x + 5, 9], [x + 1.6, 5.6], [x, 9.6], [x - 1.6, 5.6]]), '#fff6a8', 1.2); p.line([[x, 0], [x, -3]], '#8a5630', 1.8); }
      if (st.includes('shield')) { const q = move(V('-6,-6 0,-7.4 6,-6 5.4,2.6 0,7.6 -5.4,2.6'), c.me ? -6 : 6, 3); p.art(q, '#dfe9f7', 1.5); const [a, b] = [c.me ? -6 : 6, 3]; p.line([[a, b - 5], [a, b + 5]], BLUE, 1.6); p.line([[a - 4, b - 1], [a + 4, b - 1]], BLUE, 1.6); }
    },
    P(p, s, st = '') { // the barrel is its own piece, so it can aim
      const c = side(s); p.art(B(-10, 2, 20, 5, 2), WOOD, 1.2); if (st.includes('skate')) p.art(B(-12, 3, 24, 4.4, 2), BLUE, 1.2); for (const x of [-7.5, 7.5]) { p.art(C(x, 7.4, st.includes('skate') ? 5 : 4.4), st.includes('skate') ? '#ff5d8f' : c.d, 1.4); p.dot(x, 7.4, 1.2, PAPER); } p.art(C(0, -1.4, 9, 8.6), c.m, 1.6, c.o); eyes(p, c.me, 0, -2, 3.2, 1.3); mouth(p, c.me, 0, .2, 2.8, 1.1);
    },
    R(p, s, st = '') {
      const c = side(s);
      if (st.includes('spikes')) for (const [x, y, t] of [[-15, -8, -1.4], [-16, 1, -1.6], [15, -8, 1.4], [16, 1, 1.6], [-9, -26, -.5], [9, -26, .5]]) p.art(move(V('-3.4,3 0,-6 3.4,3'), x, y, 1, t), '#eef2f8', 1.1);
      p.art(B(-9, 6, 7, 6, 1), GREY, 1.4); p.art(B(2, 6, 7, 6, 1), GREY, 1.4);
      if (c.me) { p.line([[0, -26], [0, -31]], INK, 1.5); p.art(C(0, -32.4, 2.6), '#ff7f50', 1.1); } else { p.line([[-5, -25], [-9, -32]], INK, 2); p.line([[5, -25], [9, -32]], INK, 2); }
      if (st.includes('fists')) { p.art(C(-17, -1, 7.6, 7), BLUE, 1.5); p.art(C(17, -1, 7.6, 7), BLUE, 1.5); p.line(arc(-17, -1, 4, -1, 1, 5), INK, 1); p.line(arc(17, -1, 4, 2.2, 4.2, 5), INK, 1); } else { p.art(B(-18, -9, 5.4, 13, 2.4), GREY, 1.3); p.art(B(12.6, -9, 5.4, 13, 2.4), GREY, 1.3); }
      p.art(B(-13, -12, 26, 20, 2.4), c.m, 1.7, c.o); p.art(B(-10, -26, 20, 14.6, 2.6), c.l, 1.7, c.o); p.fill(B(-7.4, -22.6, 14.8, 5, 2), INK, { press: .9 }); p.dot(-3.4, -20.1, 1.7, c.me ? '#a8f0ff' : '#ffe14a'); p.dot(3.4, -20.1, 1.7, c.me ? '#a8f0ff' : '#ffe14a');
      if (st.includes('magnet')) { const u = V('-6,-38 -6,-32', false).concat(arc(0, -32, 6, Math.PI, 0, 8), V('6,-32 6,-38', false)); p.line(u, INK, 6.4); p.line(u, '#e93a2e', 4, { press: .9 }); for (const x of [-6, 6]) p.line([[x, -38.4], [x, -36.4]], '#ffffff', 4, { press: 1 }); }
      if (st.includes('rebuild')) { p.art(B(3, -9, 9, 13, 1.6), '#5fae3f', 1.4); p.art(B(5.6, -11.4, 4, 3, .6), INK, .8); p.line([[7.5, -5], [7.5, 1]], '#ffffff', 1.8); p.line([[4.8, -2], [10.2, -2]], '#ffffff', 1.8); }
      if (c.me) p.line(arc(0, -16.6, 3.4, .3, 2.84, 5), INK, 1.3); else p.line(V('-5,-14 -3,-16 -1,-14 1,-16 3,-14 5,-16', false), INK, 1.3);
      p.art(C(-4.6, -3, 3.4), PAPER, 1.1); p.line([[-4.6, -3], [-3, -5]], INK, 1); for (const y of [-6, -2.6, .8]) p.line([[3, y], [9, y]], c.d, 1.6);
    },
    B(p, s, st = '') { // faces right
      const c = side(s), k = st.includes('wide') ? 1.45 : 1;
      p.art(C(-3, -11 - (k - 1) * 6, 6.6 * k), INK, 1.4, { dark: '#000000' }); p.line([[0, -17 * k + 1], [3.5, -20 * k], [7, -19 * k]], WOOD, 1.7); p.art(star(8, -19 * k, 4.6, 2, 6), '#ff8a1f', .8, { ink: '#ffe14a' }); p.line(arc(-5, -12 - (k - 1) * 6, 3.4 * k, 3.4, 4.6, 4), '#8d8aa8', 1.3);
      if (st.includes('tank')) { p.art(C(-13.4, -8.6, 5.2), INK, 1.3, { dark: '#000000' }); p.line([[-14, -13], [-17, -17]], WOOD, 1.6); p.art(star(-17.6, -17.6, 3.6, 1.6, 6), '#ff8a1f', .8); }
      if (st.includes('ram')) p.art(V('13,-6 21,8 12,8'), GREY, 1.5);
      p.art(V('-16,-1 -15,-6 -9,-7 8,-7 11,-3 16,-1 16.6,6 -16.6,6'), c.m, 1.6, c.o); p.fill(V('2,-5.6 7.4,-5.6 10,-1.6 2,-1.6'), '#cfeeff'); p.line([[-13, 2], [14, 2]], c.d, 1.7); if (st.includes('taxi')) for (let i = 0; i < 8; i++) p.fill(B(-15 + i * 3.8, i % 2 ? 1.6 : -1.6, 3.8, 3.2, .1), i % 2 ? '#ffffff' : INK, { press: 1 }); for (const x of [-8.6, 8.6]) { p.art(C(x, 7, 4.6), INK, 1.2); p.dot(x, 7, 1.7, PAPER); }
      if (c.me) p.line(arc(12.4, 1, 2.6, 0, 1.6, 4), INK, 1.2); else p.line(V('10,3 11.6,.6 13,3 14.6,.6 16,3', false), PAPER, 1.4);
    },
    X(p, s, st = '') {
      const c = side(s);
      for (const x of [-15, 15]) { p.art(C(x, -29, 7.6), c.m, 1.9, c.o); p.fill(C(x, -28.4, 3.8), c.me ? PINK : c.d); }
      p.art(C(-20, 3, 6.4, 8.6), c.m, 1.9, c.o); p.art(C(20, 3, 6.4, 8.6), c.m, 1.9, c.o); p.art(C(0, 5, 20, 16.4), c.m, 2, c.o); p.art(C(-11, 18, 8.4, 6), c.l, 1.9, c.o); p.art(C(11, 18, 8.4, 6), c.l, 1.9, c.o); p.fill(C(0, 7, 11.6, 9.4), c.l);
      p.line([[0, 0], [0, 13]], INK, 1.2); for (const y of [2, 6, 10]) p.line([[-2.6, y], [2.6, y]], INK, 1.2);
      p.art(C(0, -16, 20, 16.4), c.m, 2, c.o); p.art(C(0, -10, 9.4, 7), PAPER, 1.4, { dark: '#c9b48a' }); p.art(C(0, -13.4, 3.6, 2.6), INK, 1); eyes(p, c.me, 0, -19.6, 8.4, 2.4);
      if (c.me) { p.line(arc(0, -10.4, 4, .3, 2.84, 6), INK, 1.5); p.dot(-7.6, -20.4, .8, '#fff'); p.dot(9.2, -20.4, .8, '#fff'); } else { p.line(arc(0, -4.4, 4, 3.5, 5.9, 6), INK, 1.5); p.fill(V('-5,-7.4 -2.4,-7.8 -3.6,-4'), '#ffffff', { press: 1 }); p.fill(V('5,-7.4 2.4,-7.8 3.6,-4'), '#ffffff', { press: 1 }); p.line([[-15, -29], [-11, -22]], INK, 1.2); }
      if (st.includes('hug')) for (const x of [-22, 22]) { p.art(C(x, 1, 9, 8.6), BLUE, 1.8); p.line(arc(x, 1, 5, x < 0 ? -1 : 2.2, x < 0 ? 1 : 4.2, 5), '#ffffff', 1.4); }
      if (st.includes('cubs')) for (const x of [-9, 9]) { for (const e of [-4.4, 4.4]) p.art(C(x + e, 5.4, 2.6), c.d, 1.1); p.art(C(x, 10, 6.4, 5.8), c.l, 1.4); p.dot(x - 2.2, 9, .9); p.dot(x + 2.2, 9, .9); p.art(C(x, 11.6, 1.7, 1.2), INK, .6); }
      if (st.includes('honey')) { p.art(B(8, 2, 15, 14, 4), '#f0901c', 1.6); p.art(B(6.4, -1, 18, 5, 2), '#ffd76a', 1.3); p.line([[11, 4], [11, 9]], '#ffd76a', 2.4); }
      if (st.includes('roar')) p.art(V('-11,-30 -13,-42 -5,-36 0,-45 5,-36 13,-42 11,-30'), c.me ? '#7b5bd6' : '#3c2a63', 1.6);
    },
  };
  const barrel = (p, s, st = '') => { const c = side(s), L = st.includes('far') ? 27 : 17; for (const x of st.includes('two') ? [-4.6, 4.6] : [0]) { p.art(B(x - 3.4, -L, 6.8, L, 1.4), c.d, 1.4, c.me ? {} : c.o); p.art(B(x - 2.6, -L - 4.4, 5.2, 5.4, 1.6), WOOD, 1.1); p.line([[x - 3, -L + 4], [x + 3, -L + 4]], c.l, 1.5); if (st.includes('splash')) { p.art(C(x, -L - 4, 5.6, 6), '#58b6ee', 1.4); p.line([[x - 2, -L - 7], [x - .6, -L - 8]], '#ffffff', 1.5); } } };
  const BOX = { S: [-17, -29, 34, 44], P: [-17, -16, 34, 32], R: [-29, -44, 58, 60], B: [-22, -38, 48, 54], X: [-34, -50, 68, 79], barrel: [-12, -46, 24, 50] };

  let K = 3; const cache = new Map(), BOIL = 3; // three drawings of everything, so the crayon lines shiver
  const keep = (key, f) => { let v = cache.get(key); if (!v) cache.set(key, v = f()); return v; };
  const rim = s => s === 'me' ? { halo: '#fffef8', haloW: 1.5 } : { halo: '#3d0a1e', haloW: 1.35 };
  const toy = (type, s, st = '', n = 0) => keep(type + s + st + n, () => A.sprite(BOX[type], K, 11 + n * 7, p => type === 'barrel' ? barrel(p, s, st) : TOY[type](p, s, st), rim(s)));
  const white = (type, s, st = '') => keep('w' + type + s + st, () => { const a = toy(type, s, st, 0), b = A.tint(a, '#ffffff'); b.box = a.box; return b; });
  const put = (c, sp, x = 0, y = 0, k = 1) => { const [a, b, w, h] = sp.box; c.drawImage(sp, x + a * k, y + b * k, w * k, h * k); };
  const half = (type, s, st, i) => keep('half' + type + s + st + i, () => { const a = toy(type, s, st), W = a.width, H = a.height, c = mk(W, H), x = c.getContext('2d'); x.beginPath(); x.moveTo(i ? W : 0, 0); [.5, .4, .58, .42, .56, .46].forEach((q, j) => x.lineTo(W * q, H * j / 5)); x.lineTo(i ? W : 0, H); x.clip(); x.drawImage(a, 0, 0); c.box = a.box; return c; });
  // draw ahead of time whatever a fight could ask for. Returns a list of small jobs
  const STK = { S: ['', 'shield', 'stampede', 'pile', 'peel'], P: ['', 'skate'], R: ['', 'spikes', 'fists', 'magnet', 'rebuild'], B: ['', 'wide', 'ram', 'tank', 'taxi'], X: ['', 'honey', 'roar', 'cubs', 'hug'], barrel: ['', 'far', 'two', 'splash', 'skate'] }, body = (t, st) => t !== 'P' ? st : st.includes('skate') ? 'skate' : '';
  const ahead = (t, s, st) => { const o = []; for (const k of t === 'P' ? ['P', 'barrel'] : [t]) { const q = body(k, st); for (let n = 0; n < BOIL; n++) o.push(() => toy(k, s, q, n)); o.push(() => white(k, s, q)); if (k !== 'barrel') for (const i of [0, 1]) o.push(() => half(k, s, q, i)); } return o; };
  const jobs = () => { const out = [], add = f => out.push(f); for (const id in FX) add(() => fx(id)); for (const plain of [true, false]) for (const s of ['me', 'them']) for (const t in STK) for (const st of STK[t]) { if (!st !== plain) continue; for (let n = 0; n < BOIL; n++) add(() => toy(t, s, st, n)); add(() => white(t, s, st)); if (t !== 'barrel') for (const i of [0, 1]) add(() => half(t, s, st, i)); } for (const s of ['me', 'them']) for (const u of ['', 'lob', 'long']) { add(() => base(s, u)); add(() => head(s, u)); } for (const s of ['me', 'them']) for (const k of ['lemon', 'shop', 'paint', 'spray', 'swap']) for (const u of ['', ...Object.keys(window.HR.BUILD[k].ups)]) add(() => shed(s, k, u)); for (const n of [5, 6, 7, 8]) for (const s of ['me', 'them']) add(() => flag(s, n)); return out; };
  // a whole toy, for buttons, the queue and the menus
  function show(c, type, s, st, x, y, k, face = s === 'me' ? 0 : Math.PI) { c.save(); c.translate(x, y); c.scale(k, k); if (type === 'P') { c.save(); c.translate(0, -2); c.rotate(face); put(c, toy('barrel', s, st)); c.restore(); } if (type === 'B' && s !== 'me') c.scale(-1, 1); put(c, toy(type, s, body(type, st))); c.restore(); }

  /* ---------- towers: junk-drawer engineering ---------- */
  const TB = [-24, -30, 48, 56], HB = [-14, -46, 28, 62];
  const base = (s, up) => keep('base' + s + up, () => A.sprite(TB, K, 5, p => { const c = side(s);
    if (up === 'lob') { p.cut(V('-17,-6 17,-6 19,16 -19,16'), KRAFT, { card: true }); p.waves(-17, -9, 34, 5); p.line([[-13, 14], [13, -2]], KRAFTD, 2); p.line([[13, 14], [-13, -2]], KRAFTD, 2); p.fill(B(-18, 9, 36, 5, 1), c.m, c.o); }
    else { p.cut(V('-12,-14 12,-14 13,16 -13,16'), KRAFT, { card: true }); p.fill(V('-12.4,-4 12.4,-4 12.8,6 -12.8,6'), c.m, c.o); p.line([[-12.4, -4], [12.4, -4]], INK, 1.1); p.line([[-12.8, 6], [12.8, 6]], INK, 1.1); p.art(C(0, -14, 12, 5), KRAFTD, 1.4); if (up === 'long') { p.line([[-19, 16], [-9, 2]], WOOD, 3.4); p.line([[19, 16], [9, 2]], WOOD, 3.4); } }
    p.line(up === 'lob' ? V('-17,-6 -19,16 19,16 17,-6', false) : V('-12,-14 -13,16 13,16 12,-14', false), INK, 1.5); }, rim(s)));
  const head = (s, up) => keep('head' + s + up, () => A.sprite(HB, K, 6, p => { const c = side(s);
    if (up === 'lob') { p.line([[0, 6], [0, -22]], '#e9eef6', 4.4); p.line([[0, 6], [0, -22]], '#aab6c9', 1.2); p.art(C(0, -27, 8, 9), '#f4f7fc', 1.5); p.art(C(0, -27, 5, 5.6), c.m, 1.2, c.o); p.art(C(0, 2, 5), c.d, 1.4); }
    else if (up === 'long') { p.art(B(-5, -40, 10, 44, 2), KRAFT, 1.5); for (const y of [-36, -26, -16, -6]) p.fill(V(`-5,${y} 5,${y - 4} 5,${y + 1} -5,${y + 5}`), c.m, c.o); p.art(C(0, -40, 5, 2.4), INK, 1.2); p.art(C(0, 2, 8), c.m, 1.5, c.o); }
    else { p.art(B(-3.6, -21, 7.2, 22, 2), '#ffffff', 1.4); for (const y of [-19, -13, -7]) p.line([[-3, y + 3], [3, y]], c.d, 2); p.art(C(0, 1, 9), c.m, 1.6, c.o); eyes(p, c.me, 0, .4, 3.2, 1.3); } }, rim(s)));

  // the other buildings: a stand, a shoebox and a paint can
  const SHED = {
    lemon(p, c, up) {
      const cloth = up === 'sugar' ? PINK : c.m; for (const x of [-17, 17]) p.line([[x, 14], [x, -24]], WOOD, 3);
      if (up === 'jar') { p.art(B(-8, -14, 17, 15, 4), '#dff2fb', 1.5); p.fill(B(-6, -8, 13, 8, 3), ME, { press: .9 }); p.art(B(-7, -17, 15, 4, 1), GREY, 1.2); }
      else { p.art(B(-13, -12, 10, 12, 2), '#dff2fb', 1.4); p.fill(B(-12, -7, 8, 6, 1), '#ffe14a', { press: .9 }); p.art(C(8, -5, 6, 4.8), '#ffe14a', 1.4); p.line([[13, -6], [16, -8]], GREEN, 2); if (up) for (const [x, y] of [[2, -11], [8, -12], [5, -16]]) p.art(B(x - 3, y - 3, 6, 6, .8), '#ffffff', 1.1); }
      p.cut(V('-20,-1 20,-1 18,16 -18,16'), KRAFT, { card: true }); p.fill(V('-19,4 19,4 18.6,10 -18.6,10'), c.m, c.o); p.line(V('-20,-1 20,-1 18,16 -18,16 -20,-1'), INK, 1.5);
      for (let i = 0; i < 5; i++) { const x = -22.5 + i * 9; p.art(V([[x + 2, -36], [x + 9, -36], [x + 10, -24], [x + 5, -20], [x, -24]]), i % 2 ? PAPER : cloth, 1.2, i % 2 ? {} : c.o); }
    },
    shop(p, c, up) {
      p.art(B(8, -38, 8, 16, 1), GREY, 1.4); p.fill(C(12, -40, 5, 3), '#ffffff', { press: .5 }); p.cut(V('-19,-18 19,-18 18,16 -18,16'), KRAFT, { card: true }); p.line(V('-19,-18 -18,16 18,16 19,-18', false), INK, 1.5); p.art(V('-24,-16 -20,-28 20,-28 24,-16'), c.m, 1.7, c.o);
      if (up === 'copy') { p.art(B(-14, -11, 28, 14, 2), '#a8f0ff', 1.5); at(p, -6, -2.6, .42, () => TOY.R(p, c.me ? 'me' : 'them')); at(p, 7, -2.6, .42, () => TOY.R(p, c.me ? 'me' : 'them')); p.fill(B(-12, 6, 24, 8, 1), INK, { press: .9 }); }
      else { p.fill(V('-9,16 -9,0 0,-6 9,0 9,16'), INK, { press: .95 }); p.art(V(Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, q = i % 3 ? 6 : 4; return [-13 + Math.cos(a) * q, -9 + Math.sin(a) * q]; })), GREY, 1.1); p.dot(-13, -9, 1.6); }
      if (up === 'spring') { p.line(V('0,14 -6,11 6,8 -6,5 6,2 -6,-1 0,-4', false), '#ffffff', 4.4); p.line(V('0,14 -6,11 6,8 -6,5 6,2 -6,-1 0,-4', false), '#e93a2e', 2.4, { press: .9 }); p.art(C(0, -7, 7, 3.4), ME, 1.3); }
    },
    spray(p, c, up) {
      const jet = up === 'cold' ? '#d8f4ff' : SKY; if (up === 'hose') { p.line([[-22, 15], [-14, 11], [-6, 15], [2, 11]], INK, 7); p.line([[-22, 15], [-14, 11], [-6, 15], [2, 11]], RED, 4.4, { press: .9 }); p.line([[2, 8], [15, -24]], INK, 12); p.line([[2, 8], [15, -24]], RED, 8.4, { press: .9 }); p.line([[11, -15], [16.6, -28]], INK, 14); p.line([[11.6, -16], [16, -26]], ME, 9.4, { press: .9 }); for (const [x, y] of [[13, -37], [19, -39], [24, -34]]) p.art(C(x, y, 3, 3.6), jet, 1); p.art(C(0, 10, 8, 7), c.m, 1.5, c.o); return; }
      for (const [a, b, d, e] of [[-3, -14, -20, -30], [-1, -16, -8, -37], [3, -14, 20, -30], [1, -16, 8, -37]]) { p.line([[a, b], [d, e]], jet, 3.4, { press: .8 }); p.art(C(d, e, 3.6, 4), jet, 1.1); }
      if (up === 'cold') for (const [x, y] of [[-21, -8], [20, -10], [0, -28]]) for (let i = 0; i < 3; i++) { const t = i * 1.047; p.line([[x - Math.cos(t) * 5, y - Math.sin(t) * 5], [x + Math.cos(t) * 5, y + Math.sin(t) * 5]], '#ffffff', 2); }
      p.line([[-15, 15], [0, 2]], GREY, 4); p.line([[15, 15], [0, 2]], GREY, 4); p.art(C(0, 14, 12, 4), GREEN, 1.4); p.art(B(-5, -12, 10, 22, 2), c.m, 1.6, c.o); p.art(B(-10, -16, 20, 6, 2), GREY, 1.4);
    },
    swap(p, c, up) {
      for (const x of [-15, 15]) p.line([[x, 3], [x, 16]], WOOD, 3.6); p.art(V('-23,-4 23,-4 21,5 -21,5'), c.m, 1.6, c.o); p.line([[-20, 1], [20, 1]], '#ffffff', 1.6);
      const s = c.me ? 'me' : 'them'; at(p, -13, -13, .6, () => TOY.S(p, s)); at(p, 12, up === 'big' ? -19 : -16, up === 'big' ? .46 : .54, () => (up === 'big' ? TOY.X : TOY.R)(p, s)); p.line([[-6, -29], [0, -34], [6, -29]], RED, 2.6); p.line([[6, -29], [2, -29.5]], RED, 2.4); p.line([[6, -29], [6, -33]], RED, 2.4);
      if (up === 'free') { p.art(V('-9,6 11,6 9,15 -7,15'), PAPER, 1.3); p.art(star(1, 10.6, 3.6, 1.6), PINK, .8); }
    },
    paint(p, c, up) {
      const wet = up === 'glue' ? GREEN : up === 'glit' ? '#b98af0' : BLUE; if (up === 'glue') p.fill(C(0, 14, 24, 6), GREEN, { press: .8 }); p.line([[6, -10], [17, -36]], WOOD, 4); p.art(V('13,-34 21,-31 22,-41 14,-43'), wet, 1.4);
      p.art(V('-17,-14 13,-14 12,15 -16,15'), GREY, 1.7); p.fill(V('-16.6,-4 12.6,-4 12.3,8 -16.3,8'), c.m, c.o); p.art(C(-2, -14, 15, 5), wet, 1.6); p.art(V('-15,-12 -14,0 -10,1 -9,-9 -4,-9 -3,-3 1,-3 2,-10'), wet, 1.2); p.line(arc(-2, -14, 17, Math.PI + .1, -.1, 10, 19), INK, 1.4);
      if (up === 'glit') for (const [x, y, z] of [[-19, -26, 5], [-2, -34, 6], [20, -14, 5], [-6, -4, 3.6]]) p.art(star(x, y, z, z * .42, 4), '#fff08a', 1);
    },
  };
  const shed = (s, kind, up) => keep('shed' + s + kind + up, () => A.sprite([-27, -46, 54, 68], K, 7, p => SHED[kind](p, side(s), up), rim(s)));
  const building = (c, s, kind, up, x, y, k = 1, a = 0, f = 0) => { // a whole one, tower or not
    if (kind !== 'dart') return put(c, shed(s, kind, up), x, y, k); put(c, base(s, up), x, y, k); c.save(); c.translate(x, y - (up === 'lob' ? 6 : 14) * k); c.rotate(a); put(c, head(s, up), 0, f, k); c.restore();
  };

  /* ---------- forts: cardboard boxes, one per wall. dmg 0 new, 1 dented, 2 bashed, 3 flat ---------- */
  const wall = (s, w, dmg, i) => keep('wall' + s + w + dmg + i % 4, () => A.sprite([-4, -34, w + 8, 44], K, 40 + dmg * 3 + i % 4, p => { const c = side(s), W = w - 1.5, r = p.r;
    if (dmg === 3) { p.cut(V(`1,2 ${W * .3},-2 ${W * .55},0 ${W},-3 ${W + 1},7 ${W * .5},8 -1,7`), mix(KRAFT, KRAFTD, .5), { card: true }); p.cut(V(`${W * .15},-5 ${W * .7},-7 ${W * .85},1 ${W * .2},4`), KRAFT, { card: true }); p.waves(W * .2, 1, W * .55, 4); p.fill(V(`${W * .5},-3 ${W * .8},-4 ${W * .84},1 ${W * .55},2`), c.m, c.o); return; }
    const top = dmg === 2 ? V(`0,8 0,-13 ${W * .2},-9 ${W * .34},-15 ${W * .5},-7 ${W * .68},-12 ${W * .8},-6 ${W},-14 ${W},8`) : V(`0,8 0,-23 ${W * .3},-23 ${W * .3},-16 ${W * .7},-16 ${W * .7},-23 ${W},-23 ${W},8`);
    p.cut(top, KRAFT, { card: true, shadow: 2 }); if (dmg < 2) { p.waves(0, -25, W * .3, 4); p.waves(W * .7, -25, W * .3, 4); }
    p.fill(V(`0,-9 ${W},-10 ${W},-3 0,-2`), c.m, c.o); const n = Math.max(1, Math.round(w / 26)); for (let j = 0; j < n; j++) { const x = W * (j + .5) / n; p.fill(V(`${x - 3.4},8 ${x - 3.4},1 ${x},-1.6 ${x + 3.4},1 ${x + 3.4},8`), INK, { press: .75 }); }
    p.line([...top, top[0]], INK, 1.5);
    if (dmg > 0) { p.line(V(`${W * .72},-16 ${W * .6},-10 ${W * .74},-5 ${W * .62},2`, false), INK, 1.7); p.tape(W * .3, -12.5, 15, 5.4, .5 - r() * .3, '#ffd9b0'); }
    if (dmg > 1) { p.fill(C(W * .3, -3, 4.4, 3.8, 7), '#2b1a14', { press: .9 }); p.line(V(`${W * .2},8 ${W * .34},2 ${W * .26},-1`, false), INK, 1.6); p.tape(W * .78, 0, 13, 5.4, -.7, '#ffd9b0'); }
  }));
  const flag = (s, n) => keep('flag' + s + n, () => { const sp = A.sprite([-3, -34, 32, 38], K, 9, p => { const c = side(s); p.line([[0, 3], [0, -31]], WOOD, 2.6); p.art(s === 'me' ? V('1,-31 25,-29 25,-12 1,-13') : V('1,-31 26,-29 19,-21 26,-12 1,-13'), c.m, 1.6, c.o); }, rim(s)), g = sp.getContext('2d'), l = A.letters(String(n), 11, { dpr: K, weight: 3, col: s === 'me' ? INK : '#ffffff' }); g.setTransform(K, 0, 0, K, 0, 0); g.drawImage(l, 3 + 12.5 - l.w / 2 - (s === 'me' ? 0 : 2), 34 - 21 - l.h / 2, l.w, l.h); return sp; });

  /* ---------- the kids ---------- */
  const LOOK = { // skin, hair, shirt
    milo: ['#f6c6a0', '#7a4a25', '#4fae5a'], pia: ['#d79a6c', '#33211d', '#ff9a3d'], nora: ['#f8d5b8', '#d4552b', '#7a6fd0'], zoe: ['#96633f', '#2a1b1a', '#ffd23a'], gus: ['#f8d5b8', '#e5ad3f', '#3f8fe0'], twins: ['#e2b088', '#4a3324', '#e66ca4'], theo: ['#eabb93', '#33261f', '#ef5a40'], otis: ['#7c5236', '#201614', '#79b4cf'], ruby: ['#f3c3a2', '#c8372d', '#ffe07a'], finn: ['#a8714a', '#2c1d18', '#ffffff'], ivy: ['#f2cda0', '#2b2a3a', '#5fae3f'], sib: ['#f6c6a0', '#5b3a22', '#3a3357'] };
  function kid(p, id, mood = 'happy') { // in a 74 by 74 square around 0,0
    const [skin, hair, shirt] = LOOK[id], h = { dark: '#000000', hatch: .25 }, big = id === 'sib';
    if (id === 'zoe') { p.art(C(0, -10, 32, 25), hair, 1.6, h); } if (id === 'nora') p.art(V('-25,-8 -20,-24 0,-30 20,-24 25,-8 27,20 14,24 -14,24 -27,20'), hair, 1.6, h); if (id === 'pia') { p.art(C(-22, -24, 10), hair, 1.6, h); p.art(C(22, -24, 10), hair, 1.6, h); p.line([[-18, -19], [-14, -15]], '#ff5d8f', 3); p.line([[18, -19], [14, -15]], '#ff5d8f', 3); }
    if (id === 'ruby') for (const x of [-1, 1]) { for (const y of [6, 15, 24]) p.art(C(x * 25, y, 6.4, 6), hair, 1.4, h); p.art(C(x * 25, 32, 4, 3), '#3f8fe0', 1.2); } if (id === 'ivy') p.art(V('-25,-8 -20,-25 0,-30 20,-25 25,-8 25,12 17,15 -17,15 -25,12'), hair, 1.6, h);
    p.art(V('-28,40 -24,27 -8,22 8,22 24,27 28,40'), shirt, 1.8); if (id === 'milo') for (const x of [-16, 0, 16]) p.line([[x, 25], [x, 39]], '#ffffff', 2.6); if (id === 'gus') p.art(star(0, 32, 6, 2.6), '#ffe14a', 1); if (id === 'otis') p.line([[-24, 32], [24, 32]], '#ffffff', 3); if (big) { p.line([[-7, 24], [-9, 38]], '#ffffff', 2); p.line([[7, 24], [9, 38]], '#ffffff', 2); }
    p.art(C(-21, 3, 5), skin, 1.6); p.art(C(21, 3, 5), skin, 1.6); p.art(big ? V('-19,-14 0,-22 19,-14 20,8 11,23 -11,23 -20,8') : C(0, 1, 21, 22, 18), skin, 1.8);
    if (id === 'milo') { p.art([...arc(0, -6, 22, Math.PI, Math.PI * 2, 12, 19), [22, -5], [-22, -5]], '#ef5a40', 1.7); p.art(V('-24,-7 24,-9 34,-3 20,-1 -22,-2'), '#c93a2a', 1.5); p.dot(0, -25, 2.4, '#c93a2a'); p.line([[-20, 1], [-19, 8]], hair, 3); p.line([[20, 1], [19, 8]], hair, 3); }
    if (id === 'pia' || id === 'nora') p.art([...arc(0, -5, 22, Math.PI, Math.PI * 2, 12, 19), [14, -11], [0, id === 'nora' ? -7 : -15], [-14, -11]], hair, 1.6, h);
    if (id === 'nora') { p.line(C(-8.5, 3, 7), INK, 1.8, { closed: true }); p.line(C(8.5, 3, 7), INK, 1.8, { closed: true }); p.line([[-1.6, 2], [1.6, 2]], INK, 1.8); }
    if (id === 'ruby') { p.art([...arc(0, -5, 22, Math.PI, Math.PI * 2, 12, 19), [13, -13], [0, -17], [-13, -13]], hair, 1.6, h); for (const [x, y] of [[-13, 7], [-9, 9], [13, 7], [9, 9]]) p.dot(x, y, 1, '#c9744e'); p.art(C(18, 28, 5, 4), '#ffe14a', 1.2); }
    if (id === 'finn') { p.art([...arc(0, -5, 22, Math.PI, Math.PI * 2, 12, 17), [15, -10], [-15, -10]], hair, 1.6, h); p.art(C(-3, -21, 23, 9), '#3f8fe0', 1.7); p.art(C(-3, -30, 2.4, 3), '#3f8fe0', 1.2); p.fill(C(-14, 27, 5, 4), '#ff5d8f', { press: .9 }); p.fill(C(6, 33, 5, 4), GREEN, { press: .9 }); p.fill(C(16, 26, 4, 3), BLUE, { press: .9 }); p.line([[9, 14], [16, 11]], '#58b6ee', 3.4); }
    if (id === 'ivy') { p.art([...arc(0, -5, 22, Math.PI, Math.PI * 2, 12, 19), [21, -4], [-21, -4]], hair, 1.6, h); p.art(V('-23,-12 0,-19 23,-12 23,-19 0,-27 -23,-19'), '#e93a2e', 1.5); for (const x of [-12, 0, 12]) p.dot(x, x ? -19 : -22.5, 1.6, '#ffffff'); }
    if (id === 'zoe') { p.art(V('-22,-10 0,-19 22,-10 21,-4 0,-13 -21,-4'), '#ff5d8f', 1.5); }
    if (id === 'gus') { p.art(V('-22,-3 -23,-21 -8,-26 10,-26 23,-21 22,-3 17,-11 -17,-11'), hair, 1.6, h); for (const [x, y] of [[-14, 9], [-11, 12], [-16, 12], [14, 9], [11, 12], [16, 12]]) p.dot(x, y, 1, '#c98a5a'); }
    if (id === 'twins') p.art(V('-22,0 -23,-16 -10,-25 10,-25 23,-16 22,0 14,-10 2,-8 -4,-14 -14,-8'), hair, 1.6, h);
    if (id === 'theo') { p.art(V('-22,-3 -27,-20 -17,-17 -15,-32 -5,-20 2,-35 8,-20 20,-31 18,-16 28,-18 22,-3 0,-12'), hair, 1.6, h); p.art(B(-20, -15, 40, 9, 4), '#5d6780', 1.5); p.art(C(-9, -10.5, 6), '#ffb23a', 1.5); p.art(C(9, -10.5, 6), '#ffb23a', 1.5); p.line([[11, 13], [16, 11]], '#8b8194', 3); }
    if (id === 'otis') { p.art(V('-21,-4 -22,-28 22,-28 21,-4 16,-12 -16,-12'), hair, 1.6, h); p.line([[14, -27], [10, -14]], skin, 1.8); }
    if (big) { p.art(V('-21,-2 -25,-18 -14,-24 -12,-33 0,-26 10,-34 14,-24 26,-18 21,-2 14,-13 2,-9 -8,-15'), hair, 1.6, h); p.line(arc(0, -4, 25, Math.PI + .35, Math.PI * 2 - .35, 12, 27), '#ef5a40', 4); p.art(B(-29, -5, 8, 15, 3.4), '#ef5a40', 1.6); p.art(B(21, -5, 8, 15, 3.4), '#ef5a40', 1.6); }
    p.fill(C(-13, 11, 4.4, 3), '#ff7d6e', { base: .35, press: .3 }); p.fill(C(13, 11, 4.4, 3), '#ff7d6e', { base: .35, press: .3 });
    const e = 8.5, y = 3;
    if (mood === 'cry') { p.line(arc(-e, y + 2, 4, Math.PI + .2, -.2, 5), INK, 2); p.line(arc(e, y + 2, 4, Math.PI + .2, -.2, 5), INK, 2); p.fill(C(-e - 2, y + 9, 3, 5.4), '#5fb8f5'); p.fill(C(e + 2, y + 9, 3, 5.4), '#5fb8f5'); p.art(C(0, 15, 6.4, 5), '#8d2436', 1.5); return; }
    p.dot(-e, y, 2.9); p.dot(e, y, 2.9); p.dot(-e + 1, y - 1, .9, '#fff'); p.dot(e + 1, y - 1, .9, '#fff');
    if (mood === 'mad') { p.line([[-e - 5, y - 8], [-e + 4, y - 4]], INK, 2.4); p.line([[e + 5, y - 8], [e - 4, y - 4]], INK, 2.4); p.art(V('-7,12 7,12 6,17 -6,17'), '#ffffff', 1.5); p.line([[0, 12], [0, 17]], INK, 1); p.line([[-3.6, 12], [-3.6, 17]], INK, 1); p.line([[3.6, 12], [3.6, 17]], INK, 1); return; }
    if (big) { p.line([[-e - 4, y - 6], [-e + 4, y - 6]], INK, 2.2); p.line([[e - 4, y - 7], [e + 4, y - 10]], INK, 2.2); p.line([[-5, 14], [2, 14.6], [8, 11]], INK, 2.2); return; }
    p.line(arc(0, 9, 7, .25, Math.PI - .25, 7), INK, 2.1); if (id === 'zoe') p.line([[-2, 15.4], [2, 15.4]], '#ffffff', 2.4); if (id === 'pia') p.line(arc(4, 16, 3, 0, 3, 4), '#ff5d6e', 2.6);
  }
  const FB = [-37, -39, 74, 78];
  const face = (id, mood = 'happy', k = K, cut) => keep('face' + id + mood + k + (cut || ''), () => A.sprite(FB, k, 21, p => { if (id !== 'twins') { if (cut) { p.c.translate(0, 1); p.c.scale(.92, .92); } return kid(p, id, mood); } for (const x of [-14, 15]) { p.c.save(); p.c.translate(x, x < 0 ? -3 : 7); p.c.scale(x < 0 ? .7 : -.7, .7); kid(p, id, mood); p.c.restore(); } }, cut ? { halo: cut, haloW: 2 } : {}));

  /* ---------- icons, on a 40 by 40 square ---------- */
  const at = (p, x, y, k, f, t = 0) => { p.c.save(); p.c.translate(x, y); p.c.rotate(t); p.c.scale(k, k); f(); p.c.restore(); }, pt = (p, type, s, x, y, k, st, t) => at(p, x, y, k, () => { if (type === 'P') at(p, 0, -2, 1, () => barrel(p, s, st)); TOY[type](p, s, st); }, t);
  const arrow = (p, pts, col, w = 3) => { p.line(pts, col, w); const [a, b] = pts.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const d of [2.5, -2.5]) p.line([b, [b[0] + Math.cos(t + d) * 7, b[1] + Math.sin(t + d) * 7]], col, w); };
  const RED = '#e93a2e', PURPLE = '#8a5fd6';
  const TOWERTOP = p => { p.art(B(-13, 2, 26, 15, 2), ME, 2.4); p.line([[2, 4], [13, -15]], INK, 12); p.line([[2, 4], [13, -15]], '#ffffff', 7.6, { press: .9 }); p.art(C(0, 3, 9), ME, 2.2); p.dot(-3, 2, 1.6); p.dot(3.4, 2, 1.6); };
  const ICON = {
    boom: p => { p.art(star(20, 20, 19, 10, 9), '#ff7a1f', 1.6); p.fill(star(20, 20, 11, 6, 8), '#ffe14a'); pt(p, 'S', 'me', 20, 22, .55); },
    fling: p => { pt(p, 'S', 'them', 12, 27, .8, '', -.7); arrow(p, arc(20, 24, 15, -2.4, -.35, 9), BLUE, 3.4); },
    again: p => { arrow(p, arc(20, 20, 15.5, -1.2, 4.2, 16), GREEN, 3.8); pt(p, 'S', 'me', 20, 23, .72); },
    keepers: p => { pt(p, 'S', 'me', 20, 24, 1.05); p.c.save(); p.c.beginPath(); p.c.rect(20, 0, 22, 40); p.c.clip(); p.c.clearRect(20, 0, 22, 40); pt(p, 'S', 'them', 20, 24, 1.05); p.c.restore(); p.line(V('20,1 18,8 22,15 18,23 22,30 20,39', false), INK, 1.6); },
    rico: p => { p.line(V('3,8 14,31 24,10 35,30', false), WOOD, 2.6); arrow(p, [[24, 10], [36, 33]], BLUE, 3.2); p.art(star(14, 33, 7, 3, 6), '#ffe14a', 1.2); p.art(star(24, 8, 7, 3, 6), '#ffe14a', 1.2); },
    shove: p => { p.art(B(12, 9, 17, 23, 6), '#f6c6a0', 1.7); for (const y of [14.5, 20, 25.6]) p.line([[20, y], [29, y]], INK, 1.4); p.art(B(9, 14, 11, 7, 3), '#f6c6a0', 1.5); p.art(B(0, 13, 12, 17, 2), BLUE, 1.6); for (const y of [9, 20, 31]) p.line([[32, y], [38, y + (y - 20) * .2]], RED, 2.6); },
    avenge: p => { p.art(V('20,2 27,11 34,8 36,24 29,37 11,37 4,24 8,12 14,15'), '#ff7a1f', 1.7); p.fill(C(20, 27, 11, 9), '#ffd23a'); eyes(p, false, 20, 25, 5, 2); p.line(arc(20, 35, 4, 3.6, 5.8, 5), INK, 1.7); },
    grow: p => { pt(p, 'S', 'me', 8, 32, .5); pt(p, 'S', 'me', 26, 25, 1.15); arrow(p, [[8, 21], [8, 6]], GREEN, 3.2); },
    double: p => { pt(p, 'S', 'me', 12, 24, .92); pt(p, 'S', 'me', 28, 26, .92); },
    secret: p => { pt(p, 'S', 'me', 13, 17, .62); pt(p, 'S', 'me', 27, 17, .62); pt(p, 'S', 'me', 20, 15, .7); p.art(B(4, 20, 32, 17, 1), GREY, 1.8); p.art(V('2,20 38,20 35,25 5,25'), mix(GREY, '#ffffff', .4), 1.5); p.dot(14, 30, 2, '#a8f0ff'); p.dot(26, 30, 2, '#a8f0ff'); p.line([[14, 34], [26, 34]], INK, 1.6); },
    fifth: p => { pt(p, 'R', 'me', 16, 22, .82); p.line([[24, 37], [35, 22]], INK, 6.4); p.line([[24, 37], [35, 22]], GREY, 3.6, { press: .9 }); p.line(arc(36, 18, 5, 2.2, 6.6, 7), INK, 6); p.line(arc(36, 18, 5, 2.2, 6.6, 7), GREY, 3.2, { press: .9 }); },
    entry: p => { p.art(star(20, 20, 19, 12, 8), '#ffe14a', 1.6); pt(p, 'S', 'me', 20, 22, .85); p.line([[2, 36], [10, 30]], RED, 2.6); p.line([[38, 36], [30, 30]], RED, 2.6); },
    parts: p => { p.art(V(Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, q = i % 3 ? 15 : 10.5; return [18 + Math.cos(a) * q, 19 + Math.sin(a) * q]; })), GREY, 1.7); p.art(C(18, 19, 5), PAPER, 1.5); p.line([[31, 25], [31, 37]], GREEN, 4); p.line([[25, 31], [37, 31]], GREEN, 4); },
    fuse: p => { p.art(V('8,22 12,12 24,11 34,18 35,29 26,37 12,35 6,29'), '#d79a55', 1.8); p.dot(14, 21, 1.2); p.dot(27, 31, 1.2); p.dot(28, 20, 1.2); eyes(p, true, 19, 24, 4, 1.7); p.line(arc(19, 26, 3, .2, 2.9, 4), INK, 1.5); for (const [x, c] of [[11, RED], [19, '#ff8a1f'], [27, RED]]) p.line([[x, 9], [x - 2, 5], [x + 2, 1]], c, 2.8); },
    sticky: p => { p.line([[4, 6], [25, 23]], WOOD, 4); p.line([[4, 6], [10, 11]], ME, 5); p.art(V('17,20 28,14 37,22 36,30 33,31 33,37 29,37 28,31 23,31 22,35 18,34 18,28 13,26'), SKY, 1.7); p.line([[24, 20], [29, 19]], '#ffffff', 2.2); },
    copycat: p => { p.art(V('5,34 5,6 13,12 27,12 35,6 35,34 27,38 13,38'), '#ff9a3d', 1.8); eyes(p, true, 20, 22, 7, 2.4); p.art(V('17,27 23,27 20,30'), PINK, 1.1); p.line(arc(17, 30, 3, .2, 2.9, 4), INK, 1.4); p.line(arc(23, 30, 3, .2, 2.9, 4), INK, 1.4); for (const s of [-1, 1]) { p.line([[20 + s * 9, 27], [20 + s * 18, 25]], INK, 1.2); p.line([[20 + s * 9, 30], [20 + s * 18, 32]], INK, 1.2); } for (const x of [15, 20, 25]) p.line([[x, 13], [x, 17]], '#b35a10', 2); },
    dinner: p => { p.cut(V('3,37 3,10 11,10 11,17 17,17 17,10 25,10 25,17 31,17 31,10 38,10 38,37'), KRAFT, { card: true }); p.line(V('3,37 3,10 11,10 11,17 17,17 17,10 25,10 25,17 31,17 31,10 38,10 38,37'), INK, 1.7, { closed: true }); at(p, 20, 27, 1, () => { p.art(B(-13, -4.6, 26, 9.6, 4), '#ffd0a8', 1.5); p.fill(B(-4, -3.6, 8, 7.6, 1), '#fff1df'); for (const [x, y] of [[-9, -1.4], [-9, 2], [9, -1.4], [9, 2]]) p.dot(x, y, .8); }, -.42); },
    hype: p => { p.art(V('20,2 33,35 7,35'), PURPLE, 1.8); for (const [a, b, c, d] of [[14, 20, 26, 16], [11, 29, 30, 23]]) p.line([[a, b], [c, d]], '#ffe14a', 3); p.art(star(20, 4, 6, 2.6), '#ffe14a', 1.2); for (const [x, y, c] of [[5, 9, RED], [35, 11, BLUE], [4, 21, GREEN], [36, 23, RED]]) p.dot(x, y, 2, c); },
    popout: p => { p.line(V('20,27 13,24 27,20 13,16 24,13', false), GREY, 2.6); pt(p, 'S', 'me', 20, 11, .8); p.art(B(6, 23, 28, 15, 1), RED, 1.8); p.art(star(20, 30.5, 5, 2.2), '#ffe14a', 1); p.art(V('6,23 -1,17 2,13 10,20'), RED, 1.5); },
    payback: p => { p.line(C(20, 20, 16), INK, 6, { closed: true }); p.line(C(20, 20, 16), RED, 3.4, { closed: true, press: .9 }); pt(p, 'S', 'them', 20, 23, .8); for (const [a, b, c, d] of [[20, 0, 20, 9], [20, 31, 20, 40], [0, 20, 9, 20], [31, 20, 40, 20]]) p.line([[a, b], [c, d]], RED, 3.4); },
    longarm: p => { pt(p, 'X', 'me', 20, 29, .5); at(p, 20, 11, .5, () => { TOWERTOP(p); }); },
    warming: p => { p.art(B(7, 18, 26, 20, 1), PAPER, 1.7); p.art(V('2,20 20,3 38,20'), RED, 1.7); p.fill(B(17, 26, 7, 12, 1), INK); p.line([[20, 18], [20, 25]], PINK, 3); p.art(V('20,16 11,10 12,18'), PINK, 1.3); p.art(V('20,16 29,10 28,18'), PINK, 1.3); },
    house: p => { [[1, 21, BLUE], [27, 21, GREEN], [14, 17, ME]].forEach(([x, y, c]) => { p.art(B(x, y, 12, 17, 1), PAPER, 1.4); p.art(V([[x - 2, y + 1], [x + 6, y - 10], [x + 14, y + 1]]), c, 1.5); p.fill(B(x + 4, y + 9, 4, 8, .6), INK); }); },
    mix: p => { pt(p, 'S', 'me', 9, 27, .66); pt(p, 'R', 'me', 29, 27, .6); arrow(p, arc(20, 14, 11, -2.7, -.4, 7), RED, 3); },
    domino: p => { [[4, 0], [13, .18], [24, .5]].forEach(([x, t]) => at(p, x + 4, 23, 1, () => { p.art(B(-4, -14, 8.4, 27, 1.4), PAPER, 1.5); p.line([[-3, 0], [3.4, 0]], INK, 1.2); p.dot(0, -7, 1.6); p.dot(0, 7, 1.6); }, t)); arrow(p, [[3, 5], [15, 4]], RED, 2.8); },
    keys: p => { p.line(C(11, 13, 7), INK, 7, { closed: true }); p.line(C(11, 13, 7), ME, 4, { closed: true, press: .9 }); p.line([[16, 19], [33, 36]], INK, 7); p.line([[16, 19], [33, 36]], ME, 4, { press: .9 }); p.line([[28, 31], [33, 26]], INK, 4.6); p.line([[32, 35], [37, 30]], INK, 4.6); },
    pals: p => { pt(p, 'S', 'me', 10, 23, .78); pt(p, 'P', 'me', 30, 28, .78); p.art(V('20,16 12,8 14,3 20,6 26,3 28,8'), RED, 1.4); },
    jarful: p => { p.art(B(6, 9, 28, 29, 6), '#dff2fb', 1.8); p.fill(B(8, 20, 24, 16, 5), ME, { press: .9 }); for (const [x, y] of [[14, 24], [24, 26], [18, 31], [27, 33]]) p.line(C(x, y, 3.6), MED, 1.2, { closed: true }); p.art(B(8, 3, 24, 7, 1.4), GREY, 1.6); },
    glossy: p => { p.art(star(20, 21, 14, 6.4), BLUE, 1.6); p.line(B(3, 3, 34, 35, 4), INK, 1.8, { closed: true }); p.line([[8, 15], [16, 6]], '#ffffff', 3.4); p.line([[24, 35], [34, 24]], '#ffffff', 3.4); },
    school: p => bagArt(p, BLUE, () => p.art(star(20, 29, 5, 2.2), '#ffe14a', 1)), party: p => bagArt(p, PINK, () => { p.art(V('20,21 26,34 14,34'), PURPLE, 1.2); }), tool: p => { p.line([[13, 16], [13, 8], [27, 8], [27, 16]], INK, 3.4); p.art(B(3, 15, 34, 21, 2), RED, 1.8); p.line([[3, 23], [37, 23]], INK, 1.6); p.art(B(16, 20, 8, 7, 1), GREY, 1.3); },
    tin: p => { p.art(B(4, 10, 32, 27, 5), GREY, 1.8); p.art(B(2, 6, 36, 8, 2), mix(GREY, '#ffffff', .4), 1.6); p.art(star(20, 25, 9, 4), BLUE, 1.4); }, book: p => { p.art(V('20,9 35,5 37,33 20,37'), PAPER, 1.6); p.art(V('20,9 5,5 3,33 20,37'), PAPER, 1.6); for (const y of [14, 20, 26]) { p.line([[8, y - 2], [17, y]], RED, 1.8); p.line([[23, y], [32, y - 2]], BLUE, 1.8); } },
    chest: p => { p.art(V('3,18 5,8 35,8 37,18'), WOOD, 1.8); p.art(B(3, 18, 34, 19, 1), '#c98352', 1.8); p.line([[10, 9], [10, 36]], INK, 1.4); p.line([[30, 9], [30, 36]], INK, 1.4); p.art(B(16, 15, 8, 9, 1), ME, 1.4); }, tick: p => p.line(V('6,22 16,33 35,7', false), GREEN, 6),
    ridge: p => at(p, 20, 24, 1, () => TOWERTOP(p)),
    clip: p => { const q = V('13,30 13,12 20,5 27,12 27,31 22,36 17,31 17,15 20,12 23,15 23,28', false); p.line(q, INK, 6.2); p.line(q, '#6fb7ee', 3.4, { press: .9 }); },
    redraw: p => { for (const [x, y, t, c] of [[13, 24, -.3, '#ffd0de'], [27, 24, .3, '#cfe8ff'], [20, 21, 0, PAPER]]) at(p, x, y, 1, () => p.art(B(-8, -11, 16, 22, 1.6), c, 1.5), t); arrow(p, arc(20, 20, 5, -2.8, 1.9, 8), RED, 2.4); },
    dare: p => { p.art(star(20, 20, 18, 11.5, 9), RED, 1.8); p.line([[20, 10], [20, 22]], INK, 6.4); p.line([[20, 10], [20, 22]], '#ffffff', 4, { press: 1 }); p.dot(20, 28.4, 3.2); p.dot(20, 28.4, 2.2, '#ffffff'); },
    loop: p => { for (const [x, c] of [[13, ME], [27, BLUE]]) { p.line(C(x, 20, 9.5, 8), INK, 6.6, { closed: true }); p.line(C(x, 20, 9.5, 8), c, 3.8, { closed: true, press: .9 }); } p.line(arc(13, 20, 9.4, -.9, .1, 6), ME, 3.8, { press: .9 }); },
    lunch: p => { p.art(V('8,38 7,9 11,6 15,9 20,6 25,9 29,6 33,9 32,38'), KRAFT, 1.8); p.art(C(20, 24, 8.4), ME, 1.6); p.line([[20, 19], [20, 29]], MED, 2.4); },
    half: p => { p.art(V('5,20 20,14 20,36 5,36'), PINK, 1.7); p.fill(V('5,20 20,14 20,20 5,26'), PAPER, { press: .9 }); p.line([[5, 29], [20, 28]], PAPER, 2.4); p.line(V('20,12 20,37', false), INK, 1.8); p.line([[13, 16], [13, 7]], BLUE, 3); p.art(C(13, 4, 2, 3), '#ff8a1f', 1); for (const y of [15, 22, 29, 36]) p.line([[26, y], [34, y]], '#a8a0b8', 1.8); },
    camp: p => { p.art(V('20,4 38,35 2,35'), GREEN, 1.8); p.art(V('20,12 27,35 13,35'), INK, 1.4); p.line([[20, 4], [20, -1]], WOOD, 2.4); p.line([[20, 12], [20, 35]], '#a6dd8a', 1.6); },
    bigbox: p => { pt(p, 'S', 'me', 12, 13, .55); pt(p, 'R', 'me', 26, 17, .5); p.cut(B(4, 19, 32, 19, 1), KRAFT, { card: true }); p.waves(4, 17, 32, 5); p.line(B(4, 18, 32, 20, 1), INK, 1.7, { closed: true }); p.fill(B(15, 26, 10, 5, 2), INK); },
    sheet: p => { p.art(B(6, 3, 28, 34, 3), BLUE, 1.8); p.line([[11, 4], [11, 36]], '#1f5da3', 2.4); p.art(star(23, 19, 10, 4.4), '#ffe14a', 1.5); },
    bank: p => pig(p, 19, 23, .92),
    hand: p => { for (const [x, y, c] of [[11, 13, RED], [28, 12, BLUE], [20, 8, ME]]) { p.line([[x, y + 8], [20, 39]], INK, 1.1); p.art(C(x, y, 7.6, 9), c, 1.6); p.line([[x - 3, y - 4], [x - 1.4, y - 5.4]], '#ffffff', 2); } },
    card: p => { p.cut(V('4,37 4,12 12,12 12,18 20,18 20,12 28,12 28,37'), KRAFT, { card: true }); p.line(V('4,37 4,12 12,12 12,18 20,18 20,12 28,12 28,37'), INK, 1.7, { closed: true }); p.waves(4, 10, 8, 4); p.waves(20, 10, 8, 4); p.fill(V('4,22 28,22 28,28 4,28'), ME); p.line([[32, 3], [32, 15]], GREEN, 4); p.line([[26, 9], [38, 9]], GREEN, 4); },
    magnet: p => { p.line(V('8,6 8,22', false).concat(arc(20, 22, 12, Math.PI, 0, 10), V('32,22 32,6', false)), INK, 10.4); p.line(V('8,6 8,22', false).concat(arc(20, 22, 12, Math.PI, 0, 10), V('32,22 32,6', false)), RED, 7.4, { press: .8 }); p.fill(B(4, 3, 8, 7, 1), PAPER, { press: .9 }); p.fill(B(28, 3, 8, 7, 1), PAPER, { press: .9 }); p.art(C(20, 11, 5), ME, 1.4); },
    scream: p => { p.art(C(20, 20, 16, 17), RED, 1.8); p.line([[8, 10], [16, 14]], INK, 2.4); p.line([[32, 10], [24, 14]], INK, 2.4); p.dot(13, 17, 2); p.dot(27, 17, 2); p.art(C(20, 28, 8.4, 6.4), '#5c0f1d', 1.6); p.fill(C(20, 32, 4.4, 2.4), PINK); },
    fix: p => { p.art(C(20, 20, 17), '#ffd9b0', 1.8); p.art(C(20, 20, 8), PAPER, 1.6); p.line([[34, 28], [38, 37], [27, 36]], '#ffd9b0', 5); p.line([[33, 30], [38, 38]], INK, 1.4); },
    pig: p => pig(p, 19, 23, .95), star: p => { p.cut(star(20, 21, 20, 9.4), PAPER, { shadow: 2 }); p.art(star(20, 21, 15.6, 7), BLUE, 1.5); eyes(p, true, 20, 20, 3.6, 1.5); p.line(arc(20, 21, 3.4, .3, 2.84, 5), INK, 1.4); },
    cake: p => cake(p, 20, 24, 1, 3), cake4: p => cake(p, 20, 24, 1, 4), cake5: p => cake(p, 20, 24, 1, 5), cake2: p => cake(p, 20, 24, 1, 2), crown: p => p.art(V('5,34 3,9 13,20 20,4 27,20 37,9 35,34'), ME, 1.8), lock: p => { p.line([[13, 19], [13, 12], ...arc(20, 12, 7, Math.PI, 0, 6), [27, 19]], INK, 3.4); p.art(B(8, 18, 24, 18, 3), GREY, 1.7); p.dot(20, 27, 3); },
    clock: p => { p.art(C(20, 20, 16), PAPER, 1.8); p.line([[20, 20], [20, 10]], INK, 2.2); p.line([[20, 20], [27, 23]], INK, 2.2); },
  };
  function bagArt(p, col, f) { p.line(arc(20, 8, 6, Math.PI, 0, 7), INK, 2.6); p.art(V('6,16 12,7 28,7 34,16 35,37 5,37'), col, 1.8); p.art(B(10, 20, 20, 15, 3), mix(col, '#ffffff', .45), 1.4); f(); }
  function pig(p, x, y, k) { at(p, x, y, k, () => { p.art(B(-13, 6, 7, 10, 2), '#dd6f93', 1.5); p.art(B(6, 6, 7, 10, 2), '#dd6f93', 1.5); p.line([[-18, -4], [-22, -8], [-19, -10]], '#dd6f93', 2.4); p.art(C(-1, -2, 19, 14), PINK, 1.8); p.art(V('4,-13 8,-21 14,-12'), '#dd6f93', 1.4); p.art(C(17, 0, 4.6, 6), '#dd6f93', 1.5); p.dot(16, -1.6, 1); p.dot(16, 2, 1); p.dot(9, -5, 2); p.line([[-8, -14], [2, -15]], INK, 2.6); p.line(arc(10, 3, 4, .6, 2.2, 4), INK, 1.4); }); }
  function cake(p, x, y, k, n) { at(p, x, y, k, () => { p.art(B(-18, -3, 36, 17, 3), '#c98352', 1.7); p.line([[-17, 6], [17, 6]], PINK, 3); p.art(V('-19,-6 19,-6 19,1 14,1 13,5 8,5 7,1 -2,1 -3,6 -8,6 -9,1 -19,1'), PAPER, 1.5, { hatch: .1 }); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 30 / n; p.line([[a, -7], [a, -15]], [BLUE, RED, GREEN, PURPLE][i % 4], 2.6); p.art(C(a, -19, 1.8, 2.8), '#ffb01f', .9); } }); }
  const icon = (id, px, o = {}) => keep('i' + id + px + (o.halo || ''), () => A.sprite([-2, -4, 44, 46], px / 40, 31, p => ICON[id](p), { wob: .4, ...o }));
  const coin = px => keep('coin' + px, () => A.sprite([-9, -9, 18, 18], px / 18, 4, p => { p.art(C(0, 0, 7.4), ME, 1.5); p.line(C(0, 0, 4.4), MED, 1.2, { closed: true }); p.line([[-3.6, -4.6], [-1, -5.8]], '#ffffff', 1.4); }));

  /* ---------- things that fly about ---------- */
  const FX = {
    pow: [[-24, -24, 48, 48], p => { p.art(star(0, 0, 21, 9, 8), '#ffffff', 2, { hatch: .1 }); p.fill(star(0, 0, 13, 6, 8), '#ffe14a'); }], pow2: [[-24, -24, 48, 48], p => { p.art(star(0, 0, 20, 8, 7, .3), '#ffb52e', 2); p.fill(star(0, 0, 11, 5, 7, .3), '#fff3b0'); }],
    boom: [[-54, -54, 108, 108], p => { p.art(star(0, 0, 50, 34, 13), '#f2502a', 2.6, { gap: 5 }); p.fill(star(0, 0, 37, 24, 11, .2), '#ff9a2a', { gap: 4.4 }); p.fill(star(0, 0, 23, 13, 9), '#fff0a0', { gap: 4 }); }],
    puff: [[-20, -20, 40, 40], p => { for (const [x, y, r] of [[-7, 3, 9], [7, 4, 9], [0, -5, 10]]) p.fill(C(x, y, r), '#ffffff', { press: .4, dark: '#8f8aa8' }); p.line(arc(0, -5, 10, 3.4, 6, 8), '#8f8aa8', 1.6); }],
    dart: [[-4, -12, 8, 22], p => { p.art(V('-2.6,8 -2.6,-5 0,-11 2.6,-5 2.6,8'), ME, 1.2); p.fill(V('-1.2,-8 0,-11 1.2,-8'), INK, { press: 1 }); }], dartT: [[-4, -12, 8, 22], p => { p.art(V('-2.6,8 -2.6,-5 0,-11 2.6,-5 2.6,8'), THEM, 1.2); p.fill(V('-1.2,-8 0,-11 1.2,-8'), INK, { press: 1 }); }],
    ball: [[-11, -11, 22, 22], p => { p.cut(C(0, 0, 9, 9, 9), '#fff3c4', { wob: 2 }); p.line(V('-5,-3 0,-1 3,-6', false), MED, 1.2); p.line(V('-3,5 1,2 6,4', false), MED, 1.2); p.line(C(0, 0, 9, 9, 9), INK, 1.6, { closed: true }); }], ballT: [[-11, -11, 22, 22], p => { p.cut(C(0, 0, 9, 9, 9), '#ff8d74', { wob: 2 }); p.line(V('-5,-3 0,-1 3,-6', false), THEMD, 1.2); p.line(V('-3,5 1,2 6,4', false), THEMD, 1.2); p.line(C(0, 0, 9, 9, 9), INK, 1.6, { closed: true }); }],
    ring: [[-54, -54, 108, 108], p => { for (const r of [50, 47, 44]) p.line(C(0, 0, r, r, 30), '#ffffff', 3, { closed: true, press: .4 }); }], ringMe: [[-54, -54, 108, 108], p => { for (const r of [50, 46, 42]) p.line(C(0, 0, r, r, 30), '#ffe14a', 3.4, { closed: true, press: .4 }); }], ringT: [[-54, -54, 108, 108], p => { for (const r of [50, 46, 42]) p.line(C(0, 0, r, r, 30), '#ff5a48', 3.4, { closed: true, press: .4 }); }],
    splat: [[-24, -24, 48, 48], p => { p.fill(star(0, 0, 21, 11, 9, .2), BLUE, { press: .95 }); p.fill(star(-3, -3, 12, 6, 7), SKY, { press: .9 }); for (const [x, y] of [[-20, 9], [18, -15], [15, 16]]) p.dot(x, y, 2.6, BLUE); }], coat: [[-14, -14, 28, 28], p => { for (const [x, y, q] of [[-5, -4, 5], [5, 1, 4.6], [-3, 6, 3.8], [4, -8, 3]]) p.fill(C(x, y, q, q * .85, 7), '#4aa3ea', { press: .8 }); }], peel: [[-10, -9, 20, 18], p => { p.art(V('-9,5 -4,-2 0,-5 4,-2 9,5 3,2 0,7 -3,2'), '#fff08a', 1.3); p.line([[0, -5], [0, -8]], '#8a5630', 2); }],
    cog: [[-8, -8, 16, 16], p => { p.art(V(Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, q = i % 3 ? 6.6 : 4.4; return [Math.cos(a) * q, Math.sin(a) * q]; })), '#dfe7ef', 1.2); p.dot(0, 0, 1.8); }], heart: [[-8, -8, 16, 16], p => p.art(V('0,6 -6,0 -5,-5 -1.6,-5 0,-2.6 1.6,-5 5,-5 6,0'), '#6fd07a', 1.2)], goo: [[-16, -8, 32, 16], p => { p.fill(V('-14,0 -8,-5 6,-5 14,-1 10,5 -9,5'), SKY, { press: .75 }); p.line([[-6, -2], [0, -3]], '#ffffff', 1.6); }],
    shield: [[-15, -9, 30, 14], p => { p.line(arc(0, 14, 20, -2.4, -.74, 8), '#ffffff', 4); p.line(arc(0, 14, 17, -2.3, -.84, 8), BLUE, 1.6); }], wild: [[-22, -22, 44, 44], p => { for (let i = 0; i < 9; i++) { const a = i * .698; p.line([[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a + .1) * 20, Math.sin(a + .1) * 20]], i % 2 ? '#ffffff' : '#ff8a1f', 3); } }],
  };
  const fx = (id, n = 0) => keep('fx' + id + n, () => A.sprite(FX[id][0], K, 60 + n * 5, FX[id][1]));

  /* ---------- the yard you play in: a new one at every house ---------- */
  const YARD = [ // paper, wax, second wax, props
    ['#bfe08a', '#6fb63f', '#8fcb50', 'tree flower sun'], ['#9fdcc0', '#3fa98a', '#62c4a0', 'pond flower tree'], ['#d3b6ea', '#9a78cf', '#b394dd', 'chalk star chalk'], ['#f6e2ad', '#e2bd66', '#eccb80', 'bucket umbrella shell'], ['#dcc58c', '#a98f3c', '#c08a3a', 'leaf autumn leaf'], ['#cfe6f7', '#7fb0dc', '#a3caea', 'snow pine snow'], ['#f9bfa0', '#ea8268', '#f4a27c', 'pine star autumn'], ['#7f86c9', '#4d549e', '#5f66b4', 'moon star moon'] ];
  const PROP = {
    bucket: p => { p.line(arc(0, -4, 8, Math.PI, 0, 7), INK, 1.6); p.art(V('-9,-4 9,-4 6,11 -6,11'), RED, 1.6); p.line([[-7, 2], [7, 2]], '#ffffff', 2); }, umbrella: p => { p.line([[0, -10], [3, 17]], WOOD, 3); for (let i = 0; i < 4; i++) p.art(V([[0, -20], [-18 + i * 9, -4], [-9 + i * 9, -4]]), i % 2 ? '#ffffff' : BLUE, 1.4); }, shell: p => { p.art(C(0, 0, 6, 5), PINK, 1.3); for (const x of [-3, 0, 3]) p.line([[0, 4], [x, -4]], '#ffffff', 1.2); },
    tree: (p, r) => { p.art(B(-3, 2, 6, 15, 1), '#a0693a', 1.5); p.art(C(0, -8, 14, 13, 9), '#3f9a3a', 1.7, { a: r() * 3 }); p.fill(C(-5, -10, 2.4), RED); p.fill(C(5, -5, 2.4), RED); }, autumn: p => { p.art(B(-3, 2, 6, 15, 1), '#8a5630', 1.5); p.art(C(0, -8, 14, 13, 9), '#ee7a2c', 1.7); p.fill(C(-5, -11, 4), '#ffc23a'); }, pine: p => { p.art(B(-3, 8, 6, 9, 1), '#8a5630', 1.5); p.art(V('0,-22 14,9 -14,9'), '#3a8f72', 1.7); p.fill(V('0,-22 5,-11 -5,-11'), '#ffffff', { press: .9 }); },
    flower: (p, r) => { p.line([[0, 0], [1, 9]], '#3f8f35', 2); const c = [RED, '#ff8fc0', '#ffffff', PURPLE][r() * 4 | 0]; for (let i = 0; i < 5; i++) p.fill(C(Math.cos(i * 1.257) * 4, Math.sin(i * 1.257) * 4, 2.9), c, { press: .8 }); p.dot(0, 0, 2, '#ffd23a'); }, pond: p => { p.art(C(0, 0, 21, 11, 9), '#58b6ee', 1.7); p.line([[-9, -2], [-3, -4], [3, -2]], '#ffffff', 1.7); p.art(C(8, -4, 4, 3), '#ffd23a', 1.1); p.art(C(11, -8, 2.6), '#ffd23a', 1.1); p.line([[13, -8], [15, -8]], '#ff8a1f', 1.8); },
    sun: p => { for (let i = 0; i < 10; i++) p.line([[Math.cos(i * .628) * 13, Math.sin(i * .628) * 13], [Math.cos(i * .628) * 19, Math.sin(i * .628) * 19]], '#ffb01f', 2.4); p.art(C(0, 0, 9.6), '#ffd23a', 1.6); }, star: p => p.line(star(0, 0, 9, 4), '#ffffff', 1.8, { closed: true }), moon: p => p.art([...arc(0, 0, 13, .7, 5, 10), ...arc(5, -2, 9, 4.6, 1.2, 8)], '#ffe89a', 1.5), snow: p => { for (let i = 0; i < 3; i++) p.line([[Math.cos(i * 1.047) * 9, Math.sin(i * 1.047) * 9], [-Math.cos(i * 1.047) * 9, -Math.sin(i * 1.047) * 9]], '#ffffff', 2.2); }, leaf: (p, r) => { p.art(V('0,-8 5,-1 0,8 -5,-1'), r() < .5 ? '#e8632c' : '#ffc23a', 1.2); p.line([[0, -5], [0, 11]], '#8a5630', 1.3); }, chalk: (p, r) => { if (r() < .5) { p.line(C(0, 0, 9), '#ffffff', 2, { closed: true }); p.line(C(0, 0, 4), '#ffb3d4', 2, { closed: true }); } else p.line(V('-7,6 -7,-6 7,-6 7,6 -7,6 7,-6', false), '#fff3a0', 1.8); },
  };
  // coloring in a big area the way a kid does: zigzag patches, every one a bit different
  function scribble(p, w, h, cols, n, len = 46, press = .5) { const r = p.r, c = p.c; p.scrap([[0, 0], [w, h]], 0, press, g => { g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < n; i++) { let x = r() * (w + 40) - 20, y = r() * (h + 40) - 20; const a = -.75 + (r() - .5) * .8, L = len * (.5 + r()), st = 3 + r() * 1.6; g.strokeStyle = cols[r() * cols.length | 0]; g.globalAlpha = .35 + r() * .35; g.lineWidth = 2.2 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { const s = j % 2 ? -1 : 1, q = L * (.8 + r() * .35); x += Math.cos(a) * q * s - Math.sin(a) * st; y += Math.sin(a) * q * s + Math.cos(a) * st; g.lineTo(x, y); } g.stroke(); } }); }
  // the whole board, painted once. x0,y0 = top left of the screen in board units
  function yard(c, G, house, x0, y0, W, H) {
    const [paper, wax, wax2, props] = YARD[house] || YARD[0], p = new Pen(c, 70 + house, .6), r = p.r; c.fillStyle = paper; c.fillRect(x0, y0, W, H); c.save(); c.translate(x0, y0); scribble(p, W, H, [wax, wax, wax2, mix(wax, INK, .16)], Math.round(W * H / 480), 46, .55); c.restore();
    const edge = (o, n) => { const a = [], b = []; for (let s = 0; s <= G.LEN + 30; s += 7) { const q = G.pos(s), e = s < 0 ? s : s > G.LEN ? s - G.LEN : 0, x = q.x + q.dx * e, y = q.y + q.dy * e, j = () => (r() - .5) * n; a.push([x - q.dy * (o + j()), y + q.dx * (o + j())]); b.push([x + q.dy * (o + j()), y - q.dx * (o + j())]); } return a.concat(b.reverse()); };
    const poly = (pts, col) => { c.fillStyle = col; c.fill(A.trace(pts, true)); }, rim = edge(G.HALF + 10, 3.4);
    c.save(); c.translate(1.5, 4); poly(rim, '#1d163342'); c.restore(); poly(rim, '#fffdf4'); const lane = edge(G.HALF + 6, 1.6), col = '#7f86a6'; poly(lane, col);
    p.scrap([[x0, y0], [x0 + W, y0 + H]], 0, .52, g => { g.save(); g.clip(A.trace(lane, true)); g.lineCap = 'round'; for (let i = 0; i < 230; i++) { const s = r() * G.LEN * 1.06 - 20, l = (r() - .5) * 50, n = 30 + r() * 70; g.strokeStyle = r() < .5 ? '#9aa1be' : '#666c8e'; g.globalAlpha = .3 + r() * .4; g.lineWidth = 1.6 + r() * 1.8; g.beginPath(); for (let k = 0; k <= n; k += 6) { const q = G.pos(Math.max(0, Math.min(G.LEN, s + k)), l + (r() - .5) * 1.4); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); } g.restore(); });
    for (let s = 26; s < G.LEN - 20; s += 25) p.line([0, 4, 8, 12].map(k => { const q = G.pos(s + k); return [q.x, q.y]; }), '#ffffff', 2.4, { press: .5 });
    const clear = (x, y, d) => { for (let i = 0; i < G.road.length; i += 4) if (Math.hypot(G.road[i][0] - x, G.road[i][1] - y) < d + G.HALF + 10) return false; return !(y < 84 && x > 80 && x < G.W + 4) && !(y > 392 && x < 280) && !(y > 126 && y < 212 && x < 272 && x > 2) && !(y > 260 && y < 344 && x > 88 && x < 358); }, big = { tree: 16, autumn: 16, pine: 18, pond: 20, sun: 18, moon: 12 }, put = []; const kinds = props.split(' ');
    for (let i = 0; i < 900 && put.length < 26; i++) { const k = kinds[r() * kinds.length | 0], d = big[k] || 7, x = x0 + r() * W, y = y0 + r() * H; if (!clear(x, y, d - 2) || put.some(q => Math.hypot(q[0] - x, q[1] - y) < d + q[2] + 5) || (k === 'sun' && put.some(q => q[3] === k))) continue; put.push([x, y, d, k]); }
    put.sort((a, b) => a[1] - b[1]).forEach(([x, y, , k]) => at(p, x, y, .9 + r() * .25, () => PROP[k](p, r), (r() - .5) * .3));
  }

  /* ---------- the street ---------- */
  const HOUSE = ['#ffb84a', '#6ec6e8', '#f58fb0', '#ffd98a', '#8fcb50', '#a98ae0', '#ff9a7a', '#ffe07a'], ROOF = ['#d6452f', '#7a5bd0', '#3f8fe0', '#2f9c8c', '#b5562a', '#e0772a', '#5b63b8', '#c0392b'];
  function home(p, i, x, y, k, st) { at(p, x, y, k, () => { const big = i === HOUSE.length - 1, w = big ? 44 : 32, h = big ? 36 : 24, col = st === 'todo' ? mix(HOUSE[i], '#ffffff', .15) : HOUSE[i];
    p.art(B(w * .18, -h - (big ? 30 : 23), 6, 14, 1), '#b5562a', 1.4); p.art(V([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]]), col, 1.7); p.art(V([[-w / 2 - 5, -h + 1], [0, -h - (big ? 26 : 20)], [w / 2 + 5, -h + 1]]), ROOF[i], 1.7); p.art(B(-4, -13, 8, 13, 1), '#8a5630', 1.4); p.dot(2, -6, .9, '#ffe14a'); for (const s of big ? [-14, 14] : [-10.4, 10.4]) { p.art(B(s - 3.6, -h + 6, 7.4, 7.4, 1), st === 'now' ? '#fff08a' : '#d9f1ff', 1.2); } if (big) p.art(C(0, -h - 8, 4.4), '#fff08a', 1.3);
    if (st === 'done') { p.line([[w * .36, -h - 6], [w * .36, -h - 30]], WOOD, 2.2); p.art(V([[w * .36, -h - 30], [w * .36 + 17, -h - 25], [w * .36, -h - 18]]), ME, 1.5); } }); }

  const reset = k => { if (Math.abs(k - K) < .04) return; K = k; for (const q of [...cache.keys()]) if (!/^(i|coin|face)/.test(q)) cache.delete(q); };
  return { ahead, body, shed, building, toy, white, half, jobs, put, show, base, head, wall, flag, face, kid, icon, ICON, coin, fx, yard, scribble, home, PROP, TOY, pt, at, reset, BOIL, YARD, LOOK, get K() { return K; } };
})();
