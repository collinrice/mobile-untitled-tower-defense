// House Rules grey-box: input, drawing and run flow. All combat comes from sim.js.
{
  const H = window.HR, $ = id => document.getElementById(id);
  const { COLS, ROWS, MY_ROW, TOYS, RULES } = H;
  const cv = $('cv'), g = cv.getContext('2d'), sheet = $('sheet');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ME = '#ffce3a', THEM = '#ef5350', INK = '#1b2430';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- run state (plain data, saved after every change) ---------- */
  let S = null, phase = 'title', speed = 1;
  const KEY = 'house-rules-proto-1';
  const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch {} };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const theirs = () => H.parse(H.WAVES[S.wave][S.variant]);
  function newRun(charge) {
    S = { charge, wave: 0, variant: 0, hearts: H.HEARTS, rules: [], toys: (charge ? H.START_CHARGE : H.START).map(type => ({ type, r: -1, c: -1 })), offers: null, best: 0 };
    toBuild();
  }

  /* ---------- layout ---------- */
  let W = 0, Hh = 0, cw = 60, ch = 50, ox = 0, oy = 4, trayY = 0;
  function resize() {
    const b = $('stage').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1);
    W = b.width; Hh = b.height; cv.width = W * d; cv.height = Hh * d; g.setTransform(d, 0, 0, d, 0, 0);
    ch = Math.min(74, (Hh - 88) / ROWS); cw = Math.min((W - 24) / COLS, ch * 1.45);
    ox = (W - cw * COLS) / 2; trayY = oy + ch * ROWS + 54;
  }
  new ResizeObserver(() => { resize(); draw(0); }).observe($('stage')); // resizing clears the canvas, so redraw at once
  const X = c => ox + (c + .5) * cw, Y = r => oy + (r + .5) * ch;
  const cellAt = (x, y) => { const c = Math.floor((x - ox) / cw), r = Math.floor((y - oy) / ch); return c >= 0 && c < COLS && r >= 0 && r < ROWS ? { r, c } : null; };
  const inTray = () => S.toys.filter(t => t.r < 0);
  const trayX = (i, n) => { const gap = Math.min(58, (W - 40) / n); return W / 2 + (i - (n - 1) / 2) * gap; };

  /* ---------- drawing toys ---------- */
  function toy(c, type, side, x, y, s, o = {}) {
    const up = side === 'me' ? -1 : 1, col = side === 'me' ? ME : THEM, dark = side === 'me' ? '#c08d00' : '#a82c2b';
    c.save(); c.translate(x, y); c.scale(s * (o.sx || 1), s * (o.sy || 1));
    c.fillStyle = '#0b1a2d66'; c.beginPath(); c.ellipse(0, 15, 18, 6, 0, 0, 7); c.fill();
    c.fillStyle = o.flash ? '#fff' : col; const d = o.flash ? '#fff' : dark;
    if (type === 'B') {
      c.fillStyle = d; c.beginPath(); c.roundRect(-17, -10, 34, 27, 5); c.fill();
      c.fillStyle = o.flash ? '#fff' : col; c.beginPath(); c.roundRect(-17, -17, 34, 26, 5); c.fill();
      c.strokeStyle = d; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-11, -12, 22, 16, 3); c.stroke();
    } else if (type === 'P') {
      c.fillStyle = d; c.beginPath(); c.roundRect(-6, up < 0 ? -21 : 0, 12, 21, 3); c.fill();
      c.fillStyle = o.flash ? '#fff' : col; c.beginPath(); c.arc(0, 2, 13, 0, 7); c.fill();
      c.fillStyle = d; c.beginPath(); c.arc(0, 2, 5, 0, 7); c.fill();
    } else if (type === 'S') {
      c.rotate(o.spin || 0); c.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 10 : 18; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.fill(); c.fillStyle = d; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill();
    } else {
      c.scale(1.25, 1.25); c.beginPath(); c.arc(-11, -13, 6.5, 0, 7); c.arc(11, -13, 6.5, 0, 7); c.fill();
      c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
      c.fillStyle = d; c.beginPath(); c.ellipse(0, 5, 8, 6, 0, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(-6, -4, 2, 0, 7); c.arc(6, -4, 2, 0, 7); c.arc(0, 3, 2.4, 0, 7); c.fill();
    }
    c.restore();
  }
  function health(x, y, hp, max, s) {
    if (max > 8) { const w = 40 * s; g.fillStyle = '#0b1a2d'; g.fillRect(x - w / 2, y, w, 5); g.fillStyle = '#fff'; g.fillRect(x - w / 2, y, w * hp / max, 5); return; }
    const gap = Math.min(6.2 * s, 7); for (let i = 0; i < max; i++) { g.fillStyle = i < hp ? '#fff' : '#0b1a2d99'; g.beginPath(); g.arc(x + (i - (max - 1) / 2) * gap, y, 2.1 * Math.max(.9, s), 0, 7); g.fill(); }
  }

  /* ---------- playback ---------- */
  let sprites = new Map(), fx = [], queue = [], P = null, shake = 0, tally = {}, fortHit = 0;
  const wait = (ms, f) => queue.push({ ms, f });
  function startWave() {
    if (phase !== 'build' || !S.toys.some(t => t.r >= 0)) return;
    sel = drag = null; tally = {}; paintNotes();
    const o = H.simulate({ mine: S.toys.filter(t => t.r >= 0).map(({ type, r, c }) => ({ type, r, c })), theirs: theirs(), rules: S.rules, charge: S.charge });
    sprites = new Map(o.cast.map(t => [t.id, mk(t)]));
    P = { o, b: 0, s: 0, t: 300, hearts: S.hearts, chain: 0 }; phase = 'play'; paint();
    say('', S.charge ? 'Go go go.' : 'Hold the fort.');
  }
  const mk = t => ({ ...t, x: X(t.c), y: Y(t.r), pop: 0, flash: 0, lunge: 0, spin: 0 });
  function advance() {
    const { o } = P;
    if (P.b >= o.beats.length) { finish(); return; }
    const steps = o.beats[P.b];
    if (P.s >= steps.length) {
      if (P.chain >= 4) { shout('Chain ' + P.chain + '!'); S.best = Math.max(S.best, P.chain); }
      P.b++; P.s = 0; P.chain = 0; P.t += steps.length ? 30 : 60; return;
    }
    const step = steps[P.s++]; const moving = step[0].k === 'move';
    if (!moving && P.s > 1) P.chain = P.s - 1;
    step.forEach(play); P.t += moving ? 190 : Math.max(95, 230 - P.s * 14);
  }
  function play(e) {
    const s = sprites.get(e.id), dart = 70;
    if (e.k === 'move') { s.r = e.r; s.c = e.c; s.hop = 1; }
    else if (e.k === 'push') wait(dart, () => { s.r = e.r; s.c = e.c; s.pop = -.5; });
    else if (e.k === 'act') {
      s.lunge = 1; if (e.type === 'S') s.spin += 3;
      if (e.type === 'P') fx.push({ k: 'dart', x: s.x, y: s.y, tx: X(e.at[0][1]), ty: Y(e.at[0][0]), t: 0, d: 90, col: s.side === 'me' ? ME : THEM });
    }
    else if (e.k === 'rico') fx.push({ k: 'dart', x: X(e.from[1]), y: Y(e.from[0]), tx: X(e.to[1]), ty: Y(e.to[0]), t: 0, d: 90, col: '#fff' });
    else if (e.k === 'hit') wait(dart, () => { s.hp = e.hp; s.flash = 90; s.pop = -.35; shake = Math.max(shake, 1 + e.dmg); });
    else if (e.k === 'bonk') wait(dart, () => { shake = Math.max(shake, 4); });
    else if (e.k === 'break') wait(dart + 50, () => { s.alive = false; shake = Math.max(shake, 5); bits(X(e.c), Y(e.r), s.side === 'me' ? ME : THEM, s.type === 'X' ? 40 : 11); });
    else if (e.k === 'pop') fx.push({ k: 'ring', x: X(e.c), y: Y(e.r), t: 0, d: 260 });
    else if (e.k === 'fling') fx.push({ k: 'body', type: e.type, side: e.side, x: X(e.from[1]), y: Y(e.from[0]), tx: X(e.to[1]), ty: Y(e.to[0]), t: 0, d: 150 });
    else if (e.k === 'spawn') { const n = mk({ ...e, alive: true }); n.pop = 1; sprites.set(e.id, n); fx.push({ k: 'ring', x: n.x, y: n.y, t: 0, d: 220 }); }
    else if (e.k === 'leak') { s.r = ROWS + .1; wait(150, () => { s.alive = false; hurt(e.cost); }); }
    else if (e.k === 'rule') light(e.rule);
  }
  function hurt(n) { P.hearts = Math.max(0, P.hearts - n); fortHit = 300; shake = 9; bits(W / 2, Y(ROWS - .4), '#c1905c', 14); paintHearts(P.hearts); }
  function finish() {
    const { o } = P; phase = 'end';
    if (o.left.length) { say('Bedtime!', o.left.length === 1 ? 'One of their toys is still standing.' : o.left.length + ' of their toys are still standing.'); wait(500, () => hurt(o.late)); }
    else if (!o.lost) say('Clean sweep!', 'Nothing got through.');
    wait(o.left.length ? 1500 : 850, () => {
      S.hearts -= o.lost; P = null; fx = [];
      if (S.hearts <= 0) return over(false);
      if (S.wave === 7) return over(true);
      S.wave++; S.variant = Math.floor(Math.random() * H.WAVES[S.wave].length); S.offers = makeOffers(); toOffers();
    });
  }
  function bits(x, y, col, n) { if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .05 + Math.random() * .2; fx.push({ k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .1, t: 0, d: 380 + Math.random() * 250, col, s: 3 + Math.random() * 5 }); } }
  function shout(t) { const c = $('chain'); c.textContent = t; if (c.animate) c.animate([{ opacity: 0, transform: 'scale(.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(-4deg)', offset: .15 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .7 }, { opacity: 0, transform: 'scale(1) rotate(-4deg)' }], 800); }

  /* ---------- frame ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame); const real = Math.min(50, now - last); last = now; const dt = real * (phase === 'play' ? speed : 1);
    if (!W) return;
    if (P && phase === 'play') { P.t -= dt; let n = 0; while (P && phase === 'play' && P.t <= 0 && n++ < 4) advance(); }
    const due = queue.filter(q => (q.ms -= dt) <= 0); queue = queue.filter(q => q.ms > 0); due.forEach(q => q.f());
    shake *= Math.pow(.988, real); fortHit -= real; draw(dt);
  }
  function draw(dt) {
    g.clearRect(0, 0, W, Hh); g.save();
    if (!calm && shake > .3) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    const bw = cw * COLS, bh = ch * ROWS;
    g.fillStyle = '#23446b'; g.beginPath(); g.roundRect(ox - 6, oy - 4, bw + 12, bh + 8, 8); g.fill();
    for (let c = 0; c < COLS; c += 2) { g.fillStyle = '#ffffff0b'; g.fillRect(ox + c * cw, oy, cw, bh); }
    const build = phase === 'build' && S;
    for (let r = MY_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++) { g.strokeStyle = build ? '#ffce3a66' : '#ffffff14'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(ox + c * cw + 3, oy + r * ch + 3, cw - 6, ch - 6, 6); g.stroke(); }
    // cardboard fort
    const fy = oy + bh + 5; g.fillStyle = fortHit > 0 ? '#fff' : '#c1905c'; g.beginPath(); g.moveTo(ox - 6, fy + 15);
    for (let i = 0; i < 9; i++) { const w = (bw + 12) / 9, x = ox - 6 + i * w, h = i % 2 ? 6 : 0; g.lineTo(x, fy + h); g.lineTo(x + w, fy + h); }
    g.lineTo(ox + bw + 6, fy + 15); g.fill();

    const s = Math.min(cw / 48, ch / 47);
    if (build) {
      const f = drag || sel; if (f) reach(f, drag);
      theirs().forEach(t => { toy(g, t.type, 'them', X(t.c), Y(t.r) - 2, s); health(X(t.c), Y(t.r) + ch * .42, TOYS[t.type].hp, TOYS[t.type].hp, s); });
      const tray = inTray();
      S.toys.forEach(t => { if (drag && drag.t === t && drag.moved) return;
        const on = t.r >= 0, x = on ? X(t.c) : trayX(tray.indexOf(t), tray.length), y = on ? Y(t.r) - 2 : trayY;
        if (sel && sel.t === t) { g.fillStyle = '#ffffff33'; g.beginPath(); g.arc(x, y + 2, 24 * s, 0, 7); g.fill(); }
        toy(g, t.type, 'me', x, y, on ? s : Math.max(s, .95)); });
      S.toys.forEach(t => { if (t.r >= 0 && !(drag && drag.t === t && drag.moved)) health(X(t.c), Y(t.r) + ch * .42, TOYS[t.type].hp, TOYS[t.type].hp, s); });
      if (drag && drag.moved) toy(g, drag.t.type, 'me', drag.x, drag.y - 44, s * 1.25);
    } else if (phase !== 'title') {
      const k = 1 - Math.pow(.978, dt);
      [...sprites.values()].filter(p => p.alive).sort((a, b) => a.y - b.y).forEach(p => {
        p.x += (X(p.c) - p.x) * k; p.y += (Y(p.r) - p.y) * k; p.pop *= Math.pow(.988, dt); p.lunge *= Math.pow(.985, dt); p.flash -= dt; p.spin *= Math.pow(.992, dt);
        const up = p.side === 'me' ? -1 : 1, l = p.type === 'P' ? -p.lunge * 5 : p.type === 'S' ? 0 : p.lunge * 9;
        toy(g, p.type, p.side, p.x, p.y - 2 + up * l, s, { flash: p.flash > 0, sx: 1 - p.pop * .5, sy: 1 + p.pop * .7, spin: p.spin });
      });
      sprites.forEach(p => p.alive && health(p.x, p.y + ch * .42, p.hp, TOYS[p.type].hp, s));
    }
    fx = fx.filter(f => (f.t += dt) < f.d);
    fx.forEach(f => { const u = f.t / f.d;
      if (f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += .0009 * dt; g.globalAlpha = 1 - u; g.fillStyle = f.col; g.fillRect(f.x, f.y, f.s, f.s); g.globalAlpha = 1; }
      else if (f.k === 'ring') { g.globalAlpha = 1 - u; g.strokeStyle = '#fff'; g.lineWidth = 10 * (1 - u) + 1; g.beginPath(); g.arc(f.x, f.y, cw * (.3 + u * 1.1), 0, 7); g.stroke(); g.globalAlpha = 1; }
      else if (f.k === 'dart') { const x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u, a = Math.atan2(f.ty - f.y, f.tx - f.x); g.strokeStyle = f.col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * 14, y - Math.sin(a) * 14); g.stroke(); }
      else { g.save(); g.translate(f.x + (f.tx - f.x) * u, f.y + (f.ty - f.y) * u); g.rotate(u * 9); toy(g, f.type, f.side, 0, 0, s); g.restore(); }
    });
    g.restore();
  }
  function reach(f, dragging) {
    const t = f.t, p = dragging && drag.moved ? cellAt(drag.x, drag.y - 44) : t.r >= 0 ? t : null; if (!p) return;
    const mine = !f.foe; if (dragging && drag.moved && p.r < MY_ROW) return;
    const up = mine ? -1 : 1, cells = [];
    if (t.type === 'S') for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++) (r || c) && cells.push([p.r + r, p.c + c]);
    else for (let i = 1; i <= (t.type === 'P' ? TOYS.P.range : 1); i++) cells.push([p.r + up * i, p.c]);
    g.fillStyle = mine ? '#ffce3a40' : '#ef535055';
    cells.forEach(([r, c]) => { if (r >= 0 && r < ROWS && c >= 0 && c < COLS) { g.beginPath(); g.roundRect(ox + c * cw + 2, oy + r * ch + 2, cw - 4, ch - 4, 6); g.fill(); } });
    g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(ox + p.c * cw + 2, oy + p.r * ch + 2, cw - 4, ch - 4, 6); g.stroke();
  }

  /* ---------- input: drag, or tap a toy then tap a square ---------- */
  let drag = null, sel = null;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const describe = (type, foe) => say((foe ? 'Their ' : '') + TOYS[type].name + (foe && type === 'X' ? '' : ', ' + TOYS[type].hp + ' health'), TOYS[type].text);
  function place(t, r, c) { const o = S.toys.find(o => o !== t && o.r === r && o.c === c); if (o) { o.r = t.r; o.c = t.c; } t.r = r; t.c = c; save(); paint(); }
  cv.addEventListener('pointerdown', e => {
    if (phase !== 'build' || drag) return; const [x, y] = pt(e), at = cellAt(x, y), tray = inTray();
    let t = at && S.toys.find(t => t.r === at.r && t.c === at.c);
    if (!t && y > trayY - 34) { const near = tray.map((t, i) => [Math.abs(trayX(i, tray.length) - x), t]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 34) t = near[1]; }
    if (t && !(sel && !sel.foe && sel.t !== t && t.r >= 0 && sel.t.r < 0)) { try { cv.setPointerCapture(e.pointerId); } catch {} drag = { t, x, y, sx: x, sy: y, moved: false, id: e.pointerId }; describe(t.type); return; }
    if (at && sel && !sel.foe && at.r >= MY_ROW) { place(sel.t, at.r, at.c); sel = null; prompt(); return; }
    const foe = at && theirs().find(t => t.r === at.r && t.c === at.c);
    if (foe) { sel = { t: foe, foe: true }; describe(foe.type, true); } else { sel = null; prompt(); }
  });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; [drag.x, drag.y] = pt(e); if (Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 9) { drag.moved = true; sel = null; } });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
    if (!d.moved) { sel = sel && sel.t === d.t ? null : { t: d.t }; if (!sel) prompt(); return; }
    if (e.type === 'pointercancel') return;
    const at = cellAt(d.x, d.y - 44) || cellAt(d.x, d.y);
    if (at && at.r >= MY_ROW) place(d.t, at.r, at.c); else if (d.y > trayY - 40) { d.t.r = d.t.c = -1; save(); paint(); }
    prompt();
  };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  document.addEventListener('gesturestart', e => e.preventDefault());

  /* ---------- interface ---------- */
  const say = (h, t) => { $('info').replaceChildren(...(h ? [Object.assign(document.createElement('b'), { textContent: h })] : []), t || ''); };
  function prompt() { const n = inTray().length; say(n ? (S.wave ? 'New toy' + (n > 1 ? 's' : '') + ' to place' : 'Set up your toys') : 'Ready?', n ? 'Drag them onto the marked squares.' : 'Tap any toy to see what it does.'); }
  function paintHearts(n) { $('hearts').innerHTML = Array.from({ length: H.HEARTS }, (_, i) => `<i class="${i < n ? '' : 'off'}"></i>`).join(''); $('hearts').setAttribute('aria-label', n + ' of ' + H.HEARTS + ' hearts'); }
  function paintNotes() { $('notes').innerHTML = Array.from({ length: H.MAX_RULES }, (_, i) => { const k = S && S.rules[i]; return k ? `<button data-k="${k}">${RULES[k].name}</button>` : '<span></span>'; }).join(''); }
  $('notes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) say(RULES[b.dataset.k].name, RULES[b.dataset.k].text); });
  function light(k) { const b = $('notes').querySelector(`[data-k="${k}"]`); if (!b) return; tally[k] = (tally[k] || 0) + 1; let m = b.querySelector('em'); if (!m) b.append(m = document.createElement('em')); m.textContent = tally[k]; b.classList.remove('lit'); void b.offsetWidth; b.classList.add('lit'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('lit'), 240); }
  function paint() {
    $('wave').textContent = 'Wave ' + ((S ? S.wave : 0) + 1) + ' of 8'; paintHearts(S ? S.hearts : H.HEARTS);
    $('go').textContent = phase === 'play' ? speed + '× speed' : 'Go'; $('go').disabled = phase === 'build' && !S.toys.some(t => t.r >= 0);
  }
  const press = () => { if (phase === 'play') { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; paint(); } else startWave(); };
  // Act on finger-up: a click can be dropped if the phone hitches mid-tap. Click stays for keyboards.
  $('go').addEventListener('pointerup', e => { const b = $('go').getBoundingClientRect(); if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom && !$('go').disabled) press(); });
  $('go').addEventListener('click', e => { if (e.detail === 0) press(); });
  $('menu').onclick = () => { queue = []; P = null; fx = []; title(); };
  const hide = () => { sheet.className = ''; };
  function toBuild() { phase = 'build'; sel = drag = null; tally = {}; hide(); save(); paintNotes(); paint(); prompt(); }

  function makeOffers() {
    const open = Object.keys(RULES).filter(k => !S.rules.includes(k) && (!RULES[k].needs || S.rules.includes(RULES[k].needs)));
    return shuffle(open).slice(0, 3).map(k => ({ k, toy: pick(['B', 'P', 'S']) }));
  }
  const gain = types => types.forEach(type => S.toys.push({ type, r: -1, c: -1 }));
  function icons() { sheet.querySelectorAll('canvas').forEach(c => { c.width = 132; c.height = 114; const x = c.getContext('2d'); x.scale(3, 3); const l = c.dataset.t; [...l].forEach((t, i) => toy(x, t, 'me', 22 + (i - (l.length - 1) / 2) * 18, 19, l.length > 1 ? .55 : .85)); }); }
  const card = (h, t, toys, label, attr) => `<button class="pick" ${attr}><div><b>${h}</b><span>${t}</span></div>${toys ? `<i><canvas data-t="${toys}"></canvas>${label}</i>` : ''}</button>`;
  function toOffers() {
    phase = 'offer'; sprites = new Map([...theirs().map(t => ({ ...t, side: 'them' })), ...S.toys.filter(t => t.r >= 0).map(t => ({ ...t, side: 'me' }))].map((t, i) => [i, mk({ ...t, id: i, hp: TOYS[t.type].hp, alive: true })])); save(); paintNotes(); paint();
    sheet.innerHTML = `<div class="head"><h2>Pick a house rule</h2><button id="peek">See the board</button></div><p>It counts for both sides.</p>` +
      S.offers.map((o, i) => card(RULES[o.k].name, RULES[o.k].text, o.toy, TOYS[o.toy].name, `data-i="${i}"`)).join('') +
      card('No new rule', 'Take two toys instead.', 'BP', 'Both', 'data-i="-1"').replace('class="pick"', 'class="pick plain"');
    icons(); sheet.className = 'up'; sheet.scrollTop = 0;
    $('peek').onclick = () => { $('peek').textContent = sheet.classList.toggle('peek') ? 'Back to rules' : 'See the board'; };
    sheet.querySelectorAll('.pick').forEach(b => b.onclick = () => {
      const i = +b.dataset.i; if (i < 0) { gain(['B', 'P']); S.offers = null; return toBuild(); }
      const o = S.offers[i];
      if (S.rules.length < H.MAX_RULES) { S.rules.push(o.k); gain([o.toy]); S.offers = null; return toBuild(); }
      sheet.innerHTML = `<h2>Cross out an old rule</h2><p>Five is the limit. ${RULES[o.k].name} replaces it.</p>` + S.rules.map((k, i) => card(RULES[k].name, RULES[k].text, '', '', `data-i="${i}"`)).join('') + card('Go back', 'Pick something else.', '', '', 'data-i="-1"').replace('class="pick"', 'class="pick plain"');
      sheet.querySelectorAll('.pick').forEach(b => b.onclick = () => { const j = +b.dataset.i; if (j < 0) return toOffers();
        S.rules[j] = o.k; S.rules = S.rules.filter(k => !RULES[k].needs || S.rules.includes(RULES[k].needs)); gain([o.toy]); S.offers = null; toBuild(); });
    });
  }
  function modes(h) {
    return h + card('Hold the fort', 'Your toys stay where you put them.', 'B', 'Defend', 'data-m="0"') + card('Charge!', 'Your toys march up to meet theirs. You start with fewer.', 'S', 'Battle', 'data-m="1"');
  }
  function full(html) { sheet.innerHTML = html; icons(); sheet.className = 'up full'; sheet.scrollTop = 0; sheet.querySelectorAll('[data-m]').forEach(b => b.onclick = () => newRun(b.dataset.m === '1')); }
  function title() {
    const back = S; phase = 'title'; full(modes(`<h1>House Rules</h1><p>Protect your cardboard fort from your sibling's toys for 8 waves. After each one, pick a new rule. It counts for both sides.</p>`) + (back ? card('Keep playing', 'Wave ' + (back.wave + 1) + ', ' + back.hearts + ' hearts left.', '', '', 'id="back"') : ''));
    const b = $('back'); if (b) b.onclick = resume;
  }
  function resume() { if (S.offers) { hide(); toOffers(); } else toBuild(); }
  function over(won) {
    const s = S; phase = 'title'; const names = s.rules.map(k => RULES[k].name).join(', ') || 'none';
    full(modes(`<h1>${won ? 'Fort still standing!' : 'They got the fort'}</h1><p>${won ? 'All 8 waves, with ' + s.hearts + ' hearts left.' : 'You made it to wave ' + (s.wave + 1) + ' of 8.'}<br>Longest chain: ${s.best}. House rules: ${names}.</p>`)); S = null; save();
  }

  /* ---------- boot ---------- */
  const old = load();
  if (old && old.toys && H.WAVES[old.wave] && old.rules.every(k => RULES[k])) S = old;
  resize(); paintNotes(); paintHearts(S ? S.hearts : H.HEARTS); title(); requestAnimationFrame(t => { last = t; frame(t); });
  window.__hr = { get S() { return S; }, get phase() { return phase; }, get dbg() { return P && { b: P.b, n: P.o.beats.length, s: P.s, t: P.t }; }, get geo() { return { ox, oy, cw, ch, trayY, trayX, inTray }; } }; // for tests
}
