# House Rules (working title)

A portrait phone roguelike: two toy forts, one road. Fight your way up a street of six kids, bending
the rules of play as you go.

## Decided so far
- One long winding road. No panning, no turns, real-time movement. Fort against fort.
- **House rules are only ever yours.** Kids differ by their toys, stickers, towers and habits.
- No difficulty levels. Early houses are easier, later kids are richer, sharper and have more walls.
- One purse for everything: toys, towers, piggy bank, stickers, birthdays.
- Order matters. Everyone marches at one pace, so the order you send is (mostly) the order that arrives.
- Losing a wall throws the attackers back, so a match has comebacks.
- Great runs can feel completely broken, but rarely. No upgrade is only a bigger number.
- No sound, ever, so every hit has to be seen.
- The game waits while you read a choice. There is no separate pause button (nobody used it).

## Three layers of progress
| Layer | What | How long it lasts |
| --- | --- | --- |
| Match | Coins, birthdays (new toy + a rule), towers, one of two stickers per toy | Until the match ends |
| Run | One rule made official after each win, then a trophy *or* fort repairs. Fort damage carries over | Until the run ends |
| Permanent | Not built. New toys, rules, kids and starting choices. Options, never raw power | Forever |

Runs differ through the opening rule (one of three) and a choice of two kids at every house.
If a match reaches bedtime (5:30) it is called off: you move on without a prize. The last one plays to the end.

## Prototype
`prototype/` tests the loop. Open `prototype/index.html`.
- `sim.js`: the match (`World`), the kids (`Kid`) and the run (`Run`). Seeded, with no drawing.
- `art.js`: the craft box. Crayon, cut paper, cardboard, tape and stroke lettering, all made in code.
- `toys.js`: every picture: toys (with their stickers on), towers, forts and damage, kids, icons, yards, houses.
- `paper.js`: paper for the page: buttons, notes, signs and full-screen backgrounds, cut to each element's size.
- `game.js`: the board, the controls and the screens
- `balance.js`: headless bots. `node prototype/balance.js runs|kids|rules|trophies|solo|skill [n] [only]`.
  `BOOST=.6,1.1,...` overrides how rich each house is, `SEED=12` shifts the seeds so runs can be split up.
- `playtest.js`: plays it with real taps on an emulated iPhone and saves screenshots.

## Look and controls
- Made by a kid at a kitchen table: wax crayon, cut paper, corrugated cardboard. No downloaded art, one Google font.
- Yours: yellow, smiling, paper hats, white paper edge. Theirs: red, hatched, scowling, spiky, dark paper edge.
  The two sides have to read by brightness and outline too, not only by hue.
- Nothing is painted during a fight. Sprites are drawn once, ahead of time while a menu is open (`warm` in `game.js`).
  Packing them onto one shared sheet was tried and was much slower in testing.
- Rules are taped to the playmat in the gaps between the road, and light up when they fire. Tap one to read it.
- Hold a toy to keep sending it. Tap a toy in the line to put it back. The bar behind a price fills as you save.
- Every house has its own yard. First-time tips show once each (`house-rules-tips` in localStorage).

## History (in git)
1. Five lanes, turn-based. Hard to follow, and stepped turns weren't fun to watch.
2. One road, ten waves, building spots and a rally flag. Readable, but coin choices felt flat and
   interest dropped around wave 5. The flag wasn't fun.
3. Fort against fort, inspired by Age of War. The right direction, but repetitive by the second match,
   and no spending choice was hard. Rules applied to both sides.
4. A run up the street, rules for the player only, stickers, trophies. Current.
