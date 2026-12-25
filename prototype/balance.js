// Bots play whole runs with different spending habits.
// node balance.js plans [runs]   which habits win?      node balance.js rules [runs]   does a rule change which habit wins?
const G = require('./sim.js'); if (process.env.TUNE) [G.TUNE.base, G.TUNE.grow] = process.env.TUNE.split(',').map(Number);
const N = +process.argv[3] || 40, what = process.argv[2] || 'plans';
const list = s => s.split(' ').map(x => { const [i, k] = x.split(':'); return [+i, k]; });
const HABITS = { // plot:thing, bought in order
  units:   list('2:box 3:box 2:robots 0:box 3:poppers 1:box 0:robots 1:poppers 4:box 5:box 4:robots 5:robots'),
  towers:  list('2:tower 3:tower 2:lob 0:tower 1:tower 3:long 0:lob 1:lob 4:tower 5:tower 4:lob 5:long'),
  mixed:   list('2:box 3:tower 3:lob 2:robots 0:tower 1:box 0:long 1:poppers 4:pig 5:tower 5:lob 4:collector'),
  greedy:  list('3:tower 4:pig 2:box 5:pig 3:lob 2:robots 4:collector 0:tower 0:long 1:box 1:poppers 5:saver'),
  squads:  list('3:tower 2:box'),
};
function run(seed, habit, force) {
  const w = new G.World(seed); if (force) w.rules = [force]; const todo = [...(HABITS[habit] || [])]; let secs = [], r = seed * 7919 % 2147483647 || 1; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647;
  while (true) {
    if (w.phase === 'plan') {
      if (w.offers) w.choose(force === undefined ? w.offers[0] : null);
      if (habit === 'random') { for (let k = 0; k < 6; k++) { const i = Math.floor(rnd() * 6), p = w.plots[i], o = p.kind ? G.BUILD[p.kind].ups : Object.keys(G.BUILD), c = o[Math.floor(rnd() * o.length)]; p.kind ? w.upgrade(i, c) : w.build(i, c); } }
      else while (todo.length) { const [i, k] = todo[0]; if (!(G.BUILD[k] ? w.build(i, k) : w.upgrade(i, k))) break; todo.shift(); }
      w.start(); var t0 = w.t;
    }
    let g = 0; while (w.phase === 'fight' && g++ < 9000) { w.tick(1 / 30); w.events.length = 0;
      if (g % 15 === 0) { const near = w.units.some(u => u.side === 'them' && u.s > G.LEN * .7), spare = habit === 'squads' ? w.units.filter(u => u.side === 'me').length < 9 : near && (habit !== 'random' || rnd() < .2); if (spare) w.squad((g / 15) % 3); } }
    secs.push(g / 30); if (g >= 9000) return { w, secs, stuck: true, won: false };
    if (w.phase !== 'plan') return { w, secs, won: w.phase === 'won' };
  }
}
const pct = x => (100 * x).toFixed(0).padStart(3) + '%', avg = a => a.reduce((x, y) => x + y, 0) / a.length;
if (what === 'plans') for (const h of process.argv[4] ? process.argv[4].split(',') : [...Object.keys(HABITS), 'random']) {
  const R = Array.from({ length: N }, (_, i) => run(i + 1, h)); const at = {}; R.filter(r => !r.won).forEach(r => at[r.w.wave + 1] = (at[r.w.wave + 1] || 0) + 1);
  console.log(h.padEnd(8), 'win', pct(avg(R.map(r => +r.won))), ' hearts if won', (avg(R.filter(r => r.won).map(r => r.w.hearts)) || 0).toFixed(1), ' fight secs', avg(R.flatMap(r => r.secs)).toFixed(0), 'max', Math.max(...R.flatMap(r => r.secs)).toFixed(0), ' lost on wave', JSON.stringify(at), ' chain', Math.max(...R.map(r => r.w.bestChain)), R.some(r => r.stuck) ? 'STUCK' : '');
} else { const hs = ['units', 'towers', 'mixed'], keys = process.argv[4] ? process.argv[4].split(',') : [null, ...Object.keys(G.RULES)];
  for (const k of keys) { const s = hs.map(h => { const R = Array.from({ length: N }, (_, i) => run(i + 1, h, k === 'none' ? null : k)); return avg(R.map(r => r.won ? 10 + r.w.hearts : r.w.wave)); }); console.log((k || 'no rule').padEnd(9), hs.map((h, i) => h + ' ' + s[i].toFixed(1).padStart(4)).join('   ')); } }
