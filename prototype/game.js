// House Rules, prototype 3: drawing, input and menus. Everything that decides a fight is in sim.js.
{
  const G = window.HR, $ = id => document.getElementById(id);
  const { UNITS, ORDER, AGES, BDAY, PIG, PIG_PAY, TOWER, UPS, RULES, SLOTS, GUN, HALF, LEN, WALL, pos } = G;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ME = '#ffce3a', THEM = '#ef5350', MED = '#b98600', THEMD = '#a12b2a', INK = '#1b2430';
  const cv = $('cv'), g = cv.getContext('2d'), sheet = $('sheet');
  let w = null, sib = null, playing = false, paused = true, sel = -1, freeze = 0, shown = '';

  /* ---------- saving: every couple of seconds ---------- */
  const KEY = 'house-rules-proto-3';
  const save = () => { try { if (playing && w && (w.phase === 'play' || w.phase === 'pick')) localStorage.setItem(KEY, JSON.stringify(w.save())); } catch {} };
  const wipe = () => { try { localStorage.removeItem(KEY); } catch {} };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.rules.every(r => RULES[r]) ? G.World.load(d) : null; } catch { return null; } };

  /* ---------- view ---------- */
  let sc = 1, ox = 0, oy = 0, VW = 0, VH = 0, dpr = 1, rug = null;
  function resize() {
    const b = $('stage').getBoundingClientRect(); dpr = Math.min(3, devicePixelRatio || 1); VW = b.width; VH = b.height; if (!VW || !VH) return;
    cv.width = VW * dpr; cv.height = VH * dpr; sc = Math.min(VW / G.W, VH / G.H); ox = (VW - G.W * sc) / 2; oy = (VH - G.H * sc) / 2;
    rug = document.createElement('canvas'); rug.width = cv.width; rug.height = cv.height; const c = rug.getContext('2d'); view(c); floor(c); draw(1, 0);
  }
  const view = c => c.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
  function floor(c) {
    c.fillStyle = '#23446b'; c.beginPath(); c.roundRect(2, 0, G.W - 4, G.H, 12); c.fill();
    const line = () => { c.beginPath(); G.road.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
    c.lineJoin = 'round'; c.strokeStyle = '#16304f'; c.lineWidth = HALF * 2 + 22; line(); c.strokeStyle = '#7d8794'; c.lineWidth = HALF * 2 + 14; line();
    c.strokeStyle = '#ffffff55'; c.lineWidth = 2; c.setLineDash([10, 12]); line(); c.setLineDash([]);
  }

  /* ---------- drawing pieces ---------- */
  function toy(c, type, side, x, y, k, o = {}) {
    const col = o.flash ? '#fff' : side === 'me' ? ME : THEM, dk = o.flash ? '#fff' : side === 'me' ? MED : THEMD;
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#0b1a2d55'; c.beginPath(); c.ellipse(0, UNITS[type].r * .8, UNITS[type].r * 1.05, UNITS[type].r * .42, 0, 0, 7); c.fill();
    c.translate(0, -(o.up || 0)); c.rotate(o.tilt || 0); c.scale(o.sx || 1, o.sy || 1);
    if (type === 'S') {
      c.fillStyle = dk; c.beginPath(); c.roundRect(-6, -2, 12, 11, 3); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-6, -4, 12, 9, 3); c.fill();
      c.beginPath(); c.arc(0, -8, 5.4, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.roundRect(-5, -15, 10, 6, 2); c.fill();
    } else if (type === 'R') {
      c.fillStyle = dk; c.beginPath(); c.roundRect(-13, -9, 26, 22, 4); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-13, -13, 26, 21, 4); c.fill();
      c.beginPath(); c.roundRect(-8, -24, 16, 12, 3); c.fill(); c.fillStyle = INK; c.fillRect(-5, -20, 3.5, 4); c.fillRect(1.5, -20, 3.5, 4); c.fillStyle = dk; c.beginPath(); c.arc(0, -3, 4.5, 0, 7); c.fill();
    } else if (type === 'P') {
      c.save(); c.rotate(o.face || 0); c.fillStyle = dk; c.beginPath(); c.roundRect(-3.5, -16, 7, 15, 2); c.fill(); c.restore();
      c.fillStyle = col; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill();
    } else if (type === 'B') {
      c.save(); c.rotate(o.face || 0); c.fillStyle = INK; for (const [x, y] of [[-9, -9], [6, -9], [-9, 4], [6, 4]]) c.fillRect(x, y, 3.5, 7); c.fillStyle = dk; c.beginPath(); c.roundRect(-7, -13, 14, 26, 5); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-7, -14, 14, 24, 5); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill(); c.restore();
    } else {
      c.fillStyle = col; c.beginPath(); c.arc(-14, -21, 8, 0, 7); c.arc(14, -21, 8, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(0, 1, 22, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(0, -4, 22, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.ellipse(0, 3, 10, 7.5, 0, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(-8, -9, 2.6, 0, 7); c.arc(8, -9, 2.6, 0, 7); c.arc(0, 0, 3.2, 0, 7); c.fill();
    }
    c.restore();
  }
  function building(c, up, side, x, y, k, face = 0) {
    const a = side === 'me' ? ME : THEM, d = side === 'me' ? MED : THEMD;
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#0b1a2d55'; c.beginPath(); c.ellipse(0, 15, 22, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#8d5f33'; c.beginPath(); c.roundRect(-13, -8, 26, 24, 3); c.fill(); c.fillStyle = '#c1905c'; c.beginPath(); c.roundRect(-17, -14, 34, 12, 3); c.fill();
    c.translate(0, -14); c.rotate(face); c.fillStyle = d;
    if (up === 'lob') { c.beginPath(); c.roundRect(-3, -15, 6, 18, 2); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(0, -16, 7.5, 0, 7); c.fill(); }
    else { c.beginPath(); c.roundRect(-4, up === 'long' ? -27 : -16, 8, up === 'long' ? 27 : 16, 2); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); }
    c.restore();
  }
  function pigIcon(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#c96a86'; c.fillRect(-12, 6, 6, 10); c.fillRect(7, 6, 6, 10); c.fillStyle = '#f29bb2'; c.beginPath(); c.ellipse(0, -2, 20, 14, 0, 0, 7); c.fill(); c.beginPath(); c.arc(9, -14, 5, 0, 7); c.fill(); c.fillStyle = '#c96a86'; c.beginPath(); c.ellipse(18, 0, 5, 6, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(9, -6, 2, 0, 7); c.fill(); c.fillRect(-9, -15, 11, 2.5); c.restore(); }
  function cakeIcon(c, x, y, k, n) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#c1905c'; c.beginPath(); c.roundRect(-19, -4, 38, 19, 4); c.fill(); c.fillStyle = '#fbfaf5'; c.beginPath(); c.roundRect(-19, -7, 38, 9, 4); c.fill(); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 34 / n; c.fillStyle = '#7fb4e8'; c.fillRect(a - 1.2, -15, 2.4, 9); c.fillStyle = ME; c.beginPath(); c.arc(a, -17, 2.4, 0, 7); c.fill(); } c.restore(); }
  function forts() {
    for (const side of ['them', 'me']) {
      const me = side === 'me', x = me ? 304 : 56, y = me ? G.H - 13 : 13, hp = w[side].fort, col = hit[side] > 0 ? '#fff' : me ? '#c1905c' : '#c96a4f';
      for (let i = 0; i < 3; i++) { const a = x - 44 + i * 30, on = hp > i * WALL; if (on) { g.fillStyle = col; g.beginPath(); g.roundRect(a, y - 11, 28, 22, 3); g.fill(); g.fillRect(a + 2, y + (me ? -16 : 9), 8, 7); g.fillRect(a + 18, y + (me ? -16 : 9), 8, 7); g.fillStyle = '#0003'; const h = 22 * (1 - Math.min(1, (hp - i * WALL) / WALL)); g.fillRect(a, y - 11, 28, h); }
        else { g.fillStyle = me ? '#8d5f33' : '#8a4433'; for (const [p, q, z] of [[3, 3, 8], [12, 6, 6], [19, 2, 7]]) g.fillRect(a + p, y - 4 + q, z, z * .8); } }
      const flag = w[side].age; g.fillStyle = '#fff'; g.font = "700 15px 'Patrick Hand',system-ui"; g.textAlign = 'center'; g.fillText('Age ' + AGES[flag], me ? 238 : 122, me ? G.H - 5 : 16);
    }
  }
  const queueX = (side, i) => side === 'me' ? 146 - i * 25 : 214 + i * 25, queueY = side => side === 'me' ? 428 : 46;
  function queues() {
    for (const side of ['them', 'me']) { const p = w[side], y = queueY(side);
      for (let i = 0; i < G.QUEUE; i++) { const x = queueX(side, i), t = p.queue[i]; g.fillStyle = '#16304f'; g.beginPath(); g.arc(x, y, t ? 11.5 : 4, 0, 7); g.fill(); if (!t) continue; if (!i) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 + p.prog * Math.PI * 2); g.stroke(); } toy(g, t, side, x, y + 2, t === 'X' ? .36 : t === 'R' ? .55 : .78, { face: side === 'me' ? 0 : Math.PI, flat: true }); } }
  }

  /* ---------- one frame ---------- */
  let fx = [], shake = 0, stop = 0, slow = 0, last = 0, acc = 0, faces = {}, clock = 0, hit = { me: 0, them: 0 }, since = 0, blink = 0;
  const DT = 1 / 30;
  function frame(now) {
    requestAnimationFrame(frame); const ms = Math.min(100, now - last); last = now; clock += ms; if (!w) return;
    let d = ms / 1000; if (freeze > 0) { if ((freeze -= ms) <= 0) $('banner').className = ''; d = 0; } else if (stop > 0) { stop -= ms; d = 0; } else if (slow > 0) { slow -= ms; d *= .35; }
    if (playing && !paused && w.phase === 'play') { acc += d; while (acc >= DT && w.phase === 'play' && freeze <= 0) { acc -= DT; w.tick(DT); if (w.phase === 'play') sib.think(DT); drain(); } if (w.phase === 'won' || w.phase === 'lost') ended(); }
    if ((since += ms) > 2000) { since = 0; save(); }
    if ((blink -= ms) <= 0) { blink = 120; live(); }
    shake *= Math.pow(.986, ms); hit.me -= ms; hit.them -= ms; draw(Math.min(1, acc / DT), paused || freeze > 0 || stop > 0 ? 0 : ms, ms);
  }
  function draw(a, ms, real = 0) {
    if (!rug || !w) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const q0 = () => calm || shake < .3 ? 0 : (Math.random() - .5) * shake * dpr, jx = q0(), jy = q0();
    g.drawImage(rug, jx, jy); view(g); g.translate(jx / dpr / sc, jy / dpr / sc); forts(); queues();
    if (sel >= 0) { const [x, y] = SLOTS.me[sel], p = w.me.slots[sel]; g.fillStyle = '#ffffff14'; g.strokeStyle = '#ffffff66'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, GUN[p.up].range, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 25, 0, 7); g.stroke(); }
    for (const side of ['them', 'me']) w[side].slots.forEach((p, i) => { const [x, y] = SLOTS[side][i], id = side + i; if (faces['p' + id]) faces['p' + id] = Math.max(0, faces['p' + id] - ms / 180);
      if (p.on) return building(g, p.up, side, x, y, .95 + (faces['p' + id] || 0) * .22, faces[id] ?? (side === 'me' ? 0 : Math.PI));
      g.strokeStyle = side === 'me' ? '#ffce3acc' : '#ef535088'; g.fillStyle = '#18314f'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); if (side === 'me') { g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); } });
    w.parts.forEach(p => { const q = pos(p.s, p.l); g.save(); g.translate(q.x, q.y); g.rotate(p.s); g.fillStyle = '#dfe7ef'; g.fillRect(-4, -4, 8, 8); g.fillStyle = '#7d8794'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); g.restore(); });
    const list = w.units.map(u => { const s = u.ps + (u.s - u.ps) * a, l = u.pl + (u.l - u.pl) * a; return { u, q: pos(s, l) }; }).sort((p, q) => p.q.y - q.q.y);
    for (const { u, q } of list) {
      u.hopv = (u.hopv || 0) + ((u.go ? 1 : 0) - (u.hopv || 0)) * Math.min(1, ms / 90); u.hop += ms / 1000 * (u.wild > 0 ? 19 : 12) * (u.go ? 1 : 0); u.lunge = Math.max(0, (u.lunge || 0) - ms / 170); u.flash = (u.flash || 0) - ms; u.squash = (u.squash || 0) * Math.pow(.985, ms); u.born = Math.min(1, (u.born || 0) + ms / 160);
      const dir = u.side === 'me' ? -1 : 1, face = u.type === 'P' && u.aim !== undefined ? u.aim : Math.atan2(q.dx * dir, -q.dy * dir), jab = Math.sin(u.lunge * Math.PI) * (UNITS[u.type].dart ? -3 : 7), fly = u.toss ? Math.sin(Math.min(1, (u.air || 0) / .5) * Math.PI) : 0;
      const x = q.x + (u.ax || q.dx * dir) * jab, y = q.y + (u.ay || q.dy * dir) * jab, big = u.type === 'X' ? 1 : u.size, r = UNITS[u.type].r;
      if (u.wild > 0) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 3, r * big + 4 + Math.sin(clock / 40) * 1.5, 0, 7); g.stroke(); }
      const hot = w.on('fuse') && u.age > 31 && Math.sin(clock / 45) > 0;
      toy(g, u.type, u.side, x, y, big * (.4 + .6 * u.born) * (u.type === 'R' ? .92 : 1), { flash: u.flash > 0 || hot, up: Math.abs(Math.sin(u.hop)) * (u.type === 'B' ? .5 : 3.5) * u.hopv + fly * 34, tilt: u.type === 'B' ? 0 : Math.sin(u.hop) * .13 * u.hopv + fly * 4, face, sx: 1 + u.squash * .4, sy: 1 - u.squash * .4 });
      if (u.hp < u.max) { const W = r * 1.9 * big, yy = y - r * (u.type === 'R' ? 2.1 : 2) * big - 3; g.fillStyle = '#0b1a2dcc'; g.fillRect(x - W / 2, yy, W, 3.5); g.fillStyle = '#fff'; g.fillRect(x - W / 2, yy, W * Math.max(0, u.hp / u.max), 3.5); }
    }
    w.flung.forEach(o => { const q = pos(o.s, o.l); g.save(); g.translate(q.x, q.y - 6); g.rotate(clock / 45); toy(g, o.type, o.side, 0, 0, o.size); g.restore(); });
    w.lobs.forEach(b => { const t = b.t / b.d, x = b.x + (b.to.x - b.x) * t, y = b.y - 18 + (b.to.y - b.y + 18) * t - Math.sin(t * Math.PI) * 34; g.fillStyle = b.side === 'me' ? ME : THEM; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); });
    fx = fx.filter(o => (o.t += o.k === 'coin' ? real : ms) < o.d);
    for (const o of fx) { const t = o.t / o.d; if (t < 0) continue;
      if (o.k === 'bit') { o.x += o.vx * ms; o.y += o.vy * ms; o.vy += .0006 * ms; g.globalAlpha = 1 - t; g.fillStyle = o.col; g.fillRect(o.x, o.y, o.z, o.z); }
      else if (o.k === 'ring') { g.globalAlpha = 1 - t; g.strokeStyle = o.col || '#fff'; g.lineWidth = 7 * (1 - t) + 1; g.beginPath(); g.arc(o.x, o.y, o.r * (.35 + .65 * Math.sqrt(t)), 0, 7); g.stroke(); }
      else if (o.k === 'dart') { const x = o.x + (o.tx - o.x) * t, y = o.y + (o.ty - o.y) * t, m = Math.atan2(o.ty - o.y, o.tx - o.x); g.strokeStyle = o.col; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(m) * 9, y - Math.sin(m) * 9); g.stroke(); g.lineCap = 'butt'; }
      else if (o.k === 'beam') { g.globalAlpha = 1 - t; g.strokeStyle = o.col; g.lineWidth = 7 * (1 - t); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.tx, o.ty); g.stroke(); }
      else if (o.k === 'coin') { const e = t * t, x = o.x + (o.tx - o.x) * e, y = o.y + (o.ty - o.y) * e - Math.sin(t * Math.PI) * 30; g.fillStyle = ME; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.strokeStyle = MED; g.lineWidth = 2; g.stroke(); }
      else if (o.k === 'text') { g.globalAlpha = 1 - t * t; g.fillStyle = '#fff'; g.font = "700 17px 'Patrick Hand',system-ui"; g.textAlign = 'center'; g.fillText(o.s, o.x, o.y - t * 18); }
      g.globalAlpha = 1; }
    if (playing && paused) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = ME; g.lineWidth = 5; g.setLineDash([16, 10]); g.strokeRect(3, 3, VW - 6, VH - 6); g.setLineDash([]); }
  }

  /* ---------- turning sim events into things you can see ---------- */
  const at = u => pos(u.s, u.l), shade = s => s === 'me' ? ME : THEM;
  const bits = (x, y, col, n) => { if (!calm && fx.length < 380) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .03 + Math.random() * .13; fx.push({ k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .07, t: 0, d: 320 + Math.random() * 240, col, z: 2 + Math.random() * 4 }); } };
  const text = (s, q) => fx.push({ k: 'text', s, x: q.x, y: q.y - 20, t: 0, d: 650 });
  let chainNext = 8, since0 = 0;
  function drain() {
    for (const e of w.events) {
      if (e.k === 'swing') { const p = at(e.u), q = at(e.o), d = Math.hypot(q.x - p.x, q.y - p.y) || 1; e.u.ax = (q.x - p.x) / d; e.u.ay = (q.y - p.y) / d; }
      else if (e.k === 'dart') { const q = at(e.o); let p; if (e.u) { p = at(e.u); e.u.aim = Math.atan2(q.x - p.x, -(q.y - p.y)); } else { const [x, y] = SLOTS[e.side][e.i], id = e.side + e.i; p = { x, y: y - 14 }; faces[id] = Math.atan2(q.x - p.x, -(q.y - p.y)); faces['p' + id] = .5; } fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y - 4, t: 0, d: 80, col: shade(e.side) }); }
      else if (e.k === 'bounce') { const p = at(e.a), q = at(e.o); fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y, t: 0, d: 80, col: '#fff' }); }
      else if (e.k === 'beam') { const [x, y] = SLOTS[e.side][e.i], id = e.side + e.i; faces[id] = Math.atan2(e.x2 - x, -(e.y2 - y)); faces['p' + id] = 1; fx.push({ k: 'beam', x, y: y - 14, tx: e.x2, ty: e.y2, t: 0, d: 180, col: shade(e.side) }); }
      else if (e.k === 'lob') faces['p' + e.side + e.i] = 1;
      else if (e.k === 'blast') { fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, d: 240 }); shake = Math.max(shake, 2); }
      else if (e.k === 'boom') { const q = pos(e.s, e.l); fx.push({ k: 'ring', x: q.x, y: q.y, r: e.r + 4, t: 0, d: 260 }); shake = Math.max(shake, 3); }
      else if (e.k === 'hit') { e.u.flash = 70; e.u.squash = e.plink ? .2 : .7; }
      else if (e.k === 'bowl') e.u.squash = 1;
      else if (e.k === 'fix') text('Fixed!', at(e.u));
      else if (e.k === 'grow') { e.u.squash = -.9; text('Bigger!', at(e.u)); }
      else if (e.k === 'break') { const q = at(e.u), t = e.u.type, big = t === 'X' ? 34 : t === 'R' || t === 'B' ? 13 : 6; bits(q.x, q.y, shade(e.u.side), big); shake = Math.max(shake, big > 6 ? 4 : 1.4); if (t === 'X') stop = 150; if (e.chain < 8) chainNext = 8; if (e.chain >= chainNext) { shout('Chain ' + e.chain + '!'); chainNext = e.chain * 2; slow = 260; } }
      else if (e.k === 'coin') { const q = pos(e.s, e.l); if (fx.length < 300) for (let i = 0; i < Math.min(4, e.n); i++) coin(q.x, q.y, i * 50); }
      else if (e.k === 'ram') { hit[e.side] = 90; shake = Math.max(shake, e.side === 'me' ? 5 : 3); bits(e.side === 'me' ? 304 : 56, e.side === 'me' ? G.H - 16 : 16, '#c1905c', 5); }
      else if (e.k === 'tantrum') { const mine = e.side === 'me'; shake = 14; stop = 120; fx.push({ k: 'ring', x: mine ? 304 : 56, y: mine ? G.H : 0, r: 330, t: 0, d: 500, col: shade(e.side) }); bits(mine ? 304 : 56, mine ? G.H - 16 : 16, '#c1905c', 30); shout(mine ? 'Wall down!' : 'Wall smashed!'); say(mine ? 'You threw a tantrum. They went flying, and you got ' + G.PITY + ' coins.' : 'They threw a tantrum! ' + e.left + (e.left === 1 ? ' wall' : ' walls') + ' to go.', 6); }
      else if (e.k === 'built') { const [x, y] = SLOTS[e.side][e.i]; faces['p' + e.side + e.i] = 1; fx.push({ k: 'ring', x, y, r: 36, t: 0, d: 260 }); bits(x, y, '#c1905c', 8); }
      else if (e.k === 'spawn') e.u.born = 0;
      else if (e.k === 'rule') light(e.r);
      else if (e.k === 'sugar') banner('Sugar rush!', 'More pocket money, and forts take double damage. Bedtime is at ' + G.BEDTIME / 60 + ':00.', 2600);
      else if (e.k === 'overtime') banner('It’s bedtime, but it’s a tie!', '<b>Next wall wins</b>Towers are asleep and there’s no more pocket money. Send everything you’ve got.', 3500);
      else if (e.k === 'newrule') { notes(); if (e.side === 'them') banner('Your sibling turned ' + AGES[w.them.age] + '!', '<b>' + RULES[e.r].name + '</b>' + RULES[e.r].text, 5200); }
    }
    w.events.length = 0;
  }
  const coin = (x, y, wait) => fx.push({ k: 'coin', x, y, tx: 20 - ox / sc, ty: G.H + 24, t: -wait, d: 480 });
  function banner(h, t, ms) { const b = $('banner'); b.innerHTML = h + '<br>' + t; b.className = 'up'; freeze = ms; since0 = clock; }
  // any tap clears the card, once it has been up long enough not to be swatted away by accident
  document.addEventListener('pointerdown', () => { if (freeze > 0 && clock - since0 > 600) { freeze = 0; $('banner').className = ''; } }, true);
  function light(r) { const b = $('notes').querySelector(`[data-r="${r}"]`); if (!b) return; b.classList.add('lit'); clearTimeout(b.off); b.off = setTimeout(() => b.classList.remove('lit'), 160); }
  function shout(t) { const c = $('shout'); c.textContent = t; c.animate([{ opacity: 0, transform: 'scale(.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(-4deg)', offset: .15 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .7 }, { opacity: 0, transform: 'scale(1) rotate(-4deg)' }], 1000); }

  /* ---------- touch ---------- */
  const ok = () => playing && w && w.phase === 'play' && freeze <= 0;
  cv.addEventListener('pointerup', e => {
    if (!ok()) return; const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - ox) / sc, y = (e.clientY - b.top - oy) / sc;
    const s = SLOTS.me.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 30); if (s >= 0) { sel = sel === s ? -1 : s; return panel(); }
    const i = w.me.queue.findIndex((_, i) => Math.hypot(queueX('me', i) - x, queueY('me') - y) < 15); if (i >= 0) { const n = UNITS[w.me.queue[i]].name; w.unsend('me', i); return say(n + ' sent back to the toy box. Coins returned.', 3); }
    const them = [...SLOTS.them.map((p, i) => [p, w.them.slots[i]])].find(([p, s]) => s.on && Math.hypot(p[0] - x, p[1] - y) < 28); if (them) return say('Their ' + (them[1].up ? UPS[them[1].up].name + '. ' + UPS[them[1].up].text : 'Dart tower.'), 4);
    if (sel >= 0) { sel = -1; panel(); }
  });
  document.addEventListener('gesturestart', e => e.preventDefault());
  // Buttons act on finger-up: a click can be dropped if the phone hitches mid-tap. Click stays for keyboards.
  const press = (el, f) => { el.addEventListener('pointerup', e => { const b = el.getBoundingClientRect(); if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) f(); }); el.addEventListener('click', e => { if (!e.detail) f(); }); };

  /* ---------- panel ---------- */
  let hintT = 0; const say = (t, sec = 4) => { $('info').textContent = t; hintT = clock + sec * 1000; };
  const icon = (el, f) => { const c = el.querySelector('canvas'); c.width = 132; c.height = 108; const x = c.getContext('2d'); x.scale(3, 3); f(x); };
  const no = (b, c) => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say('Not enough coins yet. That costs ' + c + '.', 2); };
  function panel() {
    const U = $('units'), B = $('buys'); U.replaceChildren(); B.replaceChildren(); const p = w.me;
    if (sel >= 0) {
      const s = p.slots[sel], list = !s.on ? [[TOWER, '', () => w.tower('me', sel)]] : s.up ? [] : Object.entries(UPS).map(([k, u]) => [u, k, () => w.tower('me', sel, k)]);
      U.style.gridTemplateColumns = `repeat(${list.length + 1},minmax(0,1fr))`;
      for (const [d, k, f] of list) { const b = document.createElement('button'); b.className = 'buy opt'; b.dataset.c = d.cost; b.innerHTML = `<b>${d.name}</b><em>${d.cost}</em><span>${d.text}</span>`; press(b, () => { if (!ok()) return; if (f()) { sel = -1; drain(); panel(); save(); } else no(b, d.cost); }); U.append(b); }
      const b = document.createElement('button'); b.className = 'buy opt'; b.innerHTML = '<b>Back</b><span>' + (s.up ? UPS[s.up].name + ' is fully upgraded.' : 'Return to your toys.') + '</span>'; press(b, () => { sel = -1; panel(); }); U.append(b); if (s.on && !s.up) say('Pick one upgrade. You can’t switch later.', 5);
    } else {
      U.style.gridTemplateColumns = 'repeat(5,minmax(0,1fr))';
      for (const k of ORDER) { const d = UNITS[k], lock = d.age > p.age, b = document.createElement('button'); b.className = 'buy' + (lock ? ' lock' : ''); if (!lock) b.dataset.c = d.cost; b.innerHTML = `<canvas></canvas><b>${d.name}</b><em>${lock ? 'Age ' + AGES[d.age] : d.cost}</em>`; icon(b, x => toy(x, k, 'me', 22, k === 'X' ? 24 : 22, k === 'X' ? .72 : k === 'R' ? 1 : 1.35)); U.append(b);
        press(b, () => { if (!ok()) return; if (lock) return say(d.name + ': ' + d.text + ' Turn ' + AGES[d.age] + ' to unlock it.'); if (p.queue.length >= G.QUEUE) return say('Your line is full. Six at a time.', 2); if (w.send('me', k)) say(d.name + '. ' + d.text, 3); else no(b, d.cost); }); }
    }
    const add = (name, sub, cost, draw, f) => { const b = document.createElement('button'); b.className = 'buy' + (cost ? '' : ' lock'); if (cost) b.dataset.c = cost; b.innerHTML = `<canvas style="width:34px;height:28px;margin:0;flex:none"></canvas><b>${name}<span>${sub}</span></b>${cost ? `<em>${cost}</em>` : ''}`; icon(b, draw); press(b, () => { if (!ok() || !cost) return; if (f()) { drain(); panel(); save(); } else no(b, cost); }); B.append(b); };
    add('Piggy bank', p.pig < PIG.length ? 'Earn faster' : 'Totally full', PIG[p.pig], x => pigIcon(x, 21, 20, .95), () => { const r = w.pig('me'); if (r) say('Piggy bank fed. You earn faster now.', 3); return r; });
    add(p.age < BDAY.length ? 'Turn ' + AGES[p.age + 1] : 'All grown up', p.age < BDAY.length ? 'Toy + rule' : 'No birthdays left', BDAY[p.age], x => cakeIcon(x, 22, 21, .95, Math.min(6, p.age + 3)), () => { const r = w.birthday('me'); if (r) offers(); return r; });
    live();
  }
  function live() { // things that change by themselves
    if (!w) return; const c = String(Math.floor(w.me.coins)); if (c !== shown) { shown = c; $('coins').textContent = c; } document.querySelectorAll('.buy[data-c]').forEach(b => b.classList.toggle('poor', +b.dataset.c > w.me.coins));
    $('time').textContent = Math.floor(w.t / 60) + ':' + String(Math.floor(w.t % 60)).padStart(2, '0');
    for (const [id, s] of [['meb', 'me'], ['themb', 'them']]) { const hp = w[s].fort, v = [0, 1, 2].map(i => Math.max(0, Math.min(1, (hp - i * WALL) / WALL)) * 100 + '%').join(); const el = $(id); if (el.v !== v) { el.v = v; el.innerHTML = v.split(',').map(x => `<i style="--w:${x}"></i>`).join(''); el.setAttribute('aria-label', hp + ' of ' + G.FORT); } }
    if (clock > hintT) { const n = w.me.queue.length; $('info').textContent = paused ? 'Frozen. Line up your toys, then tap Time in.' : n ? '' : w.me.coins > 25 ? 'Coins to spend!' : ''; }
  }
  function notes() { $('notes').innerHTML = Array.from({ length: 6 }, (_, i) => { const r = w && w.rules[i]; return r ? `<button class="${w.by[r]}" data-r="${r}">${RULES[r].name}</button>` : '<span></span>'; }).join(''); }
  $('notes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) say(RULES[b.dataset.r].text, 6); });
  function setPause(v) { paused = v; $('pause').textContent = v ? 'Time in!' : 'Time out'; $('pause').className = v ? 'on' : ''; hintT = 0; save(); live(); }
  press($('pause'), () => { if (ok()) setPause(!paused); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPause(true); });

  /* ---------- the match ---------- */
  const card = (h, t, a, plain) => `<button class="pick${plain ? ' plain' : ''}" ${a}><b>${h}</b><span>${t}</span></button>`;
  function offers() {
    const age = w.me.age, k = ORDER.find(k => UNITS[k].age === age); sel = -1; notes();
    sheet.innerHTML = `<div class="head"><h2>You’re ${AGES[age]}! Pick a rule</h2><button id="peek">See the board</button></div><p>New toy: <b>${UNITS[k].name}</b>. ${UNITS[k].text} The rule counts for both sides.</p>` + w.offers.three.map(r => card(RULES[r].name, RULES[r].text, `data-r="${r}"`)).join(''); sheet.className = 'up'; sheet.scrollTop = 0;
    $('peek').onclick = () => { $('peek').textContent = sheet.classList.toggle('peek') ? 'Back to rules' : 'See the board'; };
    sheet.querySelectorAll('.pick').forEach(b => b.onclick = () => { if (!w.offers) return; w.choose(b.dataset.r); sheet.className = ''; drain(); panel(); save(); });
  }
  function full(html) { sheet.innerHTML = html; sheet.className = 'up full'; }
  const LEVELS = [['Little sibling', 'Slower to react, less pocket money.', .6], ['Same age', 'A fair fight.', 1], ['Big sibling', 'Quick, sharp, and gets more pocket money.', 1.2]];
  function begin(world) { w = world; sib = new G.Sibling(w); playing = true; sel = -1; fx = []; freeze = 0; acc = 0; faces = {}; shown = ''; chainNext = 8; sheet.className = ''; $('banner').className = ''; w.events.length = 0; notes(); panel(); setPause(true); if (w.t < 1) say('Your sibling is ' + G.STYLES[w.style].name + ' today. Tap toys to line them up.', 9); if (w.phase === 'pick') offers(); }
  const fresh = i => { const st = Object.keys(G.STYLES); begin(new G.World(Date.now() >>> 0, { level: i, boost: LEVELS[i][2], style: st[Math.floor(Math.random() * st.length)] })); };
  const levels = () => LEVELS.map((l, i) => card(l[0], l[1], `data-l="${i}"`)).join('');
  const wire = () => sheet.querySelectorAll('[data-l]').forEach(b => b.onclick = () => fresh(+b.dataset.l));
  function title() {
    const old = load(); playing = false; full(`<h1>House Rules</h1><p>Two forts, one road. Smash all three of your sibling’s walls before they smash yours.</p><p>Every birthday brings a new toy and a new rule. Rules count for both sides.</p>` + (old ? card('Keep playing', 'You’re ' + Math.floor(old.t / 60) + ':' + String(Math.floor(old.t % 60)).padStart(2, '0') + ' in.', 'id="old"') : '') + levels()); wire(); if (old) $('old').onclick = () => begin(load());
  }
  $('menu').onclick = () => { if (playing) save(); title(); };
  function ended() {
    const won = w.phase === 'won'; playing = false; wipe(); shake = 16; shout(w.late ? 'Bedtime!' : won ? 'You did it!' : 'Oh no!'); const o = w;
    setTimeout(() => { if (w !== o || playing) return; const s = w.me.spent, t = w.them.spent, f = x => `toys ${x.units}, towers ${x.towers}, piggy bank ${x.pig}, birthdays ${x.bday}`;
      full(`<h1>${won ? 'You win!' : 'They win this time'}</h1><p>${w.late ? 'It went to bedtime. More walls standing wins. ' : ''}Time: ${Math.floor(w.t / 60)}:${String(Math.floor(w.t % 60)).padStart(2, '0')}. Longest chain: ${w.bestChain}.</p><p>Your coins: ${f(s)}.<br>Their coins: ${f(t)}.<br>House rules: ${w.rules.map(r => RULES[r].name).join(', ') || 'none'}.</p>` + levels()); wire(); }, 1500);
  }

  w = new G.World(1); sib = new G.Sibling(w); notes(); panel(); resize(); new ResizeObserver(resize).observe($('stage')); title(); requestAnimationFrame(t => { last = t; frame(t); });
  window.__hr = { get w() { return w; }, get paused() { return paused; }, view: () => ({ sc, ox, oy }) }; // for tests
}
