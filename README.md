# Tideledger — 34 Species, 6 Rarity Tiers, 4 Spots, 3 Daily Contracts, Rival Angler, Tension Fights, Shop & Day Ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/melatim80186/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A full harbor fishing game in one canvas: read the live rarity odds, pick
your spot and bait, cast into the deep ring, tell a nibble from the real
bite, then win a tension fight against a surging trophy — all while three
daily contracts tick and rival angler **Marla** races your coin total on
the far pier. Every system is visible in the always-on ledger panel:
clock, weather, coins, catch counter, odds, contracts, rival bars, catch
log, and collection.

## 34 species, 6 rarity tiers

Each species has its own weight range, coin-per-kg value, favourite spot,
favourite hour, favourite bait, body silhouette (9 shapes: perch, koi,
arowana, sturgeon, catfish, eel, serpent, ray, manta), pattern (stripes,
spots, gradient, glow) and feature (sail fin, whiskers, horn, lantern) —
all drawn procedurally on canvas, no image assets.

- **Common (10)** — Harbor Perch, Mud Minnow, Reed Dace, Pebble Trout,
  Brine Sprat, Dockside Carp, Silt Catfish, Lantern Fry, Shallow Skimmer,
  Pebble Eel · 10 coins/kg
- **Uncommon (8)** — Verdant Koi, Mossback Trout, Jade Perch, Ribbon Eel,
  Amber Catfish, Fern Ray, Brook Sturgeon, Clover Koi · 18 coins/kg
- **Rare (7)** — Scarlet Arowana, Cobalt Sturgeon, Violet Ray, Ember Koi,
  Storm Eel, Jade Manta, Opal Catfish · 34 coins/kg
- **Epic (5)** — Solar Manta, Moonlit Arowana, Obsidian Sturgeon, Aurora
  Eel, Prism Ray · 62 coins/kg
- **Legendary (3)** — Glass Koi, Gilded Sturgeon, Abyssal Crownfish ·
  98 coins/kg
- **Mythic (1)** — the Dawnveil Serpent · 150 coins/kg, and it only rises
  at Lantern Pier at dusk on Royal Bait

Rarity is gameplay, not just color: higher tiers bite with a shorter
strike window (950 ms Common → 560 ms Mythic), surge harder, and chain
surges more often (5% Common → 65% Mythic).

## Decisions before every cast

- **4 spots** — Shallows (Prism Ray, Solar Manta), Reedbed (Scarlet
  Arowana), Channel (Gilded Sturgeon, Abyssal Crownfish), Lantern Pier
  (Glass Koi, Dawnveil Serpent), each with its own odds table, water,
  props and favourite hour.
- **3 baits** — Worm (2c), Glow Lure (8c), Royal Bait (25c). Cheap bait
  makes Mythic effectively 0.00%; Royal Bait genuinely bends the table.
- **Live odds panel** — rarity percentages recomputed from spot + bait +
  hour + weather + Lucky Charm + cast quality before you commit. Starter
  water is ~77% Common; a tuned dusk hunt pushes Epic-or-better past
  ~25% with Mythic around 4–5%.
- **Day cycle + weather** — dawn to dusk over ~24 casts, sky and lanterns
  changing with the hour; drizzle lifts Epic-or-better odds.

## The catch, read not mashed

1. **Cast** — oscillating power meter; lock it in the green deep ring for
   boosted rare odds (rod upgrades widen the ring).
2. **Bite** — fake nibbles dip the bobber; the real bite plunges it with a
   BITE marker and a shrinking strike ring. Strike early and you spook
   the fish; strike late and it slips the hook.
3. **Tension fight** — hold to reel (fish nears, tension climbs), release
   when a surge is telegraphed or the line snaps at 100%. Slack line too
   long and the fish shakes free. The rod bends, the line goes taut and
   reddens, the fish thrashes at the surface with splash particles.
4. **Landed** — rarity banner with stars, species, weight, coin value,
   new-species callout, and a WebAudio fanfare that grows with tier.

## Contracts, rival, shop, ledger

- **3 daily contracts** drawn deterministically per day ("Land 2
  Rare-or-better", "Catch a Channel fish over 4 kg", "Earn 300 coins
  before dusk", …) with live progress bars and coin rewards.
- **Rival Marla** fishes the far pier all day; her coin bar climbs in
  bursts next to yours. Beat her by dusk for a 150-coin bonus.
- **Tackle shop** — Carbon Rod (reel speed + deep ring), Braided Line
  (tension tolerance), Lucky Charm (Epic+ odds), 3 levels each with real
  mechanical effects.
- **Day ledger** at dusk: fish landed, coins earned, contracts done, new
  species, best catch, you vs Marla — then start the next day with your
  coins, upgrades and collection intact.

## Controls

- **Space** — cast / lock power / strike / hold to reel
- **1–4** — spot · **Q / W / E** — bait · **S** — shop
- **Mouse / touch** — click panel buttons, hold the action button to reel

Procedural WebAudio throughout (cast whoosh, nibble plips, bite alarm,
reel clicks, line snap, tier fanfares). Fully offline, no external
assets, runs from `file://`.

## Source layout (one job per file)

- `game/src/species-catalog.js` — 34 species, 6 rarity tiers
- `game/src/spots-weather-odds.js` — 4 spots, 3 baits, live odds engine
- `game/src/contracts-and-rival.js` — daily contracts + Marla
- `game/src/cast-and-bite.js` — power meter, deep ring, nibbles, strike
- `game/src/tension-fight.js` — surges, chain surges, snap/slack rules
- `game/src/render-scene.js` — sky, water, pier, rod/line, overlays
- `game/src/render-fish.js` — 9 procedural silhouettes × patterns/features
- `game/src/render-panel.js` — the always-on ledger panel
- `game/src/sound-effects.js` — procedural WebAudio
- `game/src/input-controls.js` — keyboard + mouse + touch
- `game/src/screenshot-scenes.js` — deterministic `?shot=1..4` scenes
- `game/src/main.js` — state, day loop, shop, ledger
