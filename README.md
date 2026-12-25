# House Rules (working title)

A portrait phone game: two toy forts, one road. You and your sibling spend pocket money on toys,
towers and birthdays, and every rule you add applies to both sides.

## Decided so far
- One long winding road. No panning, no turns, real-time movement.
- Fort against fort. The sibling plays by exactly the same rules, costs and commands as you.
- One purse for everything: toys, towers, economy, birthdays.
- Birthdays are the tech tree: each unlocks a toy and lets you add one of three house rules.
- Order and timing matter. Everyone marches at one pace, so the order you send is the order that arrives.
- "Time out" freezes the game for as long as you like, and you can still spend.
- Three walls per fort. Losing one throws the attackers back, so a match has comebacks.
- Great runs can feel completely broken, but rarely. No upgrade is only a bigger number.
- No sound, so every hit has to be seen.

## Prototype
`prototype/` is a grey-box for testing the loop, not final art or code. Open `prototype/index.html`.
- `sim.js`: the fight, toys, rules and the sibling. Seeded, with no drawing.
- `game.js`: drawing, input, menus
- `balance.js`: headless matches. `node prototype/balance.js levels|styles|rules|skill|duels|armies [n]`

## History (in git)
1. Five lanes, turn-based. Hard to follow, and stepped turns weren't fun to watch.
2. One road, ten waves, building spots and a rally flag. Readable, but coin choices felt flat and
   interest dropped around wave 5. The flag wasn't fun.
3. Fort against fort, inspired by Age of War. Current.
