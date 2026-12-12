# TIDEBINDER — Chart the Drowning Deep

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adityapramana24-creator/tidebinder-deckbuilder/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adityapramana24-creator/tidebinder-deckbuilder/reward.svg)

A 3D roguelike deckbuilder on a lantern-lit ship deck. Bind the tide or drown by it.

**72 unique cards • 24 relics • 24 foes (3 bosses) • 3 acts × 15 floors** of branching
chart — elites, shops, rests, events and treasure between you and the TIDEMOTHER.

## The tide is the deck

- **FLOW tide** empowers attacks (+1 damage, energy cards sing).
- **EBB tide** guards you (block, draw and status cards swell).
- The tide turns every two turns — or flip it yourself with tide cards and build
  your whole turn around the water.
- Four card families: Riptide (attack), Knotward (defense), Lantern Wake
  (draw/energy), Abyssal Oath (scaling/status). Six statuses: Soaked, Barnacled,
  Reef, Weak, Vulnerable, Strength.
- Draft 1 of 3 after every fight (or skip — thinning is strength), buy relics and
  potions at the Drowned Market, cut cards forever, upgrade at lantern rests.

## Play

Open `game/index.html` in a desktop browser (three.js is vendored locally, no
network needed), or serve the folder: `python3 -m http.server --directory game`.

Click a card, then a foe. Keys 1–9 play cards, E ends the turn. Enemy intent is
always shown above each foe — plan around it.

## Structure

- `game/src/data.js` — all 72 cards, 24 relics, 24 foes, events, potions
- `game/src/engine.js` — run state, map generation, combat rules
- `game/src/render3d.js` — three.js ship, captain and sea-monster models
- `game/src/main.js` — screens, HUD, cards, shop, events
- `game/src/audio.js` — procedural WebAudio shanty and effects
- `main.ts` — make.fun hand-in (copies game/ + screenshots/, writes dossier.json)

Built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

---

Join make.fun: https://make.fun/?ref=5435dmkf
