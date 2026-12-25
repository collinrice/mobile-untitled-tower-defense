// Plays the game with real taps on an emulated iPhone. SHOTS=/some/dir node prototype/playtest.js a|b
//   a: first screens and a real match, tower menu, resume after reload    b: forced wins up the street, late game, overtime, loss
// Needs Playwright (NODE_PATH=$(npm root -g) if it is installed globally).
const { chromium, devices } = require('playwright'); const part = process.argv[2] || 'a';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text()));
  await p.goto('file://' + __dirname + '/index.html'); const shot = n => p.screenshot({ path: `${process.env.SHOTS || require('os').tmpdir()}/${n}.png` });
  const pick = i => p.locator('#sheet .pick').nth(i).tap(), unit = i => p.locator('#units .buy').nth(i).tap(), buy = i => p.locator('#buys .buy').nth(i).tap(), wait = ms => p.waitForTimeout(ms);
  await wait(300); if (part === 'a') await shot('1title'); await pick(0); await wait(150); if (part === 'a') await shot('2first'); await pick(0); await wait(150); if (part === 'a') await shot('3street'); await pick(0); await wait(200);
  if (part === 'a') { // a real match
    await shot('4match'); console.log('held at start', await p.evaluate(() => __hr.held && __hr.w.t === 0)); await buy(1); await wait(100); await shot('5stickers'); await unit(0); await wait(100); await shot('6sticker'); await unit(0); await wait(100);
    console.log('sticker', JSON.stringify(await p.evaluate(() => __hr.w.me.stick)), 'coins', await p.evaluate(() => __hr.w.me.coins | 0));
    const t0 = Date.now(); let n = 0, bday = false; while (Date.now() - t0 < 38000) { const s = await p.evaluate(() => ({ ph: __hr.w.phase, step: __hr.run.step, c: __hr.w.me.coins, q: __hr.w.me.queue.length, pig: __hr.w.me.pig })); if (s.step !== 'match') break; if (s.ph === 'pick') { await shot('7birthday'); await pick(0); bday = true; } else if (s.pig < 1 && s.c > 18) await buy(0); else if (s.pig && !bday && s.c > 45) await buy(2); else if (s.q < 3 && s.c > 4 && (bday || n % 3 === 0)) await unit(n % 2); n++; await wait(250); }
    await shot('8mid'); const v = await p.evaluate(() => __hr.view()); const box = await p.locator('#cv').boundingBox(); await p.touchscreen.tap(box.x + v.ox + 244 * v.sc, box.y + v.oy + 424 * v.sc); await wait(150); await shot('9tower'); console.log('held in tower menu', await p.evaluate(() => __hr.held)); await unit(0); await wait(200); console.log('t', await p.evaluate(() => __hr.w.t | 0));
    await wait(2200); await p.reload(); await wait(300); await shot('10resume'); await pick(0); await wait(200); console.log('resumed t', await p.evaluate(() => __hr.w.t | 0), 'rules', await p.evaluate(() => __hr.w.me.rules.join()));
  } else { // forced: win, walk the whole street, lose, bedtime
    const end = async f => { await unit(0); await p.evaluate(f); await wait(2000); };
    for (let h = 0; h < 5; h++) { if (h === 2) await end(() => { __hr.w.t = 329.9; }); else { if (h === 1) await p.evaluate(() => { __hr.w.me.fort = 60; __hr.w.today.push('boom'); __hr.w.me.rules.push('boom'); }); await end(() => { __hr.w.them.fort = 0; }); if (h < 2) await shot('b-official' + h); await pick(0); await wait(100); if (h < 2) await shot('b-spoils' + h); await pick(h === 1 ? 2 : 0); await wait(100); } console.log(h, await p.evaluate(() => [__hr.run.step, __hr.run.house, __hr.run.walls, __hr.run.rules.join(), __hr.run.trophies.join()].join(' | '))); if (h === 2 || h === 4) await shot('b-street' + h); await pick(0); await wait(200); }
    await unit(0); await p.evaluate(() => { const w = __hr.w; w.me.age = 3; w.me.coins = 900; ['S', 'P', 'R', 'B', 'X'].forEach((k, i) => { w.sticker('me', k, i % 2 ? 'a' : 'b'); for (let j = 0; j < 7; j++) { w.spawn('me', k, 800 - j * 20); w.spawn('them', k, 380 + j * 20); } }); w.tower('me', 0); w.tower('me', 1); w.tower('me', 1, 'long'); w.me.slots[0].on = 1; }); await wait(1200); await shot('b-late');
    console.log('fps', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); (function f() { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(n / 2); })(); })));
    await p.evaluate(() => { const w = __hr.w; w.phase = 'play'; w.t = 329.9; w.me.fort = w.them.fort = 100; }); await wait(700); console.log('awake', await p.evaluate(() => __hr.w.awake)); await p.evaluate(() => { __hr.w.me.fort = 0; }); await wait(2000); await shot('b-lost'); console.log(await p.evaluate(() => __hr.run.step)); await pick(0); await wait(100); console.log('again', await p.evaluate(() => __hr.run.step));
  }
  console.log(part, 'errors', JSON.stringify(errs)); await b.close();
})();
