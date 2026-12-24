// Bots play whole runs. node balance.js [runs] [hold|charge|waves]
// "careless" drops toys at random; "careful" tries 40 layouts and keeps the best; both pick rules.
const H = require('./sim.js'); const N = +process.argv[2] || 150, ONLY = process.argv[3];
let s = 1; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = a => a[Math.floor(rnd() * a.length)], shuf = a => a.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const cells = []; for (let r = H.MY_ROW; r < H.ROWS; r++) for (let c = 0; c < H.COLS; c++) cells.push({ r, c });
const layout = bag => { const cs = shuf(cells); return bag.slice(0, 15).map((type, i) => ({ type, ...cs[i] })); };
const best = (bag, theirs, rules, charge, tries) => { let b; for (let i = 0; i < tries; i++) { const mine = layout(bag), o = H.simulate({ mine, theirs, rules, charge }); if (!b || o.lost < b.lost) b = o; if (!b.lost) break; } return b; };
function run(tries, charge, smart) {
  let hearts = H.HEARTS, bag = [...(charge ? H.START_CHARGE : H.START)], rules = [], log = [], longest = 0;
  for (let w = 0; w < 8; w++) {
    const theirs = H.parse(pick(H.WAVES[w])); const o = best(bag, theirs, rules, charge, tries);
    hearts -= o.lost; longest = Math.max(longest, o.longest); log.push(o.lost);
    if (hearts <= 0) return { w, hearts, rules, log, longest };
    const offers = shuf(Object.keys(H.RULES).filter(k => !rules.includes(k) && (!H.RULES[k].needs || rules.includes(H.RULES[k].needs)))).slice(0, 3).map(k => ({ k, toy: pick(['B', 'P', 'S']) }));
    if (w === 7) break;
    let ch = offers[0];
    const nx = H.parse(pick(H.WAVES[w + 1]));
    const opt = offers.map(x => ({ rules: rules.length >= 5 ? [...rules.slice(1), x.k] : [...rules, x.k], bag: [...bag, x.toy] })).concat({ rules, bag: [...bag, 'P', 'B'] });
    const c = smart ? opt.map(o => [best(o.bag, nx, o.rules, charge, 12).lost, o]).sort((a, b) => a[0] - b[0])[0][1] : pick(opt);
    rules = c.rules; bag = c.bag;
  }
  return { w: 8, hearts, rules, log, longest };
}
for (const charge of [false, true]) {
  if (ONLY && ONLY !== (charge ? 'charge' : 'hold')) continue;
  for (const [name, t, sm] of [['careless', 1, false], ['okay', 6, false], ['careful', 40, true]]) {
    const R = Array.from({ length: name === 'careful' ? Math.ceil(N / 3) : N }, () => run(t, charge, sm));
    const win = R.filter(r => r.w === 8).length / R.length;
    const per = [...Array(8)].map((_, i) => { const x = R.map(r => r.log[i]).filter(x => x !== undefined); return x.length ? (x.reduce((a, b) => a + b, 0) / x.length).toFixed(1) : '-'; });
    console.log(charge ? 'CHARGE' : 'HOLD  ', name.padEnd(9), 'win', (win * 100).toFixed(0) + '%', '| hearts lost per wave', per.join(' '), '| perfect', R.filter(r => r.hearts === 10).length, '| longest chain', Math.max(...R.map(r => r.longest)));
  }
  const tally = {}; for (let i = 0; i < N * 3; i++) { const r = run(4, charge, false); for (const k of r.rules) { tally[k] ??= [0, 0]; tally[k][0]++; if (r.w === 8) tally[k][1]++; } }
  console.log('   win rate when held:', Object.entries(tally).map(([k, [n, w]]) => `${k} ${(100 * w / n).toFixed(0)}%`).join('  '));
}
if (!ONLY || ONLY === 'waves') for (let w = 0; w < 8; w++) console.log('wave', w + 1, H.WAVES[w].map(g => { let n = 0; for (let i = 0; i < 60; i++) n += best([...H.START, 'P', 'B', 'S', 'P', 'B', 'S', 'P'].slice(0, 5 + w), H.parse(g), [], false, 6).lost; return (n / 60).toFixed(1); }).join('  '));
