// House Rules, prototype 2: drawing, input and menus. Everything that decides a fight is in sim.js.
{
  const G = window.HR, $ = id => document.getElementById(id);
  const { UNITS, BUILD, UPS, SQUADS, RULES, PLOTS, GUN, HALF, LEN, pos } = G;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ME = '#ffce3a', THEM = '#ef5350', MED = '#b98600', THEMD = '#a12b2a', INK = '#1b2430';
  const cv = $('cv'), g = cv.getContext('2d'), sheet = $('sheet');
  let w = null, playing = false, sel = -1, speed = 1, busy = 0, shown = 0;

  /* ---------- saving: between waves only ---------- */
  const KEY = 'house-rules-proto-2';
  const save = () => { try { if (w && w.phase === 'plan') localStorage.setItem(KEY, JSON.stringify(w.save())); } catch {} };
  const wipe = () => { try { localStorage.removeItem(KEY); } catch {} };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.phase === 'plan' && d.rules.every(r => RULES[r]) ? G.World.load(d) : null; } catch { return null; } };

  /* ---------- view ---------- */
  let sc = 1, ox = 0, oy = 0, VW = 0, VH = 0, dpr = 1, rug = null;
  function resize() {
    const b = $('stage').getBoundingClientRect(); dpr = Math.min(3, devicePixelRatio || 1); VW = b.width; VH = b.height; if (!VW || !VH) return;
    cv.width = VW * dpr; cv.height = VH * dpr; sc = Math.min(VW / G.W, VH / G.H); ox = (VW - G.W * sc) / 2; oy = (VH - G.H * sc) / 2;
    rug = document.createElement('canvas'); rug.width = cv.width; rug.height = cv.height; const c = rug.getContext('2d'); view(c); floor(c); draw(1, 0);
  }
  const view = c => c.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
  function floor(c) {
    c.fillStyle = '#23446b'; c.beginPath(); c.roundRect(6, 0, G.W - 12, G.H, 12); c.fill();
    c.strokeStyle = '#2f568366'; c.lineWidth = 2; c.beginPath(); c.roundRect(12, 6, G.W - 24, G.H - 12, 9); c.stroke();
    const line = () => { c.beginPath(); G.road.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
    c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = '#16304f'; c.lineWidth = HALF * 2 + 22; line(); c.strokeStyle = '#7d8794'; c.lineWidth = HALF * 2 + 14; line();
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
    } else {
      c.fillStyle = col; c.beginPath(); c.arc(-14, -21, 8, 0, 7); c.arc(14, -21, 8, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(0, 1, 22, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(0, -4, 22, 0, 7); c.fill(); c.fillStyle = dk; c.beginPath(); c.ellipse(0, 3, 10, 7.5, 0, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(-8, -9, 2.6, 0, 7); c.arc(8, -9, 2.6, 0, 7); c.arc(0, 0, 3.2, 0, 7); c.fill();
    }
    c.restore();
  }
  function building(c, kind, up, x, y, k, face = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#0b1a2d55'; c.beginPath(); c.ellipse(0, 15, 24, 8, 0, 0, 7); c.fill();
    if (kind === 'box') {
      c.fillStyle = '#8d5f33'; c.beginPath(); c.roundRect(-21, -8, 42, 24, 4); c.fill(); c.fillStyle = '#c1905c'; c.beginPath(); c.roundRect(-21, -16, 42, 13, 4); c.fill(); c.fillStyle = ME; c.beginPath(); c.roundRect(-4, -8, 8, 9, 2); c.fill();
      toy(c, up === 'robots' ? 'R' : up === 'poppers' ? 'P' : 'S', 'me', 0, -20, up === 'robots' ? .62 : .8);
    } else if (kind === 'tower') {
      c.fillStyle = '#8d5f33'; c.beginPath(); c.roundRect(-13, -10, 26, 26, 3); c.fill(); c.fillStyle = '#c1905c'; c.beginPath(); c.roundRect(-17, -18, 34, 13, 3); c.fill();
      c.translate(0, -20); c.rotate(face); c.fillStyle = MED;
      if (up === 'lob') { c.beginPath(); c.roundRect(-3, -15, 6, 18, 2); c.fill(); c.fillStyle = ME; c.beginPath(); c.arc(0, -16, 7.5, 0, 7); c.fill(); }
      else { c.beginPath(); c.roundRect(-4, up === 'long' ? -27 : -16, 8, up === 'long' ? 27 : 16, 2); c.fill(); c.fillStyle = ME; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); }
    } else {
      c.fillStyle = '#c96a86'; c.fillRect(-12, 6, 6, 10); c.fillRect(7, 6, 6, 10); c.fillStyle = '#f29bb2'; c.beginPath(); c.ellipse(0, -2, 20, 14, 0, 0, 7); c.fill(); c.beginPath(); c.arc(9, -14, 5, 0, 7); c.fill();
      c.fillStyle = '#c96a86'; c.beginPath(); c.ellipse(18, 0, 5, 6, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(9, -6, 2, 0, 7); c.fill(); c.fillRect(-9, -15, 11, 2.5);
      if (up) { c.fillStyle = ME; c.beginPath(); c.arc(-4, -21, 6, 0, 7); c.fill(); c.strokeStyle = MED; c.lineWidth = 2; c.stroke(); }
    }
    c.restore();
  }
  function forts() {
    for (const [x, y, col, d] of [[56, 10, THEM, 1], [304, G.H - 12, '#c1905c', -1]]) { g.fillStyle = col; g.beginPath(); g.roundRect(x - 40, y - 11, 80, 22, 4); g.fill(); g.fillStyle = '#0003'; g.fillRect(x - 40, y + (d > 0 ? 5 : -11), 80, 6); for (let i = 0; i < 4; i++) { g.fillStyle = col; g.fillRect(x - 40 + i * 22, y + (d > 0 ? 9 : -17), 14, 8); } }
    if (fort > 0) { g.fillStyle = '#ffffffcc'; g.beginPath(); g.roundRect(264, G.H - 29, 80, 28, 4); g.fill(); }
  }

  /* ---------- one frame ---------- */
  let fx = [], shake = 0, stop = 0, slow = 0, fort = 0, last = 0, acc = 0, faces = {}, drag = null, clock = 0;
  const DT = 1 / 30;
  function frame(now) {
    requestAnimationFrame(frame); const ms = Math.min(100, now - last); last = now; clock += ms; if (!w) return;
    let d = ms / 1000 * (w.phase === 'fight' ? speed : 1); if (stop > 0) { stop -= ms; d = 0; } else if (slow > 0) { slow -= ms; d *= .35; }
    if (playing) { acc += d; while (acc >= DT) { acc -= DT; const was = w.phase; w.tick(DT); drain(); if (was === 'fight' && w.phase !== 'fight') { settle(); break; } } }
    if (busy > 0 && (busy -= ms) <= 0) next();
    if (shown !== w.coins && !(clock % 3 > 2.4)) { shown += Math.sign(w.coins - shown); $('coins').textContent = shown; }
    shake *= Math.pow(.986, ms); fort -= ms; draw(Math.min(1, acc / DT), ms * (stop > 0 ? 0 : 1));
  }
  function draw(a, ms) {
    if (!rug || !w) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const jx = calm || shake < .3 ? 0 : (Math.random() - .5) * shake * dpr, jy = calm || shake < .3 ? 0 : (Math.random() - .5) * shake * dpr;
    g.drawImage(rug, jx, jy); view(g); g.translate(jx / dpr / sc, jy / dpr / sc); forts();
    const plan = w.phase === 'plan';
    if (sel >= 0) { const p = w.plots[sel], [x, y] = PLOTS[sel]; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 28, 0, 7); g.stroke();
      const rg = p.kind === 'tower' ? GUN[p.up].range : !p.kind ? GUN[''].range : 0; if (rg) { g.fillStyle = '#ffffff14'; g.strokeStyle = '#ffffff55'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, rg, 0, 7); g.fill(); g.stroke(); } }
    w.plots.forEach((p, i) => { const [x, y] = PLOTS[i]; if (p.kind) building(g, p.kind, p.up, x, y, 1 + (faces['p' + i] || 0) * .25, faces[i] || 0); else { g.strokeStyle = plan ? '#ffce3acc' : '#ffffff50'; g.fillStyle = '#18314f'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); } if (faces['p' + i]) faces['p' + i] = Math.max(0, faces['p' + i] - ms / 180); });
    // rally flag
    const f = pos(w.flag); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.globalAlpha = .8; g.beginPath(); g.moveTo(f.x - f.dy * 24, f.y + f.dx * 24); g.lineTo(f.x + f.dy * 24, f.y - f.dx * 24); g.stroke(); g.globalAlpha = 1;
    if (plan && w.wave < G.WAVES.length) preview();

    const list = w.units.map(u => { const s = u.ps + (u.s - u.ps) * a, l = u.pl + (u.l - u.pl) * a; return { u, q: pos(s, l) }; }).sort((p, q) => p.q.y - q.q.y);
    for (const { u, q } of list) {
      u.hopv = (u.hopv || 0) + ((u.go ? 1 : 0) - (u.hopv || 0)) * Math.min(1, ms / 90); u.hop += ms / 1000 * (u.wild > 0 ? 19 : 12) * (u.go ? 1 : .0); u.lunge = Math.max(0, (u.lunge || 0) - ms / 170); u.flash = (u.flash || 0) - ms; u.squash = (u.squash || 0) * Math.pow(.985, ms); u.born = Math.min(1, (u.born || 0) + ms / 160);
      const dir = u.side === 'me' ? -1 : 1, face = u.aim !== undefined ? u.aim : Math.atan2(q.dx * dir, -q.dy * dir), jab = Math.sin(u.lunge * Math.PI) * (UNITS[u.type].dart ? -3 : 7);
      const x = q.x + (u.ax || q.dx * dir) * jab, y = q.y + (u.ay || q.dy * dir) * jab, big = u.type === 'X' ? 1 : u.size;
      if (u.wild > 0) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 3, UNITS[u.type].r * big + 4 + Math.sin(clock / 40) * 1.5, 0, 7); g.stroke(); }
      toy(g, u.type, u.side, x, y, big * (.4 + .6 * u.born) * (u.type === 'R' ? .92 : 1), { flash: u.flash > 0, up: Math.abs(Math.sin(u.hop)) * 3.5 * u.hopv, tilt: Math.sin(u.hop) * .13 * u.hopv, face, sx: 1 + u.squash * .4, sy: 1 - u.squash * .4 });
      if (u.hp < u.max) { const W = UNITS[u.type].r * 1.9 * big, yy = y - UNITS[u.type].r * (u.type === 'R' ? 2.1 : 2) * big - 3; g.fillStyle = '#0b1a2dcc'; g.fillRect(x - W / 2, yy, W, 3.5); g.fillStyle = '#fff'; g.fillRect(x - W / 2, yy, W * Math.max(0, u.hp / u.max), 3.5); }
    }
    w.flung.forEach(o => { const q = pos(o.s, o.l); g.save(); g.translate(q.x, q.y - 6); g.rotate(clock / 45); toy(g, o.type, o.side, 0, 0, o.size); g.restore(); });
    w.lobs.forEach(b => { const t = b.t / b.d, x = b.x + (b.to.x - b.x) * t, y = b.y - 24 + (b.to.y - b.y + 24) * t - Math.sin(t * Math.PI) * 34; g.fillStyle = '#0b1a2d44'; g.beginPath(); g.arc(b.x + (b.to.x - b.x) * t, b.y + (b.to.y - b.y) * t, 6, 0, 7); g.fill(); g.fillStyle = ME; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); });
    // flag on top so it can be grabbed
    const fy = f.y - 2, wave = Math.sin(clock / 260) * 2; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x, fy); g.lineTo(f.x, fy - 38); g.stroke(); g.fillStyle = ME; g.beginPath(); g.moveTo(f.x, fy - 38); g.quadraticCurveTo(f.x + 12, fy - 42 + wave, f.x + 24, fy - 31 + wave); g.lineTo(f.x, fy - 22); g.fill(); if (drag) { g.strokeStyle = '#fff'; g.beginPath(); g.arc(f.x, f.y, 20, 0, 7); g.stroke(); }

    fx = fx.filter(o => (o.t += ms * speedFx()) < o.d);
    for (const o of fx) { const t = o.t / o.d; if (t < 0) continue;
      if (o.k === 'bit') { o.x += o.vx * ms; o.y += o.vy * ms; o.vy += .0006 * ms; g.globalAlpha = 1 - t; g.fillStyle = o.col; g.fillRect(o.x, o.y, o.z, o.z); }
      else if (o.k === 'ring') { g.globalAlpha = 1 - t; g.strokeStyle = '#fff'; g.lineWidth = 7 * (1 - t) + 1; g.beginPath(); g.arc(o.x, o.y, o.r * (.35 + .65 * Math.sqrt(t)), 0, 7); g.stroke(); }
      else if (o.k === 'dart') { const x = o.x + (o.tx - o.x) * t, y = o.y + (o.ty - o.y) * t, m = Math.atan2(o.ty - o.y, o.tx - o.x); g.strokeStyle = o.col; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(m) * 9, y - Math.sin(m) * 9); g.stroke(); }
      else if (o.k === 'beam') { g.globalAlpha = 1 - t; g.strokeStyle = ME; g.lineWidth = 7 * (1 - t); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.tx, o.ty); g.stroke(); }
      else if (o.k === 'coin') { const e = t * t, x = o.x + (o.tx - o.x) * e, y = o.y + (o.ty - o.y) * e - Math.sin(t * Math.PI) * 30; g.fillStyle = ME; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = MED; g.lineWidth = 2; g.stroke(); }
      else if (o.k === 'text') { g.globalAlpha = 1 - t * t; g.fillStyle = '#fff'; g.font = "700 17px 'Patrick Hand',system-ui"; g.textAlign = 'center'; g.fillText(o.s, o.x, o.y - t * 18); }
      g.globalAlpha = 1; }
  }
  const speedFx = () => w && w.phase === 'fight' ? speed : 1;
  function preview() {
    const n = G.preview(w.wave), two = w.has('double') ? 2 : 1, keys = ['S', 'P', 'R', 'X'].filter(k => n[k]); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '600 13px system-ui'; g.fillText('Coming next', 112, 20);
    keys.forEach((k, i) => { const x = 122 + i * 58; toy(g, k, 'them', x, 46, k === 'X' ? .5 : k === 'R' ? .75 : 1, { face: Math.PI }); g.fillStyle = '#fff'; g.font = '700 16px system-ui'; g.fillText('×' + n[k] * two, x + 13, 46); }); g.textBaseline = 'alphabetic';
  }

  /* ---------- turning sim events into things you can see ---------- */
  const at = u => pos(u.s, u.l), shade = s => s === 'me' ? ME : THEM;
  const bits = (x, y, col, n) => { if (!calm && fx.length < 420) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .03 + Math.random() * .13; fx.push({ k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .07, t: 0, d: 320 + Math.random() * 240, col, z: 2 + Math.random() * 4 }); } };
  let chainShown = 0;
  function drain() {
    for (const e of w.events) {
      if (e.k === 'swing') { const p = at(e.u), q = at(e.o), d = Math.hypot(q.x - p.x, q.y - p.y) || 1; e.u.ax = (q.x - p.x) / d; e.u.ay = (q.y - p.y) / d; }
      else if (e.k === 'dart') { const q = at(e.o); let p; if (e.u) { p = at(e.u); e.u.aim = Math.atan2(q.x - p.x, -(q.y - p.y)); } else { const [x, y] = PLOTS[e.i]; p = { x, y: y - 20 }; faces[e.i] = Math.atan2(q.x - p.x, -(q.y - p.y)); faces['p' + e.i] = .5; } fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y - 4, t: 0, d: 80, col: shade(e.side) }); }
      else if (e.k === 'bounce') { const p = at(e.a), q = at(e.o); fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y, t: 0, d: 80, col: '#fff' }); }
      else if (e.k === 'beam') { const [x, y] = PLOTS[e.i]; faces[e.i] = Math.atan2(e.x2 - x, -(e.y2 - y)); faces['p' + e.i] = 1; fx.push({ k: 'beam', x, y: y - 20, tx: e.x2, ty: e.y2, t: 0, d: 180 }); }
      else if (e.k === 'lob') faces['p' + e.i] = 1;
      else if (e.k === 'blast') { fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, d: 240 }); bits(e.x, e.y, '#c1905c', 6); shake = Math.max(shake, 2.5); }
      else if (e.k === 'boom') { const q = pos(e.s, e.l); fx.push({ k: 'ring', x: q.x, y: q.y, r: 38, t: 0, d: 260 }); shake = Math.max(shake, 3); }
      else if (e.k === 'hit') { e.u.flash = 70; e.u.squash = e.plink ? .2 : .7; }
      else if (e.k === 'bowl') e.u.squash = 1;
      else if (e.k === 'grow') { e.u.squash = -.9; const q = at(e.u); fx.push({ k: 'text', s: 'Bigger!', x: q.x, y: q.y - 20, t: 0, d: 600 }); }
      else if (e.k === 'break') { const q = at(e.u), big = e.u.type === 'X' ? 34 : e.u.type === 'R' ? 14 : 7; bits(q.x, q.y, shade(e.u.side), big); shake = Math.max(shake, big > 7 ? 5 : 1.6); if (big > 7) stop = Math.max(stop, big > 20 ? 160 : 45); if (e.chain >= 8 && e.chain >= chainShown + 6) { chainShown = e.chain; shout('Chain ' + e.chain + '!'); slow = Math.max(slow, 260); } if (e.chain < 8) chainShown = 0; }
      else if (e.k === 'coin') { const q = pos(e.s, e.l); coin(q.x, q.y, 0); }
      else if (e.k === 'leak') { fort = 220; shake = 9; bits(304, G.H - 20, '#c1905c', 14); hearts(); }
      else if (e.k === 'built') { const [x, y] = PLOTS[e.i]; faces['p' + e.i] = 1; fx.push({ k: 'ring', x, y, r: 40, t: 0, d: 260 }); bits(x, y, '#c1905c', 8); }
      else if (e.k === 'spawn') e.u.born = 0;
      else if (e.k === 'rule') light(e.r);
      else if (e.k === 'bedtime') { shout('Bedtime!'); say('Bedtime!', 'House rules are off until morning.'); }
      else if (e.k === 'paid') { let n = 0; e.who.slice(0, 8).forEach(u => { const q = at(u); coin(q.x, q.y, n++ * 60); }); w.plots.forEach((p, i) => { if (p.kind === 'pig') for (let k = 0; k < 2; k++) coin(...PLOTS[i], n++ * 60); }); }
    }
    w.events.length = 0;
  }
  const coin = (x, y, wait) => fx.push({ k: 'coin', x, y, tx: 24 - ox / sc, ty: G.H + 26, t: -wait, d: 520 });
  const tally = {};
  function light(r) { tally[r] = (tally[r] || 0) + 1; const b = $('notes').querySelector(`[data-r="${r}"]`); if (!b) return; let m = b.querySelector('em'); if (!m) b.append(m = document.createElement('em')); m.textContent = tally[r]; b.classList.add('lit'); clearTimeout(b.off); b.off = setTimeout(() => b.classList.remove('lit'), 160); }
  function shout(t) { const c = $('shout'); c.textContent = t; c.animate([{ opacity: 0, transform: 'scale(.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(-4deg)', offset: .15 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .7 }, { opacity: 0, transform: 'scale(1) rotate(-4deg)' }], 900); }

  /* ---------- touch: tap a spot, drag the flag, or tap the road to move it ---------- */
  const pt = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left - ox) / sc, y: (e.clientY - b.top - oy) / sc }; };
  const setFlag = p => { const n = G.nearestS(p.x, p.y); w.flag = Math.max(LEN * .1, Math.min(LEN * .94, n.s)); return n.d; };
  let down = null; const live = () => playing && w && busy <= 0 && (w.phase === 'plan' || w.phase === 'fight');
  cv.addEventListener('pointerdown', e => { if (!live() || down) return; const p = pt(e), f = pos(w.flag); down = { id: e.pointerId, p }; try { cv.setPointerCapture(e.pointerId); } catch {} if (Math.hypot(p.x - f.x - 6, p.y - f.y + 16) < 30) drag = { moved: false }; });
  cv.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id || !drag) return; const p = pt(e); if (drag.moved || Math.hypot(p.x - down.p.x, p.y - down.p.y) > 6) { drag.moved = true; setFlag(p); } });
  const lift = e => {
    if (!down || e.pointerId !== down.id) return; const p = pt(e), moved = drag && drag.moved; down = drag = null; if (!live()) return; if (moved) { save(); return; } if (e.type === 'pointercancel') return;
    const near = PLOTS.map(([x, y], i) => [Math.hypot(x - p.x, y - 4 - p.y), i]).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 34) sel = sel === near[1] ? -1 : near[1]; else { if (G.nearestS(p.x, p.y).d < 30 && sel < 0) { setFlag(p); const q = pos(w.flag); fx.push({ k: 'ring', x: q.x, y: q.y, r: 26, t: 0, d: 240 }); } sel = -1; }
    panel(); save();
  };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); document.addEventListener('gesturestart', e => e.preventDefault());
  // Buttons act on finger-up: a click can be dropped if the phone hitches mid-tap. Click stays for keyboards.
  const press = (el, f) => { el.addEventListener('pointerup', e => { const b = el.getBoundingClientRect(); if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) f(); }); el.addEventListener('click', e => { if (!e.detail) f(); }); };

  /* ---------- the bottom panel ---------- */
  const say = (h, t) => { const b = document.createElement('b'); b.textContent = h; $('info').replaceChildren(b, t || ''); };
  function icons(root) { root.querySelectorAll('canvas').forEach(c => { c.width = 132; c.height = 108; const x = c.getContext('2d'); x.scale(3, 3); const [a, b] = c.dataset.i.split(':'); if (BUILD[a]) building(x, a, b || '', 22, 24, .72); else { const n = +b; for (let i = 0; i < n; i++) toy(x, a, 'me', 22 + (i - (n - 1) / 2) * 13, 20, a === 'R' ? .75 : .95); } }); }
  function panel() {
    let list; const p = sel >= 0 && w.plots[sel];
    if (!p) { list = SQUADS.map((q, i) => ({ n: q.n + ' ' + UNITS[q.type].name + (q.n > 1 ? 's' : ''), t: ['Quick and cheap.', 'Tough. Shrugs off darts.', 'Shoot from behind.'][i], c: q.cost, i: q.type + ':' + q.n, f: () => w.squad(i) }));
      if (w.phase === 'plan') say(w.wave || w.plots.some(p => p.kind) ? 'Your move' : 'Tap a + spot to build', w.wave || w.plots.some(p => p.kind) ? 'Spend it, or save it.' : 'Drag the flag to move your army.'); else say('Send help?', 'Squads start at your fort.'); }
    else if (!p.kind) { say('Build here', 'What does this spot need?'); list = Object.entries(BUILD).map(([k, b]) => ({ n: b.name, t: b.text, c: b.cost, i: k, f: () => w.build(sel, k) })); }
    else { say(p.up ? UPS[p.up].name : BUILD[p.kind].name, p.up ? UPS[p.up].text : 'You can only pick one upgrade.'); list = p.up ? [] : BUILD[p.kind].ups.map(k => ({ n: UPS[k].name, t: UPS[k].text, c: UPS[k].cost, i: p.kind + ':' + k, f: () => w.upgrade(sel, k) })); list.push({ n: 'Take it down', t: 'Get ' + w.worth(sel) + ' coins back.', c: 0, i: '', f: () => { w.sell(sel); sel = -1; return true; } }); }
    $('cards').replaceChildren(...list.map(o => { const b = document.createElement('button'); b.className = 'buy'; b.dataset.c = o.c; b.innerHTML = `${o.i ? `<canvas data-i="${o.i}"></canvas>` : '<canvas data-i="S:0"></canvas>'}${o.c ? `<em>${o.c}</em>` : ''}<b>${o.n}</b><span>${o.t}</span>`;
      press(b, () => { if (!live()) return; const was = sel; if (o.f()) { drain(); if (was >= 0) sel = -1; panel(); save(); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say('Not enough coins', 'That costs ' + o.c + '. You have ' + w.coins + '.'); } }); return b; }));
    icons($('cards')); afford(); top();
  }
  const afford = () => document.querySelectorAll('.buy').forEach(b => b.classList.toggle('poor', +b.dataset.c > w.coins));
  const hearts = () => { $('hearts').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < w.hearts ? '' : 'off'}"></i>`).join(''); $('hearts').setAttribute('aria-label', Math.max(0, w.hearts) + ' of 10 hearts'); };
  function top() { $('wave').textContent = 'Wave ' + (w.wave + 1) + ' of ' + G.WAVES.length; $('go').textContent = w.phase === 'fight' ? speed + '× speed' : 'Go'; hearts(); }
  function notes() { for (const k in tally) delete tally[k]; $('notes').innerHTML = Array.from({ length: 5 }, (_, i) => { const r = w && w.rules[i]; return r ? `<button data-r="${r}">${RULES[r].name}</button>` : '<span></span>'; }).join(''); }
  $('notes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) say(RULES[b.dataset.r].name, RULES[b.dataset.r].text); });
  setInterval(() => w && afford(), 300);

  /* ---------- the run ---------- */
  press($('go'), () => { if (!live()) return; if (w.phase === 'fight') { speed = speed === 1 ? 2 : 1; top(); return; } save(); notes(); sel = -1; w.start(); panel(); });
  function settle() { // the fight just ended
    speed = 1; sel = -1; top(); $('go').textContent = '…'; shout(w.phase === 'lost' ? 'Oh no!' : w.leak ? 'Phew!' : 'Nothing got through!');
    if (w.phase !== 'lost') { const b = w.bill; say('+' + (b.Allowance + b.Survivors + b.Piggies) + ' coins', `Allowance ${b.Allowance}, survivors ${b.Survivors}` + (b.Piggies ? `, piggies ${b.Piggies}` : '')); } busy = w.phase === 'plan' ? 1900 : 1500; save();
  }
  function next() { if (w.phase === 'lost' || w.phase === 'won') return over(); if (w.offers) return offers(); notes(); panel(); const b = w.bill; if (b) say('+' + (b.Allowance + b.Survivors + b.Piggies) + ' coins', `Allowance ${b.Allowance}, survivors ${b.Survivors}` + (b.Piggies ? `, piggies ${b.Piggies}` : '')); }
  const card = (h, t, a, plain) => `<button class="pick${plain ? ' plain' : ''}" ${a}><b>${h}</b><span>${t}</span></button>`;
  function offers() {
    busy = 1e9; notes(); top(); sheet.innerHTML = `<div class="head"><h2>Pick a house rule</h2><button id="peek">See the board</button></div><p>It counts for both sides, for the rest of the run.</p>` + w.offers.map(r => card(RULES[r].name, RULES[r].text, `data-r="${r}"`)).join('') + card('No new rule', 'Take 5 coins instead.', 'data-r=""', true); sheet.className = 'up'; sheet.scrollTop = 0;
    $('peek').onclick = () => { $('peek').textContent = sheet.classList.toggle('peek') ? 'Back to rules' : 'See the board'; };
    sheet.querySelectorAll('.pick').forEach(b => b.onclick = () => { w.choose(b.dataset.r || null); drain(); sheet.className = ''; busy = 0; notes(); panel(); save(); });
  }
  function full(html) { sheet.innerHTML = html; sheet.className = 'up full'; }
  function begin(world) { w = world; playing = true; sel = -1; fx = []; busy = 0; speed = 1; shown = w.coins; $('coins').textContent = shown; sheet.className = ''; notes(); panel(); w.events.length = 0; if (w.offers) offers(); save(); }
  function title() {
    const old = load(); playing = false; full(`<h1>House Rules</h1><p>Your sibling’s toys are coming down the road for your fort. Spend your coins on toys, towers and piggy banks, and hold out for 10 waves.</p><p>Every few waves you add a new rule. It counts for both sides.</p>` + (old ? card('Keep playing', 'Wave ' + (old.wave + 1) + ', ' + old.hearts + ' hearts, ' + old.coins + ' coins.', 'id="old"') : '') + card('New game', 'About 10 minutes.', 'id="new"'));
    if (old) $('old').onclick = () => begin(load()); $('new').onclick = () => begin(new G.World(Date.now() >>> 0));
  }
  $('menu').onclick = () => { busy = 0; title(); };
  function over() {
    const won = w.phase === 'won', s = w.spent, top3 = [['toy boxes', s.box], ['towers', s.tower], ['piggy banks', s.pig], ['squads', s.squad]].filter(x => x[1]).map(x => x[1] + ' on ' + x[0]).join(', '); playing = false; wipe();
    full(`<h1>${won ? 'Fort still standing!' : 'They got the fort'}</h1><p>${won ? 'All 10 waves, with ' + w.hearts + ' hearts left.' : 'You made it to wave ' + (w.wave + 1) + ' of 10.'}</p><p>Toys broken: ${w.broken}. Longest chain: ${w.bestChain}.<br>Coins spent: ${top3 || 'none'}.<br>House rules: ${w.rules.map(r => RULES[r].name).join(', ') || 'none'}.</p>` + card('Play again', 'New rules, new plan.', 'id="new"'));
    $('new').onclick = () => begin(new G.World(Date.now() >>> 0));
  }

  w = new G.World(1); shown = w.coins; $('coins').textContent = shown; notes(); panel(); resize(); new ResizeObserver(resize).observe($('stage')); title(); requestAnimationFrame(t => { last = t; frame(t); });
  window.__hr = { get w() { return w; }, get busy() { return busy; }, view: () => ({ sc, ox, oy }) }; // for tests
}
