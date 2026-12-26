// House Rules: the board, the controls and the screens. Everything that decides a fight is in sim.js.
// Pictures come ready-made from toys.js and paper.js; a frame here only moves them around.
{
  const G = window.HR, A = window.HRArt, T = window.HRToys, P = window.HRPaper, $ = id => document.getElementById(id);
  const { UNITS, ORDER, AGES, PIG, BUILD, RULES, TROPHIES, BAGS, TIERS, DEEDS, LOOPS, loopOf, partner, loopsIn, WILD, DARES, STAKES, STICKERS, KIDS, STREET, SLOTS, GUN, WALL, SUGAR, pos } = G;
  const { INK, ME, MED, THEM, THEMD, mk, letters } = A, { cr, pic, dress, calm } = P;
  const cv = $('cv'), g = cv.getContext('2d'), sheet = $('sheet'), inner = $('inner');
  let run = null, w = null, kid = null, playing = false, waiting = true, sel = -1, mode = 'toys', stickToy = 'S', plotKind = 'dart', shown = '';
  const stk = (side, t) => (w[side].stick[t] || []).join('+'), N = STREET.length;

  /* ---------- saving: the whole run, every couple of seconds ---------- */
  const KEY = 'house-rules-run-5', CHEST = 'house-rules-chest', TIPS = 'house-rules-tips';
  const save = () => { try { if (run && (run.step === 'won' || run.step === 'lost')) localStorage.removeItem(KEY); else if (run) localStorage.setItem(KEY, JSON.stringify(run.save())); } catch {} };
  const wipe = () => { try { localStorage.removeItem(KEY); } catch {} };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.rules.every(r => RULES[r]) ? G.Run.load(d) : null; } catch { return null; } };
  // the toy chest: what you have unlocked, for good
  let meta = G.chest(), news = [], pack = { bag: 'school', tier: 0 }; try { const d = JSON.parse(localStorage.getItem(CHEST)); if (d && Array.isArray(d.done)) { meta = { ...meta, ...d }; pack = { ...pack, ...d.pack }; } } catch {}
  const saveMeta = () => { try { localStorage.setItem(CHEST, JSON.stringify({ ...meta, pack })); } catch {} };
  let tips = {}; try { tips = JSON.parse(localStorage.getItem(TIPS)) || {}; } catch {}
  const learned = k => { if (tips[k]) return; tips[k] = 1; try { localStorage.setItem(TIPS, JSON.stringify(tips)); } catch {} };

  /* ---------- view ---------- */
  let nudged = ''; let sc = 1, ox = 0, oy = 0, VW = 0, VH = 0, dpr = 1, yard = null, yardKey = '', purseAt = [0, 0];
  function resize() {
    const b = $('stage').getBoundingClientRect(); dpr = Math.min(2.5, devicePixelRatio || 1); VW = b.width; VH = b.height; if (!VW || !VH) return;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); sc = Math.min(VW / G.W, VH / G.H); ox = (VW - G.W * sc) / 2; oy = (VH - G.H * sc) / 2; $('app').scrollTop = 0; T.reset(Math.min(4.2, sc * dpr * 1.12)); warm();
    const c = $('coins').getBoundingClientRect(); purseAt = [(c.left + 14 - b.left - ox) / sc, (c.top + 16 - b.top - oy) / sc];
    const i = $('info'); i.style.left = '6px'; i.style.width = Math.round(ox + 118 * sc - 10) + 'px'; i.style.top = Math.round(oy + 396 * sc) + 'px'; i.style.height = Math.round(VH - oy - 396 * sc - 6) + 'px';
    if (run && run.world) { paintYard(); notes(); } $('hudc').v = ''; dress($('app')); if (sheet.classList.contains('full')) back(); draw(1, 0); live();
  }
  // sprites are drawn while you are reading a menu, so nothing has to be drawn in the middle of a fight
  let jobs = [], working = 0; function warm() { jobs = [() => T.coin(Math.ceil(18 * sc * dpr)), ...T.jobs(), ...[8, 16, 32].map(n => () => big('Chain ' + n + '!', ME)), () => big('Wall smashed!', ME), () => big('Wall down!', THEM), () => big('You did it!', ME)]; if (!working) working = setTimeout(work, 400); }
  function work() { working = 0; const t = performance.now(), calmNow = !playing || held(); if (calmNow || jobs.length) do { const f = jobs.shift(); if (f) f(); } while (jobs.length && performance.now() - t < (calmNow ? 9 : 0)); if (jobs.length) working = setTimeout(work, calmNow ? 16 : 60); }
  const view = c => c.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
  function paintYard() { const key = [w ? w.house : 0, cv.width, cv.height].join(); if (key === yardKey || !cv.width) return; yardKey = key; yard = $('yard'); yard.width = cv.width; yard.height = cv.height; const c = yard.getContext('2d'); view(c); T.yard(c, G, w ? w.house : 0, -ox / sc, -oy / sc, VW / sc, VH / sc); slotArt = {}; }

  /* ---------- things that stand on the board ---------- */
  const { put } = T; let slotArt = {}, mood = ['happy', 0];
  const frameOf = n => calm ? 0 : (Math.floor(clock / 170) + n) % T.BOIL; // which of the three drawings: the crayon shiver
  const spot = (side, on) => slotArt[side + on] ||= A.sprite([-24, -24, 48, 48], sc * dpr, 8, p => { p.cut(A.C(0, 0, 19, 19, 16), side === 'me' ? '#fff6d2' : '#f3c9c0', { shadow: 2 }); const n = 11; for (let i = 0; i < n; i++) p.line(A.arc(0, 0, 15.6, i * 6.283 / n, i * 6.283 / n + .34, 3), side === 'me' ? MED : THEMD, 2.2); if (side === 'me') { p.line([[-7, 0], [7, 0]], on ? '#3f9a3a' : '#a89a80', 4.4); p.line([[0, -7], [0, 7]], on ? '#3f9a3a' : '#a89a80', 4.4); } });
  const fortX = { me: 304, them: 56 }, fortY = { me: G.H - 7, them: 25 };
  function fort(side) {
    const p = w[side], n = p.max / WALL, W = 92 / n, x = fortX[side] - 46, y = fortY[side], jolt = hit[side] > 0 && !calm ? (Math.random() - .5) * 3 : 0;
    put(g, T.flag(side, AGES[p.age]), side === 'me' ? 335 : -5, side === 'me' ? G.H - 28 : 33, .95);
    for (let i = 0; i < n; i++) { const j = side === 'me' ? i : n - 1 - i, f = (p.fort - i * WALL) / WALL, d = f <= 0 ? 3 : f <= .4 ? 2 : f < .8 ? 1 : 0; put(g, T.wall(side, Math.round(W), d, i), x + j * W + jolt, y); }
  }
  const queueX = i => 214 + i * 25;
  function theirSide() { // the kid you are playing, and what they are about to send
    const p = w.them, q = p.queue; for (let i = 0; i < Math.min(q.length, 3); i++) { g.globalAlpha = i ? .8 : 1; T.show(g, q[i], 'them', '', queueX(i), 48, q[i] === 'X' ? .46 : q[i] === 'R' ? .66 : .84); g.globalAlpha = 1; }
    if (q.length) { g.fillStyle = '#2b234055'; g.fillRect(204, 62, 20, 3.4); g.fillStyle = THEM; g.fillRect(204, 62, 20 * p.prog, 3.4); } if (q.length > 3) label('+' + (q.length - 3), 292, 50, 9);
    const m = clock < mood[1] ? mood[0] : 'happy', bob = m !== 'happy' && !calm ? Math.sin(clock / 60) * 2 : 0, f = T.face(w.kid, m, T.K, '#ffffff'); put(g, f, 329, 42 + bob, .66);
  }
  const words = new Map(); function label(t, x, y, z, col = '#ffffff', edge = INK) { const k = t + z + col; let c = words.get(k); if (!c) { c = letters(t, z * sc, { col, halo: edge, haloW: 2.2, weight: 3 }); words.set(k, c); if (words.size > 60) words.delete(words.keys().next().value); } g.drawImage(c, x - c.w / sc / 2, y - c.h / sc / 2, c.w / sc, c.h / sc); }

  /* ---------- your rules, taped to the playmat ---------- */
  let taped = [];
  function notes() {
    if (!w || !VW) return; const loops = loopsIn(w.me.rules), inLoop = loops.flatMap(k => LOOPS[k].of), r = [...loops, ...w.me.rules.filter(k => !inLoop.includes(k))];
    const few = r.length <= 4, tiny = r.length > 10, W = few ? 126 : tiny ? 41 : 49, H = few ? 50 : tiny ? 46 : 52, per = few ? 2 : tiny ? 6 : 5, gap = few ? 7 : 4;
    taped = r.map((id, i) => { const low = i >= per, k = i % per, x = low ? 357 - (k + 1) * W - k * gap : 4 + k * (W + gap), y = low ? 277 : 144, ids = LOOPS[id] ? LOOPS[id].of : [id]; return { id, ids, x, y, W, H, lit: 0, art: note(id, ids, W, H, few, i, LOOPS[id] ? '#d9efff' : '#fffdf6'), glow: note(id, ids, W, H, few, i, '#ffe35c') }; });
  }
  function note(id, ids, W, H, few, i, col) {
    const today = ids.some(r => w.today.includes(r)), pair = ids.length > 1; return A.sprite([-6, -8, W + 12, H + 16], sc * dpr, 40 + i, p => { p.c.translate(W / 2, H / 2); p.c.rotate((i % 2 ? .022 : -.028)); p.c.translate(-W / 2, -H / 2); p.cut(A.B(0, 0, W, H, 2), col, { shadow: 2.5 }); if (pair) p.line(A.B(2.4, 2.4, W - 4.8, H - 4.8, 2), '#3f8fe0', 1.8, { closed: true }); else p.tape(W / 2, 0, 26, 8, .05, today ? '#a9dcff' : '#ffe38a');
      const put = (r, x, y, z) => { const q = T.icon(r, Math.ceil(z * sc * dpr)); p.c.drawImage(q, x, y, z, z * 46 / 44); };
      if (pair) { const z = few ? 27 : W * .58; if (few) { put(ids[0], 5, 4, z); put(ids[1], 20, 20, z); } else { put(ids[0], 2, 2, z); put(ids[1], W - z - 2, H - z * 46 / 44 - 2, z); } put('clip', few ? 52 : W - 17, -6, 15); } else { const z = few ? 35 : W - 8; put(id, few ? 6 : (W - z) / 2, few ? 9 : 7, z); }
      if (few) { const l = letters((LOOPS[id] || RULES[id]).name, 9.6 * sc, { max: (pair ? 70 : 78) * sc, align: 'left', weight: 2.7 }); p.c.drawImage(l, pair ? 51 : 45, (H + 5 - l.h / sc) / 2, l.w / sc, l.h / sc); } });
  }
  const light = r => { const n = taped.find(q => q.ids.includes(r)); if (n) n.lit = 260; };

  /* ---------- one frame ---------- */
  let fx = [], shake = 0, stop = 0, slow = 0, last = 0, acc = 0, faces = {}, clock = 0, hit = { me: 0, them: 0 }, since = 0, blink = 0;
  const DT = 1 / 30;
  function frame(now) {
    requestAnimationFrame(frame); const ms = Math.min(100, now - last); last = now; clock += ms; if (!w) return;
    let d = ms / 1000; if (stop > 0) { stop -= ms; d = 0; } else if (slow > 0) { slow -= ms; d *= .35; }
    if (playing && !held() && w.phase === 'play') { acc += d; while (acc >= DT && w.phase === 'play') { acc -= DT; w.tick(DT); if (w.phase === 'play') kid.think(DT); drain(); } if (w.phase !== 'play' && w.phase !== 'pick') ended(); }
    if ((since += ms) > 2000) { since = 0; save(); }
    if ((blink -= ms) <= 0) { blink = 120; live(); } if (first) first.style.setProperty('--p', w.me.prog);
    shake *= Math.pow(.982, ms); hit.me -= ms; hit.them -= ms;
    if (!sheet.classList.contains('full')) draw(Math.min(1, acc / DT), held() || stop > 0 ? 0 : ms, ms); // a full screen covers the board
  }
  const held = () => waiting || sel >= 0 || mode !== 'toys' || popped || sheet.classList.contains('low'); // the game waits while you read or choose
  function draw(a, ms, real = 0) {
    if (!yard || !w) return; g.setTransform(1, 0, 0, 1, 0, 0);
    const q0 = () => calm || shake < .3 ? 0 : (Math.random() - .5) * Math.min(5, shake) * dpr, jx = q0(), jy = q0();
    g.clearRect(0, 0, cv.width, cv.height); const nudge = jx || jy ? `translate(${jx / dpr}px,${jy / dpr}px)` : ''; if (nudge !== nudged) yard.style.transform = nudged = nudge; if (w.awake) { g.fillStyle = '#1b1c5c70'; g.fillRect(0, 0, cv.width, cv.height); } view(g); g.translate(jx / dpr / sc, jy / dpr / sc);
    for (const n of taped) { n.lit -= real; const k = n.lit > 0 && !calm ? 1 + Math.sin(Math.min(1, n.lit / 260) * Math.PI) * .07 : 1; put(g, n.lit > 0 ? n.glow : n.art, n.x - n.W * (k - 1) / 2, n.y - n.H * (k - 1) / 2, k); }
    fort('them'); theirSide(); slots('them', ms); if (sel < 0) slots('me', ms);
    w.parts.forEach(p => { const q = pos(p.s, p.l); put(g, T.fx('cog'), q.x, q.y + (calm ? 0 : Math.sin(clock / 160 + p.s) * 1.5), 1.1); });
    w.peels.forEach(p => { const q = pos(p.s, p.l); put(g, T.fx('peel'), q.x, q.y, .95); });
    const list = w.units.map(u => { const s = u.ps + (u.s - u.ps) * a, l = u.pl + (u.l - u.pl) * a; return { u, q: pos(s, l) }; }).sort((p, q) => p.q.y - q.q.y);
    const rider = w.rider(); for (const { u, q } of list) {
      u.hopv = (u.hopv || 0) + ((u.go ? 1 : 0) - (u.hopv || 0)) * Math.min(1, ms / 90); u.hop += ms / 1000 * (u.wild > 0 || u.dash ? 19 : 12) * (u.go ? 1 : 0); u.lunge = Math.max(0, (u.lunge || 0) - ms / 170); u.flash = (u.flash || 0) - ms; u.squash = (u.squash || 0) * Math.pow(.985, ms); u.born = Math.min(1, (u.born || 0) + ms / 160);
      if (u.dash && u.go && !calm && ms && fx.length < 200 && (u.dust = (u.dust || 0) - ms) <= 0) { u.dust = 150; pop('puff', q.x, q.y + UNITS[u.type].r * .7, .42, 260, 0); }
      if (u.dash && u.side === 'me' && !tips.charge) { learned('charge'); say('Charge! Near a fort, toys run straight at it.', 6); }
      const dir = u.side === 'me' ? -1 : 1, t = u.type, st = stk(u.side, t), jab = Math.sin(u.lunge * Math.PI) * (UNITS[t].dart ? -3 : 8), fly = u.toss ? Math.sin(Math.min(1, (u.air || 0) / .5) * Math.PI) : 0;
      const x = q.x + (u.ax || q.dx * dir) * jab, y = q.y + (u.ay || q.dy * dir) * jab, big = t === 'X' ? 1 : u.size, r = UNITS[t].r, k = big * (.4 + .6 * u.born) * (t === 'R' ? .9 : t === 'S' || t === 'P' ? 1.06 : 1), n = frameOf(u.id);
      g.fillStyle = '#1d163344'; g.beginPath(); g.ellipse(x, y + r * .9, r * 1.12 * k, r * .42 * k, 0, 0, 7); g.fill();
      if (u.slow > 0 || u.pins > 2) put(g, T.fx('goo'), x, y + r * .8, r / 9); if (u.wild > 0) { g.save(); g.translate(x, y - 3); g.rotate(clock / 260); put(g, T.fx('wild'), 0, 0, (r * big + 9) / 20); g.restore(); }
      const hot = u.age > 31 && w.on(u.side, 'fuse') && Math.sin(clock / 45) > 0, white = u.flash > 0 || hot, up = Math.abs(Math.sin(u.hop)) * (t === 'B' ? .8 : 3.6) * u.hopv + fly * 34, tilt = (t === 'B' ? 0 : Math.sin(u.hop) * .13 * u.hopv) + fly * 4, worn = st.includes('shield') && !u.shield ? st.split('+').filter(q => q !== 'shield').join('+') : st, wear = T.body(t, worn);
      g.save(); g.translate(x, y + r * .8 * k); g.translate(0, -up); g.scale((1 + u.squash * .4) * k, (1 - u.squash * .4) * k); g.translate(0, -r * .8);
      if (t === 'B') { if (Math.abs(q.dx) > .25) u.turn = q.dx * dir > 0 ? 1 : -1; u.turn ||= dir; g.scale(u.turn, 1); g.rotate(q.dy * dir * .5 + tilt); } else g.rotate(tilt);
      if (t === 'P') { g.save(); g.translate(0, -2); g.rotate(u.aim !== undefined ? u.aim : Math.atan2(q.dx * dir, -q.dy * dir)); put(g, white ? T.white('barrel', u.side, st) : T.toy('barrel', u.side, st, n)); g.restore(); }
      put(g, white ? T.white(t, u.side, wear) : T.toy(t, u.side, wear, n)); if (u.paint) put(g, T.fx('coat'), 0, t === 'X' ? -4 : -3, r / 9); for (let i = 0; i < Math.min(4, u.pins || 0); i++) { g.save(); g.translate((i - 1.5) * r * .5, -r * .2 + (i % 2) * 4); g.rotate(2.6 + i * .5); put(g, T.fx('dart'), 0, 0, .62); g.restore(); } if (u === rider) { put(g, T.icon('ridge', Math.ceil(24 * sc * dpr)), -12, -({ X: 45, R: 34, B: 26 }[t] || 23) - 13, 24 / 44); } g.restore(); if (u.stun > 0) label('Zzz', x + 6, y - r - 20 + (calm ? 0 : Math.sin(clock / 300) * 2), 9);
      if (u.hp < u.max) { const W = r * 1.9 * big + 2, yy = y - (t === 'X' ? 45 : t === 'R' ? 34 : t === 'B' ? 26 : 23) * k - 3; g.fillStyle = INK; g.fillRect(x - W / 2 - 1, yy - 1, W + 2, 5.4); g.fillStyle = u.side === 'me' ? '#ffe14a' : '#ff8a78'; g.fillRect(x - W / 2, yy, W * Math.max(0, u.hp / u.max), 3.4); }
    }
    w.flung.forEach(o => { const q = pos(o.s, o.l); g.save(); g.translate(q.x, q.y - 6); g.rotate(clock / 45); put(g, T.toy(o.type, o.side), 0, 0, o.size); g.restore(); });
    fort('me');
    w.lobs.forEach(b => { const t = b.t / b.d, x = b.x + (b.to.x - b.x) * t, y = b.y - 18 + (b.to.y - b.y + 18) * t, h = Math.sin(t * Math.PI) * 40; g.fillStyle = '#1d163333'; g.beginPath(); g.ellipse(x, y + 5, 7, 3, 0, 0, 7); g.fill(); g.save(); g.translate(x, y - h); g.rotate(clock / 90); put(g, T.fx(b.side === 'me' ? 'ball' : 'ballT'), 0, 0, .95); g.restore(); });
    effects(ms, real);
    if (playing && held() && w.t > 0 && !sheet.classList.contains('low')) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d163338'; g.fillRect(0, 0, cv.width, cv.height); view(g); if (waiting && sel < 0) { label('Paused', 180, 210, 26); label('Tap to keep playing', 180, 244, 13); } }
    if (sel >= 0) { const [x, y] = SLOTS.me[sel], p = w.me.slots[sel], gun = p.on ? p.kind === 'dart' : plotKind === 'dart'; g.fillStyle = '#ffffff2e'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.setLineDash([9, 8]); g.lineDashOffset = calm ? 0 : -clock / 50; g.beginPath(); g.arc(x, y, gun ? GUN[p.up].range : (p.on ? p.kind : plotKind) === 'spray' ? (p.up === 'hose' ? 118 : 88) : 29, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); slots('me', ms); SLOTS.me.forEach(([a, b], i) => label(String(i + 1), a + 17, b + 13, 10)); put(g, T.fx('ringMe'), x, y - 4, .58); }
  }
  const free3 = () => w.kinds().filter(k => !w.taken('me', k)), cheapest = () => w.dare === 'build' ? 1e9 : w.me.free ? 0 : Math.min(...free3().map(k => BUILD[k].cost));
  function slots(side, ms) {
    w[side].slots.forEach((p, i) => { const [x, y] = SLOTS[side][i], id = side + i; if (faces['p' + id]) faces['p' + id] = Math.max(0, faces['p' + id] - ms / 180); const f = faces['p' + id] || 0;
      if (!p.on) { const can = side === 'me' && w.me.coins >= cheapest(); return put(g, spot(side, can ? 1 : 0), x, y, can && !calm ? 1 + Math.sin(clock / 260) * .035 : 1); }
      if (p.kind !== 'dart') { const k = .82 + f * .16; g.fillStyle = '#1d163344'; g.beginPath(); g.ellipse(x, y + 13, 21, 6, 0, 0, 7); g.fill(); put(g, T.shed(side, p.kind, p.up), x, y, k); if (p.kind === 'lemon' && p.last && !w.awake) { g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x + 20, y - 25, 10, 0, 7); g.fill(); g.stroke(); T.show(g, p.last, side, '', x + 20, y - 22, p.last === 'X' ? .26 : p.last === 'R' ? .36 : .5); } if (p.kind !== 'lemon' && p.kind !== 'spray' && !w.awake) { const q = p.kind === 'shop' ? p.n % 1 : p.kind === 'swap' ? p.n / (p.up === 'free' ? 6 : 3) : p.n / 3; g.fillStyle = INK; g.fillRect(x - 15, y + 17, 30, 5); g.fillStyle = p.kind === 'shop' ? '#7fd05f' : p.kind === 'swap' ? '#ffb01f' : '#58b6ee'; g.fillRect(x - 14, y + 18, 28 * Math.min(1, q), 3); } if (w.awake) label('Zzz', x + 14, y - 32, 8); return; }
      const k = .92 + f * .16, a = p.up === 'lob' ? (side === 'me' ? -.5 : .5) + (side === 'me' ? 1 : -1) * f * 1.5 : faces[id] ?? (side === 'me' ? 0 : Math.PI); g.fillStyle = '#1d163344'; g.beginPath(); g.ellipse(x, y + 15, 19, 6, 0, 0, 7); g.fill();
      put(g, T.base(side, p.up), x, y, k); g.save(); g.translate(x, y - (p.up === 'lob' ? 6 : 14) * k); g.rotate(a); put(g, T.head(side, p.up), 0, (p.up === 'lob' ? 0 : f * 4), k); g.restore(); if (w.awake) label('Zzz', x + 14, y - 32 + Math.sin(clock / 400) * 3, 8); });
  }
  function effects(ms, real) {
    fx = fx.filter(o => (o.t += o.k === 'coin' ? real : ms) < o.d);
    for (const o of fx) { const t = o.t / o.d; if (t < 0) continue;
      if (o.k === 'bit') { o.x += o.vx * ms; o.y += o.vy * ms; o.vy += .0006 * ms; g.save(); g.globalAlpha = Math.min(1, 2.4 - 2.4 * t); g.translate(o.x, o.y); g.rotate(o.a + o.t * o.va); g.fillStyle = o.col; g.fillRect(-o.z / 2, -o.z * .35, o.z, o.z * .7); g.restore(); }
      else if (o.k === 'half') { o.x += o.vx * ms; o.y += o.vy * ms; o.vy += .0007 * ms; g.save(); g.globalAlpha = Math.min(1, 2 - 2 * t); g.translate(o.x, o.y); g.rotate(o.va * o.t); put(g, o.sp, 0, 0, o.z); g.restore(); }
      else if (o.k === 'pop') { const k = o.z * (t < .3 ? .55 + t * 1.8 : 1.09 - (t - .3) * .2); g.save(); g.globalAlpha = Math.min(1, 2.6 - 2.6 * t); g.translate(o.x, o.y); g.rotate(o.a); put(g, o.sp, 0, 0, k); g.restore(); }
      else if (o.k === 'ring') { g.globalAlpha = 1 - t; put(g, T.fx(o.id || 'ring'), o.x, o.y, o.r / 50 * (.35 + .65 * Math.sqrt(t))); }
      else if (o.k === 'dart') { const m = Math.atan2(o.ty - o.y, o.tx - o.x); g.save(); g.translate(o.x + (o.tx - o.x) * t, o.y + (o.ty - o.y) * t); g.rotate(m + Math.PI / 2); put(g, T.fx(o.id), 0, 0, 1.05); g.restore(); }
      else if (o.k === 'beam') { g.globalAlpha = 1 - t; g.lineCap = 'round'; for (const [c, z] of [['#ffffff', 11], [o.col, 6.5]]) { g.strokeStyle = c; g.lineWidth = z * (1 - t * .8); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.tx, o.ty); g.stroke(); } g.lineCap = 'butt'; }
      else if (o.k === 'coin') { const e = t * t, x = o.x + (o.tx - o.x) * e, y = o.y + (o.ty - o.y) * e - Math.sin(t * Math.PI) * 34; put(g, T.coin(Math.ceil(18 * sc * dpr)), x, y, .82); }
      else if (o.k === 'home') { const p = pos(o.s + (o.to - o.s) * t * t, o.l), hop = calm ? 0 : Math.abs(Math.sin(o.t / 55)) * 5; g.globalAlpha = Math.min(1, 5 - 5 * t); g.save(); g.translate(p.x, p.y - hop); put(g, T.toy(o.type, o.side, o.st, 0), 0, 0, o.z); g.rotate(Math.sin(o.t / 80) * .12); g.fillStyle = '#cd9a62'; g.strokeStyle = INK; g.lineWidth = 1.8; g.fillRect(-9, -UNITS[o.type].r - 11, 18, 10); g.strokeRect(-9, -UNITS[o.type].r - 11, 18, 10); g.restore(); }
      else if (o.k === 'text') { g.globalAlpha = Math.min(1, 2.2 - 2.2 * t); label(o.s, o.x, o.y - t * 18, 10.5); }
      g.globalAlpha = 1; }
  }

  /* ---------- turning sim events into things you can see ---------- */
  const short1 = k => k === 'sib' ? 'Your sibling' : KIDS[k].name;
  const at = u => pos(u.s, u.l), shade = s => s === 'me' ? ME : THEM;
  const bits = (x, y, col, n, z = 4) => { if (!calm && fx.length < 300) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .03 + Math.random() * .13; fx.push({ k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .07, t: 0, d: 340 + Math.random() * 300, col: Math.random() < .3 ? '#fffdf4' : col, z: z * (.6 + Math.random() * .9), a, va: (Math.random() - .5) * .02 }); } };
  const text = (s, q) => fx.push({ k: 'text', s, x: q.x, y: q.y - 24, t: 0, d: 700 }), pop = (id, x, y, z, d, a = Math.random() * 6) => { if (fx.length < 260) fx.push({ k: 'pop', sp: T.fx(id), x, y, z, d, t: 0, a }); };
  let chainNext = 8, pows = 0, homed = 0;
  function drain() {
    pows = 0; homed = 0;
    for (const e of w.events) {
      if (e.k === 'swing') { const p = at(e.u), q = at(e.o), d = Math.hypot(q.x - p.x, q.y - p.y) || 1; e.u.ax = (q.x - p.x) / d; e.u.ay = (q.y - p.y) / d; }
      else if (e.k === 'dart') { const q = at(e.o); let p; if (e.from) { p = at(e.from); p.y -= UNITS[e.from.type].r * 1.6; } else if (e.u) { p = at(e.u); e.u.aim = Math.atan2(q.x - p.x, -(q.y - p.y)); } else { const [x, y] = SLOTS[e.side][e.i], id = e.side + e.i; p = { x, y: y - 14 }; faces[id] = Math.atan2(q.x - p.x, -(q.y - p.y)); faces['p' + id] = .6; } fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y - 4, t: 0, d: 90, id: e.side === 'me' ? 'dart' : 'dartT' }); }
      else if (e.k === 'bounce') { const p = at(e.a), q = at(e.o); fx.push({ k: 'dart', x: p.x, y: p.y, tx: q.x, ty: q.y, t: 0, d: 90, id: 'dart' }); pop('pow2', p.x, p.y, .3, 120); }
      else if (e.k === 'beam') { const [x, y] = SLOTS[e.side][e.i], id = e.side + e.i; faces[id] = Math.atan2(e.x2 - x, -(e.y2 - y)); faces['p' + id] = 1; fx.push({ k: 'beam', x, y: y - 14, tx: e.x2, ty: e.y2, t: 0, d: 200, col: shade(e.side) }); }
      else if (e.k === 'lob') faces['p' + e.side + e.i] = 1;
      else if (e.k === 'blast') { pop('puff', e.x, e.y - 3, e.r / 17, 260, 0); fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, d: 240 }); }
      else if (e.k === 'boom') { const q = pos(e.s, e.l); pop('boom', q.x, q.y - 3, e.r / 56, e.r > 40 ? 300 : 230); fx.push({ k: 'ring', x: q.x, y: q.y, r: e.r + 4, t: 0, d: 280 }); }
      else if (e.k === 'hit') { e.u.flash = 70; e.u.squash = e.plink ? .2 : .7; if (!e.plink && pows++ < 5) { const q = at(e.u); pop(e.dmg >= 4 ? 'pow' : 'pow2', q.x + (Math.random() - .5) * 8, q.y - UNITS[e.u.type].r * .6, Math.min(1.1, .3 + e.dmg * .055), 130); } }
      else if (e.k === 'bowl') e.u.squash = 1;
      else if (e.k === 'block') { e.u.squash = .5; const q = at(e.u); fx.push({ k: 'pop', sp: T.fx('shield'), x: q.x, y: q.y - 12, z: 1, d: 240, t: 0, a: 0 }); }
      else if (e.k === 'sip') { const [x, y] = SLOTS[e.side][e.i]; faces['p' + e.side + e.i] = .7; if (e.side === 'me' && fx.length < 260) fx.push({ k: 'coin', x, y: y - 18, tx: purseAt[0], ty: purseAt[1], t: 0, d: 480 }); }
      else if (e.k === 'paint') { const q = at(e.u); faces['p' + e.side + e.i] = .7; pop('splat', q.x, q.y - 4, .5, 200); e.u.squash = -.4; }
      else if (e.k === 'splat') { const q = at(e.u); e.u.squash = .5; pop('splat', q.x, q.y - 4, .85, 260); }
      else if (e.k === 'wet') { const q = pos(e.s, e.l); pop('splat', q.x, q.y - 3, 1.15, 220); }
      else if (e.k === 'made') { const [x, y] = SLOTS[e.side][e.i]; faces['p' + e.side + e.i] = 1; pop('puff', x, y - 6, 1, 240, 0); }
      else if (e.k === 'spray') { const [x, y] = SLOTS[e.side][e.i]; faces['p' + e.side + e.i] = 1; if (e.hose) { const q = at(e.u); fx.push({ k: 'beam', x: x + 10, y: y - 26, tx: q.x, ty: q.y, t: 0, d: 260, col: '#58b6ee' }); pop('splat', q.x, q.y, 1.3, 280); } else for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3; pop('splat', x + Math.cos(a) * 58, y - 10 + Math.sin(a) * 58, .8, 300); } fx.push({ k: 'ring', x, y, r: e.hose ? 40 : 88, t: 0, d: 340 }); }
      else if (e.k === 'taken') { const q = at(e.u); pop('puff', q.x, q.y - 4, .8, 220, 0); faces['p' + e.side + e.i] = .5; }
      else if (e.k === 'razed') { const [x, y] = SLOTS.me[e.i]; pop('puff', x, y, 1.7, 320, 0); bits(x, y, '#cd9a62', 16, 6); }
      else if (e.k === 'stun') text('Time out!', at(e.u));
      else if (e.k === 'slip') { text('Whoops!', at(e.u)); e.u.squash = 1; }
      else if (e.k === 'heal') { const q = at(e.u); if (fx.length < 200) fx.push({ k: 'pop', sp: T.fx('heart'), x: q.x, y: q.y - 18, z: 1, d: 420, t: 0, a: 0 }); }
      else if (e.k === 'roar') { const q = at(e.u); fx.push({ k: 'ring', x: q.x, y: q.y, r: 78, t: 0, d: 380, id: e.u.side === 'me' ? 'ringMe' : 'ringT' }); text('Roar!', { x: q.x, y: q.y - 22 }); }
      else if (e.k === 'mend') text('Mended!', { x: fortX[e.side], y: e.side === 'me' ? G.H - 26 : 74 });
      else if (e.k === 'sticker') { w.units.forEach(u => { if (u.side === e.side && u.type === e.type) { u.squash = -.9; u.flash = 120; } }); }
      else if (e.k === 'fix') text('Fixed!', at(e.u));
      else if (e.k === 'grow') { e.u.squash = -.9; text('Bigger!', at(e.u)); }
      else if (e.k === 'break') {
        const q = at(e.u), t = e.u.type, big = t === 'X' ? 26 : t === 'R' || t === 'B' ? 9 : 4; bits(q.x, q.y, shade(e.u.side), big, t === 'X' ? 6 : 4); if (t === 'X' && !e.u.cub) { shake = Math.max(shake, 1.6); stop = 150; pop('pow', q.x, q.y - 10, 2, 260); }
        if (!calm && fx.length < 220 && t !== 'B') [0, 1].map(i => T.half(t, e.u.side, T.body(t, stk(e.u.side, t)), i)).forEach((sp, i) => fx.push({ k: 'half', sp, x: q.x, y: q.y, vx: (i ? 1 : -1) * (.03 + Math.random() * .05), vy: -.11 - Math.random() * .06, va: (i ? 1 : -1) * .005, z: (t === 'X' ? 1 : e.u.size) * .95, t: 0, d: 460 }));
        if (e.chain < 8) chainNext = 8; if (e.chain >= chainNext) { shout('Chain ' + e.chain + '!', ME, q.y < 236 ? 300 : 168); chainNext = e.chain * 2; slow = 260; } }
      else if (e.k === 'coin') { const q = pos(e.s, e.l); if (fx.length < 260) for (let i = 0; i < Math.min(4, e.n); i++) fx.push({ k: 'coin', x: q.x, y: q.y, tx: purseAt[0], ty: purseAt[1], t: -i * 50, d: 480 }); }
      else if (e.k === 'home') { const u = e.u; if (fx.length < 260) fx.push({ k: 'home', type: u.type, side: u.side, st: stk(u.side, u.type), s: u.s, l: u.l, to: u.side === 'me' ? G.LEN : 0, z: (u.type === 'X' ? .8 : .9) * u.size, t: 0, d: 700 + 500 * w.far(u) }); if (u.side === 'me') homed += e.n; }
      else if (e.k === 'ram') { hit[e.side] = 110; if (e.side === 'me') shake = Math.max(shake, 1.5); const x = fortX[e.side] + (Math.random() - .5) * 50, y = fortY[e.side] - 8; bits(x, y, '#cd9a62', 5, 5); pop('pow', x, y, Math.min(1.5, .5 + e.dmg * .03), 150); if (e.side === 'me') mood = ['happy', 0]; else if (mood[0] !== 'cry' || clock > mood[1]) mood = ['mad', clock + 900]; if (e.u.type === 'X') stop = 60; }
      else if (e.k === 'tantrum') { const mine = e.side === 'me'; shake = 5; stop = 120; fx.push({ k: 'ring', x: fortX[e.side], y: fortY[e.side], r: 330, t: 0, d: 520, id: mine ? 'ringMe' : 'ringT' }); bits(fortX[e.side], fortY[e.side] - 8, '#cd9a62', 30, 8); if (!mine) mood = ['cry', clock + 2600]; shout(mine ? 'Wall down!' : 'Wall smashed!', mine ? THEM : ME); say(mine ? 'Here comes your whole toy box! Hit back!' : short1(w.kid) + (w.kid === 'twins' ? ' have ' : ' has ') + e.left + (e.left === 1 ? ' wall' : ' walls') + ' left. Here comes the whole toy box!', 5); }
      else if (e.k === 'built') { const [x, y] = SLOTS[e.side][e.i]; faces['p' + e.side + e.i] = 1; pop('puff', x, y, 1.5, 300, 0); bits(x, y, '#cd9a62', 8, 5); }
      else if (e.k === 'spawn') e.u.born = 0;
      else if (e.k === 'rule') { if (e.side === 'me') light(e.r); }
      else if (e.k === 'birthday' && e.side === 'them') { const k = ORDER.find(k => UNITS[k].age === e.age); say(short1(w.kid) + ' turned ' + AGES[e.age] + ' and got ' + UNITS[k].name + 's.', 5); }
      else if (e.k === 'sugar') { shout('Sugar rush!', '#ff7fae'); say('Everyone earns more, and forts break faster.', 6); }
      else if (e.k === 'awake') { shout('Past bedtime!', '#8fb4ff'); say('The buildings are asleep. Finish this!', 8); }
    }
    if (homed >= 1) { text('+' + Math.round(homed), { x: fortX.me, y: fortY.me - 24 }); }
    w.events.length = 0;
  }
  const signs = new Map(), big = (t, col) => { const k = t + col + VW; let l = signs.get(k); if (!l) { l = letters(t, 34, { col, halo: INK, haloW: 6, drop: 5, weight: 3.1, max: VW - 60, press: .75 }); signs.set(k, l); if (signs.size > 24) signs.delete(signs.keys().next().value); } return l; };
  function shout(t, col = '#ffffff', y = 190) { const c = $('shout'), l = big(t, col); c.style.top = oy + y * sc - 26 + 'px'; l.style.width = l.w + 'px'; l.style.height = l.h + 'px'; c.replaceChildren(l); c.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ opacity: 0, transform: 'scale(.5) rotate(-7deg)' }, { opacity: 1, transform: 'scale(1.14) rotate(-4deg)', offset: .14 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .22 }, { opacity: 1, transform: 'scale(1) rotate(-3deg)', offset: .75 }, { opacity: 0, transform: 'scale(1.05) rotate(-3deg)' }], 1100); }

  /* ---------- touch ---------- */
  const ok = () => playing && w && w.phase === 'play', wake = () => { if (waiting && w.t > 0) { waiting = false; hintT = 0; live(); } }; // coming back from a pause: any tap will do
  const shut = () => { sel = -1; mode = 'toys'; panel(); };
  cv.addEventListener('pointerup', e => {
    if (!ok()) return; const paused = waiting && w.t > 0; wake(); const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - ox) / sc, y = (e.clientY - b.top - oy) / sc;
    const s = SLOTS.me.findIndex(p => Math.hypot(p[0] - x, p[1] - 6 - y) < 30); if (s >= 0 && w.dare === 'build' && !w.me.slots[s].on) return say('No building this match. You took the dare.', 3); if (s >= 0) { sel = sel === s ? -1 : s; mode = 'toys'; learned('tower'); if (sel >= 0) { const s = w.me.slots[sel]; if (!s.on && !free3().includes(plotKind)) plotKind = free3()[0]; } return panel(); }
    if (sel >= 0 || mode !== 'toys') return shut(); if (paused) return;
    const n = taped.find(q => x > q.x - 3 && x < q.x + q.W + 3 && y > q.y - 4 && y < q.y + q.H + 4); if (n) return n.ids.length > 1 ? peepLoop(n.id) : peep('icon', n.id, RULES[n.id].name, RULES[n.id].text, w.today.includes(n.id) ? 'Yours until this match ends' : 'Yours for the whole run');
    if (x > 296 && y < 84) return peepKid();
    const them = SLOTS.them.findIndex((p, i) => w.them.slots[i].on && Math.hypot(p[0] - x, p[1] - y) < 28); if (them >= 0) { const q = w.them.slots[them], b = BUILD[q.kind], u = q.up ? b.ups[q.up] : b; peep('tower', q.kind + ':' + q.up + ':them', u.name, u.text.replace('your fort', 'their fort').replace('toy you paid for breaks, get', 'toy of theirs breaks, they get'), short1(w.kid) + ' built this'); }
  });
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchstart', () => {}, { passive: true }); // lets :active work on iOS
  // Buttons act on finger-up: a click can be dropped if the phone hitches mid-tap. Click stays for keyboards.
  const press = (el, f) => { let x = 0, y = 0; el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; }); el.addEventListener('pointerup', e => { const b = el.getBoundingClientRect(); if (Math.hypot(e.clientX - x, e.clientY - y) < 24 && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) f(e); }); el.addEventListener('click', e => { if (!e.detail) f(e); }); };
  const wiggle = b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };

  /* ---------- a note held up in front of you ---------- */
  let popped = false;
  let popNext = null; function peep(kind, arg, name, text, foot = '', z = 84, art = '') { popped = true; const p = $('pop'); p.innerHTML = `<div data-skin="note">${art || pic(kind, z, z, arg)}${cr(name, 21, 'data-align="center"')}<span>${text}</span>${/ wild/.test(text) ? `<span class="wild">${WILD}</span>` : ''}${foot ? `<small>${foot}</small>` : ''}</div>`; p.className = 'up'; dress(p); }
  // a loophole, with the two rules that make it
  function peepLoop(k) { const l = LOOPS[k]; peep('', '', l.name, l.text, '', 0, `<div class="two2">${l.of.map(r => pic('icon', 62, 65, r)).join('')}</div>`); $('pop').firstChild.insertAdjacentHTML('beforeend', `<div class="of">${l.of.map(r => `<p><b>${RULES[r].name}</b> ${RULES[r].text}</p>`).join('')}</div>`); $('pop').firstChild.insertAdjacentHTML('afterbegin', '<small class="blue">Loophole!</small>'); dress($('pop')); }
  function peepKid() { const k = KIDS[w.kid], st = Object.entries(w.them.stick).filter(([q]) => k.stick[q] || UNITS[q].age <= w.them.age); peep('face', w.kid, k.name, k.text, st.length ? 'Stickers: ' + st.map(([q, id]) => id.map(x => STICKERS[q].all[x].name).join(' and ') + ' (' + UNITS[q].name + ')').join(', ') : '', 110); }
  press($('pop'), () => { if (popNext) return popNext(); popped = false; $('pop').className = ''; });

  /* ---------- the toy box: coins, your line, and everything you can buy ---------- */
  let hintT = 0, first = null, qv = ''; const say = (t, sec = 4) => { const i = $('info'); if (!t) { hintT = 0; return i.classList.add('off'); } i.lastChild && i.lastChild.nodeType === 3 ? i.lastChild.data = t : i.append(t); i.classList.remove('off'); hintT = clock + sec * 1000; };
  const btn = (html, cls, skin, f, label) => { const b = document.createElement('button'); b.className = 'tap ' + cls; b.dataset.skin = skin; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); press(b, () => { if (ok()) { wake(); f(b); } }); return b; };
  const price = c => `<div class="price">${pic('coin', 17, 17)}${c}</div>`, short = (b, c) => { wiggle(b); { const n = Math.ceil(c - w.me.coins); say('You need ' + n + ' more ' + (n === 1 ? 'coin.' : 'coins.'), 2); } };
  const bought = () => { waiting = false; sel = -1; mode = 'toys'; drain(); panel(); save(); };
  const lower = t => t[0].toLowerCase() + t.slice(1), notToday = () => w.me.nopig && w.dare === 'pig' ? 'No piggy bank this match. You took the dare.' : 'The party bag has no piggy bank.';
  const stickerOf = k => { const a = w.me.stick[k]; return a && a.length ? STICKERS[k].all[a[a.length - 1]] : null; };
  // hold a toy down to keep sending it
  const hold = (b, f) => { let t = 0, n = 0; const off = () => { clearTimeout(t); t = 0; }; b.addEventListener('pointerdown', () => { n = 0; off(); const go = () => { if (!ok()) return off(); f(b, true); n++; t = setTimeout(go, Math.max(55, 130 - n * 12)); }; t = setTimeout(go, 260); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, off); return () => { const held = n; n = 0; return held > 0; }; };
  const heard = {};
  function sendToy(b, k, again) {
    const d = UNITS[k], p = w.me; if (p.queue.length >= w.room('me')) { if (!again) { wiggle($('queue')); say('Your line is full.', 2); } return false; }
    if (!w.send('me', k)) { if (!again) short(b, d.cost); return false; } waiting = false; learned('send'); const st = stickerOf(k); heard[k] = (heard[k] || 0) + 1; if (heard[k] < 3) say(d.name + '. ' + (st ? st.text : d.text), 3); live(); return true;
  }
  function panel() {
    const tray = $('tray'), p = w.me; tray.replaceChildren(); qv = '';
    const option = (d, cost, art, f, wide) => { const poor = cost > w.me.coins, b = btn(`${art}<div>${cr(d.name, wide ? 17 : 11, `data-max="${wide ? 210 : 104}"`)}</div><span class="t">${d.text}</span>${cost !== null ? price(!cost ? 'Free!' : poor ? cost + ', need ' + Math.ceil(cost - w.me.coins) + ' more' : cost) : '<b style="font-size:13px">Upgraded</b>'}`, 'opt ' + (wide ? 'wide ' : '') + (poor ? 'poor' : ''), poor || cost === null ? 'buy' : 'pick', b => { if (cost === null) return shut(); f() ? bought() : short(b, cost); }); if (poor && !wide) b.querySelector('.price').lastChild.data = cost; return b; };
    const close = () => { const b = btn(pic('x', 26, 26), 'close', 'x', shut, 'Never mind'); return b; };
    if (sel >= 0) {
      const s = p.slots[sel], i = sel, box = document.createElement('div'), tabs = document.createElement('div'); box.className = 'opts stick'; tray.append(box); const b = BUILD[s.kind];
      if (!s.on) { // pick what goes here: tabs on top, one big card below
        const k = plotKind, d = BUILD[k], c = w.buildCost('me', k); tabs.className = 'tabs six';
        for (const q of G.KINDS) { const no = !w.kinds().includes(q), dup = w.taken('me', q); tabs.append(btn(pic(no ? 'shut' : 'tower', 36, 38, q + ':'), no || dup ? 'off' : '', q === k ? 'tabon' : 'tab', () => { if (no) return say('To unlock: ' + lower(DEEDS.find(x => x.gives.includes('b.' + q)).text) + '.', 5); if (dup) return say('You already have one of these.', 4); plotKind = q; panel(); }, BUILD[q].name)); }
        tabs.append(close()); const o = option(d, c, pic('tower', 70, 84, k + ':'), () => w.build('me', i, k), true); o.classList.add('lean'); box.append(tabs, o); say('Upgrades: ' + Object.values(d.ups).map(u => u.name).join(' or ') + '.', 60);
      } else { // upgrade it, or take it down for something else
        let sure = false; tabs.className = 'tabs own'; const n = w.worth(i), down = btn('Take down' + (n ? price('+' + n) : ''), 'down', 'tab', () => { if (!sure) { sure = true; down.querySelector('.bg') && (down.firstChild.nodeType === 3 ? down.firstChild : [...down.childNodes].find(x => x.nodeType === 3)).replaceWith('Sure?'); return say(n ? 'You get half of what you paid back.' : 'It was free, so you get nothing back.', 6); } w.raze(i); bought(); }), head = document.createElement('b'); head.textContent = b.name; tabs.append(head, down, close());
        const two = document.createElement('div'); two.className = 'two'; if (s.up) { const o = option(b.ups[s.up], null, pic('tower', 70, 84, s.kind + ':' + s.up), () => 0, true); o.classList.add('lean'); box.append(tabs, o); }
        else { for (const [k, u] of Object.entries(b.ups)) two.append(option(u, u.cost, pic('tower', 48, 66, s.kind + ':' + k), () => w.upgrade('me', i, k))); box.append(tabs, two); }
        say(s.up ? 'Fully upgraded.' : 'Pick one upgrade. You can’t switch later.', 60);
      }
    } else if (mode === 'stickers') {
      const box = document.createElement('div'), tabs = document.createElement('div'), two = document.createElement('div'), k = stickToy, own = p.stick[k] || [], c = w.stickerCost(k), left = w.stickers(k); box.className = 'opts stick'; tabs.className = 'tabs'; two.className = 'two';
      for (const t of ORDER) { const lock = UNITS[t].age > p.age; tabs.append(btn(pic(lock ? 'shade' : 'toy', 42, 38, t + ':' + stk('me', t)) + (stk('me', t) ? pic('icon', 17, 18, 'star', 'st') : ''), lock ? 'off' : '', t === k ? 'tabon' : 'tab', () => { if (lock) return say(UNITS[t].name + 's come when you turn ' + AGES[UNITS[t].age] + '.', 3); stickToy = t; panel(); }, UNITS[t].name)); }
      tabs.append(close()); for (const id of w.deal[k]) { const has = own.includes(id), o = STICKERS[k].all[id], b = option(o, has ? null : c, pic('toy', 48, 60, k + ':' + id), () => w.sticker(k, id)); if (has) { b.querySelector('b').textContent = 'On'; b.dataset.skin = 'on'; } two.append(b); }
      box.append(tabs, two); tray.append(box); say(own.length ? left.length ? 'You can add the other one too.' : 'You have both of these.' : 'Pick one now. The second one costs double.', 60);
    } else {
      const U = document.createElement('div'), S = document.createElement('div'); U.id = 'units'; S.id = 'buys'; tray.append(U, S);
      for (const k of ORDER) { const d = UNITS[k], lock = d.age > p.age; if (k === 'S' && w.dare === 'nosol') { U.append(btn(`${pic('shade', 58, 56, k)}<b>${d.name}</b><div class="price">Not today</div>`, 'buy lock', 'box', b => { wiggle(b); say('No Soldiers this match. You took the dare.', 3); }, 'No Soldiers this match')); continue; }
        if (lock) { U.append(btn(`${pic('shade', 58, 56, k)}<b>${d.name}</b><div class="price">Age ${AGES[d.age]}</div>`, 'buy lock', 'box', b => { wiggle(b); say(d.text + ' You get it when you turn ' + AGES[d.age] + '.', 5); }, d.name + ', locked until age ' + AGES[d.age])); continue; }
        let was; const b = btn(`${pic('toy', 58, 56, k + ':' + stk('me', k))}<b>${d.name}</b>${price(d.cost)}<i class="bar"></i>`, 'buy toy', 'toy', b => { if (!was()) sendToy(b, k); }, d.name + ', ' + d.cost + ' coins'); b.dataset.c = d.cost; was = hold(b, () => sendToy(b, k, true)); U.append(b); }
      const add = (name, c, id, f, cls = '') => { const b = btn(`${pic('icon', 38, 40, id)}<b>${name}</b>${c ? price(c) + '<i class="bar"></i>' : ''}`, 'buy ' + cls + (c ? '' : ' done'), 'buy', f, name + (c ? ', ' + c + ' coins' : '')); if (c) b.dataset.c = parseInt(c); S.append(b); return b; };
      const pg = add(p.nopig ? 'No piggy' : PIG[p.pig] ? 'Piggy' : 'Piggy full', p.nopig ? 0 : PIG[p.pig], 'pig', b => { const c = !p.nopig && PIG[p.pig]; if (!c) return say(p.nopig ? notToday() : 'Your piggy bank is full.', 3); if (w.pig('me')) { learned('pig'); bought(); say('Coins come in faster now.', 3); } else short(b, c); }); pg.insertAdjacentHTML('beforeend', `<div class="pips">${PIG.map((_, i) => `<i class="${i < p.pig ? 'f' : ''}"></i>`).join('')}</div>`);
      const free = w.dare === 'stick' ? [] : ORDER.filter(k => UNITS[k].age <= p.age && w.stickers(k).length); add(w.dare === 'stick' ? 'No stickers' : 'Stickers', free.length ? Math.min(...free.map(k => w.stickerCost(k))) + '+' : 0, 'star', () => { if (w.dare === 'stick') return say('No stickers this match. You took the dare.', 3); learned('stick'); mode = 'stickers'; const can = free.filter(k => w.stickerCost(k) <= p.coins); stickToy = can[0] || free[0] || stickToy; panel(); });
      const c = w.bdayCost('me'); add(c ? 'Turn ' + AGES[p.age + 1] : 'All grown', c, ['cake2', 'cake', 'cake4', 'cake5'][p.age], b => { if (!c) return say('You’re 8. That’s as old as it gets.', 3); if (w.birthday('me')) { learned('bday'); bought(); birthday(); } else short(b, c); }, 'cake');
      if (!hintT || hintT > clock + 20000) say('');
    }
    dress(tray); live();
  }
  P.PIC.x = (c, W, h) => { const p = new A.Pen(c, 5, .8); p.line([[4, 4], [W - 4, h - 4]], '#d6352a', 5); p.line([[W - 4, 4], [4, h - 4]], '#d6352a', 5); };
  P.PIC.menu = (c, W, h) => { const p = new A.Pen(c, 5, .8); for (const y of [.24, .5, .76]) p.line([[4, h * y], [W - 4, h * y]], INK, 3.6); };
  P.PIC.shut = (c, W, h, a) => { P.PIC.tower(c, W, h, a); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#7a4d26'; c.fillRect(0, 0, 9999, 9999); };
  function line() { // toys waiting to come out. Tap one to put it back
    const q = w.me.queue, n = w.room('me'), v = q.join('') + '|' + n + JSON.stringify(w.me.stick); if (v === qv) return; const old = qv.split('|')[0].length; qv = v; const box = $('queue'); first = null;
    while (box.children.length > n) box.lastChild.remove(); while (box.children.length < n) { const i = box.children.length, b = document.createElement('button'); b.className = 'tap'; press(b, () => { if (!ok() || !w.me.queue[i]) return; wake(); const name = UNITS[w.me.queue[i]].name; w.unsend('me', i); say(name + ' put back. You got your coins back.', 2.5); live(); }); box.append(b); }
    [...box.children].forEach((b, i) => { const t = q[i]; b.className = 'tap' + (t && i >= old ? ' new' : ''); b.dataset.skin = t ? 'slotx' : 'slot'; b.dataset.seed = 1; b.setAttribute('aria-label', t ? UNITS[t].name + ' in line. Tap to put back.' : 'Empty place in line'); b.querySelectorAll('.pic,i').forEach(e => e.remove()); if (t) { b.insertAdjacentHTML('beforeend', pic('toy', n > 6 ? 28 : 40, 34, t + ':' + stk('me', t)) + (i ? '' : '<i></i>')); if (!i) first = b; } }); dress(box);
  }
  function live() { // things that change by themselves
    if (!w) return; const p = w.me, c = String(Math.floor(p.coins)); if (c !== shown) { const e = $('coins'); if (!e.lastChild) e.innerHTML = pic('coin', 28, 28) + '<span></span>'; e.lastChild.textContent = c; if (+c > +shown + 1 && shown) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } shown = c; e.setAttribute('aria-label', c + ' coins'); dress(e); }
    const full = p.queue.length >= w.room('me'); document.querySelectorAll('#tray .buy[data-c]').forEach(b => { const k = Math.min(1, p.coins / b.dataset.c); b.classList.toggle('poor', k < 1); b.classList.toggle('party', k >= 1 && b.classList.contains('cake') && !held()); b.style.setProperty('--p', k.toFixed(2)); if (b.classList.contains('toy')) b.classList.toggle('full', full); });
    line(); hud(); coach(); if (clock > hintT && playing) say('');
  }
  const clocks = {}, clockFace = id => A.sprite([-12, -12, 24, 24], P.D, 3, pn => { if (id === 'hold') for (const a of [-3.5, 3.5]) pn.line([[a, -5], [a, 5]], '#3f8fe0', 4); else if (id === 'moon') pn.fill([...A.arc(0, 0, 8, .7, 5, 10), ...A.arc(3, -1, 5.6, 4.6, 1.2, 8)], '#6a78d8'); else { const col = id === 'pink' ? '#ff5d8f' : '#ffb01f'; pn.fill(A.C(0, 0, 5), col); for (let i = 0; i < 8; i++) pn.line([[Math.cos(i * .785) * 7.4, Math.sin(i * .785) * 7.4], [Math.cos(i * .785) * 9.4, Math.sin(i * .785) * 9.4]], col, 1.8); } });
  function hud() { // both forts, and how late it is
    const c = $('hudc'), sec = Math.floor(w.t), hold = held() && w.t > 0, v = [w.me.fort, w.me.max, w.them.fort, w.them.max, sec, w.kid, hold, c.clientWidth].join(); if (c.v === v || !c.clientWidth) return; c.v = v; const W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * P.D) || c.height !== Math.round(H * P.D)) { c.width = Math.round(W * P.D); c.height = Math.round(H * P.D); } const x = c.getContext('2d'); x.setTransform(P.D, 0, 0, P.D, 0, 0); x.clearRect(0, 0, W, H);
    const mid = 74, side = (W - mid) / 2; for (const s of ['me', 'them']) { const p = w[s], n = p.max / WALL, bw = Math.min(30, (side - 12) / n), me = s === 'me'; for (let i = 0; i < n; i++) { const f = Math.max(0, Math.min(1, (p.fort - i * WALL) / WALL)), X = me ? 4 + i * bw : W - 6 - (i + 1) * bw, q = bw - 4, y = H * .5 - 10; const shape = A.trace(A.V([[X, y], [X + q * .3, y], [X + q * .3, y + 5], [X + q * .7, y + 5], [X + q * .7, y], [X + q, y], [X + q, y + 20], [X, y + 20]]), true); x.save(); x.fillStyle = '#7a4d2677'; x.fill(shape); x.clip(shape); x.fillStyle = me ? ME : THEM; x.fillRect(me ? X : X + q * (1 - f), y, q * f, 20); if (!me) { x.strokeStyle = '#9c1626'; x.lineWidth = 1.6; x.beginPath(); for (let d = -20; d < q; d += 5) { x.moveTo(X + Math.max(d, q * (1 - f)), y + 20 - Math.max(0, q * (1 - f) - d)); x.lineTo(X + d + 20, y); } x.stroke(); } x.restore(); x.strokeStyle = INK; x.lineWidth = 2; x.lineJoin = 'round'; x.stroke(shape); } }
    x.fillStyle = '#fffdf6'; x.fill(A.trace(A.B(W / 2 - mid / 2 + 2, H / 2 - 13, mid - 4, 25, 6), true)); const id = hold ? 'hold' : sec >= w.bed ? 'moon' : sec >= SUGAR ? 'pink' : 'sun', ic = clocks[id] ||= clockFace(id); x.drawImage(ic, W / 2 - 34, H / 2 - 12.5, 24, 24);
    x.fillStyle = INK; x.font = "800 15px 'Playpen Sans','Chalkboard SE',system-ui"; x.textAlign = 'center'; x.fillText(Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'), W / 2 + 11, H / 2 + 5); c.setAttribute('aria-label', `You ${w.walls('me')} of ${w.me.max / WALL} walls, ${KIDS[w.kid].name} ${w.walls('them')} of ${w.them.max / WALL} walls`);
  }

  /* ---------- first time: one arrow at a time, gone once you have done it ---------- */
  let tip = '', tipT = 0; const HELP = { pig: 'Feed your piggy bank and coins come in faster.', bday: 'Have a birthday! You get a new toy and a new rule.', stick: 'Stickers teach your toys new tricks.' }; // these ring the button, so nothing covers it in a fight
  function coach() {
    const c = $('coach'), p = w.me; let k = ''; if (ok() && mode === 'toys' && sel < 0 && !popped && !(waiting && w.t > 0)) k = !tips.send ? 'send' : !tips.tower && !p.slots.some(s => s.on) && p.coins >= cheapest() && w.t > 9 ? 'tower' : !tips.pig && !p.nopig && !p.pig && p.coins >= PIG[0] && w.t > 24 ? 'pig' : !tips.bday && !p.age && p.coins >= w.bdayCost('me') ? 'bday' : !tips.stick && w.dare !== 'stick' && w.t > 60 && p.coins >= 24 ? 'stick' : '';
    if (k === tip) { if (k && k !== 'send' && w.t > tipT + 9) learned(k); return; } tip = k; tipT = w.t; document.querySelectorAll('.tipme').forEach(b => b.classList.remove('tipme')); if (HELP[k]) { c.className = ''; const i = ['pig', 'stick', 'bday'].indexOf(k), b = document.querySelectorAll('#buys button')[i]; if (b) b.classList.add('tipme'); say(HELP[k], 9); return; } if (!k) { c.className = ''; return; }
    const el = k === 'send' && '#units button', a = $('app').getBoundingClientRect(); let x, y; if (el) { const b = document.querySelector(el).getBoundingClientRect(); x = b.left + b.width / 2 - a.left; y = b.top - a.top - 2; } else { const b = cv.getBoundingClientRect(); x = b.left - a.left + ox + SLOTS.me[0][0] * sc; y = b.top - a.top + oy + (SLOTS.me[0][1] - 24) * sc; }
    c.innerHTML = `<div data-skin="tag">${{ send: 'Tap to send a toy.<br>Hold to keep sending.', tower: 'Build something here' }[k]}</div>${pic('arrow', 40, 52)}`; const L = Math.max(99, Math.min(a.width - 99, x)); c.style.left = L + 'px'; c.style.top = y + 'px'; c.className = 'up'; c.lastChild.style.marginLeft = (x - L) * 2 + 'px'; dress(c);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) waiting = true; save(); } else last = performance.now(); });

  /* ---------- screens ---------- */
  let scene = 'day', busy = 0; const calmly = (f, ms) => calm ? f() : setTimeout(f, ms);
  function back() { const say = scene === 'title' && inner.querySelector('.say'), H = sheet.clientHeight, land = say ? (say.offsetTop - Math.min(168, H * .235)) / H : .84, c = $('back'), src = P.scene(sheet.clientWidth, H, scene, Math.round(land * 100) / 100); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); }
  function full(html, bg = 'day') { const swap = sheet.classList.contains('full') && sheet.classList.contains('up'); scene = bg; sheet.classList.remove('low', 'peek'); sheet.classList.add('full', 'up'); inner.innerHTML = html; $('body').scrollTop = 0; inner.classList.remove('swap'); if (swap) { void inner.offsetWidth; inner.classList.add('swap'); } back(); dress(inner); busy = performance.now() + (calm ? 0 : 160); bagTaps(); $('coach').className = ''; tip = ''; }
  function low(html) { sheet.className = ''; inner.classList.remove('swap'); inner.innerHTML = `<div data-skin="sheet" class="bgd" style="position:absolute;inset:0;z-index:-1"></div>` + html; $('body').scrollTop = 0; sheet.className = 'low'; void sheet.offsetWidth; sheet.className = 'low up'; dress(inner); busy = performance.now() + (calm ? 0 : 200); bagTaps(); tip = ''; $('coach').className = ''; }
  const hide = () => { sheet.classList.remove('up', 'low', 'peek', 'full'); };
  const card = (id, h, t, v, extra = '', cls = '') => `<button class="pick tap ${cls}" data-skin="note" data-v="${v}">${pic('icon', 58, 61, id)}<div>${cr(h, 15, 'data-max="250"')}<span class="t">${t}</span>${extra}</div></button>`;
  // does this rule make a loophole with one you have? If not, say which one it goes with
  const goes = (r, have) => { const k = loopOf(r), q = partner(r); return !k ? '' : have.includes(q) ? `<span class="loop"><b>Loophole: ${LOOPS[k].name}</b> ${LOOPS[k].text}</span>` : run.locked.includes('r.' + q) ? '' : `<span class="pair">${pic('icon', 20, 21, q)}Goes with ${RULES[q].name}</span>`; };
  const wildNote = list => list.some(r => / wild/.test(RULES[r].text) || partner(r) && / wild/.test(goes(r, w ? w.me.rules : []))) ? `<p class="wild">${WILD}</p>` : '';
  const goBtn = (t, sub, v) => `<button class="go tap" data-skin="go" data-v="${v}">${cr(t, 20, 'data-max="300" data-w="3"')}${sub ? `<small>${sub}</small>` : ''}</button>`, plainBtn = (t, v) => `<button class="plain tap" data-skin="plain" data-v="${v}">${t}</button>`;
  const title1 = (t, z = 25, col = INK) => cr(t, z, `data-halo="#ffffff" data-halow="5" data-w="3" data-col="${col}" data-align="center" data-max="${Math.min(sheet.clientWidth, 480) - 50}" style="display:grid;justify-items:center"`);
  // choosing: the one you took gets stamped, the rest drop away
  const picks = (f, stamp) => { const all = [...inner.querySelectorAll('[data-v]')]; all.forEach(b => press(b, () => { if (performance.now() < busy) return; if (!stamp || !b.classList.contains('pick')) return f(b.dataset.v, b); busy = 1e15; b.classList.add('took'); b.insertAdjacentHTML('beforeend', `<div class="stamp">${pic('stamp', 118, 52, stamp)}</div>`); dress(b); all.forEach(o => { if (o !== b) o.classList.add('gone'); }); calmly(() => { busy = 0; f(b.dataset.v, b); }, 520); })); };
  P.PIC.stamp = (c, W, h, t) => { const p = new A.Pen(c, 4, .8), l = letters(t, 15, { col: '#d6352a', max: W - 22, weight: 3.2 }); c.fillStyle = '#fffdf6e6'; c.fill(A.trace(A.B(4, 4, W - 8, h - 8, 9), true)); p.line(A.B(4, 4, W - 8, h - 8, 9), '#d6352a', 3.6, { closed: true }); const k = Math.min(1, (W - 18) / l.w); c.drawImage(l, (W - l.w * k) / 2, (h - l.h * k) / 2, l.w * k, l.h * k); };
  const street = (won = 0) => { const s = sheet.clientHeight < 600; return `<div role="img" aria-label="House ${Math.min(N, run.house + 1)} of ${N}">${pic('street', Math.min(sheet.clientWidth, 480) - 32, s ? 84 : sheet.clientHeight > 760 ? 150 : 96, run.house + (won ? 1 : 0) + ',' + won)}</div>`; };
  const bag = () => { const z = run.rules.length + run.trophies.length > 5 ? 28 : 35; return `<div class="bag${z < 30 ? ' lots' : ''}" data-skin="tag" data-seed="1">${run.rules.map(r => `<button data-bag="${r}" aria-label="${RULES[r].name}">${pic('icon', z, z * 1.05, r)}</button>`).join('')}${run.trophies.map(t => `<button data-bag="${t}" aria-label="${TROPHIES[t].name}">${pic('icon', z, z * 1.05, t)}</button>`).join('')}<div class="walls" role="img" aria-label="${run.walls} of ${run.maxWalls} walls">${pic('walls', run.maxWalls * 26 + 8, 38, run.walls + ',' + run.maxWalls)}</div></div>`; };
  const bagTaps = () => inner.querySelectorAll('[data-bag]').forEach(b => press(b, () => { const id = b.dataset.bag, r = RULES[id] || TROPHIES[id], k = RULES[id] && loopOf(id); if (k && loopsIn(run.rules).includes(k)) return peepLoop(k); peep('icon', id, r.name, r.text, RULES[id] ? 'House rule' : 'Trophy'); }));
  function birthday() {
    const k = ORDER.find(k => UNITS[k].age === w.me.age); notes(); shout('Happy birthday!', '#ff8fc0'); if (!calm) for (const c of [ME, '#3f8fe0', '#5fae3f', '#ff8fc0', '#ffffff']) bits(180, 200, c, 14, 6);
    const cards = () => w.offers.map(r => card(r, RULES[r].name, RULES[r].text, r, goes(r, w.me.rules))).join('') + wildNote(w.offers) + (w.me.redraw ? plainBtn('Show me three others', 'redraw') : '');
    low(`<div class="head">${cr('You’re ' + AGES[w.me.age] + '!', 27, 'data-w="3"')}<button id="peek" class="tap" data-skin="buy">See the board</button></div><div class="new" data-skin="tabon">${pic('toy', 78, 66, k)}<div><b>New toy: ${UNITS[k].name}</b><br>${UNITS[k].text}</div></div><p>Pick a new rule for this match:</p><div class="rules">${cards()}</div>`);
    press($('peek'), () => { const on = sheet.classList.toggle('peek'); $('peek').lastChild.data = on ? 'Back to rules' : 'See the board'; });
    const wire = () => picks(r => { if (!w.offers) return; if (r === 'redraw') { w.redraw(); inner.querySelector('.rules').innerHTML = cards(); dress(inner); busy = performance.now() + 200; save(); return wire(); } const had = loopsIn(w.me.rules); w.choose(r); hide(); notes(); panel(); light(r); taped.forEach(n => { if (n.ids.includes(r)) n.lit = 900; }); const k = loopsIn(w.me.rules).find(x => !had.includes(x)); if (k) { shout('Loophole!', '#8fd0ff'); say(LOOPS[k].name + ': ' + LOOPS[k].text, 8); } save(); }, 'New rule'); wire();
  }
  function menu() { // rules in full, and the way out
    if (!playing || w.phase !== 'play') return; if (popped) return; if (sel >= 0 || mode !== 'toys') shut(); waiting = true;
    low(`<div class="head">${cr('Taking a break', 21, 'data-w="3"')}</div><div class="list" data-skin="card">${w.dare ? `<div>${pic('icon', 38, 40, 'dare')}<span><b>Dare: ${DARES[w.dare].name}</b>${DARES[w.dare].text}</span></div>` : ''}${loopsIn(w.me.rules).map(k => `<div>${pic('icon', 38, 40, 'loop')}<span><b class="blue">Loophole: ${LOOPS[k].name}</b>${LOOPS[k].text}</span></div>`).join('')}${w.me.rules.map(r => `<div>${pic('icon', 38, 40, r)}<span><b>${RULES[r].name}${w.today.includes(r) ? ' (this match)' : ''}</b>${RULES[r].text}</span></div>`).join('')}${run.trophies.map(t => `<div>${pic('icon', 38, 40, t)}<span><b>${TROPHIES[t].name}</b>${TROPHIES[t].text}</span></div>`).join('')}${w.me.rules.some(r => / wild/.test(RULES[r].text)) ? `<p class="wild">${WILD}</p>` : ''}</div>${goBtn('Keep playing', '', 'go')}${plainBtn('Save and leave', 'title')}`); picks(v => { if (v === 'title') return title(); hide(); if (w.t > 0) waiting = false; live(); });
  }
  $('menu').innerHTML = pic('menu', 28, 26); press($('menu'), menu);
  const winner = k => k === 'twins' ? 'the twins' : k === 'sib' ? 'your big sibling' : KIDS[k].name, whose = k => KIDS[k].name + (k === 'twins' ? '’' : '’s');
  function show(note = '') { // whatever step the run is on
    playing = false; save(); if (news.length) return unlocked(note);
    const rules = (list, extra = () => '') => list.map(r => card(r, RULES[r].name, RULES[r].text, r, extra(r) + goes(r, run.rules))).join('') + (list.some(r => / wild/.test(RULES[r].text)) ? `<p class="wild">${WILD}</p>` : '');
    const keep = r => { const had = loopsIn(run.rules); run.step === 'first' ? run.first(r) : run.official(r); show(); const k = loopsIn(run.rules).find(x => !had.includes(x)); if (k) peepLoop(k); };
    if (run.step === 'first') { const three = run.bag === 'book'; full(`<div class="grow"></div>${title1(three ? 'Rule ' + (run.rules.length + 1) + ' of 3' : 'Your house, your rules')}<p style="text-align:center">${three ? 'You keep all three for the whole run.' : 'Pick a house rule. It’s yours for the whole run.'}</p>` + rules(run.choices) + '<div class="grow"></div>'); picks(keep, 'House rule'); }
    else if (run.step === 'street') { const end = run.house === STREET.length - 1; full(`<div class="grow"></div>${street()}${title1(end ? 'Home at last' : run.house ? 'Who’s next?' : 'Who’s first?')}${note || end ? `<p style="text-align:center">${note || 'Your big sibling has been waiting for you.'}</p>` : ''}` + run.choices.map(k => { const d = KIDS[k], had = run.rules.includes(d.rule), q = run.offer[k], fit = !had && run.rules.includes(partner(d.rule)); return `<button class="pick kid tap" data-skin="kid" data-v="${k}">${pic('face', 88, 93, k)}<div>${cr(d.name, 18, 'data-max="230" data-w="2.8"')}<span class="t">${d.text}</span></div>${end ? '' : `<div class="win">${pic('icon', 36, 38, had ? 'crown' : d.rule)}<span>${had ? '<b>Win a surprise rule.</b> You already have theirs.' : `<b>Win ${RULES[d.rule].name}.</b> ${RULES[d.rule].text}`}${fit ? `<b class="blue"> Makes the ${LOOPS[loopOf(d.rule)].name.replace('!', '')} loophole.</b>` : ''}</span></div>`}${q ? `<div class="win dare">${pic('icon', 36, 38, 'dare')}<span><b>Dare:</b> ${DARES[q[0]].text} <b>Win, and ${STAKES[q[1]]}.</b></span></div>` : ''}</button>`; }).join('') + bag(), end ? 'room' : 'day'); picks(k => { run.fight(k); match(); }, 'Game on!'); }
    else if (run.step === 'official') { const k = run.world.kid, more = run.extra === 'rules', second = !more && run.dared && run.stake === 'rules', missed = run.dare === 'wall' && !run.dared; full(`<div class="grow"></div><div style="display:grid;justify-items:center;margin-bottom:-14px">${pic('face', 104, 110, k + ':cry:1')}</div>${title1(second ? 'And one more' : 'You beat ' + winner(k) + '!')}<p style="text-align:center">${second ? 'Pick your second rule.' : more ? 'You won the dare! Keep two of these for the rest of the run.' : (missed ? 'You lost a wall, so there’s no extra prize. ' : '') + 'Keep one of these rules for the rest of the run.'}</p>` + rules(run.choices, r => run.world.today.includes(r) ? '<span class="from day">You had this one today</span>' : `<span class="from">${r === KIDS[k].rule ? whose(k) + ' rule' : 'A new idea'}</span>`) + '<div class="grow"></div>' + bag(), 'won'); picks(keep, 'Official'); }
    else if (run.step === 'give') { const k = run.world.kid, last = run.house === STREET.length - 1; full(`<div class="grow"></div><div style="display:grid;justify-items:center;margin-bottom:-14px">${pic('face', 104, 110, k + ':happy:1')}</div>${title1((k === 'twins' ? 'The twins' : k === 'sib' ? 'Your sibling' : KIDS[k].name) + ' beat you!')}<p style="text-align:center">You’re not out yet, but you have to give up one rule. Which one can you live without?</p>` + rules(run.choices) + '<div class="grow"></div>' + bag(), 'lost'); picks(r => { run.give(r); show('You taped your fort back together. ' + (last ? 'Lose again and the run is over.' : 'Lose once more and the run is over.')); }, 'Fine, take it'); }
    else if (run.step === 'spoils') { const more = run.extra === 'two', second = !more && run.dared && run.stake === 'two'; full(`<div class="grow"></div>${title1(second ? 'And one more' : more ? 'Take two things home' : 'Take one thing home')}<p style="text-align:center">${more ? 'You won the dare, so you get two.' : second ? 'Pick your second prize.' : run.walls < run.maxWalls ? 'Broken walls stay broken until you fix them.' : 'Your fort is as good as new.'}</p>` + run.choices.map(t => t === 'fix' ? card('fix', 'Fix the fort', (run.tier >= 4 ? 'Put back one wall.' : 'Put back up to two walls.') + ' You have ' + run.walls + ' of ' + run.maxWalls + '.', 'fix') : card(t, TROPHIES[t].name, TROPHIES[t].text, t)).join('') + '<div class="grow"></div>' + bag(), 'won'); picks(t => { run.take(t); show(); }, 'Mine!'); }
    else { const won = run.step === 'won', m = Math.floor(run.time / 60), k = run.world.kid; wipe(); full(`<div class="grow"></div>${pic('finale', Math.min(sheet.clientWidth, 480) - 32, Math.max(150, sheet.clientHeight * .3), (won ? 'won:' : 'lost:') + k)}${title1(won ? 'Boss of the street!' : 'The fort is gone', 30, won ? '#d6352a' : INK)}<div class="say" data-skin="card"><p style="text-align:center">${won ? 'You beat every kid on the street, even your big sibling.' + (run.tier < TIERS.length - 1 && meta.tier === run.tier + 1 ? ' ' + TIERS[meta.tier].name + ' is open!' : '') : KIDS[k].name + ' knocked down your fort at house ' + (run.house + 1) + ' of ' + N + '.'}</p><p style="text-align:center;font-weight:500">${m} ${m === 1 ? 'minute' : 'minutes'} of play. Longest chain: ${run.chain} toys.</p></div>${bag()}<div class="grow"></div>${goBtn('Play again', '', 'new')}`, won ? 'won' : 'lost'); picks(() => prepare()); }
  }
  P.PIC.finale = (c, W, h, a) => { const [how, k] = a.split(':'), won = how === 'won', q = h / 190, y = h - 14, toy = (t, s, x, yy, z, f) => { c.fillStyle = '#1d163333'; c.beginPath(); c.ellipse(x, yy + 9 * z, 14 * z, 4 * z, 0, 0, 7); c.fill(); T.show(c, t, s, '', x, yy, z, f); };
    if (won) { for (let i = 0; i < 4; i++) put(c, T.wall('me', 34, 0, i), W * .42 - 88 * q + i * 44 * q, y - 14 * q, 1.3 * q); put(c, T.flag('me', 8), W * .42 - 18 * q, y - 40 * q, 1.7 * q); toy('X', 'me', W * .42 + 58 * q, y - 62 * q, 1.5 * q); toy('S', 'me', W * .42 - 66 * q, y - 54 * q, 1.7 * q); toy('R', 'me', W * .07 + 4, y - 4 * q, 1.5 * q); c.drawImage(T.face('sib', 'cry', 3, '#ffffff'), W - 84 * q, y - 78 * q, 84 * q, 88 * q); }
    else { for (let i = 0; i < 4; i++) put(c, T.wall('me', 40, i === 1 ? 2 : 3, i), W * .16 + i * 42 * q, y - 8 * q, 1.4 * q); put(c, T.flag('me', 5), W * .12, y - 6 * q, 1.1 * q); toy('X', 'them', W * .3, y - 50 * q, 1.25 * q); toy('S', 'them', W * .5, y - 34 * q, 1.4 * q); toy('B', 'them', W * .1, y, 1.3 * q); c.drawImage(T.face(k, 'happy', 3, '#ffffff'), W - 128 * q, y - 122 * q, 128 * q, 135 * q); } };
  const fresh = () => { run = new G.Run(Date.now() & 0x7fffffff, { tier: pack.tier, bag: pack.bag, locked: G.lockedIn(meta) }); show(); };

  /* ---------- the toy chest, and packing a bag ---------- */
  function prize(id, z = 54) { // anything you can unlock, as a picture and a name
    const [k, a, b] = id.split('.'), box = (art, name, text, kind) => ({ art, name, text, kind });
    if (k === 'r') return box(pic('icon', z, z * 1.05, a), RULES[a].name, RULES[a].text, 'House rule'); if (k === 't') return box(pic('icon', z, z * 1.05, a), TROPHIES[a].name, TROPHIES[a].text, 'Trophy'); if (k === 'g') return box(pic('icon', z, z * 1.05, a), BAGS[a].name, BAGS[a].text, 'Bag');
    if (k === 's') return box(pic('toy', z, z * 1.1, a + ':' + b), STICKERS[a].all[b].name, STICKERS[a].all[b].text, UNITS[a].name + ' sticker'); if (k === 'b') return box(pic('tower', z, z * 1.15, a + ':'), BUILD[a].name, BUILD[a].text, 'Building'); return box(pic('face', z, z * 1.05, a), KIDS[a].name, KIDS[a].text, 'New on your street');
  }
  function unlocked(note) { // something came out of the chest
    const d = news.shift(); full(`<div class="grow"></div><div style="display:grid;justify-items:center">${pic('icon', 84, 88, 'chest')}</div>${title1('New in the toy chest')}<p style="text-align:center">You did it: ${lower(d.text)}.</p>` + d.gives.map(id => { const q = prize(id); return `<div class="pick" data-skin="note">${q.art}<div>${cr(q.name, 15, 'data-max="250"')}<span class="t">${q.text}</span><span class="from day">${q.kind}</span></div></div>`; }).join('') + `<div class="grow"></div>${goBtn('Nice!', '', 'ok')}`, 'won'); picks(() => show(note));
  }
  function chestScreen() {
    const n = meta.done.length; full(`<div class="head">${cr('Toy chest', 25, 'data-halo="#ffffff" data-halow="5" data-w="3"')}<b class="count" data-skin="tag">${n} of ${DEEDS.length}</b></div><p>Each goal adds something new to all your runs.</p><div class="deeds">` + [...DEEDS].sort((a, b) => meta.done.includes(a.id) - meta.done.includes(b.id)).map(d => { const ok = meta.done.includes(d.id), q = d.gives.map(id => prize(id, 40)); return `<button class="deed tap ${ok ? 'did' : ''}" data-skin="${ok ? 'on' : 'card'}" data-seed="1" data-d="${d.id}"><div class="arts">${q.map(x => x.art).join('')}</div><div><b>${d.text}</b><span>${q.map(x => x.name).join(', ')}</span></div>${ok ? pic('icon', 24, 25, 'tick') : ''}</button>`; }).join('') + `</div><div class="head">${cr('Loopholes', 22, 'data-halo="#ffffff" data-halow="5" data-w="3"')}<b class="count" data-skin="tag">${meta.loops.length} of ${Object.keys(LOOPS).length}</b></div><p>Some house rules go together. Have both in a run, and you get something extra.</p><div class="deeds">` + Object.entries(LOOPS).map(([k, l]) => { const ok = meta.loops.includes(k); return `<button class="deed tap" data-skin="card" data-seed="1" data-l="${k}"><div class="arts">${l.of.map(r => pic('icon', 40, 42, r)).join('')}</div><div><b>${ok ? l.name : 'Not found yet'}</b><span>${ok ? l.text : l.of.map(r => RULES[r].name).join(' and ')}</span></div>${ok ? pic('icon', 24, 25, 'tick') : ''}</button>`; }).join('') + `</div>${goBtn('Back', '', 'back')}`, 'room');
    inner.querySelectorAll('[data-l]').forEach(b => press(b, () => { const l = LOOPS[b.dataset.l]; if (meta.loops.includes(b.dataset.l)) return peepLoop(b.dataset.l); let i = 0; const next = () => { const r = l.of[i++]; popNext = i < 2 ? next : null; peep('icon', r, RULES[r].name, RULES[r].text, popNext ? 'Tap for the next one' : ''); }; next(); }));
    inner.querySelectorAll('[data-d]').forEach(b => press(b, () => { const d = DEEDS.find(x => x.id === b.dataset.d); let i = 0; const next = () => { const q = prize(d.gives[i++], 84); popNext = i < d.gives.length ? next : null; peep('', '', q.name, q.text, q.kind + (popNext ? '. Tap for the next one' : ''), 84, q.art); }; next(); })); picks(() => title());
  }
  function prepare() { // which bag, which street. Skipped until there is something to choose
    const shut = G.lockedIn(meta), bags = Object.keys(BAGS), can = id => id === 'school' || !shut.includes('g.' + id); if (!can(pack.bag)) pack.bag = 'school'; pack.tier = Math.min(pack.tier, meta.tier); if (!meta.tier && !bags.some(b => b !== 'school' && can(b))) return fresh();
    const deed = id => DEEDS.find(d => d.gives.includes('g.' + id)).text, T1 = TIERS[pack.tier], more = pack.tier ? '<br>Plus: ' + TIERS.slice(1, pack.tier).map(t => t.text).join(' ') : '';
    full(`<div class="grow"></div>${title1('Pack your bag')}<div class="chips">` + bags.map(b => `<button class="tap ${can(b) ? '' : 'off'}" data-skin="${b === pack.bag ? 'tabon' : 'tab'}" data-v="g.${b}" aria-label="${BAGS[b].name}">${pic('icon', 44, 46, can(b) ? b : 'lock')}</button>`).join('') + `</div><div class="say" data-skin="card" id="bagt"><b>${BAGS[pack.bag].name}</b><p style="font-weight:500">${BAGS[pack.bag].text}</p></div>${title1('Pick a street', 21)}<div class="chips six">` + TIERS.map((t, i) => `<button class="tap ${i <= meta.tier ? '' : 'off'}" data-skin="${i === pack.tier ? 'tabon' : 'tab'}" data-v="s.${i}" aria-label="${t.name}">${i <= meta.tier ? pic('tier', 42, 46, i) : pic('icon', 34, 36, 'lock')}</button>`).join('') + `</div><div class="say" data-skin="card" id="tiert"><b>${T1.name}</b><p style="font-weight:500">${T1.text}${pack.tier > 1 ? more : ''}</p></div><div class="grow"></div>${goBtn('Let’s go', '', 'go')}`);
    busy = 0; inner.classList.remove('swap'); picks((v, b) => { if (v === 'go') { saveMeta(); return fresh(); } const [k, a] = v.split('.'); if (k === 'g') { if (!can(a)) { wiggle(b); inner.querySelector('#bagt').querySelectorAll('b,p').forEach((x, i) => { x.textContent = i ? 'To unlock: ' + lower(deed(a)) + '.' : BAGS[a].name; }); return dress(inner); } pack.bag = a; } else { if (+a > meta.tier) { wiggle(b); inner.querySelector('#tiert').querySelectorAll('b,p').forEach((x, i) => { x.textContent = i ? 'To unlock: beat your big sibling on ' + (+a === 1 ? 'your street' : TIERS[a - 1].name) + '.' : TIERS[a].name; }); return dress(inner); } pack.tier = +a; } prepare(); });
  }
  function match() {
    w = run.world; kid = new G.Kid(w); playing = true; waiting = true; sel = -1; mode = 'toys'; fx = []; acc = 0; faces = {}; shown = ''; chainNext = 8; stop = slow = shake = 0; mood = ['happy', 0]; hintT = 0; w.events.length = 0; w.units.forEach(u => { u.born = 1; }); paintYard(); notes(); for (const s of ['me', 'them']) for (let i = 0; i < 4; i++) for (let d = 0; d < 4; d++) jobs.unshift(((s, i, d, W) => () => T.wall(s, W, d, i))(s, i, d, Math.round(92 / (w[s].max / WALL)))); for (const side of ['me', 'them']) for (const k of ORDER) { const st = stk(side, k); if (st) jobs.push(...T.ahead(k, side, st)); if (side === 'me') jobs.push(...T.ahead(k, 'me', w.deal[k].join('+')), ...T.ahead(k, 'me', [...w.deal[k]].reverse().join('+'))); } if (!working) working = setTimeout(work, 60); panel(); draw(1, 0); hide(); save(); if (w.phase === 'pick') birthday(); else if (!w.t) { shout('You vs ' + (w.kid === 'sib' ? 'sibling' : KIDS[w.kid].name) + '!'); if (w.dare) say('Dare: ' + DARES[w.dare].text, 6); }
  }
  function title() {
    playing = false; popped = false; $('pop').className = ''; save(); const old = load(); let sure = false;
    full(`<h1 class="sr">House Rules</h1><div class="grow"></div><div class="say" data-skin="card"><p style="text-align:center">Eight houses, eight forts. Beat every kid on the street, and make up the rules as you go.</p></div>` + (old ? goBtn('Keep playing', 'House ' + (old.house + 1) + ' of ' + N, 'old') : goBtn('Play', '', 'new')) + `<div class="duo">${old ? plainBtn('New run', 'new') : ''}<button class="plain tap" data-skin="plain" data-v="chest">${pic('icon', 30, 31, 'chest')}Toy chest ${meta.done.length}/${DEEDS.length}</button></div>`, 'title');
    picks((v, b) => { if (v === 'chest') return chestScreen(); if (v === 'old') { run = old; run.locked = G.lockedIn(meta); run.step === 'match' ? match() : show(); } else if (old && !sure) { sure = true; b.lastChild.data = 'End this run?'; wiggle(b); } else prepare(); });
  }
  function ended() {
    playing = false; shake = 5; const r = run, how = w.phase; if (how !== 'bed') { const s = how === 'won' ? 'them' : 'me'; bits(fortX[s], fortY[s] - 8, '#cd9a62', 60, 9); if (how === 'won') { mood = ['cry', clock + 5000]; if (!calm) for (let i = 0; i < 90; i++) fx.push({ k: 'bit', x: Math.random() * G.W, y: -20 - Math.random() * 160, vx: (Math.random() - .5) * .04, vy: .1, t: 0, d: 2200, col: [ME, '#3f8fe0', '#5fae3f', '#ff8fc0', '#ffffff'][i % 5], z: 6, a: i, va: .008 }); } }
    shout(how === 'won' ? (w.points ? 'Bedtime! You win!' : 'You did it!') : how === 'bed' ? 'Bedtime!' : 'Oh no!', how === 'won' ? ME : '#ffffff'); say(''); coach(); run.finish(); news.push(...G.earn(meta, run, w)); saveMeta(); save();
    setTimeout(() => { if (run === r && !playing) show(how === 'bed' ? 'Bedtime! You weren’t ahead, so there’s no prize.' + (r.tier >= 2 ? ' It cost you a wall, too.' : '') : ''); }, 1500);
  }

  w = new G.World(1); kid = new G.Kid(w); panel(); resize(); title();
  new ResizeObserver(resize).observe($('stage')); requestAnimationFrame(t => { last = t; frame(t); });
  if (document.fonts) document.fonts.ready.then(() => { $('hudc').v = ''; hud(); [...document.querySelectorAll('[data-skin]')].forEach(e => { e.skinned = ''; }); dress($('app')); });
  window.__hr = { get w() { return w; }, get run() { return run; }, get playing() { return playing; }, get held() { return held(); }, view: () => ({ sc, ox, oy }) }; // for tests
}
