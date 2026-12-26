# House Rules (working title)

A portrait phone roguelike: two toy forts, one road. Fight your way up a street of six kids, bending
the rules of play as you go.

## Decided so far
- One long winding road. No panning, no turns, real-time movement. Fort against fort.
- **House rules are only ever yours.** Kids differ by their toys, stickers, buildings and habits.
- One purse for everything: toys, buildings, piggy bank, stickers, birthdays.
- **Three building spots, one building each, one of two upgrades.** Towers defend; lemonade stand, workshop
  and paint stand react to toys walking past or being sent, so they combine with rules and with each other.
- **Four stickers per toy, two dealt each match.** Put one on, or both for double.
- Order matters. Everyone marches at one pace, so the order you send is (mostly) the order that arrives.
- Losing a wall throws the attackers back, so a match has comebacks.
- Great runs can feel completely broken, but rarely. No upgrade is only a bigger number.
- No sound, ever, so every hit has to be seen. **Screen shake stays tiny**: only a falling wall, a hit on your
  own fort, a Bear going down and the end of a match may move the screen.
- The game waits while you read a choice.
- Holding a toy button keeps sending for as long as the finger is down, also when the line is full.

## Three layers of progress
| Layer | What | How long it lasts |
| --- | --- | --- |
| Match | Coins, birthdays (new toy + a rule), buildings, stickers | Until the match ends |
| Run | One rule made official after each win, then a trophy *or* fort repairs. Fort damage carries over | Until the run ends |
| Permanent | Toy chest (20 goals that unlock rules, stickers, buildings, trophies, kids and bags), bags with a trade-off, six streets that get harder | Forever |

A run is eight houses: a choice of two kids at each, your big sibling at the end. If a match reaches bedtime (5:30)
it is called off: you move on without a prize. The last one plays to the end. Unlocks add options, never raw power.

## Prototype
`prototype/` tests the loop. Open `prototype/index.html`.
- `sim.js`: the match (`World`), the kids (`Kid`) and the run (`Run`). Seeded, with no drawing.
- `art.js`: the craft box. Crayon, cut paper, cardboard, tape and stroke lettering, all made in code.
- `toys.js`: every picture: toys (with their stickers on), towers, forts and damage, kids, icons, yards, houses.
- `paper.js`: paper for the page: buttons, notes, signs and full-screen backgrounds, cut to each element's size.
- `game.js`: the board, the controls and the screens
- `balance.js`: headless bots. `node prototype/balance.js runs|kids|rules|trophies|solo|skill|chest [n] [only]`.
  `BOOST`, `SEED`, `TIER`, `BAG` and `NEW=1` (empty toy chest) change the setup, see the top of the file.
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
   harder streets. Much less screen shake, faster hold to send. Current.
