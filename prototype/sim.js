// House Rules, prototype 2: real-time battle on one long road.
// No drawing and no wall clock in here: the page and the bots run exactly the same World.
(function (root) {
  /* ---------- the road: a rounded snake, sampled every 2 units ---------- */
  const W = 360, H = 476, HALF = 19, STEP = 2;
  const BEND = [[56, 18], [56, 96], [304, 96], [304, 230], [56, 230], [56, 364], [304, 364], [304, 452]];
  const road = (() => {
    const raw = [], R = 40;
    BEND.forEach((p, i) => {
      if (!i || i === BEND.length - 1) return raw.push(p);
      const a = BEND[i - 1], b = BEND[i + 1], toward = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / d * R, p[1] + (q[1] - p[1]) / d * R]; };
      const s = toward(a), e = toward(b);
      for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; raw.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
    });
    const out = [raw[0]]; let need = STEP;
    for (let i = 1; i < raw.length; i++) { let [x, y] = raw[i - 1]; const [bx, by] = raw[i]; let d = Math.hypot(bx - x, by - y);
      while (d >= need) { x += (bx - x) / d * need; y += (by - y) / d * need; out.push([x, y]); d = Math.hypot(bx - x, by - y); need = STEP; } need -= d; }
    return out;
  })();
  const LEN = (road.length - 1) * STEP;
  function pos(s, l = 0) {
    const f = Math.max(0, Math.min(road.length - 1.001, s / STEP)), i = Math.floor(f), a = road[i], b = road[i + 1], t = f - i;
    const dx = (b[0] - a[0]) / STEP, dy = (b[1] - a[1]) / STEP;
    return { x: a[0] + (b[0] - a[0]) * t - dy * l, y: a[1] + (b[1] - a[1]) * t + dx * l, dx, dy };
  }
  function nearestS(x, y) { let best = 0, bd = 1e9; road.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = i; } }); return { s: best * STEP, d: Math.sqrt(bd) }; }

  /* ---------- pieces ---------- */
  const PLOTS = [[128, 163], [232, 163], [128, 297], [232, 297], [128, 428], [232, 428]];
  const UNITS = {
    S: { name: 'Soldier', hp: 7, dmg: 2, rate: .8, reach: 6, see: 62, speed: 40, r: 8, cost: 1 },
    R: { name: 'Robot', hp: 26, dmg: 4, rate: 1.2, reach: 6, see: 62, speed: 27, r: 13, cost: 2 },
    P: { name: 'Popper', hp: 5, dmg: 2, rate: 1.1, reach: 78, see: 92, speed: 36, r: 8, cost: 1, dart: true },
    X: { name: 'Big Bear', hp: 210, dmg: 9, rate: 1.1, reach: 8, see: 70, speed: 20, r: 23, cost: 5 },
  };
  const SQUADS = [{ type: 'S', n: 3, cost: 3 }, { type: 'R', n: 1, cost: 3 }, { type: 'P', n: 2, cost: 3 }];
  const BUILD = {
    box:   { name: 'Toy box', cost: 5, text: '5 Soldiers and 5 spares.', ups: ['robots', 'poppers'] },
    tower: { name: 'Dart tower', cost: 6, text: 'Shoots the nearest toy.', ups: ['lob', 'long'] },
    pig:   { name: 'Piggy bank', cost: 5, text: 'Pays 2 after each wave.', ups: ['saver', 'collector'] },
  };
  const UPS = {
    robots:    { name: 'Robots', cost: 5, text: '3 Robots and 2 spares.' },
    poppers:   { name: 'Poppers', cost: 5, text: '5 Poppers and 5 spares.' },
    lob:       { name: 'Catapult', cost: 6, text: 'Slow, but hits a crowd.' },
    long:      { name: 'Long shot', cost: 6, text: 'Far, and goes through toys.' },
    saver:     { name: 'Saver', cost: 4, text: '+1 per 4 coins you save.' },
    collector: { name: 'Collector', cost: 4, text: '+1 per 6 toys you break.' },
  };
  const BOX = { '': ['S', 5], robots: ['R', 3], poppers: ['P', 5] };
  const GUN = { '': { range: 98, rate: 1.05, dmg: 2 }, lob: { range: 112, rate: 2.3, dmg: 3, blast: 28 }, long: { range: 175, rate: 2.1, dmg: 4 } };

  const RULES = {
    boom:    { name: 'Big boom', text: 'Broken toys explode and hurt everyone nearby.' },
    fling:   { name: 'Return to sender', text: 'Broken toys fly back toward home and bowl over anyone in the way.' },
    again:   { name: 'Do-over', text: 'The first time a toy breaks, it starts again from its own fort.' },
    keepers: { name: 'Finders keepers', text: 'Break a toy by hand and it joins your side. Towers don’t count.' },
    rico:    { name: 'Bouncy darts', text: 'Every dart bounces on to the nearest other toy. Any toy.' },
    shove:   { name: 'Shovesies', text: 'Every hit knocks a toy back down the road.' },
    avenge:  { name: 'Avenge me', text: 'When a toy breaks, friends nearby go wild for a few seconds.' },
    grow:    { name: 'Winner grows', text: 'A toy that breaks another heals and gets bigger. And bigger.' },
    double:  { name: 'Double trouble', text: 'Every toy shows up as two, with half the health each.' },
    secret:  { name: 'Secret inside', text: 'Break a Robot and two Soldiers climb out.' },
    change:  { name: 'Loose change', text: 'Break 5 toys, get a coin. When they break 5, they get a Robot.' },
  };
  const BEDTIME = 85;
  const PICK_AFTER = [0, 1, 3, 5, 7];      // a new rule after these waves

  // "S5 P2 / R1" : five Soldiers and two Poppers, a breather, then a Robot.
  const WAVES = ['S5', 'S5 / S4', 'S4 P3 / S4', 'R2 / S6 P2', 'S8 / S8 / S4', 'R2 P4 / R2 P3', 'S10 P4 / R3 S5', 'R3 S6 / P7 / R3 S4', 'S14 P5 / R5 / S12 P5', 'R4 S8 / X1 P6 / S12 R3 / X1 S6'];
  const TUNE = { base: .9, grow: .28 };       // wave size curve, found with balance.js
  const parse = w => WAVES[w].split(' / ').map(g => g.split(' ').map(x => [x[0], x[0] === 'X' ? +x.slice(1) : Math.round(+x.slice(1) * (TUNE.base + TUNE.grow * w))]));
  const preview = w => { const n = {}; parse(w).flat().forEach(([t, k]) => n[t] = (n[t] || 0) + k); return n; };

  class World {
    constructor(seed = 1) {
      Object.assign(this, { seed, rnd: seed >>> 0 || 1, wave: 0, coins: 12, hearts: 10, rules: [], plots: PLOTS.map(() => ({ kind: '', up: '' })), flag: Math.round(LEN * .54), phase: 'plan', offers: null, broken: 0, bestChain: 0, spent: { box: 0, tower: 0, pig: 0, squad: 0 } });
      this.reset(); this.muster();
    }
    static load(d) { const w = new World(d.seed); Object.assign(w, d); w.reset(); w.muster(); return w; }
    save() { const { seed, rnd, wave, coins, hearts, rules, plots, flag, phase, offers, broken, bestChain, spent, bill } = this; return JSON.parse(JSON.stringify({ seed, rnd, wave, coins, hearts, rules, plots: plots.map(({ kind, up }) => ({ kind, up })), flag, phase, offers, broken, bestChain, spent, bill })); }
    reset() { this.units = []; this.flung = []; this.lobs = []; this.tasks = []; this.queue = []; this.events = []; this.t = 0; this.uid = 0; this.tally = { me: 0, them: 0 }; this.chain = 0; this.chainT = 0; }
    rand() { let t = (this.rnd += 0x6D2B79F5); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    has(r) { return this.rules.includes(r); }
    on(r) { return this.t < BEDTIME && this.has(r); }   // rules sleep after bedtime, so no combo can run forever
    ev(k, o) { this.events.push({ k, ...o }); }
    after(sec, f) { this.tasks.push({ at: this.t + sec, f }); }

    /* ----- spending: allowed any time ----- */
    build(i, kind) { const p = this.plots[i], c = BUILD[kind].cost; if (p.kind || this.coins < c) return false; this.coins -= c; this.spent[kind] += c; Object.assign(p, { kind, up: '', cd: 0 }); this.fill(i); this.ev('built', { i }); return true; }
    upgrade(i, up) { const p = this.plots[i], c = UPS[up].cost; if (p.up || !p.kind || !BUILD[p.kind].ups.includes(up) || this.coins < c) return false; this.coins -= c; this.spent[p.kind] += c; p.up = up; p.cd = 0; if (p.kind === 'box') { this.units = this.units.filter(u => u.box !== i); this.fill(i); } this.ev('built', { i }); return true; }
    worth(i) { const p = this.plots[i]; return p.kind ? Math.ceil((BUILD[p.kind].cost + (p.up ? UPS[p.up].cost : 0)) / 2) : 0; }
    sell(i) { this.coins += this.worth(i); this.units = this.units.filter(u => u.box !== i); this.plots[i] = { kind: '', up: '' }; }
    squad(i) { const q = SQUADS[i]; if (this.coins < q.cost) return false; this.coins -= q.cost; this.spent.squad += q.cost; for (let k = 0; k < q.n; k++) this.spawn('me', q.type, LEN - 6 - k * 9); return true; }

    /* ----- toys ----- */
    spawn(side, type, s, o = {}) {
      const d = UNITS[type], two = this.has('double') && !o.derived;
      let u;
      for (let k = 0; k < (two ? 2 : 1); k++) {
        const max = two || o.half ? Math.ceil(d.hp / 2) : d.hp;
        u = { id: ++this.uid, side, type, s: s + k * 5, l: (this.rand() - .5) * 2 * (HALF - d.r * .6), hp: max, max, dmg: d.dmg, size: two || o.half ? .86 : 1, cd: this.rand() * .4, alive: true, wild: 0, slot: this.rand(), age: 0, ...o };
        u.l = Math.max(-HALF, Math.min(HALF, u.l)); u.ps = u.s; u.pl = u.l; u.hop = this.rand() * 6; this.units.push(u); this.ev('spawn', { u });
      }
      return u;
    }
    cap(i) { const p = this.plots[i]; return BOX[p.up] ? BOX[p.up][1] * (this.has('double') ? 2 : 1) : 0; }
    fill(i) { const p = this.plots[i]; if (p.kind !== 'box') return; const s = nearestS(...PLOTS[i]).s; let g = 0; while (this.units.filter(u => u.alive && u.box === i).length < this.cap(i) && g++ < 9) this.spawn('me', BOX[p.up][0], this.phase === 'plan' ? this.flag + (this.rand() - .5) * 40 : s, { box: i }); p.cd = 0; }
    muster() { this.units = this.units.filter(u => u.side === 'me' && u.alive && u.box === undefined && u.paid === undefined); this.plots.forEach((_, i) => this.fill(i)); }

    start() {
      if (this.phase !== 'plan') return; this.phase = 'fight'; this.t = 0; this.tasks = []; this.tally = { me: 0, them: 0 }; this.leak = 0; this.waveBroken = 0; this.queue = []; this.plots.forEach(p => { p.cd = 0; p.spare = p.up === 'robots' ? 2 : 5; });
      let at = .3; parse(this.wave).forEach(group => { const all = group.flatMap(([t, n]) => Array(n).fill(t)); const big = all.filter(t => t === 'X' || t === 'R'), mid = all.filter(t => t === 'S'), back = all.filter(t => t === 'P');
        [...big, ...mid, ...back].forEach(type => { this.queue.push({ at, type }); at += type === 'S' ? .42 : .8; }); at += 6.5; });
    }

    /* ----- one step of time ----- */
    tick(dt) {
      this.units.forEach(u => { u.ps = u.s; u.pl = u.l; });
      if (this.phase !== 'plan' && this.phase !== 'fight') return;
      if (this.phase === 'fight' && this.t < BEDTIME && this.t + dt >= BEDTIME) this.ev('bedtime');
      this.t += dt; if ((this.chainT -= dt) < 0) this.chain = 0;
      const due = this.tasks.filter(t => t.at <= this.t); this.tasks = this.tasks.filter(t => t.at > this.t); due.forEach(t => t.f());
      if (this.phase === 'fight') {
        while (this.queue.length && this.queue[0].at <= this.t) this.spawn('them', this.queue.shift().type, 2);
        this.plots.forEach((p, i) => { if (p.kind === 'box') { if (this.units.filter(u => u.alive && u.box === i).length < this.cap(i)) { if (p.spare > 0) p.cd = (p.cd || 0) + dt; if (p.cd > 4) { p.cd = 0; p.spare--; this.spawn('me', BOX[p.up][0], nearestS(...PLOTS[i]).s, { box: i }); } } else p.cd = 0; } });
        this.shoot(dt);
      }
      this.move(dt); this.fly(dt);
      this.units = this.units.filter(u => u.alive);
      if (this.phase === 'fight') {
        if (this.hearts <= 0) { this.phase = 'lost'; return; }
        if (!this.queue.length && !this.tasks.length && !this.lobs.length && !this.flung.length && !this.units.some(u => u.side === 'them')) this.endWave();
      }
    }
    foes(side) { return this.units.filter(u => u.alive && u.side !== side); }
    move(dt) {
      const us = this.units, mine = us.filter(u => u.side === 'me').sort((a, b) => a.slot - b.slot);
      mine.forEach((u, i) => { u.post = this.flag + ((i % 11) - Math.min(5, (mine.length - 1) / 2)) * 13 + (UNITS[u.type].dart ? 26 : 0); });
      const ready = [];
      for (const u of us) {
        if (!u.alive) continue; const d = UNITS[u.type], dir = u.side === 'me' ? -1 : 1, fast = u.wild > 0 ? 1.5 : 1;
        u.age += dt; u.cd -= dt * (u.wild > 0 ? 2 : 1); u.wild -= dt; u.go = 0;
        let foe = null, fd = 1e9;
        for (const o of us) if (o.alive && o.side !== u.side) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < fd) { fd = q; foe = o; } }
        const reach = foe ? d.reach + d.r * u.size + UNITS[foe.type].r * foe.size : 0;
        if (foe && fd <= reach) { if (u.cd <= 0) { u.cd = d.rate; ready.push([u, foe]); } }
        else if (foe && fd < d.see + UNITS[foe.type].r) { const v = d.speed * fast * dt; u.s += (foe.s - u.s) / fd * v; u.l += (foe.l - u.l) / fd * v; u.go = 1; }
        else if (u.side === 'them') { u.s += dir * d.speed * fast * dt; u.go = 1; }
        else { const gap = u.post - u.s; if (Math.abs(gap) > 3) { u.s += Math.sign(gap) * Math.min(Math.abs(gap), d.speed * 1.5 * dt); u.go = 1; } }
      }
      ready.forEach(([u, o]) => { u.lunge = 1; this.ev(UNITS[u.type].dart ? 'dart' : 'swing', { u, o, side: u.side }); this.hurt(o, u.dmg, { side: u.side, u, dart: UNITS[u.type].dart }); });
      // elbow room
      for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) { const a = us[i], b = us[j]; const ds = b.s - a.s; if (ds > 40 || ds < -40) continue;
        const dl = b.l - a.l, need = (UNITS[a.type].r * a.size + UNITS[b.type].r * b.size) * .92, q = Math.hypot(ds, dl) || .01; if (q >= need) continue;
        const wa = UNITS[a.type].r ** 2, wb = UNITS[b.type].r ** 2, k = (need - q) * .35 / q, ka = k * wb / (wa + wb), kb = k * wa / (wa + wb); a.s -= ds * ka; a.l -= dl * ka; b.s += ds * kb; b.l += dl * kb; }
      for (const u of us) { u.l = Math.max(-HALF, Math.min(HALF, u.l)); u.s = Math.max(1, u.s);
        if (u.side === 'me') u.s = Math.min(LEN - 4, u.s);
        else if (u.s >= LEN - 2 && u.alive) { u.alive = false; const c = UNITS[u.type].cost; this.hearts -= c; this.leak += c; this.ev('leak', { u, c }); } }
    }
    shoot(dt) {
      this.plots.forEach((p, i) => {
        if (p.kind !== 'tower' || (p.cd = (p.cd || 0) - dt) > 0) return; const gun = GUN[p.up], [x, y] = PLOTS[i];
        const seen = this.foes('me').map(u => { const q = pos(u.s, u.l); return { u, q, d: Math.hypot(q.x - x, q.y - y) }; }).filter(o => o.d <= gun.range + UNITS[o.u.type].r); if (!seen.length) return;
        p.cd = gun.rate;
        if (p.up === 'lob') { // aim where the crowd is thickest
          const best = seen.map(o => [seen.filter(k => Math.hypot(k.q.x - o.q.x, k.q.y - o.q.y) < gun.blast).length, o]).sort((a, b) => b[0] - a[0] || b[1].u.s - a[1].u.s)[0][1];
          const fly = .5, still = best.u.go ? UNITS[best.u.type].speed * fly : 0; this.lobs.push({ x, y, to: pos(best.u.s + still, best.u.l), t: 0, d: fly, gun }); this.ev('lob', { i }); return;
        }
        const o = seen.sort((a, b) => b.u.s - a.u.s)[0]; const src = { side: 'me', dart: true, tower: i };
        if (p.up === 'long') { const dx = (o.q.x - x) / o.d, dy = (o.q.y - y) / o.d; this.ev('beam', { i, x2: x + dx * gun.range, y2: y + dy * gun.range });
          seen.filter(k => { const a = (k.q.x - x) * dx + (k.q.y - y) * dy, b = Math.abs((k.q.x - x) * dy - (k.q.y - y) * dx); return a > 0 && b < 7 + UNITS[k.u.type].r; }).forEach((k, n) => this.hurt(k.u, gun.dmg, { ...src, dart: !n })); }
        else { this.ev('dart', { i, o: o.u, side: 'me' }); this.hurt(o.u, gun.dmg, src); }
      });
    }
    fly(dt) {
      this.lobs = this.lobs.filter(b => { if ((b.t += dt) < b.d) return true; this.ev('blast', { x: b.to.x, y: b.to.y, r: b.gun.blast });
        this.foes('me').forEach(u => { const q = pos(u.s, u.l); if (Math.hypot(q.x - b.to.x, q.y - b.to.y) < b.gun.blast + UNITS[u.type].r * .5) this.hurt(u, b.gun.dmg, { side: 'me' }); }); return false; });
      this.flung = this.flung.filter(f => { const v = 380 * dt; f.s += f.dir * v; f.left -= v;
        this.units.forEach(u => { if (u.alive && !f.hit.has(u.id) && Math.abs(u.s - f.s) < 13 && Math.abs(u.l - f.l) < 15) { f.hit.add(u.id); this.knock(u, f.dir * 14); this.hurt(u, 2, { side: f.by }); this.ev('bowl', { u }); } });
        return f.left > 0 && f.s > 4 && f.s < LEN - 4; });
    }
    knock(u, ds) { u.s += ds / (UNITS[u.type].r / 8); }
    hurt(u, dmg, src) {
      if (!u.alive) return; const plink = src.dart && u.type === 'R'; if (plink) dmg /= 2; u.hp -= dmg; this.ev('hit', { u, dmg, plink });
      if (src.dart && !src.bounced && this.on('rico')) { let b = null, bd = 64; for (const o of this.units) if (o.alive && o !== u && o !== src.u) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < bd) { bd = q; b = o; } }
        if (b) this.after(.09, () => { if (b.alive) { this.ev('rule', { r: 'rico' }); this.ev('bounce', { a: u, o: b }); this.hurt(b, UNITS[src.u ? src.u.type : 'P'].dmg, { ...src, bounced: true }); } }); }
      if (this.on('shove')) { this.ev('rule', { r: 'shove', quiet: true }); this.knock(u, (u.side === 'me' ? 1 : -1) * 7); }
      if (u.hp <= 0) this.smash(u, src);
    }
    smash(u, src) {
      u.alive = false; this.chain++; this.chainT = .9; this.bestChain = Math.max(this.bestChain, this.chain); this.ev('break', { u, chain: this.chain });
      const { s, l, side, type } = u, other = side === 'me' ? 'them' : 'me', dir = side === 'me' ? 1 : -1, small = { derived: true };
      if (side === 'them') { this.broken++; this.waveBroken++; }
      if (this.on('change')) { this.tally[other]++; if (this.tally[other] % 5 === 0) { this.ev('rule', { r: 'change' }); if (other === 'me') { this.coins++; this.ev('coin', { s, l }); } else this.spawn('them', 'R', 2, { derived: true }); } }
      if (this.on('grow') && src.u && src.u.alive && (src.u.grown || 0) < 6) { const k = src.u; k.grown = (k.grown || 0) + 1; k.max += 3; k.hp = Math.min(k.max, k.hp + 6); k.dmg += .5; k.size += .09; this.ev('rule', { r: 'grow' }); this.ev('grow', { u: k }); }
      if (this.on('avenge')) { let n = 0; this.units.forEach(o => { if (o.alive && o.side === side && Math.abs(o.s - s) < 60) { o.wild = 3; n++; } }); if (n) this.ev('rule', { r: 'avenge' }); }
      if (this.on('fling')) { this.ev('rule', { r: 'fling' }); this.flung.push({ s, l, dir, side, type, by: other, left: 150, hit: new Set([u.id]), size: u.size }); }
      if (this.on('boom')) this.after(.14, () => { this.ev('rule', { r: 'boom' }); this.ev('boom', { s, l }); this.units.forEach(o => { if (o.alive && Math.hypot(o.s - s, o.l - l) < 34 + UNITS[o.type].r * .5) this.hurt(o, 2, { side: other }); }); });
      if (this.on('secret') && type === 'R') this.after(.2, () => { this.ev('rule', { r: 'secret' }); for (const k of [-1, 1]) this.spawn(side, 'S', s + k * 6, { ...small, l: k * 8 }); });
      if (this.on('keepers') && src.u && !u.turned && type !== 'X') { this.after(.4, () => { this.ev('rule', { r: 'keepers' }); this.spawn(other, type, s, { ...small, half: true, l, turned: true }); }); }
      else if (this.on('again') && !u.redo && !u.derived) this.after(.8, () => { this.ev('rule', { r: 'again' }); this.spawn(side, type, side === 'me' ? LEN - 6 : 4, { ...small, redo: true, box: u.box, max: u.max, hp: u.max, size: u.size }); });
    }
    endWave() {
      const alive = this.units.filter(u => u.side === 'me'), n = alive.length, two = this.has('double') ? 2 : 1;
      const pigs = this.plots.filter(p => p.kind === 'pig'), bill = { Allowance: 5, Survivors: Math.min(8, Math.floor(n / two)), Piggies: 0 };
      pigs.forEach(p => { bill.Piggies += 2; if (p.up === 'saver') bill.Piggies += Math.min(4, Math.floor(this.coins / 4)); if (p.up === 'collector') bill.Piggies += Math.floor(this.waveBroken / 6); });
      this.coins += bill.Allowance + bill.Survivors + bill.Piggies; this.bill = bill; this.ev('paid', { bill, who: alive });
      alive.forEach(u => { u.paid = true; });
      if (this.wave === WAVES.length - 1) { this.phase = 'won'; return; }
      const pick = PICK_AFTER.includes(this.wave); this.wave++; this.phase = 'plan'; this.flung = []; this.tasks = []; this.muster();
      if (pick) { const open = Object.keys(RULES).filter(k => !this.has(k)); this.offers = []; while (this.offers.length < 3) this.offers.push(open.splice(Math.floor(this.rand() * open.length), 1)[0]); }
    }
    choose(r) { if (!this.offers) return; if (r) this.rules.push(r); else this.coins += 5; this.offers = null; if (r === 'double') { this.units = []; } this.muster(); }
  }

  const api = { TUNE, BEDTIME, W, H, HALF, LEN, road, pos, nearestS, PLOTS, UNITS, SQUADS, BUILD, UPS, GUN, RULES, WAVES, PICK_AFTER, preview, World };
  if (typeof module !== 'undefined') module.exports = api; else root.HR = api;
})(typeof window !== 'undefined' ? window : globalThis);
