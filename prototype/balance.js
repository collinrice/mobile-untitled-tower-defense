// Two siblings fight it out, headless.
// node balance.js styles [n]    each temper against each other
// node balance.js levels [n]    a sharp player against each difficulty
// node balance.js rules [n] [a,b]   what one rule does to a match
const G = require('./sim.js'), [,, what = 'styles', n = 40, only] = process.argv, N = +n;
function match(seed, a, b, o = {}) {
  const w = new G.World(seed, { boost: o.boost || 1, level: 1 }); w.styleOf = { me: a, them: b }; if (o.rule) w.rules.push(o.rule);
  const A = o.beginner ? new Beginner(w, 'me') : new G.Sibling(w, 'me'), B = new G.Sibling(w, 'them'), think = (s, lv) => { w.level = lv; s.think(1 / 30); }; let lead = 0, flips = 0;
  while (w.phase === 'play' && w.t < 900) { w.tick(1 / 30); w.events.length = 0; if (w.phase !== 'play') break; think(A, o.la ?? 1); think(B, o.lb ?? 1);
    const f = w.units.reduce((m, u) => m + (u.side === 'me' ? 1 : -1) * G.UNITS[u.type].cost, 0), L = f > 25 ? 1 : f < -25 ? -1 : 0; if (L && L !== lead) { if (lead) flips++; lead = L; } }
  return { won: w.phase === 'won', t: w.t, late: w.late, flips, chain: w.bestChain, ages: w.me.age + w.them.age, close: Math.max(w.me.fort, w.them.fort), w };
}
// a beginner: buys any toy the moment it can, one piggy, birthdays when rich
class Beginner { constructor(w, side) { this.w = w; this.side = side; this.wait = 1; } think(dt) { if ((this.wait -= dt) > 0 || this.w.phase !== 'play') return; this.wait = 1.2; const w = this.w, p = w[this.side]; if (p.pig < 1 && w.pig(this.side)) return; if (w.t > 60 && w.tower(this.side, 0)) return;
  if (w.birthday(this.side)) return w.choose(w.offers.three[0]); if (p.queue.length < 2 && !(w.t % 40 > 26 && p.age < 3)) { const k = G.ORDER.filter(k => G.UNITS[k].age <= p.age); w.send(this.side, k[Math.floor(w.rand() * k.length)]); } } }
const avg = a => a.reduce((x, y) => x + y, 0) / a.length, many = (a, b, o) => Array.from({ length: N }, (_, i) => match(i * 31 + 7, a, b, o));
const line = (name, R) => console.log(name.padEnd(17), 'win', (100 * avg(R.map(r => +r.won))).toFixed(0).padStart(3) + '%', ' mins', (avg(R.map(r => r.t)) / 60).toFixed(1), ' to bedtime', (100 * avg(R.map(r => +!!r.late))).toFixed(0).padStart(3) + '%', ' lead changes', avg(R.map(r => r.flips)).toFixed(1), ' walls winner lost', avg(R.map(r => 3 - Math.max(r.w.walls('me'), r.w.walls('them')))).toFixed(1), ' birthdays', avg(R.map(r => r.ages)).toFixed(1), ' chain', avg(R.map(r => r.chain)).toFixed(0));
const S = Object.keys(G.STYLES);
if (what === 'styles') for (const a of S) for (const b of S) line(a + ' v ' + b, many(a, b));
if (what === 'levels') [['little', 0, .6], ['same age', 1, 1], ['big', 2, 1.2]].forEach(([k, lb, boost]) => { line('beginner v ' + k, S.flatMap(b => many('saver', b, { beginner: true, lb, boost }))); line('ok v ' + k, S.flatMap((b, i) => many(S[(i + 1) % 3], b, { la: 1, lb, boost }))); });
if (what === 'rules') for (const r of only ? only.split(',') : Object.keys(G.RULES)) line(r, many('saver', 'pushy', { rule: r }));
// node balance.js skill [n] [counter|order|timing|econ]   same purse, one skill removed from the other side: does the skill pay?
if (what === 'skill') for (const k of only ? only.split(',') : ['counter', 'order', 'timing', 'econ']) {
  const old = G.Sibling.prototype, best = old.best, group = old.group, think = old.think;
  const dumb = f => function (...a) { return this.side === 'them' ? f.apply(this, a) : null; };
  if (k === 'counter') old.best = function () { if (this.side === 'me') return best.call(this); const p = this.w.them, o = G.ORDER.filter(t => G.UNITS[t].age <= p.age && G.UNITS[t].cost <= p.coins); return o[Math.floor(this.w.rand() * o.length)]; };
  if (k === 'order') old.group = function () { if (this.side === 'me') return group.call(this); const w = this.w, send = w.send, got = []; w.send = (s, t) => { got.push(t); return true; }; group.call(this); w.send = send; const rank = { P: 0, B: 1, S: 2, R: 3, X: 4 }; got.sort((a, b) => rank[a] - rank[b]).forEach(t => w.send('them', t)); };
  if (k === 'timing') old.think = function (dt) { if (this.side === 'them' && this.goal === 'army') { if ((this.wait -= dt) > 0 || this.w.phase !== 'play') return; this.wait = .8; const t = this.best(); if (this.w.them.queue.length < 2 && t) { this.w.send('them', t); this.saved = (this.saved || 0) + G.UNITS[t].cost; if (this.saved > 40) { this.saved = 0; this.goal = null; } } return; } return think.call(this, dt); };
  if (k === 'econ') old.think = function (dt) { if (this.side === 'them' && this.goal && this.goal !== 'army') this.goal = 'army'; return think.call(this, dt); };
  const R = many('saver', 'saver', { la: 2, lb: 2 }); line('with v no ' + k, R); if (k === 'counter') for (const sd of ['me', 'them']) { const m = {}; R.forEach(r => Object.entries(r.w[sd].bought).forEach(([t, c]) => m[t] = (m[t] || 0) + c)); const T = Object.values(m).reduce((a, b) => a + b); console.log('  ', sd, Object.entries(m).map(([t, c]) => t + ' ' + (100 * c / T).toFixed(0) + '%').join(' '), 'coins', (T / N).toFixed(0)); } Object.assign(old, { best, group, think });
}
// node balance.js duels   equal coins, open road: share of the winner's army left (+ row wins, - column wins)
if (what === 'duels') { const names = { S: 'Soldier', P: 'Popper', R: 'Robot', B: 'Boom car', X: 'Bear', 'R+P': 'Robots, then Poppers', 'P+R': 'Poppers, then Robots', 'S+P': 'Soldiers+Poppers' }, BUD = 90;
  const army = k => { const p = k.split('+'), each = BUD / p.length; return p.flatMap(t => Array(Math.round(each / G.UNITS[t].cost)).fill(t)); };
  const duel = (a, b, seed) => { const w = new G.World(seed); [['me', army(a), 1], ['them', army(b), -1]].forEach(([s, list, d]) => list.forEach((t, i) => w.spawn(s, t, G.LEN / 2 + d * (110 + i * 15)))); const val = s => w.units.reduce((n, u) => n + (u.side === s ? G.UNITS[u.type].cost * u.hp / u.max : 0), 0); w.me.coins = w.them.coins = 0; for (let i = 0; i < 1500 && val('me') && val('them') && w.phase === 'play'; i++) { w.tick(1 / 30); w.events.length = 0; } return (val('me') - val('them')) / BUD; };
  const K = Object.keys(names); console.log(''.padEnd(21) + K.map(k => k.padStart(6)).join('')); for (const a of K) console.log(names[a].padEnd(21) + K.map(b => ((avg(Array.from({ length: 10 }, (_, i) => duel(a, b, i * 13 + 1))) * 100).toFixed(0)).padStart(6)).join('')); }
// node balance.js armies [n] [row]   full matches between fixed shopping lists: nobody should win every column
if (what === 'armies') { const L = { 'S+P': 'SP', 'R+P': 'RP', 'S+B': 'SB', 'R+B': 'RB', 'S+X': 'SX', 'P+X': 'PX', mix: 'SPRBX' }, K = Object.keys(L), old = G.Sibling.prototype, best = old.best;
  old.best = function () { const p = this.w[this.side], l = [...L[this.list]].filter(t => G.UNITS[t].age <= p.age), use = l.length ? l : ['S', 'P'], n = p.buy = (p.buy || 0) + 0; const t = use[Math.floor(this.w.rand() * use.length)]; return G.UNITS[t].cost <= p.coins ? t : use.find(t => G.UNITS[t].cost <= p.coins && t !== 'X'); };
  if (!only) console.log(''.padEnd(6) + K.map(k => k.padStart(6)).join('')); for (const a of only ? only.split(',') : K) { const row = K.map(b => { let won = 0; for (let i = 0; i < N; i++) { const w = new G.World(i * 17 + 3), A = new G.Sibling(w, 'me'), B = new G.Sibling(w, 'them'); w.level = 1; w.styleOf = { me: 'saver', them: 'saver' }; A.list = a; B.list = b; const strip = () => { w.rules = []; }; while (w.phase === 'play') { w.tick(1 / 30); w.events.length = 0; if (w.phase === 'play') { i % 2 ? (A.think(1 / 30), B.think(1 / 30)) : (B.think(1 / 30), A.think(1 / 30)); strip(); } } won += w.phase === 'won'; } return (100 * won / N).toFixed(0).padStart(6); }); console.log(a.padEnd(6) + row.join('')); } old.best = best; }
