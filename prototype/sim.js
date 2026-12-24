// House Rules: battle simulation.
// Pure and deterministic: same setup in, same timeline out. No drawing, no clock.
// Both sides run through exactly the same code. That symmetry is the game.
(function (root) {
  const COLS = 5, ROWS = 9, MY_ROW = 6, THEIR_ROWS = 5, BELL = 64;

  const TOYS = {
    B: { name: 'Block', hp: 6, dmg: 1, pace: 2, text: 'Tough. Bonks the toy right in front of it.' },
    P: { name: 'Popper', hp: 2, dmg: 1, pace: 1, range: 4, text: 'Fires a dart up its lane, 4 squares.' },
    S: { name: 'Spinner', hp: 4, dmg: 1, pace: 1, text: 'Hits every enemy touching it, corners too.' },
    X: { name: 'Big Bear', hp: 26, dmg: 3, pace: 2, text: 'Their favorite. Costs 5 hearts if it gets in.' },
  };

  const RULES = {
    shove:   { name: 'Shovesies', text: 'Toys that get hit are pushed back a square.' },
    bonk:    { name: 'Dominoes', text: 'A toy pushed into something hurts both, and pushes it too.', needs: 'shove' },
    slip:    { name: 'Socks on', text: 'Pushed toys slide until something stops them.', needs: 'shove' },
    pop:     { name: 'Big boom', text: 'Broken toys explode and hurt everything around them.' },
    fling:   { name: 'Return to sender', text: 'Broken toys get flung home and clobber the first toy in the way.' },
    revenge: { name: 'Avenge me', text: 'When a toy breaks, friends touching it take a turn right away.' },
    rico:    { name: 'Bouncy darts', text: 'Darts bounce into the nearest other toy. Any toy.' },
    again:   { name: 'Do-over', text: 'The first time a toy breaks, it comes back where it started.' },
    buddy:   { name: 'Buddy system', text: 'Toys beside a matching friend take twice as many turns.' },
    keep:    { name: 'Go again', text: 'Break a toy and you get another turn right away.' },
    follow:  { name: 'Follow the leader', text: 'When a toy takes a turn, the friend right behind it goes too.' },
    split:   { name: 'Secret inside', text: 'Broken Blocks turn into Poppers.' },
  };

  function simulate({ mine, theirs, rules, charge }) {
    const R = new Set(rules), toys = [], beats = [];
    let uid = 0, leaked = 0, longest = 0;
    const add = (side, t, back) => {
      const d = TOYS[t.type];
      const o = { id: uid++, side, type: t.type, hp: d.hp, r: t.r, c: t.c, hr: t.r, hc: t.c, back: !!back, wait: 0, alive: true };
      toys.push(o); return o;
    };
    theirs.forEach(t => add('them', t)); mine.forEach(t => add('me', t));
    const cast = toys.map(t => ({ ...t }));
    const at = (r, c) => toys.find(t => t.alive && t.r === r && t.c === c);
    const fwd = t => t.side === 'me' ? -1 : 1;          // toward the opponent
    const near = (t, d) => toys.filter(o => o.alive && o !== t && Math.max(Math.abs(o.r - t.r), Math.abs(o.c - t.c)) <= d);

    let step, next, pending = [];
    const ev = e => step.push(e);
    const later = f => next.push(f);

    function targets(t) {
      const foe = o => o.side !== t.side;
      if (t.type === 'S') return near(t, 1).filter(foe);
      const reach = t.type === 'P' ? TOYS.P.range : 1;
      for (let i = 1; i <= reach; i++) { const o = at(t.r + fwd(t) * i, t.c); if (o && foe(o)) return [o]; }
      return [];
    }
    function act(t, why) {
      if (!t.alive) return false;
      const T = targets(t); if (!T.length) return false;
      if (why) ev({ k: 'rule', rule: why, id: t.id });
      strike(t, T); return true;
    }
    function strike(t, T) {
      ev({ k: 'act', id: t.id, type: t.type, to: T.map(o => o.id), at: T.map(o => [o.r, o.c]) });
      T.forEach(o => hit(o, TOYS[t.type].dmg, t.type === 'P' ? 'dart' : 'hit', t));
      if (R.has('follow')) { const r = t.r - fwd(t), c = t.c, s = t.side;
        later(() => { const b = at(r, c); if (b && b.side === s && b !== t) act(b, 'follow'); }); }
    }
    function hit(t, dmg, kind, src) {
      if (!t.alive) return;
      t.hp -= dmg; ev({ k: 'hit', id: t.id, hp: Math.max(0, t.hp), dmg, kind });
      if (kind === 'dart' && R.has('rico')) { const from = [t.r, t.c];
        later(() => {
          const o = near({ r: from[0], c: from[1] }, 2).filter(o => o !== t && o !== src)
            .sort((a, b) => Math.hypot(a.r - from[0], a.c - from[1]) - Math.hypot(b.r - from[0], b.c - from[1]) || a.id - b.id)[0];
          if (o) { ev({ k: 'rule', rule: 'rico' }); ev({ k: 'rico', from, to: [o.r, o.c] }); hit(o, 1, 'bounce', src); }
        });
      }
      if (t.hp <= 0) return smash(t, src);
      if (R.has('shove') && kind !== 'wall') later(() => push(t));
    }
    function push(t) {
      if (!t.alive) return;
      const d = -fwd(t); let r = t.r, block = null; const from = t.r;
      for (let i = 0; i < (R.has('slip') ? ROWS : 1); i++) {
        const n = r + d; if (n < 0 || n >= ROWS) { block = 'wall'; break; }
        const o = at(n, t.c); if (o) { block = o; break; } r = n;
      }
      if (r !== from) { t.r = r; t.wait = 1; ev({ k: 'rule', rule: R.has('slip') ? 'slip' : 'shove' }); ev({ k: 'push', id: t.id, r, c: t.c }); }
      if (block && R.has('bonk')) {
        ev({ k: 'rule', rule: 'bonk' }); ev({ k: 'bonk', id: t.id });
        hit(t, 1, 'wall', null); if (block !== 'wall') hit(block, 1, 'bonk', null);
      }
    }
    function smash(t, src) {
      t.alive = false; ev({ k: 'break', id: t.id, r: t.r, c: t.c });
      const { r, c, side } = t;
      if (R.has('fling')) later(() => {
        const d = -fwd(t); let n = r + d, o = null;
        while (n >= 0 && n < ROWS && !(o = at(n, c))) n += d;
        ev({ k: 'rule', rule: 'fling' }); ev({ k: 'fling', side, type: t.type, from: [r, c], to: [n, c] });
        if (o) hit(o, 2, 'hit', null);
      });
      if (R.has('pop')) later(() => { ev({ k: 'rule', rule: 'pop' }); ev({ k: 'pop', r, c }); near({ r, c }, 1).forEach(o => hit(o, 1, 'pop', null)); });
      if (R.has('revenge')) later(() => near({ r, c }, 1).filter(o => o.side === side).forEach(o => act(o, 'revenge')));
      if (R.has('keep') && src && src.alive && src.side !== side) later(() => act(src, 'keep'));
      if (R.has('split') && t.type === 'B') later(() => { if (!at(r, c)) spawn(add(side, { type: 'P', r, c }, true), 'split'); });
      if (R.has('again') && !t.back) pending.push(t);
    }
    function spawn(o, rule) { ev({ k: 'rule', rule }); ev({ k: 'spawn', id: o.id, side: o.side, type: o.type, r: o.r, c: o.c, hp: o.hp }); }
    const buddies = t => R.has('buddy') && toys.some(o => o.alive && o !== t && o.side === t.side && o.type === t.type && Math.abs(o.r - t.r) + Math.abs(o.c - t.c) === 1);

    for (let b = 0; b < BELL; b++) {
      const steps = []; next = [];
      const flush = () => { let n = 0; while (next.length && n++ < 80) { const q = next; next = []; step = []; q.forEach(f => f()); if (step.length) steps.push(step); } longest = Math.max(longest, steps.length); };
      step = [];
      pending = pending.filter(t => { if (at(t.hr, t.hc)) return true; const o = add(t.side, { type: t.type, r: t.hr, c: t.hc }, true); spawn(o, 'again'); return false; });
      // tick: everyone strikes at once. tock: everyone moves. Buddies strike on both.
      const tick = b % 2 === 0;
      const ready = toys.filter(t => t.alive && (tick || buddies(t))).map(t => ({ t, T: targets(t) })).filter(x => x.T.length);
      ready.forEach(({ t, T }) => {
        if (!tick) ev({ k: 'rule', rule: 'buddy' });
        strike(t, T);
      });
      if (step.length) steps.push(step);
      flush();
      if (!tick) {
        step = [];
        const walkers = toys.filter(t => t.alive && (charge || t.side === 'them'))
          .sort((a, z) => (a.side === z.side ? fwd(a) * (z.r - a.r) : 0) || a.id - z.id);
        for (const t of walkers) {
          if (t.wait) { t.wait--; continue; }
          if (((b - 1) / 2) % TOYS[t.type].pace) continue;
          if (targets(t).length) continue;
          const n = t.r + fwd(t);
          if (n >= ROWS) { t.alive = false; leaked += t.type === 'X' ? 5 : 1; ev({ k: 'leak', id: t.id, cost: t.type === 'X' ? 5 : 1 }); continue; }
          if (n < 0 || at(n, t.c)) continue;
          t.r = n; ev({ k: 'move', id: t.id, r: n, c: t.c });
        }
        if (step.length) steps.push(step);
      }
      beats.push(steps);
      if (!toys.some(t => t.alive && t.side === 'them') && !pending.some(t => t.side === 'them')) break;
    }
    const left = toys.filter(t => t.alive && t.side === 'them');
    const late = left.reduce((n, t) => n + (t.type === 'X' ? 5 : 1), 0);
    return { cast, beats, leaked, late, lost: leaked + late, left: left.map(t => t.id), longest };
  }

  // Their line-ups, top row first. Drawn by hand: each one asks a different question.
  const WAVES = [
    [['.....', '.B.S.'], ['.....', '..SS.'], ['.P...', '...S.']],
    [['..P..', '.S.S.'], ['.P.P.', '..B..'], ['.....', 'S...S', '..B..']],
    [['.P.P.', '.B.B.', '..S..'], ['S...S', 'S...S'], ['..P..', 'BSSB.']],
    [['P...P', '.SSS.', '.B.B.'], ['..P..', '..S..', '.BSB.', '..P..'], ['SS...', 'SS...', 'BB.P.']],
    [['.PPP.', '.....', 'SSSSS', '.B.B.'], ['P.P.P', 'S.S.S', 'BSBSB'], ['.....', 'SSS..', '.PPP.', '.BB..']],
    [['P.P.P', 'S.S.S', 'B.B.B'], ['.P.P.', 'S.S.S', 'BSBSB', '.....'], ['SP.P.', 'SPS..', 'BSBS.', '.B.B.']],
    [['P.P.P', 'SSSSS', 'S.B.S', 'B.B.B'], ['.PPP.', 'BSSSB', 'S.P.S', 'B.S.B'], ['PSPSP', 'SPSPS', 'B.B.B', '..B..']],
    [['P.X.P', 'S.S.S', 'PSBSP', 'B.B.B'], ['..X..', 'PSPSP', 'BS.SB', 'S.B.S'], ['PPXPP', '.....', 'SSSSS', 'BB.BB']],
  ];
  const parse = g => g.flatMap((row, r) => [...row].map((type, c) => ({ type, r, c })).filter(t => t.type !== '.'));

  const api = { COLS, ROWS, MY_ROW, THEIR_ROWS, BELL, TOYS, RULES, WAVES, parse, simulate, HEARTS: 10, MAX_RULES: 5, START: ['B', 'B', 'P', 'P', 'S'], START_CHARGE: ['B', 'P', 'P'] };
  if (typeof module !== 'undefined') module.exports = api; else root.HR = api;
})(typeof window !== 'undefined' ? window : globalThis);
