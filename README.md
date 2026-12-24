# House Rules (working title)

A portrait phone game: tower defense meets run-based deckbuilder. Defend a cardboard
fort from your sibling's toys. After each wave you pick a new rule, and it applies to both sides.

## Decided so far
- Plan with no time limit, press go, watch a short wave, pick 1 of 3, repeat. Runs of about 10 minutes.
- No upgrade is only a bigger number. Rules change what pieces do or how they relate.
- Great runs can feel completely broken, but rarely.
- Between runs: new pieces that add options, and harder tiers.
- No sound, so every hit has to be seen.

## Open question
Hold the fort (tower defense) or Charge (lane battler)? The prototype has both.

## Prototype
`prototype/` is a grey-box for testing the loop, not final art or code. Open `prototype/index.html`.
- `sim.js`: deterministic battle rules, pieces, waves
- `game.js`: input, drawing, run flow
- `balance.js`: bots that play full runs, `node prototype/balance.js 100 hold|charge|waves`
