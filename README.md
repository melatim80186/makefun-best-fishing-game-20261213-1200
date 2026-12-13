# Tideledger — 34 species, 6 rarity tiers, 4 spots, tension fights, shop and day log

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game in the browser: one day on the pier, dawn to dusk.
**34 original species** across six rarity tiers — Common, Uncommon, Rare,
Epic, Legendary and one Mythic — each with its own drawn shape and fight.
Earn **320 coins**, complete the collection and land a Legendary (or the
Mythic **Dawnveil Serpent**) before 19:00.

![Legendary Glass Koi tension fight at Lantern Pier](screenshots/1-tension-fight.jpg)

## How to play

1. **Choose** a spot (keys `1`–`4`) and bait (`Q`/`W`/`E`). Species care about
   spot, bait, depth zone, hour and weather — Sunny Shallows is fast and small
   (but the Solar Manta cruises its far water at midday), the Deep Channel is
   slow and heavy, Lantern Pier glows at dusk. Every spot button names its
   signature quarry, every bait names its tier range, and the panel shows your
   live Rare+/Epic+/Legendary/Mythic odds for the cast you are about to make.
2. **Cast**: move the mouse to aim, hold `SPACE` or mouse to charge the power
   meter, release to cast into the NEAR / MID / FAR depth zone you want.
3. **Read the bite**: fish shadows gather at the bobber. Small dips are nibbles
   — striking then scares the fish and wastes the bait. The real bite plunges
   the bobber with a `!` marker; strike inside the shrinking ring.
4. **Fight**: hold to reel, release to give line. Keep tension in the GREEN to
   drain the fish's stamina. A flash warns of a surge — ease off or the line
   snaps in the red; too much slack and it shakes free. Each species fights
   differently: steady pullers, bursty surgers, deep divers, dancers, and the
   long tricky legends. Rarity is felt, not just seen: higher tiers pull
   harder, last longer, surge sooner with shorter warnings, and Epic-and-up
   can chain a second surge right after the first. The hooked fish's name,
   rarity badge, weight and worth stay on screen for the whole fight.
5. **Rarity hunt**: bread crumb feeds Commons, river worms feed the middle
   tiers, and the pricey glow lure pulls Rare-and-up toward the hook — but
   never guarantees them. Dusk, drizzle, far casts and the lucky charm all
   bend the odds further. Epic-and-up lands in a halo of its tier colour with
   a bigger banner and a longer fanfare; a Mythic is worth a fortune.
6. **Ledger**: every catch is counted in the log with species, rarity badge,
   weight and coin value, and the collection tracker shows progress per tier
   (e.g. Rare 5/7) toward all 34. Sell all (`S`), then spend on gear that
   visibly changes later fights: a better rod (wider green zone, faster reel),
   stronger line (higher snap threshold), a bait box (cheaper packs) and a
   lucky charm (Rare-and-up bite much more).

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
| `G` | Species collection (34 species by rarity, discovered vs silhouette + hunting hints) |
| `H` | Help · `P` pause · `R` restart the day |

## Features

- 34 original species in 6 rarity tiers (10 Common, 8 Uncommon, 7 Rare,
  5 Epic, 3 Legendary, 1 Mythic) with distinct drawn shapes, patterns,
  features and fight personalities (steady, bursty surger, deep diver,
  dancer, legend)
- Rarity drives gameplay: tier odds you can hunt with spot/bait/depth/hour/
  weather/charm decisions, harder chained-surge fights, and far higher prices
- Live hunting odds + signature quarry per spot, collection progress per tier
- 4 spots × 3 baits × 3 depth zones × hour × weather all bend the bite odds
- Bite-reading: nibble fake-outs vs the plunging real bite with a timing ring
  (rarer fish spit the hook faster)
- Tension fights: reel vs give line, telegraphed surges, snap and slack-escape
- Catch log with rarity badges and the day's worth, sell-all, 4-upgrade shop
- Dawn-to-dusk sky, rolling weather, species guide, day grade at dusk
- Canvas art and WebAudio sound only — zero assets, zero network

![Bite plunge](screenshots/2-bite-plunge.jpg)
![Mythic Dawnveil Serpent landed](screenshots/3-catch-landed.jpg)
![Shop and collection ledger at dusk](screenshots/4-shop-ledger.jpg)

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder with any static
server. No build step, no network, no assets: all art is drawn in canvas and
all sound is synthesized with WebAudio.

Deterministic screenshot scenes live at `game/index.html?shot=1` … `?shot=4`.

## Source layout

- `game/src/species-catalog.js` — the 34 original species, 6 rarity tiers, bite odds
- `game/src/spots-and-weather.js` — spots, baits, weather, shop catalogue
- `game/src/cast-and-bite.js` — aiming, casting, nibbles vs the real bite
- `game/src/tension-fight.js` — reel/give-line tension, surges, snap/escape
- `game/src/render-scene.js` — dawn-to-dusk sky, water, pier, rod and line
- `game/src/render-fish.js` — each species drawn from its own shape recipe
- `game/src/render-panel.js` — catch counter, hunting odds, collection, log, shop, guide
- `game/src/sound-effects.js` — WebAudio-synthesized effects
- `game/src/input-controls.js` — keyboard and mouse
- `game/src/screenshot-scenes.js` — composed deterministic scenes
- `game/src/main.js` — game state and loop
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier
