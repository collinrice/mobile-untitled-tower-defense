# House Rules (working title)

A portrait phone roguelike: two toy forts, one road. Fight your way up a street of six kids, bending
the rules of play as you go.

## Decided so far
- One long winding road. No panning, no turns, real-time movement. Fort against fort.
- **House rules are only ever yours.** Kids differ by their toys, stickers, buildings and habits.
- One purse for everything: toys, buildings, piggy bank, stickers, birthdays.
- **Three building spots, six buildings, one of each.** Toys walk past the spots in order, so what you send, in which
  order, and which building comes first all matter. Each has one of two upgrades. Taking one down pays back half.
- **No endless money.** Copied and free toys must never pay for themselves. (In prototype 5, two lemonade stands plus
  copying rules did, and with unlimited coins there was nothing left to decide.)
- **Loopholes: 12 pairs of rules that make something new together.** Each rule has at most one partner, and cards
  always show it, so a run can be planned. They are the main strategy of a run.
- **Dares: from house 2 on, one of the two kids asks for a handicap** and gives a bigger prize (two rules, or two things).
- **No all or nothing.** The bug behind it: attackers got stuck on fresh toys at the gate, so only an overwhelming army
  could score. Now a decent attack always does something:
  - On the last stretch of road toys *charge*: they run at the fort and ignore everyone. Each one tears off a piece and
    runs home with it. (A chalk line where toys hurt the fort from a distance was tried and rejected.)
  - When a wall falls, the attackers run home with the cardboard (toys you paid for pay back 40%), and whoever lost the
    wall tips out the toy box: a free rush that grows with the army that did it.
  - The first lost match of a run costs one rule, not the run.
- **Four stickers per toy, two dealt each match.** Put one on, or both for double.
- Order matters. Everyone marches at one pace, so the order you send is (mostly) the order that arrives.
- Great runs can feel completely broken, but rarely. No upgrade is only a bigger number.
- No sound, ever, so every hit has to be seen. **Screen shake stays tiny**: only a falling wall, a hit on your
  own fort, a Bear going down and the end of a match may move the screen.
- The game waits while you read a choice.
- Holding a toy button keeps sending for as long as the finger is down, also when the line is full.

## Words
- Plain, short, spoken English, from a kid's point of view. Say what happens, then stop.
- One word per thing: toys *break*, *walk past*, are *sent*, and go *wild* (always explained: faster, and twice the hits).
- "Theirs" and "yours" must be clear in every sentence. No "it" that could mean two things.
- A rule has to change how you play. If it is only a bigger number, rewrite it.

## Three layers of progress
| Layer | What | How long it lasts |
| --- | --- | --- |
| Match | Coins, birthdays (new toy + a rule), buildings, stickers | Until the match ends |
| Run | One rule made official after each win, then a trophy *or* fort repairs. Fort damage carries over | Until the run ends |
| Permanent | Toy chest (23 goals that unlock rules, stickers, buildings, trophies, kids and bags), bags with a trade-off, six streets that get harder | Forever |

A run is eight houses: a choice of two kids at each, your big sibling at the end. If a match reaches bedtime (5:30)
whoever smashed more walls wins. If you weren't ahead, you move on without a prize. Lose a match and you give up a rule,
patch your fort to 2 walls and move on. Lose a second and the run is over. The last match has no bedtime. Unlocks add options, never raw power.

## Prototype
`prototype/` tests the loop. Open `prototype/index.html`.
- `sim.js`: the match (`World`), the kids (`Kid`) and the run (`Run`). Seeded, with no drawing.
- `art.js`: the craft box. Crayon, cut paper, cardboard, tape and stroke lettering, all made in code.
- `toys.js`: every picture: toys (with their stickers on), towers, forts and damage, kids, icons, yards, houses.
- `paper.js`: paper for the page: buttons, notes, signs and full-screen backgrounds, cut to each element's size.
- `game.js`: the board, the controls and the screens
- `balance.js`: headless bots. `node prototype/balance.js runs|kids|rules|trophies|solo|skill|chest|dares [n] [only]`.
  `BOOST`, `SEED`, `TIER`, `BAG`, `PLAN=1` (picks rules that go together), `DARE` and `NEW=1` (empty toy chest) change the setup, see the top of the file.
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
4. A run up the street, rules for the player only, stickers, trophies, then the crayon and cardboard look.
   "Properly enjoyable", but the shake was far too much and it wanted more depth, length and difficulty.
5. More of everything that worked: buildings, twenty stickers, 25 rules, eight houses, a toy chest, bags and
   harder streets. Much less screen shake, faster hold to send. Fun, but the money ran away and it wanted more strategy.
6. Strategy: loopholes, dares, two new buildings, one of each, order matters. Eight flat rules rebuilt. All wording redone. Fun, but matches and runs were all or nothing.
7. Closer matches: charges, toy box rushes, a second chance. Current.
