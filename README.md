# House Rules (working title)

A portrait phone game: tower defense, light economy and lane battling, in runs of about 10 minutes.
Defend a cardboard fort from your sibling's toys. The rules you add apply to both sides.

## Decided so far
- One long winding road on a play rug. No panning, no turns, real-time movement.
- One purse of coins for everything: units, towers, economy, upgrades, emergency squads.
- Plan with no time limit, press go, watch the wave. Light involvement during it.
- No upgrade is only a bigger number. Rules change what pieces do or how they relate.
- Great runs can feel completely broken, but rarely.
- Between runs: new pieces that add options, and harder tiers.
- No sound, so every hit has to be seen.

## Prototype
`prototype/` is a grey-box for testing the loop, not final art or code. Open `prototype/index.html`.
- `sim.js`: the fight, pieces, waves and rules. Seeded, with no drawing.
- `game.js`: drawing, input, menus
- `balance.js`: bots with different spending habits. `node prototype/balance.js plans` or `rules`

History: prototype 1 (five lanes, turn-based) is in git at the previous commit. It was hard to
follow and the stepped turns weren't fun to watch.
