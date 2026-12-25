// House Rules, prototype 3: fort against fort on one road.
// Both sides spend, build and grow up through exactly the same commands. No drawing in here.
(function (root) {
  /* ---------- the road: a rounded snake, the same from either end ---------- */
  const W = 360, H = 470, HALF = 19, STEP = 2;
  const BEND = [[56, 18], [56, 102], [304, 102], [304, 235], [56, 235], [56, 368], [304, 368], [304, 452]];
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

  /* ---------- pieces ---------- */
  const SLOTS = { me: [[244, 424], [184, 424]], them: [[116, 46], [176, 46]] };
  const MARCH = 40; // everyone marches at one pace, so the order you send is the order that arrives
  const UNITS = {
    S: { name: 'Soldier', cost: 4, make: .6, age: 0, hp: 8, dmg: 2, rate: .8, reach: 6, see: 60, r: 8, text: 'Cheap. Swarms Robots and Bears.' },
    P: { name: 'Popper', cost: 7, make: .9, age: 0, hp: 5, dmg: 2, rate: 1.1, reach: 72, see: 82, r: 8, dart: true, text: 'Shoots. Beats Soldiers.' },
    R: { name: 'Robot', cost: 16, make: 1.5, age: 1, hp: 28, dmg: 4, rate: 1.4, reach: 6, see: 60, r: 13, text: 'Shrugs off darts.' },
    B: { name: 'Boom car', cost: 13, make: 1.2, age: 2, hp: 14, dmg: 8, rate: 1, reach: 8, see: 60, r: 10, speed: 82, text: 'Blows up a crowd. Wasted on Bears.' },
    X: { name: 'Big Bear', cost: 45, make: 3.5, age: 3, hp: 78, dmg: 9, rate: 1.25, reach: 8, see: 66, r: 22, text: 'Flattens forts. Crowds bring it down.' },
  };
  const ORDER = ['S', 'P', 'R', 'B', 'X'];
  const AGES = [5, 6, 7, 8], BDAY = [35, 65, 100];
  const PIG = [18, 30, 45], PIG_PAY = .5, DRIP = 1.7, BOUNTY = .3, WALL = 40, WALLS = 3, FORT = WALL * WALLS, PITY = 30, QUEUE = 6, START = 24;
  const TOWER = { cost: 18, name: 'Dart tower', text: 'Shoots the toy closest to your fort.' };
  const UPS = { lob: { name: 'Catapult', cost: 18, text: 'Slow, but hits a crowd.' }, long: { name: 'Long shot', cost: 18, text: 'Far, and goes through toys.' } };
  const GUN = { '': { range: 100, rate: 1.05, dmg: 2 }, lob: { range: 112, rate: 2.3, dmg: 3, blast: 28 }, long: { range: 165, rate: 2.1, dmg: 4 } };
  const SUGAR = 210, BEDTIME = 420; // sugar rush: more pocket money, double fort damage. At bedtime more walls wins; if level, towers sleep, pocket money stops and the next wall wins

  const RULES = {
    boom:    { name: 'Big boom', text: 'Broken toys explode and hurt everyone nearby.' },
    fling:   { name: 'Return to sender', text: 'Broken toys fly back toward home and bowl over anyone in the way.' },
    again:   { name: 'Do-over', text: 'The first time a toy breaks, it starts again from its own fort.' },
    keepers: { name: 'Finders keepers', text: 'Break a toy by hand and it joins your side. Towers don’t count.' },
    rico:    { name: 'Bouncy darts', text: 'Every dart bounces on to the nearest other toy. Any toy.' },
    shove:   { name: 'Shovesies', text: 'Every hit knocks a toy back down the road.' },
    avenge:  { name: 'Avenge me', text: 'When a toy breaks, friends nearby go wild for a few seconds.' },
    grow:    { name: 'Winner grows', text: 'A toy that breaks another heals and gets bigger. And bigger.' },
    double:  { name: 'Double trouble', text: 'Every new toy shows up as two, with half the health each.' },
    secret:  { name: 'Secret inside', text: 'Break a Robot or a Bear and Soldiers climb out.' },
    fifth:   { name: 'Five for one', text: 'Every fifth toy you break sends you a free Robot.' },
    entry:   { name: 'Big entrance', text: 'The first hit a toy ever lands is huge, and sends its target flying.' },
    parts:   { name: 'Spare parts', text: 'Broken toys leave a part behind. The first toy to reach it is fully fixed.' },
    fuse:    { name: 'Hot potato', text: 'Toys that stay out too long blow up. Wherever they are.' },
  };

  const other = s => s === 'me' ? 'them' : 'me';
  const purse = () => ({ coins: START, pig: 0, age: 0, fort: FORT, queue: [], prog: 0, slots: [{ on: 0, up: '', cd: 0 }, { on: 0, up: '', cd: 0 }], broke: 0, spent: { units: 0, towers: 0, pig: 0, bday: 0 } });

  class World {
    constructor(seed = 1, o = {}) { Object.assign(this, { rnd: seed >>> 0 || 1, t: 0, phase: 'play', me: purse(), them: purse(), rules: [], by: {}, offers: null, units: [], uid: 0, parts: [], bestChain: 0, chain: 0, chainT: 0, boost: o.boost || 1, style: o.style || 'mixed', level: o.level || 1 }); this.flung = []; this.lobs = []; this.tasks = []; this.events = []; }
    static load(d) { const w = new World(1); Object.assign(w, d); w.flung = []; w.lobs = []; w.tasks = []; w.events = []; return w; }
    save() { const { flung, lobs, tasks, events, ...d } = this; return d; }
    rand() { let t = (this.rnd = (this.rnd + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    on(r) { return this.rules.includes(r); }
    ev(k, o) { this.events.push({ k, ...o }); }
    after(sec, f) { this.tasks.push({ at: this.t + sec, f }); }
    income(side) { const p = this[side]; return this.overtime ? 0 : (DRIP + PIG_PAY * p.pig) * (this.t >= SUGAR ? 1.5 : 1) * (side === 'them' ? this.boost : 1); }

    /* ----- commands: the page and the sibling both use these ----- */
    pay(side, c, what) { const p = this[side]; if (p.coins < c) return false; p.coins -= c; p.spent[what] += c; return true; }
    send(side, type) { const p = this[side]; if (UNITS[type].age > p.age || p.queue.length >= QUEUE || !this.pay(side, UNITS[type].cost, 'units')) return false; p.queue.push(type); (p.bought ||= {})[type] = (p.bought[type] || 0) + UNITS[type].cost; return true; }
    unsend(side, i) { const p = this[side]; if (i === undefined || !p.queue[i]) return false; const c = UNITS[p.queue[i]].cost; p.coins += c; p.spent.units -= c; p.queue.splice(i, 1); if (!i) p.prog = 0; return true; }
    pig(side) { const p = this[side]; if (p.pig >= PIG.length || !this.pay(side, PIG[p.pig], 'pig')) return false; p.pig++; this.ev('pig', { side }); return true; }
    tower(side, i, up) { const s = this[side].slots[i]; if (up ? !s.on || s.up : s.on) return false; if (!this.pay(side, up ? UPS[up].cost : TOWER.cost, 'towers')) return false; s.on = 1; s.up = up || ''; s.cd = .3; this.ev('built', { side, i }); return true; }
    birthday(side) { const p = this[side]; if (p.age >= BDAY.length || this.offers || !this.pay(side, BDAY[p.age], 'bday')) return false; p.age++; const open = Object.keys(RULES).filter(k => !this.on(k)), three = []; while (three.length < 3) three.push(open.splice(Math.floor(this.rand() * open.length), 1)[0]);
      this.offers = { side, three }; if (side === 'me') this.phase = 'pick'; this.ev('birthday', { side, age: p.age }); return true; }
    choose(r) { const { side } = this.offers; this.rules.push(r); this.by[r] = side; this.offers = null; this.phase = 'play'; this.ev('newrule', { side, r }); }
    // A wall falls: its owner throws a tantrum. Attackers go flying and the owner gets a little money.
    tantrum(side) { const back = side === 'me' ? -1 : 1; this[side].coins += PITY; this.ev('tantrum', { side, left: this.walls(side) });
      this.units.forEach(u => { const f = this.far(u); if (u.side !== side && f > .45) { u.toss = back * (f - .3) * LEN / .5; u.cd = 1; } }); this.after(.02, () => this.units.forEach(u => { if (u.side !== side && u.toss) this.hurt(u, 3, { side }); })); }
    walls(side) { return Math.ceil(this[side].fort / WALL); }
    far(u) { return u.side === 'me' ? 1 - u.s / LEN : u.s / LEN; } // 0 at its own fort, 1 at the other one

    /* ----- toys ----- */
    spawn(side, type, s, o = {}) {
      const d = UNITS[type], two = this.on('double') && !o.derived; let u;
      if (this.units.length > 150) return;
      for (let k = 0; k < (two ? 2 : 1); k++) {
        const max = two || o.half ? Math.ceil(d.hp / 2) : d.hp;
        u = { id: ++this.uid, side, type, s: s + (side === 'me' ? 1 : -1) * k * 5, l: (this.rand() - .5) * 2 * (HALF - d.r * .5), hp: max, max, dmg: d.dmg, size: two || o.half ? .86 : 1, cd: .1, alive: true, wild: 0, age: 0, fresh: true, ...o };
        u.l = Math.max(-HALF, Math.min(HALF, u.l)); u.ps = u.s; u.pl = u.l; u.hop = this.rand() * 6; this.units.push(u); this.ev('spawn', { u });
      }
      return u;
    }

    /* ----- one step of time ----- */
    tick(dt) {
      for (const u of this.units) { u.ps = u.s; u.pl = u.l; }
      if (this.phase !== 'play') return;
      const was = this.t; this.t += dt; if ((this.chainT -= dt) < 0) this.chain = 0;
      if (was < SUGAR && this.t >= SUGAR) this.ev('sugar');
      const due = this.tasks.filter(t => t.at <= this.t); if (due.length) { this.tasks = this.tasks.filter(t => t.at > this.t); due.forEach(t => t.f()); }
      for (const side of ['me', 'them']) {
        const p = this[side]; p.coins += this.income(side) * dt;
        if (p.queue.length) { p.prog += dt / UNITS[p.queue[0]].make; if (p.prog >= 1) { p.prog = 0; this.spawn(side, p.queue.shift(), side === 'me' ? LEN - 4 : 4); } }
        this.shoot(side, dt);
      }
      this.move(dt); this.fly(dt); this.units = this.units.filter(u => u.alive);
      const a = this.walls('me'), b = this.walls('them'), bed = this.t >= BEDTIME;
      if (!a || !b || (bed && a !== b)) { this.phase = a > b ? 'won' : 'lost'; this.late = bed; this.ev('over'); }
      else if (bed && !this.overtime) { this.overtime = true; this.ev('overtime'); }
      else if (bed && this.t > BEDTIME + 75) { const d = this.me.fort - this.them.fort || this.me.broke - this.them.broke; this.phase = d >= 0 ? 'won' : 'lost'; this.late = true; this.ev('over'); }
    }
    move(dt) {
      const us = this.units, ready = [];
      for (const u of us) {
        if (!u.alive) continue; const d = UNITS[u.type], dir = u.side === 'me' ? -1 : 1, v = (d.speed || MARCH) * (u.wild > 0 ? 1.5 : 1) * dt;
        if (u.toss) { u.s += u.toss * dt; u.air = (u.air || 0) + dt; if (u.air > .5) { u.toss = 0; u.air = 0; } continue; } u.age += dt; u.cd -= dt * (u.wild > 0 ? 2 : 1); u.wild -= dt; u.go = 0;
        if (this.on('fuse') && u.age > 36) { this.ev('rule', { r: 'fuse' }); this.burst(u, 4, 40, true); this.hurt(u, 999, { side: other(u.side) }); continue; }
        let foe = null, fd = 1e9;
        for (const o of us) if (o.alive && o.side !== u.side) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < fd) { fd = q; foe = o; } }
        const reach = foe ? d.reach + d.r * u.size + UNITS[foe.type].r * foe.size : 0, gate = (u.side === 'me' ? u.s : LEN - u.s) - 14;
        if (foe && fd <= reach) { if (u.cd <= 0) { u.cd = d.rate; ready.push([u, foe]); } }
        else if (gate <= d.reach + d.r) { if (u.cd <= 0) { u.cd = d.rate; ready.push([u, null]); } }
        else if (foe && fd < d.see + UNITS[foe.type].r && this.far(foe) < .985) { u.s += (foe.s - u.s) / fd * v; u.l += (foe.l - u.l) / fd * v; u.go = 1; }
        else { u.s += dir * v; u.go = 1; }
      }
      for (const [u, o] of ready) {
        u.lunge = 1; const d = UNITS[u.type];
        if (u.type === 'B') { this.burst(u, u.dmg, 52, false); if (!o) this.ram(u, 18); u.alive = false; this.ev('break', { u, chain: this.chain }); continue; }
        if (!o) { this.ram(u, u.dmg); continue; }
        this.ev(d.dart ? 'dart' : 'swing', { u, o, side: u.side }); let dmg = u.dmg;
        if (u.fresh && this.on('entry')) { dmg *= 3; this.ev('rule', { r: 'entry' }); this.knock(o, (u.side === 'me' ? -1 : 1) * 34, true); } u.fresh = false;
        this.hurt(o, dmg, { side: u.side, u, dart: d.dart });
      }
      // elbow room
      for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) { const a = us[i], b = us[j], ds = b.s - a.s; if (ds > 40 || ds < -40) continue;
        const dl = b.l - a.l, need = (UNITS[a.type].r * a.size + UNITS[b.type].r * b.size) * .92, q = Math.hypot(ds, dl) || .01; if (q >= need) continue;
        const wa = UNITS[a.type].r ** 2, wb = UNITS[b.type].r ** 2, k = (need - q) * .35 / q, ka = k * wb / (wa + wb), kb = k * wa / (wa + wb); a.s -= ds * ka; a.l -= dl * ka; b.s += ds * kb; b.l += dl * kb; }
      for (const u of us) { u.l = Math.max(-HALF, Math.min(HALF, u.l)); u.s = Math.max(4, Math.min(LEN - 4, u.s)); }
      if (this.parts.length) this.parts = this.parts.filter(p => { if (this.t > p.t + 14) return false; const u = this.t > p.t + .5 && us.find(u => u.alive && u.hp < u.max && Math.abs(u.s - p.s) < 13 && Math.abs(u.l - p.l) < 15); if (!u) return true; u.hp = u.max; this.ev('rule', { r: 'parts' }); this.ev('fix', { u }); return false; });
    }
    ram(u, dmg) { dmg = Math.round(dmg * (u.type === 'X' ? 3 : 1.5) * (this.t >= SUGAR ? 2 : 1)); const side = other(u.side), p = this[side], n = this.walls(side); if (this.t < (p.safe || 0)) return; p.fort = Math.max(0, Math.max((n - 1) * WALL, p.fort - dmg)); this.ev('ram', { u, dmg, side }); if (p.fort > 0 && this.walls(side) < n) { p.safe = this.t + 1.5; this.tantrum(side); } }
    burst(u, dmg, r, everyone) { this.ev('boom', { s: u.s, l: u.l, r }); for (const o of this.units) if (o.alive && o !== u && (everyone || o.side !== u.side) && Math.hypot(o.s - u.s, o.l - u.l) < r + UNITS[o.type].r * .5) this.hurt(o, dmg, { side: u.side }); }
    shoot(side, dt) {
      if (this.overtime) return;
      this[side].slots.forEach((p, i) => {
        if (!p.on || (p.cd -= dt) > 0) return; const gun = GUN[p.up], [x, y] = SLOTS[side][i];
        const seen = this.units.filter(u => u.alive && u.side !== side).map(u => { const q = pos(u.s, u.l); return { u, q, d: Math.hypot(q.x - x, q.y - y) }; }).filter(o => o.d <= gun.range + UNITS[o.u.type].r); if (!seen.length) return;
        p.cd = gun.rate;
        if (p.up === 'lob') { const best = seen.map(o => [seen.filter(k => Math.hypot(k.q.x - o.q.x, k.q.y - o.q.y) < gun.blast).length, o]).sort((a, b) => b[0] - a[0] || this.far(b[1].u) - this.far(a[1].u))[0][1], fly = .5, lead = best.u.go ? MARCH * fly * (side === 'me' ? 1 : -1) : 0;
          this.lobs.push({ x, y, side, to: pos(best.u.s + lead, best.u.l), t: 0, d: fly, gun }); this.ev('lob', { side, i }); return; }
        const o = seen.sort((a, b) => this.far(b.u) - this.far(a.u))[0], src = { side, dart: true };
        if (p.up === 'long') { const dx = (o.q.x - x) / o.d, dy = (o.q.y - y) / o.d; this.ev('beam', { side, i, x2: x + dx * gun.range, y2: y + dy * gun.range });
          seen.filter(k => { const a = (k.q.x - x) * dx + (k.q.y - y) * dy, b = Math.abs((k.q.x - x) * dy - (k.q.y - y) * dx); return a > 0 && b < 7 + UNITS[k.u.type].r; }).forEach((k, n) => this.hurt(k.u, gun.dmg, { ...src, dart: !n })); }
        else { this.ev('dart', { i, o: o.u, side }); this.hurt(o.u, gun.dmg, src); }
      });
    }
    fly(dt) {
      this.lobs = this.lobs.filter(b => { if ((b.t += dt) < b.d) return true; this.ev('blast', { x: b.to.x, y: b.to.y, r: b.gun.blast });
        this.units.forEach(u => { if (!u.alive || u.side === b.side) return; const q = pos(u.s, u.l); if (Math.hypot(q.x - b.to.x, q.y - b.to.y) < b.gun.blast + UNITS[u.type].r * .5) this.hurt(u, b.gun.dmg, { side: b.side }); }); return false; });
      this.flung = this.flung.filter(f => { const v = 380 * dt; f.s += f.dir * v; f.left -= v;
        this.units.forEach(u => { if (u.alive && !f.hit.has(u.id) && Math.abs(u.s - f.s) < 13 && Math.abs(u.l - f.l) < 15) { f.hit.add(u.id); this.knock(u, f.dir * 14); this.hurt(u, 2, { side: f.by }); this.ev('bowl', { u }); } });
        return f.left > 0 && f.s > 4 && f.s < LEN - 4; });
    }
    knock(u, ds, light) { u.s = Math.max(4, Math.min(LEN - 4, u.s + ds / (light ? 1 + UNITS[u.type].r / 40 : UNITS[u.type].r / 8))); }
    hurt(u, dmg, src) {
      if (!u.alive) return; const plink = src.dart && u.type === 'R'; if (plink) dmg /= 2; u.hp -= dmg; this.ev('hit', { u, dmg, plink });
      if (src.dart && !src.bounced && this.on('rico')) { let b = null, bd = 64; for (const o of this.units) if (o.alive && o !== u && o !== src.u) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < bd) { bd = q; b = o; } }
        if (b) this.after(.09, () => { if (b.alive) { this.ev('rule', { r: 'rico' }); this.ev('bounce', { a: u, o: b }); this.hurt(b, 2, { ...src, bounced: true }); } }); }
      if (this.on('shove')) { this.ev('rule', { r: 'shove' }); this.knock(u, (u.side === 'me' ? 1 : -1) * 7); }
      if (u.hp <= 0) this.smash(u, src);
    }
    smash(u, src) {
      u.alive = false; this.chain++; this.chainT = .9; this.bestChain = Math.max(this.bestChain, this.chain); this.ev('break', { u, chain: this.chain });
      const { s, l, side, type } = u, foe = other(side), dir = side === 'me' ? 1 : -1, small = { derived: true }, paid = u.derived ? 1 : Math.ceil(UNITS[type].cost * BOUNTY * (u.max < UNITS[type].hp ? .5 : 1));
      this[foe].coins += paid; this[foe].broke++; if (foe === 'me') this.ev('coin', { s, l, n: paid });
      if (this.on('fifth') && this[foe].broke % 5 === 0) { this.ev('rule', { r: 'fifth' }); this.spawn(foe, 'R', foe === 'me' ? LEN - 4 : 4, small); }
      if (this.on('grow') && src.u && src.u.alive && (src.u.grown || 0) < 6) { const k = src.u; k.grown = (k.grown || 0) + 1; k.max += 3; k.hp = Math.min(k.max, k.hp + 6); k.dmg += .5; k.size += .09; this.ev('rule', { r: 'grow' }); this.ev('grow', { u: k }); }
      if (this.on('avenge')) { let n = 0; this.units.forEach(o => { if (o.alive && o.side === side && Math.abs(o.s - s) < 60) { o.wild = 3; n++; } }); if (n) this.ev('rule', { r: 'avenge' }); }
      if (this.on('parts')) this.parts.push({ s, l, t: this.t });
      if (this.on('fling')) { this.ev('rule', { r: 'fling' }); this.flung.push({ s, l, dir, side, type, by: foe, left: 150, hit: new Set([u.id]), size: u.size }); }
      if (this.on('boom')) this.after(.14, () => { this.ev('rule', { r: 'boom' }); this.burst({ s, l, side: foe }, 2, 34, true); });
      if (this.on('secret') && (type === 'R' || type === 'X')) this.after(.2, () => { this.ev('rule', { r: 'secret' }); for (let k = 0; k < (type === 'X' ? 5 : 2); k++) this.spawn(side, 'S', s + (k - 1) * 9, { ...small, l: (k % 2 ? 9 : -9) }); });
      if (this.on('keepers') && src.u && !u.turned && type !== 'X') this.after(.4, () => { this.ev('rule', { r: 'keepers' }); this.spawn(foe, type, s, { ...small, half: true, l, turned: true }); });
      else if (this.on('again') && !u.redo && !u.derived) this.after(.8, () => { this.ev('rule', { r: 'again' }); this.spawn(side, type, side === 'me' ? LEN - 4 : 4, { ...small, redo: true, max: u.max, hp: u.max, size: u.size }); });
    }
  }

  /* ---------- the sibling: spends like you do, with a temper of its own ---------- */
  // how each toy does against each other, coin for coin. Measured with: node balance.js duels
  const VERSUS = { S: { S: 0, P: -.9, R: .6, B: .1, X: .45 }, P: { S: .9, P: 0, R: -.5, B: -.35, X: .2 }, R: { S: -.6, P: .5, R: 0, B: .3, X: -.2 }, B: { S: 0, P: .35, R: -.25, B: 0, X: -.6 }, X: { S: -.4, P: -.2, R: .2, B: .6, X: 0 } };
  const STYLES = {
    pushy: { name: 'in a pushy mood', army: 5, pig: 1, bday: 1.4, tower: .4, push: 20 },
    saver: { name: 'saving up for something', army: 2, pig: 3, bday: 2.2, tower: 1, push: 40 },
    guard: { name: 'guarding their stuff', army: 2, pig: 1.6, bday: 1.6, tower: 3, push: 34 },
  };
  class Sibling {
    constructor(w, side = 'them') { this.w = w; this.side = side; this.wait = [9, 2, 1][w.level]; this.goal = null; }
    think(dt) {
      if ((this.wait -= dt) > 0 || this.w.phase !== 'play') return; const w = this.w, me = this.side, p = w[me], st = STYLES[w.styleOf ? w.styleOf[me] : w.style] || STYLES.saver, sharp = w.level; this.wait = [2.2, .9, .5][sharp] * (.7 + w.rand() * .6);
      const worth = f => w.units.reduce((n, u) => n + (f(u) ? UNITS[u.type].cost * u.hp / UNITS[u.type].hp : 0), 0);
      const near = worth(u => u.side !== me && w.far(u) > .55), help = worth(u => u.side === me && w.far(u) < .5) + p.slots.reduce((n, s) => n + (s.on ? s.up ? 22 : 12 : 0), 0) + p.queue.reduce((n, k) => n + UNITS[k].cost, 0);
      if (near > help * .9 && p.queue.length < 3) { if (near > 30 && w.rand() < .3) { const i = p.slots.findIndex(s => !s.on); if (i >= 0 && w.tower(me, i)) return; } this.buy(); return; }
      if (!this.goal) { const g = [['army', st.army], ['pig', p.pig < PIG.length && w.t < 240 ? st.pig : 0], ['bday', p.age < BDAY.length ? st.bday * (w[other(me)].age > p.age ? 1.6 : 1) : 0], ['tower', p.slots.some(s => !s.on || !s.up) ? st.tower : 0]]; let r = w.rand() * g.reduce((n, x) => n + x[1], 0); for (const [k, n] of g) if ((r -= n) <= 0) { this.goal = k; break; } this.goal ||= 'army'; }
      let done = false;
      if (this.goal === 'pig') done = w.pig(me);
      else if (this.goal === 'bday') { done = w.birthday(me); if (done && me === 'them') { const t = w.offers.three; w.choose(t[Math.floor(w.rand() * 3)]); } else if (done) w.choose(w.offers.three[0]); }
      else if (this.goal === 'tower') { const i = p.slots.findIndex(s => !s.on), j = p.slots.findIndex(s => s.on && !s.up); done = j >= 0 && (i < 0 || w.rand() < .5) ? w.tower(me, j, w.rand() < .5 ? 'lob' : 'long') : i >= 0 && w.tower(me, i); }
      else if (p.coins >= Math.min(90, st.push + w.t / 9)) { this.group(); done = true; }
      if (done) this.goal = null;
    }
    best() { // what answers the toys on the road?
      const w = this.w, p = w[this.side], n = { S: 6, P: 6, R: 6, B: 3, X: 3 }; w.units.forEach(u => { if (u.side !== this.side) n[u.type] += UNITS[u.type].cost; }); w[other(this.side)].queue.forEach(k => { n[k] += UNITS[k].cost; });
      const all = Object.values(n).reduce((a, b) => a + b, 0), score = {};
      for (const k of ORDER) { let v = 0; for (const f of ORDER) v += VERSUS[k][f] * n[f] / all; score[k] = Math.max(.15, 1 + 1.3 * v); }
      // lean toward good answers, never bet everything on one. Sharper siblings lean harder.
      const can = ORDER.filter(k => UNITS[k].age <= p.age && UNITS[k].cost <= p.coins).map(k => [k, Math.pow(score[k], [0, 1, 2][w.level])]); let r = w.rand() * can.reduce((a, x) => a + x[1], 0);
      for (const [k, v] of can) if ((r -= v) <= 0) return k; return can.length ? can[0][0] : null;
    }
    buy() { const k = this.best(); if (k) this.w.send(this.side, k); }
    group() { const w = this.w, p = w[this.side]; let left = QUEUE - p.queue.length; const got = []; const c0 = p.coins; while (left-- > 0) { const k = this.best(); if (!k) break; got.push(k); p.coins -= UNITS[k].cost; } p.coins = c0; const rank = { X: 0, R: 1, S: 2, P: 3, B: 4 }; got.sort((a, b) => rank[a] - rank[b]).forEach(k => w.send(this.side, k)); }
  }

  const api = { W, H, HALF, LEN, road, pos, SLOTS, UNITS, ORDER, AGES, BDAY, PIG, PIG_PAY, WALL, WALLS, PITY, TOWER, UPS, GUN, RULES, FORT, QUEUE, SUGAR, BEDTIME, STYLES, World, Sibling, other };
  if (typeof module !== 'undefined') module.exports = api; else root.HR = api;
})(typeof window !== 'undefined' ? window : globalThis);
