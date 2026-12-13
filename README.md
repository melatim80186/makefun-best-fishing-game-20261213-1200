# Tideledger — 12 species, 4 spots, tension fights, shop and day log

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game in the browser: one day on the pier, dawn to dusk.
Earn **320 coins** and land the legendary **Glass Koi** before 19:00.

![Tension fight on the Deep Channel](screenshots/1-tension-fight.jpg)

## How to play

1. **Choose** a spot (keys `1`–`4`) and bait (`Q`/`W`/`E`). Species care about
   spot, bait, depth zone, hour and weather — Sunny Shallows is fast and small,
   the Deep Channel is slow and heavy, Lantern Pier glows at dusk.
2. **Cast**: move the mouse to aim, hold `SPACE` or mouse to charge the power
   meter, release to cast into the NEAR / MID / FAR depth zone you want.
3. **Read the bite**: fish shadows gather at the bobber. Small dips are nibbles
   — striking then scares the fish and wastes the bait. The real bite plunges
   the bobber with a `!` marker; strike inside the shrinking ring.
4. **Fight**: hold to reel, release to give line. Keep tension in the GREEN to
   drain the fish's stamina. A flash warns of a surge — ease off or the line
   snaps in the red; too much slack and it shakes free. Each species fights
   differently: steady pullers, bursty surgers, deep divers, dancers, and the
   long tricky Glass Koi.
5. **Ledger**: every catch is counted in the log with species, weight and coin
   value. Sell all (`S`), then spend on gear that visibly changes later fights:
   a better rod (wider green zone, faster reel), stronger line (higher snap
   threshold), a bait box (cheaper packs) and a lucky charm (rarer bites).

Weather (calm / breeze / drizzle) rolls through the day and changes bite speed
and surge strength. The sky runs dawn to dusk; at 19:00 the day is graded.

## Controls

| Input | Action |
| --- | --- |
| Mouse move | Aim the cast |
| Hold / release `SPACE` or mouse | Charge and cast · strike the bite · reel / give line |
| `1`–`4` | Switch spot (takes day time) |
| `Q` / `W` / `E` | Choose bait (click the active bait to buy a pack) |
| `S` | Sell the whole catch log |
| `G` | Species guide (12 species, discovered vs silhouette) |
| `H` | Help · `P` pause · `R` restart the day |

## Features

- 12 original species with distinct drawn shapes, patterns and fight
  personalities (steady, bursty surger, deep diver, dancer, legend)
- 4 spots × 3 baits × 3 depth zones × hour × weather all bend the bite odds
- Bite-reading: nibble fake-outs vs the plunging real bite with a timing ring
- Tension fights: reel vs give line, telegraphed surges, snap and slack-escape
- Catch log with the day's worth, sell-all, and a 4-upgrade shop
- Dawn-to-dusk sky, rolling weather, species guide, day grade at dusk
- Canvas art and WebAudio sound only — zero assets, zero network

![Bite plunge](screenshots/2-bite-plunge.jpg)
![Catch landed](screenshots/3-catch-landed.jpg)
![Shop ledger at dusk](screenshots/4-shop-ledger.jpg)

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder with any static
server. No build step, no network, no assets: all art is drawn in canvas and
all sound is synthesized with WebAudio.

Deterministic screenshot scenes live at `game/index.html?shot=1` … `?shot=4`.

## Source layout

- `game/src/species-catalog.js` — the 12 original species and bite odds
- `game/src/spots-and-weather.js` — spots, baits, weather, shop catalogue
- `game/src/cast-and-bite.js` — aiming, casting, nibbles vs the real bite
- `game/src/tension-fight.js` — reel/give-line tension, surges, snap/escape
- `game/src/render-scene.js` — dawn-to-dusk sky, water, pier, rod and line
- `game/src/render-fish.js` — each species drawn from its own shape recipe
- `game/src/render-panel.js` — catch counter, log, day's worth, shop, guide
- `game/src/sound-effects.js` — WebAudio-synthesized effects
- `game/src/input-controls.js` — keyboard and mouse
- `game/src/screenshot-scenes.js` — composed deterministic scenes
- `game/src/main.js` — game state and loop
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier
