// House Rules, prototype 5: a run up the street, one kid at a time.
// World = one match. Run = everything that carries from match to match. No drawing in here.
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
  const SLOTS = { me: [[246, 424], [194, 424], [142, 424]], them: [[116, 46], [176, 46]] };
  // where the road runs past each spot
  const PAST = Object.fromEntries(Object.entries(SLOTS).map(([k, a]) => [k, a.map(([x, y]) => road.reduce((b, p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); return d < b[0] ? [d, i * STEP] : b; }, [1e9, 0])[1])]));
  const MARCH = 40; // everyone marches at one pace, so the order you send is the order that arrives
  const UNITS = {
    S: { name: 'Soldier', cost: 4, make: .6, age: 0, hp: 8, dmg: 2, rate: .8, reach: 6, see: 60, r: 8, text: 'Cheap. Swarms Robots and Bears.' },
    P: { name: 'Popper', cost: 7, make: .9, age: 0, hp: 5, dmg: 2, rate: 1.1, reach: 72, see: 82, r: 8, dart: true, text: 'Shoots. Beats Soldiers.' },
    R: { name: 'Robot', cost: 16, make: 1.5, age: 1, hp: 28, dmg: 4, rate: 1.4, reach: 6, see: 60, r: 13, text: 'Tough. Shrugs off darts.' },
    B: { name: 'Boom car', cost: 13, make: 1.2, age: 2, hp: 14, dmg: 8, rate: 1, reach: 8, see: 60, r: 10, speed: 82, text: 'Blows up a crowd. Wasted on Bears.' },
    X: { name: 'Big Bear', cost: 45, make: 3.5, age: 3, hp: 78, dmg: 9, rate: 1.25, reach: 8, see: 66, r: 22, text: 'Flattens forts. Crowds bring it down.' },
  };
  const ORDER = ['S', 'P', 'R', 'B', 'X'];
  const AGES = [5, 6, 7, 8], BDAY = [45, 90, 150];
  const PIG = [18, 30, 45], PIG_PAY = .5, DRIP = 1.7, BOUNTY = .3, WALL = 40, PITY = 30, QUEUE = 6, START = 24;
  // Building spots: three for you. One building each, then one of its two upgrades.
  const BUILD = {
    dart:  { name: 'Dart tower', cost: 18, text: 'Shoots the toy closest to your fort.', ups: { lob: { name: 'Catapult', cost: 18, text: 'Slow, but hits a crowd.' }, long: { name: 'Long shot', cost: 18, text: 'Far, and goes through toys.' } } },
    lemon: { name: 'Lemonade stand', cost: 16, text: 'Every toy of yours that walks past pays 1 coin.', ups: { sugar: { name: 'Extra sugar', cost: 24, text: 'Toys that walk past go wild for a while.' }, jar: { name: 'Sorry jar', cost: 20, text: 'Pays 1 coin each time your toy breaks.' } } },
    shop:  { name: 'Workshop', cost: 26, text: 'Makes a free Soldier every 9 seconds.', ups: { copy: { name: 'Copy machine', cost: 30, text: 'Copies the last toy you sent. Big ones take longer.' }, spring: { name: 'Spring door', cost: 22, text: 'Its Soldiers get flung halfway up the road.' } } },
    paint: { name: 'Paint stand', cost: 22, text: 'Paints toys that walk past. Paint soaks up one hit.', ups: { glit: { name: 'Glitter', cost: 24, text: 'Paint bursts when it’s hit, and hurts everyone near.' }, glue: { name: 'Wet paint', cost: 20, text: 'Whoever hits a painted toy gets stuck.' } } },
  };
  const KINDS = Object.keys(BUILD);
  const GUN = { '': { range: 100, rate: 1.05, dmg: 2 }, lob: { range: 112, rate: 2.3, dmg: 3, blast: 28 }, long: { range: 165, rate: 2.1, dmg: 4 } };
  const SUGAR = 180, BEDTIME = 330;

  // Stickers: bought in a match and gone when it ends. Every match deals you two of the four for each toy.
  // One costs the price here. The other one can go on as well, for double.
  const STICKERS = {
    S: { cost: 16, all: { shield: { name: 'Shields', text: 'The first hit on each Soldier bounces off.' }, stampede: { name: 'Sneakers', text: 'Soldiers run, and get there before your slow toys.' }, pile: { name: 'Pile on', text: 'Soldiers hit twice as hard when three are together.' }, peel: { name: 'Banana peel', text: 'A broken Soldier leaves a peel. The next toy slips on it.' } } },
    P: { cost: 20, all: { far: { name: 'Long barrels', text: 'Poppers shoot from much further back.' }, two: { name: 'Two at once', text: 'Poppers shoot two toys at the same time.' }, splash: { name: 'Water balloons', text: 'Popper shots splash everyone close by.' }, skate: { name: 'Roller skates', text: 'Poppers roll away from anyone who gets close.' } } },
    R: { cost: 26, all: { spikes: { name: 'Prickly', text: 'Toys that hit a Robot by hand get hurt too.' }, fists: { name: 'Big fists', text: 'Robots hit everyone around their target.' }, magnet: { name: 'Magnet', text: 'Darts aimed at friends nearby hit the Robot instead.' }, rebuild: { name: 'Spare battery', text: 'A broken Robot gets up again once, at half health.' } } },
    B: { cost: 22, all: { wide: { name: 'Extra boom', text: 'Boom cars blow up a much bigger circle.' }, ram: { name: 'Straight through', text: 'Boom cars ignore toys and go for the fort.' }, tank: { name: 'Second bang', text: 'Boom cars go off, keep driving and go off again.' }, taxi: { name: 'Taxi', text: 'Two Soldiers jump out when a Boom car goes off.' } } },
    X: { cost: 36, all: { honey: { name: 'Honey', text: 'Bears slowly fix the friends around them.' }, roar: { name: 'Roar', text: 'Every few seconds, Bears scare everyone back.' }, cubs: { name: 'Two cubs', text: 'A broken Bear leaves two little ones behind.' }, hug: { name: 'Bear throw', text: 'Bears throw whoever they hit far down the road.' } } },
  };

  // House rules. Only the player ever has them.
  const RULES = {
    boom:    { name: 'Big boom', text: 'Your toys explode when they break.' },
    fling:   { name: 'Return to sender', text: 'Toys you break fly home and bowl over their friends.' },
    again:   { name: 'Do-over', text: 'The first time one of your toys breaks, it starts again from your fort.' },
    keepers: { name: 'Finders keepers', text: 'Toys you break by hand join your side. Darts and towers don’t count.' },
    rico:    { name: 'Bouncy darts', text: 'Your darts bounce on to a second toy. Towers too.' },
    shove:   { name: 'Shovesies', text: 'Every hit you land knocks a toy back down the road.' },
    avenge:  { name: 'Avenge me', text: 'When your toy breaks, friends nearby go wild for a few seconds.' },
    grow:    { name: 'Winner grows', text: 'Your toys heal and get bigger each time they break one.' },
    double:  { name: 'Double trouble', text: 'Your toys show up as two, with half the health each.' },
    secret:  { name: 'Secret inside', text: 'Your Robots, Boom cars and Bears are full of Soldiers. They climb out when one breaks.' },
    fifth:   { name: 'Five for one', text: 'Every fifth toy you break sends you a free Robot.' },
    entry:   { name: 'Big entrance', text: 'The first hit each of your toys lands is huge, and sends its target flying.' },
    parts:   { name: 'Spare parts', text: 'Toys you break leave a part. Your next toy to touch it is fully fixed.' },
    fuse:    { name: 'Hot potato', text: 'Your toys blow up when they reach the fort, or after 35 seconds out. Huge bang.' },
    sticky:  { name: 'Sticky darts', text: 'Toys hit by your darts walk at half speed and hit half as often.' },
    copycat: { name: 'Copycat', text: 'Every third toy you send brings a free twin.' },
    dinner:  { name: 'Dessert first', text: 'Every 10 toys you break mends a bit of your fort. Even lost walls.' },
    popout:  { name: 'Jack-in-the-box', text: 'When your tower breaks a toy, a Soldier jumps out of the tower.' },
    payback: { name: 'Payback', text: 'When your toy breaks, your towers shoot whoever did it. Any distance.' },
    longarm: { name: 'Long arms', text: 'Your towers can reach halfway up the road.' },
    warming: { name: 'Housewarming', text: 'On every birthday, one of your empty spots gets a free building.' },
    house:   { name: 'Full house', text: 'With all three spots built, every building works twice as hard.' },
    mix:     { name: 'Show and tell', text: 'Send a different toy than last time and it comes out wild.' },
    domino:  { name: 'Dominoes', text: 'Toys you knock back crash into the ones behind them.' },
    hype:    { name: 'Party time', text: 'While you have 6 or more toys out, they all go wild.' },
  };

  // Trophies: won after a match, kept for the whole run.
  const TROPHIES = {
    lunch:  { name: 'Lunch money', text: 'Start every match with 25 more coins.' },
    half:   { name: 'Half birthday', text: 'Your first birthday each match costs half.' },
    camp:   { name: 'Camp tower', text: 'Start every match with a Dart tower.' },
    bigbox: { name: 'Big toy box', text: 'Your line fits 10 toys, and they come out twice as fast.' },
    sheet:  { name: 'Sticker book', text: 'Stickers cost half.' },
    glossy: { name: 'Laminator', text: 'The first sticker you buy in a match you win stays on for the whole run.' },
    bank:   { name: 'Bank account', text: 'Earn more while you’re holding on to coins.' },
    hand:   { name: 'Party guests', text: 'On your birthday, one of each toy you have marches out for free.' },
    card:   { name: 'More cardboard', text: 'Your fort gets one more wall, right now.' },
    magnet: { name: 'Coin magnet', text: 'Every toy you break drops an extra coin.' },
    scream: { name: 'Epic tantrum', text: 'When you lose a wall, every attacker near your fort breaks.' },
    keys:   { name: 'Spare key', text: 'Your first building each match is free.' },
    pals:   { name: 'Old friends', text: 'After a win, up to 3 toys still on the road come along to the next match.' },
    jarful: { name: 'Change jar', text: 'Coins left over after a win come along too, up to 60.' },
  };

  // The street. likes = how much they lean toward each toy. from = earliest house, to = latest. build = what is already standing when you arrive.
  const KIDS = {
    milo:  { name: 'Milo', text: 'Soldiers, Soldiers, Soldiers. With shields.', stick: { S: ['shield'] }, rule: 'hype', likes: { S: 6, P: 1, R: 1, B: .5, X: .5 }, army: 5, pig: 1, bday: 1, tower: .3, push: 18, from: 0, to: 3 },
    pia:   { name: 'Pia', text: 'Poppers that shoot from way back.', stick: { P: ['far'] }, rule: 'rico', likes: { S: 1.5, P: 6, R: .5, B: .5, X: .5 }, army: 3, pig: 1.5, bday: 1, tower: 1, push: 26, from: 0, to: 4 },
    nora:  { name: 'Nora', text: 'Builds towers and waits for you to come.', stick: {}, rule: 'popout', likes: { S: 2, P: 3, R: 1.5, B: .5, X: 1 }, army: 2, pig: 2, bday: 1.2, tower: 3, push: 40, build: ['dart'], from: 0, to: 5 },
    zoe:   { name: 'Zoe', text: 'Fast Soldiers, and they never stop coming.', stick: { S: ['stampede'] }, rule: 'again', likes: { S: 4, P: 3, R: 1, B: 1, X: .5 }, army: 5, pig: 1, bday: 1.2, tower: .3, push: 20, from: 0, to: 5 },
    gus:   { name: 'Gus', text: 'Saves up for big groups of prickly Robots.', stick: { R: ['spikes'] }, rule: 'secret', likes: { S: .6, P: 1, R: 6, B: .5, X: 2 }, army: 2.5, pig: 2.5, bday: 1.5, tower: 1, push: 42, age: 1, from: 1, to: 6 },
    twins: { name: 'The twins', text: 'Two kids, two towers, two-shot Poppers.', stick: { P: ['two'] }, rule: 'double', likes: { S: 2, P: 2, R: 2, B: 1, X: 1 }, army: 3, pig: 1.5, bday: 2, tower: 1, push: 30, build: ['dart', 'dart'], from: 2, to: 6 },
    theo:  { name: 'Theo', text: 'Boom cars with an extra big boom.', stick: { B: ['wide'] }, rule: 'boom', likes: { S: 4, P: 1, R: 1, B: 3, X: .5 }, army: 3.5, pig: 1, bday: 1.5, tower: .5, push: 28, age: 1, from: 3, to: 6 },
    otis:  { name: 'Otis', text: 'Grows up fast. Watch out for the Bears.', stick: { X: ['roar'] }, rule: 'grow', likes: { S: 1.5, P: 1, R: 4, B: .5, X: 3 }, army: 3, pig: 1.5, bday: 2.5, tower: 1, push: 40, age: 1, from: 3, to: 6 },
    ruby:  { name: 'Ruby', text: 'Her lemonade stand is doing very, very well.', stick: { S: ['stampede'] }, rule: 'warming', likes: { S: 5, P: 3, R: 1.5, B: 1, X: .5 }, army: 4.5, pig: 1, bday: 1, tower: .6, push: 22, build: ['lemon'], from: 1, to: 5 },
    finn:  { name: 'Finn', text: 'Paints every toy before it goes out.', stick: {}, rule: 'domino', likes: { S: 3, P: 2, R: 3, B: .5, X: 1 }, army: 3, pig: 1.5, bday: 1.5, tower: .6, push: 34, build: ['paint'], from: 1, to: 6 },
    ivy:   { name: 'Ivy', text: 'Has a workshop that copies everything.', stick: { P: ['far'] }, rule: 'copycat', likes: { S: 1, P: 3, R: 4, B: 1, X: 1.5 }, army: 3, pig: 1.5, bday: 1.5, tower: 1, push: 34, age: 1, build: ['shop:copy'], from: 2, to: 6 },
    sib:   { name: 'Your big sibling', text: 'Plays with everything, and plays to win.', stick: {}, rule: 'keepers', likes: { S: 2, P: 2, R: 2, B: 1.5, X: 3 }, army: 3, pig: 1.5, bday: 2.5, tower: 1.5, push: 40, age: 1, build: ['dart', 'shop'], from: 9, to: 9 },
  };
  // One entry per house: pocket money, how sharp they are, how many walls, how many extra stickers.
  const STREET = [.7, 1.3, 2.1, 3, 4.4, 6.3, 8.8, 12].map((boost, i) => ({ boost, level: [0, 0, 1, 1, 1, 2, 2, 2][i], walls: [1, 2, 2, 3, 3, 4, 4, 5][i], age: [0, 0, 0, 0, 1, 1, 2, 2][i], stickers: [0, 0, 1, 1, 2, 3, 4, 5][i] }));
  // Harder streets. Win one to unlock the next. Each keeps everything from the ones before it.
  const TIERS = [
    { name: 'Your street', text: 'Eight houses, and your big sibling at the end.' },
    { name: 'Busy street', text: 'Every kid has already built something extra.' },
    { name: 'Strict street', text: 'Bedtime comes a minute early, and costs you a wall.' },
    { name: 'Sticker street', text: 'Every kid turns up with two more stickers.' },
    { name: 'Rainy street', text: 'Repairs only put back one wall.' },
    { name: 'Big kid street', text: 'Every kid is a year older.' },
  ];

  // Bags: how you set off. Every one but the first gives something and takes something.
  const BAGS = {
    school: { name: 'School bag', text: 'Nothing special. Just you and one house rule.' },
    party:  { name: 'Party bag', text: 'You start every match at 6, but there’s no piggy bank.' },
    tool:   { name: 'Toolbox', text: 'Every match starts with two random buildings, but your fort has 2 walls.' },
    tin:    { name: 'Sticker tin', text: 'Every toy starts with a sticker on, but birthdays cost more.' },
    book:   { name: 'Rule book', text: 'Start with three house rules, but you never get trophies.' },
  };
  // The toy chest: things to do, and what you keep for doing them. ids: r rule, t trophy, s sticker, b building, k kid, g bag
  const DEEDS = [
    { id: 'first', text: 'Beat one kid', gives: ['b.shop'], test: (w, r) => r.beaten },
    { id: 'third', text: 'Get to house 3', gives: ['b.paint'], test: (w, r) => r.house >= 2 },
    { id: 'full', text: 'Fill all three building spots', gives: ['r.house', 'r.warming'], test: w => w.me.slots.every(s => s.on) },
    { id: 'towers', text: 'Break 25 toys with towers in one match', gives: ['r.popout', 'r.payback'], test: w => w.me.tally.tower >= 25 },
    { id: 'chain', text: 'Get a chain of 25', gives: ['r.mix'], test: w => w.bestChain >= 25 },
    { id: 'smash', text: 'Break 120 toys in one match', gives: ['r.domino'], test: w => w.me.broke >= 120 },
    { id: 'S', text: 'Send 60 Soldiers in one match', gives: ['s.S.pile', 's.S.peel'], test: w => w.me.tally.S >= 60 },
    { id: 'P', text: 'Send 35 Poppers in one match', gives: ['s.P.splash', 's.P.skate'], test: w => w.me.tally.P >= 35 },
    { id: 'R', text: 'Have 6 Robots out at once', gives: ['s.R.magnet', 's.R.rebuild'], test: w => w.me.tally.robots >= 6 },
    { id: 'B', text: 'Send 15 Boom cars in one match', gives: ['s.B.tank', 's.B.taxi'], test: w => w.me.tally.B >= 15 },
    { id: 'X', text: 'Send 5 Big Bears in one match', gives: ['s.X.cubs', 's.X.hug'], test: w => w.me.tally.X >= 5 },
    { id: 'both', text: 'Double up the stickers on two toys', gives: ['t.glossy'], test: w => Object.values(w.me.stick).filter(a => a.length > 1).length > 1 },
    { id: 'clean', text: 'Win at house 5 or later with your fort untouched', gives: ['t.keys'], test: (w, r) => r.beaten && w.house >= 4 && !w.me.tally.hurt },
    { id: 'rich', text: 'Win a match with 100 coins left', gives: ['t.jarful'], test: (w, r) => r.beaten && w.me.coins >= 100 },
    { id: 'crowd', text: 'Win with 25 toys still on the road', gives: ['t.pals'], test: (w, r) => r.beaten && w.units.filter(u => u.alive && u.side === 'me').length >= 25 },
    { id: 'six', text: 'Beat 8 different kids', gives: ['k.finn'], test: (w, r, m) => m.beat.length >= 8 },
    { id: 'rules', text: 'Hold 8 house rules at once', gives: ['g.tin'], test: w => w.me.rules.length >= 8 },
    { id: 'home', text: 'Get all the way home', gives: ['k.ivy', 'r.longarm', 'g.party'], test: (w, r) => r.house >= STREET.length - 1 },
    { id: 'win', text: 'Beat your big sibling', gives: ['g.tool'], test: (w, r) => r.step === 'won' },
    { id: 'win2', text: 'Win on Busy street', gives: ['g.book'], test: (w, r) => r.step === 'won' && r.tier >= 1 },
  ];
  const chest = () => ({ done: [], beat: [], tier: 0, wins: 0, fresh: [] });
  const lockedIn = m => DEEDS.filter(d => !m.done.includes(d.id)).flatMap(d => d.gives);
  // after a match: what did that earn? Opens things up for the run in progress too
  function earn(m, run, w) {
    if (run.beaten && !m.beat.includes(w.kid)) m.beat.push(w.kid); if (run.step === 'won') { m.wins++; m.tier = Math.max(m.tier, Math.min(TIERS.length - 1, run.tier + 1)); }
    const got = DEEDS.filter(d => !m.done.includes(d.id) && d.test(w, run, m)); got.forEach(d => m.done.push(d.id)); run.locked = lockedIn(m); return got;
  }

  const NONE = [];
  const other = s => s === 'me' ? 'them' : 'me';
  const purse = o => ({ coins: START, pig: 0, age: 0, fort: WALL * 3, max: WALL * 3, queue: [], prog: 0, slots: [], last: '', tally: { S: 0, P: 0, R: 0, B: 0, X: 0, tower: 0, robots: 0, hurt: 0 }, broke: 0, sent: 0, rules: [], trophies: [], stick: {}, spent: { toys: 0, towers: 0, piggy: 0, birthdays: 0, stickers: 0 }, ...o });
  const plot = (on = 0, kind = 'dart', up = '') => ({ on, kind, up, cd: 1, n: 1 }), spots = side => SLOTS[side].map(() => plot());
  const random = o => { let t = (o.rnd = (o.rnd + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const draw = (o, from, n) => { const a = [...from], out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(random(o) * a.length), 1)[0]); return out; };

  class World {
    constructor(seed = 1, o = {}) {
      const kid = KIDS[o.kid || 'milo'], house = STREET[o.house || 0], tier = o.tier || 0;
      Object.assign(this, { rnd: seed | 0 || 1, t: 0, phase: 'play', bag: o.bag || 'school', locked: o.locked || [], kid: o.kid || 'milo', house: o.house || 0, tier, bed: BEDTIME - (tier >= 2 ? 60 : 0), boost: house.boost * (1 + tier * .06), level: house.level, last: (o.house || 0) === STREET.length - 1, offers: null, today: [], units: [], uid: 0, parts: [], peels: [], bestChain: 0, chain: 0, chainT: 0 });
      this.me = purse({ rules: [...(o.rules || [])], trophies: [...(o.trophies || [])], max: WALL * (o.maxWalls || 3), fort: WALL * (o.walls || 3), slots: spots('me'), coins: START + Math.floor(o.saved || 0) });
      this.them = purse({ fort: WALL * house.walls, max: WALL * house.walls, slots: spots('them'), age: Math.min(3, Math.max(house.age, kid.age || 0) + (tier >= 5 ? 1 : 0)), coins: START * Math.max(1, house.boost) });
      this.fresh(); if (this.won('lunch')) this.me.coins += 25; if (this.won('camp')) this.me.slots[0].on = 1; if (this.won('keys')) this.me.free = 1; if (this.bag === 'party') { this.me.age = 1; this.me.nopig = true; } if (this.bag === 'tool') draw(this, [...this.kinds(), ...this.kinds()], 2).forEach((k, i) => { this.me.slots[i] = plot(1, k); }); const built = [...(kid.build || [])]; if (tier >= 1 && built.length < SLOTS.them.length) built.push(draw(this, KINDS, 1)[0]); built.forEach((b, i) => { this.them.slots[i] = plot(1, ...b.split(':')); }); Object.entries(kid.stick).forEach(([k, a]) => { this.them.stick[k] = [...a]; });
      // later kids turn up with stickers on their favorite toys
      Object.entries(kid.likes).filter(([k]) => !kid.stick[k]).sort((a, b) => b[1] - a[1]).slice(0, house.stickers + (tier >= 3 ? 2 : 0)).forEach(([k]) => { this.them.stick[k] = draw(this, Object.keys(STICKERS[k].all), 1); });
      this.deal = Object.fromEntries(ORDER.map(k => [k, draw(this, Object.keys(STICKERS[k].all).filter(id => this.open('s.' + k + '.' + id)), 2)])); this.first = null;
      Object.entries(o.glossy || {}).forEach(([k, a]) => { this.me.stick[k] = [...a]; this.deal[k] = [...new Set([...a, ...this.deal[k]])].slice(0, 2); });
      if (this.bag === 'tin') ORDER.forEach(k => { this.me.stick[k] ||= [this.deal[k][0]]; });
      this.fresh();
      (o.friends || []).forEach((k, i) => this.spawn('me', k, LEN - 24 - i * 26));
      this.fresh();
    }
    fresh() { this.flung = []; this.lobs = []; this.peels ||= []; this.tasks = []; this.events = []; }
    static load(d) { const w = new World(1); Object.assign(w, d); w.fresh(); return w; }
    save() { const { flung, lobs, tasks, events, ...d } = this; return d; }
    rand() { return random(this); }
    open(id) { return !this.locked.includes(id); }
    kinds() { return KINDS.filter(k => this.open('b.' + k)); }
    on(side, r) { return this[side].rules.includes(r); }
    won(t) { return this.me.trophies.includes(t); }
    ev(k, o) { this.events.push({ k, ...o }); }
    fire(side, r) { this.ev('rule', { side, r }); }
    after(sec, f) { this.tasks.push({ at: this.t + sec, f }); }
    income(side) { const p = this[side]; return (DRIP + PIG_PAY * p.pig + (side === 'me' && this.won('bank') ? Math.min(2, p.coins / 40) : 0)) * (this.t >= SUGAR ? 1.5 : 1) * (side === 'them' ? this.boost : 1); }

    /* ----- commands: the page, the bots and the kids all use these ----- */
    pay(side, c, what) { const p = this[side]; if (p.coins < c) return false; p.coins -= c; p.spent[what] += c; return true; }
    room(side) { return side === 'them' ? QUEUE + this.house : this.won('bigbox') ? 10 : QUEUE; }
    send(side, type) { const p = this[side]; if (UNITS[type].age > p.age || p.queue.length >= this.room(side) || !this.pay(side, UNITS[type].cost, 'toys')) return false; p.queue.push(type); return true; }
    unsend(side, i) { const p = this[side]; if (!p.queue[i]) return false; const c = UNITS[p.queue[i]].cost; p.coins += c; p.spent.toys -= c; p.queue.splice(i, 1); if (!i) p.prog = 0; return true; }
    pig(side) { const p = this[side]; if (p.nopig || p.pig >= PIG.length || !this.pay(side, PIG[p.pig], 'piggy')) return false; p.pig++; return true; }
    buildCost(side, kind) { return this[side].free ? 0 : BUILD[kind].cost; }
    put(side, i, kind) { this[side].slots[i] = plot(1, kind); this.ev('built', { side, i }); }
    build(side, i, kind) { const p = this[side]; if (p.slots[i].on || !this.pay(side, this.buildCost(side, kind), 'towers')) return false; p.free = 0; this.put(side, i, kind); return true; }
    upgrade(side, i, up) { const s = this[side].slots[i], u = s.on && !s.up && BUILD[s.kind].ups[up]; if (!u || !this.pay(side, u.cost, 'towers')) return false; s.up = up; s.cd = .3; this.ev('built', { side, i }); return true; }
    hard(side) { return this.on(side, 'house') && this[side].slots.every(s => s.on); } // Full house
    has(side, type, id) { const a = this[side].stick[type]; return !!a && a.includes(id); }
    stickerCost(type) { return Math.ceil(STICKERS[type].cost * ((this.me.stick[type] || []).length ? 2 : 1) * (this.won('sheet') ? .5 : 1)); }
    stickers(type) { return this.deal[type].filter(id => !this.has('me', type, id)); } // what you can still put on
    sticker(type, id) {
      const p = this.me; if (!this.stickers(type).includes(id) || UNITS[type].age > p.age || !this.pay('me', this.stickerCost(type), 'stickers')) return false;
      this.first ||= [type, id]; (p.stick[type] ||= []).push(id); if (id === 'shield') this.units.forEach(u => { if (u.side === 'me' && u.type === 'S') u.shield = 1; }); this.ev('sticker', { side: 'me', type }); return true;
    }
    bdayCost(side) { const p = this[side]; return p.age >= BDAY.length ? 0 : Math.ceil(BDAY[p.age] * (side === 'me' && !p.age && this.won('half') ? .5 : 1) * (side === 'me' && this.bag === 'tin' ? 1.4 : 1)); }
    birthday(side) {
      const p = this[side], c = this.bdayCost(side); if (!c || this.offers || !this.pay(side, c, 'birthdays')) return false; p.age++; this.ev('birthday', { side, age: p.age });
      if (side === 'me') { const bare = p.slots.findIndex(s => !s.on); if (this.on('me', 'warming') && bare >= 0) { this.fire('me', 'warming'); this.put('me', bare, draw(this, this.kinds(), 1)[0]); }
        if (this.won('hand')) ORDER.filter(k => UNITS[k].age <= p.age).forEach((k, i) => this.after(i * .35, () => this.spawn('me', k, LEN - 4))); this.offers = draw(this, Object.keys(RULES).filter(k => !p.rules.includes(k) && this.open('r.' + k)), 3); this.phase = 'pick'; }
      return true;
    }
    choose(r) { this.me.rules.push(r); this.today.push(r); this.offers = null; this.phase = 'play'; }

    /* ----- forts ----- */
    walls(side) { return Math.ceil(this[side].fort / WALL); }
    far(u) { return u.side === 'me' ? 1 - u.s / LEN : u.s / LEN; } // 0 at its own fort, 1 at the other one
    // A wall falls: its owner throws a tantrum. Attackers go flying and the owner gets a little money.
    tantrum(side) {
      const back = side === 'me' ? -1 : 1, epic = side === 'me' && this.won('scream'); this[side].coins += PITY; this.ev('tantrum', { side, left: this.walls(side) });
      this.after(.02, () => this.units.forEach(u => { const f = this.far(u); if (u.side === side || !u.alive || f < .45) return; if (epic && f > .7) return this.hurt(u, 999, { side }); u.toss = back * (f - .3) * LEN / .5; u.cd = 1; this.hurt(u, 3, { side }); }));
    }
    ram(u, dmg) {
      dmg = Math.round(dmg * (u.type === 'X' ? 3 : 1.5) * (this.t >= SUGAR ? 2 : 1)); const side = other(u.side), p = this[side], n = this.walls(side); if (this.t < (p.safe || 0)) return;
      p.fort = Math.max(0, (n - 1) * WALL, p.fort - dmg); p.tally.hurt += dmg; this.ev('ram', { u, dmg, side }); if (p.fort > 0 && this.walls(side) < n) { p.safe = this.t + 1.5; this.tantrum(side); }
    }

    /* ----- toys ----- */
    spawn(side, type, s, o = {}) {
      if (this.units.length > 150) return; const d = UNITS[type], two = this.on(side, 'double') && !o.derived; let u;
      for (let k = 0; k < (two ? 2 : 1); k++) {
        const max = two || o.half ? Math.ceil(d.hp / 2) : d.hp;
        u = { id: ++this.uid, side, type, s: s + (side === 'me' ? 1 : -1) * k * 5, l: (this.rand() - .5) * 2 * (HALF - d.r * .5), hp: max, max, dmg: d.dmg, size: two || o.half ? .86 : 1, cd: .1, alive: true, wild: 0, slow: 0, age: 0, fresh: true, ...o };
        if (this.has(side, type, 'shield')) u.shield = 1;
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
        if (p.queue.length) { p.prog += dt / UNITS[p.queue[0]].make * (side === 'them' ? 1 + this.house * .3 : this.won('bigbox') ? 2 : 1); if (p.prog >= 1) { p.prog = 0; const k = p.queue.shift(), at = side === 'me' ? LEN - 4 : 4, odd = p.last && p.last !== k && this.on(side, 'mix'); p.last = k; p.tally[k]++; if (k === 'R') p.tally.robots = Math.max(p.tally.robots, 1 + this.units.filter(u => u.alive && u.side === side && u.type === 'R').length); if (odd) this.fire(side, 'mix'); this.spawn(side, k, at, odd ? { wild: 7 } : {}); if (this.on(side, 'copycat') && ++p.sent % 3 === 0) { this.fire(side, 'copycat'); this.spawn(side, k, at); } } }
        if (this.on(side, 'hype')) { const mine = this.units.filter(u => u.side === side && u.alive); if (mine.length >= 6) { mine.forEach(u => { u.wild = Math.max(u.wild, .2); }); this.fire(side, 'hype'); } }
        this.shoot(side, dt);
      }
      this.move(dt); this.fly(dt); this.units = this.units.filter(u => u.alive);
      if (!this.me.fort || !this.them.fort) { this.phase = this.me.fort ? 'won' : 'lost'; this.ev('over'); }
      else if (this.t >= this.bed && !this.last) { this.phase = 'bed'; this.ev('over'); }                        // called off: you move on, empty-handed
      else if (this.t >= this.bed && !this.awake) { this.awake = true; this.ev('awake'); }                       // the last match goes on, with towers asleep
      else if (this.t >= this.bed + 150) { this.phase = this.me.fort / this.me.max >= this.them.fort / this.them.max ? 'won' : 'lost'; this.ev('over'); }
    }
    move(dt) {
      const us = this.units, ready = [];
      for (const u of us) {
        if (!u.alive) continue; if (u.toss) { u.s += u.toss * dt; u.air = (u.air || 0) + dt; if (u.air > .5) { u.toss = 0; u.air = 0; } continue; }
        const d = UNITS[u.type], st = this[u.side].stick[u.type] || NONE, dir = u.side === 'me' ? -1 : 1, v = (d.speed || MARCH) * (st.includes('stampede') ? 1.75 : 1) * (u.wild > 0 ? 1.5 : 1) * (u.slow > 0 ? .5 : 1) * dt, far = st.includes('far') ? 44 : 0;
        u.age += dt; u.cd -= dt * (u.wild > 0 ? 2 : 1) * (u.slow > 0 ? .5 : 1); u.wild -= dt; u.slow -= dt; u.go = 0;
        if (this.on(u.side, 'fuse') && (u.age > 35 || (u.side === 'me' ? u.s : LEN - u.s) < 26)) { this.fire(u.side, 'fuse'); this.burst(u, 8, 62); if ((u.side === 'me' ? u.s : LEN - u.s) < 60) this.ram(u, 4 + UNITS[u.type].cost * .5); this.hurt(u, 999, { side: other(u.side) }); continue; }
        if (st.includes('honey') && (u.sweet = (u.sweet || 0) + dt) > 1) { u.sweet = 0; us.forEach(o => { if (o.alive && o.side === u.side && o !== u && o.hp < o.max && Math.hypot(o.s - u.s, o.l - u.l) < 70) { o.hp = Math.min(o.max, o.hp + 2); this.ev('heal', { u: o }); } }); }
        if (st.includes('roar') && (u.trick = (u.trick || 0) + dt) > 4.5) { u.trick = 0; const hit = us.filter(o => o.alive && o.side !== u.side && Math.hypot(o.s - u.s, o.l - u.l) < 74); if (hit.length) { this.ev('roar', { u }); hit.forEach(o => { this.knock(o, dir * 46, true); o.cd = Math.max(o.cd, .5); }); } else u.trick = 4.5; }
        let foe = null, fd = 1e9;
        if (!st.includes('ram')) for (const o of us) if (o.alive && o.side !== u.side) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < fd) { fd = q; foe = o; } }
        const reach = foe ? d.reach + far + d.r * u.size + UNITS[foe.type].r * foe.size : 0, gate = (u.side === 'me' ? u.s : LEN - u.s) - 14;
        if (st.includes('skate') && foe && fd < 44) { u.s = u.side === 'me' ? Math.min(LEN - 30, u.s + v * 1.5) : Math.max(30, u.s - v * 1.5); u.go = 1; if (u.cd <= 0) { u.cd = d.rate; ready.push([u, foe]); } }
        else if (foe && fd <= reach) { if (u.cd <= 0) { u.cd = d.rate; ready.push([u, foe]); } }
        else if (gate <= d.reach + far + d.r) { if (u.cd <= 0) { u.cd = d.rate; ready.push([u, null]); } }
        else if (foe && fd < d.see + far + UNITS[foe.type].r && this.far(foe) < .985) { u.s += (foe.s - u.s) / fd * v; u.l += (foe.l - u.l) / fd * v; u.go = 1; }
        else { u.s += dir * v; u.go = 1; }
      }
      for (const [u, o] of ready) {
        u.lunge = 1; const d = UNITS[u.type], st = this[u.side].stick[u.type] || NONE, back = u.side === 'me' ? -1 : 1;
        if (u.type === 'B') { this.burst(u, u.dmg, st.includes('wide') ? 72 : 52); if (!o) this.ram(u, 18); if (st.includes('taxi')) for (const k of [-1, 1]) this.after(.12, () => this.spawn(u.side, 'S', u.s + k * 5, { derived: true, l: k * 9 })); if (st.includes('tank') && !u.used) { u.used = true; u.cd = 1.1; u.s = Math.max(4, Math.min(LEN - 4, u.s - back * 12)); continue; } u.alive = false; this.ev('break', { u, chain: this.chain }); this.wake(u); continue; }
        if (!o) { this.ram(u, u.dmg); continue; }
        if (st.includes('pile') && us.filter(x => x.alive && x.side === u.side && x.type === 'S' && Math.hypot(x.s - u.s, x.l - u.l) < 40).length > 2) u.many = 2; else u.many = 1;
        this.strike(u, o, u.dmg * u.many); if (st.includes('hug') && o.alive) o.toss = back * 230, o.cd = 1;
        if (st.includes('splash')) { this.ev('wet', { s: o.s, l: o.l }); us.forEach(x => { if (x !== o && x.alive && x.side !== u.side && Math.hypot(x.s - o.s, x.l - o.l) < 30) this.hurt(x, u.dmg * .75, { side: u.side, u, dart: true, bounced: true }); }); }
        if (st.includes('two')) { const p = us.filter(x => x.alive && x !== o && x.side !== u.side && Math.hypot(x.s - u.s, x.l - u.l) < d.reach + 18)[0]; if (p) this.strike(u, p, u.dmg); }
        if (st.includes('fists')) { this.ev('boom', { s: o.s, l: o.l, r: 34 }); us.forEach(x => { if (x !== o && x.alive && x.side !== u.side && Math.hypot(x.s - o.s, x.l - o.l) < 36) { this.knock(x, back * 10, true); this.hurt(x, u.dmg / 2, { side: u.side, u }); } }); }
        u.fresh = false;
      }
      for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) { const a = us[i], b = us[j], ds = b.s - a.s; if (ds > 40 || ds < -40) continue; // elbow room
        const dl = b.l - a.l, need = (UNITS[a.type].r * a.size + UNITS[b.type].r * b.size) * .92, q = Math.hypot(ds, dl) || .01; if (q >= need) continue;
        const wa = UNITS[a.type].r ** 2, wb = UNITS[b.type].r ** 2, k = (need - q) * .35 / q, ka = k * wb / (wa + wb), kb = k * wa / (wa + wb); a.s -= ds * ka; a.l -= dl * ka; b.s += ds * kb; b.l += dl * kb; }
      for (const u of us) { u.l = Math.max(-HALF, Math.min(HALF, u.l)); u.s = Math.max(4, Math.min(LEN - 4, u.s)); }
      if (!this.awake) for (const side of ['me', 'them']) this[side].slots.forEach((p, i) => { if (p.on && (p.kind === 'lemon' || p.kind === 'paint')) for (const u of us) if (u.alive && u.side === side && !((u.past || 0) >> i & 1) && this.far(u) < .3 && (side === 'me' ? u.s <= PAST.me[i] && u.ps >= PAST.me[i] : u.s >= PAST.them[i] && u.ps <= PAST.them[i])) this.stroll(side, p, i, u); });
      if (this.peels.length) this.peels = this.peels.filter(p => { if (this.t > p.t + 20) return false; const u = us.find(u => u.alive && !u.toss && u.side !== p.side && u.type !== 'X' && Math.abs(u.s - p.s) < 11 && Math.abs(u.l - p.l) < 15); if (!u) return true; u.toss = (u.side === 'me' ? 1 : -1) * 150; u.cd = 1.2; this.ev('slip', { u }); this.hurt(u, 2, { side: p.side, quiet: true }); return false; });
      if (this.parts.length) this.parts = this.parts.filter(p => { if (this.t > p.t + 16) return false; const u = this.t > p.t + .4 && us.find(u => u.alive && u.side === p.side && u.hp < u.max && Math.abs(u.s - p.s) < 15 && Math.abs(u.l - p.l) < 18); if (!u) return true; u.hp = u.max; this.fire(p.side, 'parts'); this.ev('fix', { u }); return false; });
    }
    stroll(side, p, i, u) { // one of your toys walks past one of your buildings
      const n = this.hard(side) ? 2 : 1;
      if (p.kind === 'lemon') { u.past = (u.past || 0) | 1 << i; this[side].coins += n; this.ev('sip', { side, i, u, n }); if (p.up === 'sugar') u.wild = Math.max(u.wild, 5 * n); }
      else if (p.n >= 1 && !u.paint) { u.past = (u.past || 0) | 1 << i; p.n--; u.paint = n; u.coat = p.up; this.ev('paint', { side, i, u }); }
    }
    strike(u, o, dmg) {
      const dart = UNITS[u.type].dart; if (dart) o = this.pull(o); this.ev(dart ? 'dart' : 'swing', { u, o, side: u.side });
      if (u.fresh && this.on(u.side, 'entry')) { dmg *= 3; this.fire(u.side, 'entry'); this.knock(o, (u.side === 'me' ? -1 : 1) * 34, true); }
      const thorn = this.has(o.side, o.type, 'spikes') && !dart; this.hurt(o, dmg, { side: u.side, u, dart }); if (thorn) this.hurt(u, 1.5, { side: o.side });
    }
    pull(o) { // a Robot with a magnet takes darts meant for its friends
      if (o.type === 'R' || !this.has(o.side, 'R', 'magnet')) return o; return this.units.find(x => x.alive && x.side === o.side && x.type === 'R' && Math.hypot(x.s - o.s, x.l - o.l) < 60) || o;
    }
    burst(u, dmg, r) { this.ev('boom', { s: u.s, l: u.l, r }); for (const o of this.units) if (o.alive && o.side !== u.side && Math.hypot(o.s - u.s, o.l - u.l) < r + UNITS[o.type].r * .5) this.hurt(o, dmg, { side: u.side }); }
    shoot(side, dt) {
      if (this.awake) return;
      const hard = this.hard(side) ? 2 : 1, arm = this.on(side, 'longarm') ? 1.8 : 1;
      this[side].slots.forEach((p, i) => {
        if (!p.on) return;
        if (p.kind === 'paint') { p.n = Math.min(3, p.n + dt / 2.2 * hard); return; } if (p.kind === 'lemon') return;
        if (p.kind === 'shop') { const k = p.up === 'copy' && this[side].last || 'S', need = p.up === 'copy' ? Math.max(6, UNITS[k].cost * 1.5) : 9; p.n = (p.n % 1) + dt / need * hard; if (p.n < 1) return; this.ev('made', { side, i }); const u = this.spawn(side, k, PAST[side][i], { derived: true }); if (u && p.up === 'spring') u.toss = (side === 'me' ? -1 : 1) * 760; return; }
        if ((p.cd -= dt) > 0) return; const gun = { ...GUN[p.up] }, [x, y] = SLOTS[side][i]; gun.range *= arm;
        const seen = this.units.filter(u => u.alive && u.side !== side).map(u => { const q = pos(u.s, u.l); return { u, q, d: Math.hypot(q.x - x, q.y - y) }; }).filter(o => o.d <= gun.range + UNITS[o.u.type].r); if (!seen.length) return;
        p.cd = gun.rate / hard;
        if (p.up === 'lob') { const best = seen.map(o => [seen.filter(k => Math.hypot(k.q.x - o.q.x, k.q.y - o.q.y) < gun.blast).length, o]).sort((a, b) => b[0] - a[0] || this.far(b[1].u) - this.far(a[1].u))[0][1], fly = .5, lead = best.u.go ? MARCH * fly * (side === 'me' ? 1 : -1) : 0;
          this.lobs.push({ x, y, side, i, to: pos(best.u.s + lead, best.u.l), t: 0, d: fly, gun }); this.ev('lob', { side, i }); return; }
        const o = seen.sort((a, b) => this.far(b.u) - this.far(a.u))[0], src = { side, dart: true, tower: i };
        if (p.up === 'long') { const dx = (o.q.x - x) / o.d, dy = (o.q.y - y) / o.d; this.ev('beam', { side, i, x2: x + dx * gun.range, y2: y + dy * gun.range });
          seen.filter(k => { const a = (k.q.x - x) * dx + (k.q.y - y) * dy, b = Math.abs((k.q.x - x) * dy - (k.q.y - y) * dx); return a > 0 && b < 7 + UNITS[k.u.type].r; }).forEach((k, n) => this.hurt(k.u, gun.dmg, { ...src, bounced: !!n })); }
        else { const t = this.pull(o.u); this.ev('dart', { i, o: t, side }); this.hurt(t, gun.dmg, src); }
      });
    }
    fly(dt) {
      this.lobs = this.lobs.filter(b => { if ((b.t += dt) < b.d) return true; this.ev('blast', { x: b.to.x, y: b.to.y, r: b.gun.blast });
        this.units.forEach(u => { if (!u.alive || u.side === b.side) return; const q = pos(u.s, u.l); if (Math.hypot(q.x - b.to.x, q.y - b.to.y) < b.gun.blast + UNITS[u.type].r * .5) this.hurt(u, b.gun.dmg, { side: b.side, tower: b.i }); }); return false; });
      this.flung = this.flung.filter(f => { const v = 380 * dt; f.s += f.dir * v; f.left -= v;
        this.units.forEach(u => { if (u.alive && u.side === f.side && !f.hit.has(u.id) && Math.abs(u.s - f.s) < 13 && Math.abs(u.l - f.l) < 16) { f.hit.add(u.id); this.knock(u, f.dir * 14); this.hurt(u, 2, { side: f.by }); this.ev('bowl', { u }); } });
        return f.left > 0 && f.s > 4 && f.s < LEN - 4; });
    }
    knock(u, ds, light) {
      const foe = other(u.side), s0 = u.s; u.s = Math.max(4, Math.min(LEN - 4, u.s + ds / (light ? 1 + UNITS[u.type].r / 40 : UNITS[u.type].r / 8)));
      if (this.on(foe, 'domino')) { const q = Math.sign(ds), reach = Math.abs(u.s - s0) + 16; let n = 0; for (const o of this.units) if (n < 4 && o !== u && o.alive && o.side === u.side && (o.s - s0) * q > 0 && (o.s - s0) * q < reach && Math.abs(o.l - u.l) < 22) { n++; o.s = Math.max(4, Math.min(LEN - 4, o.s + q * 9)); this.hurt(o, 2, { side: foe, quiet: true }); } if (n) this.fire(foe, 'domino'); }
    }
    hurt(u, dmg, src) {
      if (!u.alive) return; if (u.paint && dmg < 900) {
        u.paint--; this.ev('splat', { u }); if (u.coat === 'glue' && src.u && src.u.alive) { src.u.slow = 5; src.u.cd = Math.max(src.u.cd, 1); } if (u.coat === 'glit') { const { s, l, side } = u; this.after(.03, () => this.burst({ s, l, side }, 4, 44)); } return; }
      if (u.shield && dmg < 900) { u.shield = 0; this.ev('block', { u }); return; }
      const plink = src.dart && u.type === 'R'; if (plink) dmg /= 2; u.hp -= dmg; this.ev('hit', { u, dmg, plink });
      if (src.dart && !src.bounced && this.on(src.side, 'rico')) { let b = null, bd = 64; for (const o of this.units) if (o.alive && o !== u && o.side !== src.side) { const q = Math.hypot(o.s - u.s, o.l - u.l); if (q < bd) { bd = q; b = o; } }
        if (b) this.after(.09, () => { if (b.alive) { this.fire(src.side, 'rico'); this.ev('bounce', { a: u, o: b }); this.hurt(b, 2, { ...src, bounced: true }); } }); }
      if (src.dart && this.on(src.side, 'sticky')) { if (u.slow <= 0) this.fire(src.side, 'sticky'); u.slow = 2.5; }
      if (!src.quiet && this.on(src.side, 'shove')) { this.fire(src.side, 'shove'); this.knock(u, (src.side === 'me' ? -1 : 1) * 13); }
      if (u.hp <= 0) this.smash(u, src);
    }
    // what a broken toy leaves behind for its own side
    wake(u) {
      const { s, l, side, type } = u, small = { derived: true };
      if (type === 'S' && this.has(side, 'S', 'peel') && this.peels.length < 40) this.peels.push({ s, l, side, t: this.t });
      if (type === 'R' && this.has(side, 'R', 'rebuild') && !u.up2) this.after(1.4, () => { const n = this.spawn(side, 'R', s, { ...small, l, up2: true }); if (n) { n.max = u.max; n.hp = u.max / 2; this.ev('fix', { u: n }); } });
      if (type === 'X' && this.has(side, 'X', 'cubs') && !u.cub) this.after(.25, () => { for (const k of [-1, 1]) this.spawn(side, 'X', s + k * 8, { ...small, cub: true, l: k * 9, hp: 22, max: 22, dmg: 4, size: .55 }); });
      if (this.on(side, 'avenge')) { let n = 0; this.units.forEach(o => { if (o.alive && o.side === side && Math.abs(o.s - s) < 85) { o.wild = 4; n++; } }); if (n) this.fire(side, 'avenge'); }
      if (this.on(side, 'boom')) this.after(.14, () => { this.fire(side, 'boom'); this.burst({ s, l, side }, 2.5, 36); });
      if (this.on(side, 'secret') && (type === 'R' || type === 'X' || type === 'B')) this.after(.2, () => { this.fire(side, 'secret'); for (let k = 0; k < (type === 'X' ? 6 : 3); k++) this.spawn(side, 'S', s + (k - 1) * 9, { ...small, l: (k % 2 ? 9 : -9) }); });
      if (this.on(side, 'again') && !u.redo && !u.derived) this.after(.8, () => { this.fire(side, 'again'); this.spawn(side, type, side === 'me' ? LEN - 4 : 4, { ...small, redo: true, max: u.max, hp: u.max, size: u.size }); });
    }
    smash(u, src) {
      u.alive = false; const { s, l, side, type } = u, foe = other(side), p = this[foe], small = { derived: true };
      if (side === 'them') { this.chain++; this.chainT = .9; this.bestChain = Math.max(this.bestChain, this.chain); } this.ev('break', { u, chain: this.chain });
      const paid = (u.derived ? 1 : Math.ceil(UNITS[type].cost * BOUNTY / (foe === 'me' ? Math.max(1, this.boost) : 1) * (u.max < UNITS[type].hp ? .5 : 1))) + (foe === 'me' && this.won('magnet') ? 1 : 0);
      p.coins += paid; p.broke++; if (src.tower !== undefined) p.tally.tower++; if (foe === 'me') this.ev('coin', { s, l, n: paid });
      if (this.on(foe, 'fifth') && p.broke % 5 === 0) { this.fire(foe, 'fifth'); this.spawn(foe, 'R', foe === 'me' ? LEN - 4 : 4, small); }
      if (this.on(foe, 'dinner') && p.broke % 10 === 0 && p.fort < p.max) { this.fire(foe, 'dinner'); p.fort = Math.min(p.max, p.fort + 6); this.ev('mend', { side: foe }); }
      if (this.on(foe, 'grow') && src.u && src.u.alive && (src.u.grown || 0) < 6) { const k = src.u; k.grown = (k.grown || 0) + 1; k.max += 3; k.hp = Math.min(k.max, k.hp + 6); k.dmg += .5; k.size += .09; this.fire(foe, 'grow'); this.ev('grow', { u: k }); }
      if (src.tower !== undefined && this.on(foe, 'popout')) this.after(.15, () => { this.fire(foe, 'popout'); this.spawn(foe, 'S', PAST[foe][src.tower], small); });
      if (src.u && src.u.alive && this.on(side, 'payback')) { const o = src.u; this[side].slots.forEach((q, i) => { if (q.on && q.kind === 'dart') { this.fire(side, 'payback'); this.after(.05 + i * .06, () => { if (o.alive) { this.ev('dart', { i, o, side }); this.hurt(o, GUN[q.up].dmg * 2, { side, dart: true, tower: i }); } }); } }); }
      this[side].slots.forEach((q, i) => { if (q.on && q.up === 'jar') { this[side].coins += this.hard(side) ? 2 : 1; this.ev('sip', { side, i, u, n: 1 }); } });
      if (this.on(foe, 'parts')) this.parts.push({ s, l, t: this.t, side: foe });
      if (this.on(foe, 'fling')) { this.fire(foe, 'fling'); this.flung.push({ s, l, dir: side === 'me' ? 1 : -1, side, type, by: foe, left: 170, hit: new Set([u.id]), size: u.size }); }
      if (this.on(foe, 'keepers') && src.u && !UNITS[src.u.type].dart && !u.turned && type !== 'X') this.after(.4, () => { this.fire(foe, 'keepers'); this.spawn(foe, type, s, { ...small, half: true, l, turned: true }); });
      this.wake(u);
    }
  }

  /* ---------- the kids: they spend like you do, each with their own habits ---------- */
  // how each toy does against each other, coin for coin. Measured with prototype 3’s duels (see git history)
  const VERSUS = { S: { S: 0, P: -.9, R: .6, B: .1, X: .45 }, P: { S: .9, P: 0, R: -.5, B: -.35, X: .2 }, R: { S: -.6, P: .5, R: 0, B: .3, X: -.2 }, B: { S: 0, P: .35, R: -.25, B: 0, X: -.6 }, X: { S: -.4, P: -.2, R: .2, B: .6, X: 0 } };
  const PLAIN = { likes: { S: 2, P: 2, R: 2, B: 1.5, X: 2.5 }, army: 3, pig: 2.2, bday: 2, tower: 2, push: 36, kinds: KINDS };
  class Kid {
    constructor(w, side = 'them', level) { this.w = w; this.side = side; this.d = side === 'them' ? KIDS[w.kid] : PLAIN; this.lv = level ?? w.level; this.wait = side === 'them' ? [7, 2, 1][this.lv] : 1; this.goal = null; }
    think(dt) {
      if ((this.wait -= dt) > 0 || this.w.phase !== 'play') return; const w = this.w, me = this.side, p = w[me], d = this.d; this.wait = [2.2, .9, .5][this.lv] * (.7 + w.rand() * .6);
      const worth = f => w.units.reduce((n, u) => n + (f(u) ? UNITS[u.type].cost * u.hp / UNITS[u.type].hp : 0), 0);
      const near = worth(u => u.side !== me && w.far(u) > .55), help = worth(u => u.side === me && w.far(u) < .5) + p.slots.reduce((n, s) => n + (s.on && s.kind === 'dart' ? s.up ? 22 : 12 : 0), 0) + p.queue.reduce((n, k) => n + UNITS[k].cost, 0);
      if (near > help * .9 && p.queue.length < 3) { if (near > 30 && w.rand() < .3) { const i = p.slots.findIndex(s => !s.on); if (i >= 0 && w.build(me, i, 'dart')) return; } for (let i = 0; i <= (me === 'them' ? w.house / 2 : 0); i++) { const k = this.best(); if (k) w.send(me, k); } return; }
      const bare = me === 'me' ? ORDER.filter(k => UNITS[k].age <= p.age && w.stickers(k).length) : [];
      if (!this.goal) { const g = [['army', d.army], ['pig', !p.nopig && p.pig < PIG.length && w.t < 200 ? d.pig : 0], ['bday', p.age < BDAY.length ? d.bday * (w[other(me)].age > p.age ? 1.6 : 1) : 0], ['tower', p.slots.some(s => !s.on || !s.up) ? d.tower : 0], ['stick', bare.length ? 1.4 : 0]]; let r = w.rand() * g.reduce((n, x) => n + x[1], 0); for (const [k, n] of g) if ((r -= n) <= 0) { this.goal = k; break; } this.goal ||= 'army'; }
      let done = false;
      if (this.goal === 'pig') done = w.pig(me);
      else if (this.goal === 'bday') done = w.birthday(me);
      else if (this.goal === 'stick') { this.want ||= bare[Math.floor(w.rand() * bare.length)]; const ids = w.stickers(this.want); done = !ids.length || w.sticker(this.want, ids[w.rand() < .5 ? 0 : ids.length - 1]); if (done) this.want = null; }
      else if (this.goal === 'tower') { const i = p.slots.findIndex(s => !s.on), j = p.slots.findIndex(s => s.on && !s.up); const ups = j >= 0 && Object.keys(BUILD[p.slots[j].kind].ups), kinds = this.d.kinds ? this.d.kinds.filter(k => w.open('b.' + k)) : ['dart']; if (!kinds.length) kinds.push('dart'); done = j >= 0 && (i < 0 || w.rand() < .5) ? w.upgrade(me, j, ups[w.rand() < .5 ? 0 : 1]) : i >= 0 && w.build(me, i, kinds[Math.floor(w.rand() * kinds.length)]); }
      else if (p.coins >= Math.min(90, d.push + w.t / 9)) { this.group(); done = true; }
      if (done) this.goal = null;
    }
    best() { // lean toward what they love and what answers the road. Sharper kids lean harder on answers.
      const w = this.w, p = w[this.side], n = { S: 6, P: 6, R: 6, B: 3, X: 3 }; w.units.forEach(u => { if (u.side !== this.side) n[u.type] += UNITS[u.type].cost; });
      const all = Object.values(n).reduce((a, b) => a + b, 0), can = ORDER.filter(k => UNITS[k].age <= p.age && UNITS[k].cost <= p.coins).map(k => { let v = 0; for (const f of ORDER) v += VERSUS[k][f] * n[f] / all; return [k, this.d.likes[k] * Math.pow(Math.max(.15, 1 + 1.3 * v), [0, 1, 1.5][this.lv])]; });
      let r = w.rand() * can.reduce((a, x) => a + x[1], 0); for (const [k, v] of can) if ((r -= v) <= 0) return k; return can.length ? can[0][0] : null;
    }
    group() { const w = this.w, p = w[this.side]; let left = w.room(this.side) - p.queue.length; const got = [], c0 = p.coins; while (left-- > 0) { const k = this.best(); if (!k) break; got.push(k); p.coins -= UNITS[k].cost; } p.coins = c0; const rank = { X: 0, R: 1, S: 2, P: 3, B: 4 }; got.sort((a, b) => rank[a] - rank[b]).forEach(k => w.send(this.side, k)); }
  }

  /* ---------- a run: eight houses up the street ---------- */
  class Run {
    constructor(seed = 1, o = {}) { const n = o.bag === 'tool' ? 2 : 3; Object.assign(this, { rnd: seed | 0 || 1, tier: o.tier || 0, bag: o.bag || 'school', locked: o.locked || [], friends: [], saved: 0, glossy: {}, house: 0, step: 'first', beaten: false, rules: [], trophies: [], walls: n, maxWalls: n, met: [], world: null, time: 0, chain: 0, choices: [] }); this.choices = this.fresh(3); }
    fresh(n, not = []) { return draw(this, Object.keys(RULES).filter(r => !this.rules.includes(r) && !not.includes(r) && !this.locked.includes('r.' + r)), n); } // rules you could still get
    static load(d) { const r = new Run(1); Object.assign(r, d); if (d.world) r.world = World.load(d.world); return r; }
    save() { return { ...this, world: this.world ? this.world.save() : null }; }
    first(r) { this.rules.push(r); if (this.bag === 'book' && this.rules.length < 3) this.choices = this.fresh(3); else this.street(); }
    street() { this.step = 'street'; this.world = null; const all = Object.keys(KIDS).filter(k => k !== 'sib' && !this.met.includes(k) && !this.locked.includes('k.' + k)), here = all.filter(k => KIDS[k].from <= this.house && KIDS[k].to >= this.house);
      this.choices = this.house === STREET.length - 1 ? ['sib'] : draw(this, here.length > 1 ? here : all, 2); }
    fight(kid) { this.met.push(kid); this.step = 'match'; this.world = new World(Math.floor(random(this) * 1e9) + 1, { kid, house: this.house, rules: this.rules, trophies: this.trophies, walls: this.walls, maxWalls: this.maxWalls, tier: this.tier, friends: this.friends, saved: this.saved, glossy: this.glossy, bag: this.bag, locked: this.locked }); return this.world; }
    finish() { // the match is over: what now?
      const w = this.world; this.time += w.t; this.chain = Math.max(this.chain, w.bestChain); this.walls = Math.max(0, w.walls('me')); this.house++; const won = this.beaten = w.phase === 'won';
      this.friends = won && w.won('pals') ? w.units.filter(u => u.alive && u.side === 'me').map(u => u.type).sort((a, b) => UNITS[b].cost - UNITS[a].cost).slice(0, 3) : []; this.saved = won && w.won('jarful') ? Math.min(60, w.me.coins) : 0;
      if (won && w.won('glossy') && w.first) (this.glossy[w.first[0]] ||= []).push(w.first[1]);
      if (w.phase === 'lost') { this.house--; this.step = 'lost'; } else if (w.last) this.step = 'won'; else if (w.phase === 'bed') { if (this.tier >= 2) this.walls = Math.max(1, this.walls - 1); this.street(); }
      else { this.step = 'official'; const mine = KIDS[w.kid].rule, all = [...new Set([...w.today, this.rules.includes(mine) ? this.fresh(1, w.today)[0] : mine])].filter(Boolean); if (all.length < 2) all.push(...this.fresh(1, all)); this.choices = all; } // already have theirs? They think of a new one
    }
    official(r) { if (r) this.rules.push(r); this.spoils(); }
    spoils() { this.step = 'spoils'; const hurt = this.walls < this.maxWalls; if (this.bag === 'book' && !hurt) return this.street(); this.choices = this.bag === 'book' ? [] : draw(this, Object.keys(TROPHIES).filter(k => !this.trophies.includes(k) && !this.locked.includes('t.' + k)), hurt ? 2 : 3); if (hurt) this.choices.push('fix'); }
    take(t) { if (t === 'fix') this.walls = Math.min(this.maxWalls, this.walls + (this.tier >= 4 ? 1 : 2)); else { this.trophies.push(t); if (t === 'card') { this.maxWalls++; this.walls++; } } this.street(); }
  }

  const api = { W, H, HALF, LEN, road, pos, SLOTS, UNITS, ORDER, AGES, BDAY, PIG, PIG_PAY, WALL, PITY, BUILD, KINDS, BAGS, DEEDS, chest, lockedIn, earn, PAST, TIERS, GUN, STICKERS, RULES, TROPHIES, KIDS, STREET, QUEUE, SUGAR, BEDTIME, World, Kid, Run, other };
  if (typeof module !== 'undefined') module.exports = api; else root.HR = api;
})(typeof window !== 'undefined' ? window : globalThis);
