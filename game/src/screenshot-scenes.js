// screenshot-scenes.js — deterministic composed scenes (?shot=1..4) so
// screenshots are real renders of the game's own code at its best:
// a Legendary tension fight with its rarity badge, the bite plunge, a
// Mythic catch landed in its halo, and the dusk shop/collection ledger.
// Each scene keeps water, line, fish, catch counter and log/shop visible.

import { speciesById, fishValueCoins, rarityColor } from "./species-catalog.js";

function logEntry(id, weightKg) {
  const species = speciesById(id);
  return { species, weightKg, value: fishValueCoins(species, weightKg) };
}

function seedLedger(state, coins, earned, catchCount, entries, discoveredIds) {
  state.coins = coins;
  state.earned = earned;
  state.catchCount = catchCount;
  state.catchLog = entries;
  state.discovered = new Set(discoveredIds);
}

function gatherShadows(state, cx, cy) {
  const spots = [[-90, 34], [70, 52], [-30, 86], [120, 20], [-150, 70]];
  state.shadows.forEach((shadow, i) => {
    shadow.x = cx + spots[i % spots.length][0];
    shadow.y = cy + spots[i % spots.length][1];
    shadow.angle = i % 2 ? Math.PI - 0.3 : 0.25;
    shadow.len = 66 + i * 9;
  });
}

function shotOneLegendaryFight(state) {
  state.clockMin = 17 * 60 + 50;
  state.weatherId = "drizzle";
  state.spotId = "lantern";
  state.baitId = "glow";
  state.baitStock = { crumb: 11, worm: 5, glow: 3 };
  state.upgrades = { rod: 2, line: 1, box: 1, charm: 2 };
  seedLedger(state, 164, 238, 11,
    [logEntry("cinder-tetra", 0.9), logEntry("lanternfish", 2.9),
     logEntry("tempest-angler", 5.4), logEntry("inkfin-cuttle", 2.4)],
    ["sunny-dace", "reed-perch", "mudskipper", "pebble-goby", "marsh-minnow",
     "dockside-smelt", "harbor-roach", "silver-sprat", "copper-bream", "dusk-eel",
     "cinder-tetra", "cobalt-runner", "lanternfish", "channel-pike", "moon-trout",
     "inkfin-cuttle", "ember-catfish", "tempest-angler", "scarlet-arowana"]);
  state.castPower = 0.84;
  state.depthZone = "far";
  state.bobber = { x: 752, y: 414 };
  const koi = speciesById("glass-koi");
  state.phase = "fight";
  state.reeling = true;
  state.fight = {
    species: koi, weightKg: 7.8, value: fishValueCoins(koi, 7.8),
    distance: 44, tension: 58, stamina: 74, maxStamina: 158, pull: 2.15,
    surgePhase: "warn", surgeTimer: 0.4, surgeChain: 1, snapTimer: 0, slackTimer: 0,
    fishAngle: Math.PI, fishWag: 2.2, flash: 0.45, reelClickTimer: 0, elapsed: 9.6,
  };
  state.prompt = null;
  state.banner = null;
  gatherShadows(state, 620, 480);
}

function shotTwoBitePlunge(state) {
  state.clockMin = 7 * 60 + 20;
  state.weatherId = "calm";
  state.spotId = "shallows";
  state.baitId = "crumb";
  state.baitStock = { crumb: 16, worm: 8, glow: 3 };
  state.upgrades = { rod: 0, line: 0, box: 0, charm: 0 };
  seedLedger(state, 46, 58, 4,
    [logEntry("mudskipper", 0.4), logEntry("sunny-dace", 0.8),
     logEntry("silver-sprat", 0.9), logEntry("reed-perch", 1.1)],
    ["mudskipper", "sunny-dace", "reed-perch", "pebble-goby", "silver-sprat", "marsh-minnow"]);
  state.castPower = 0.55;
  state.depthZone = "mid";
  state.bobber = { x: 621, y: 489 };
  state.phase = "bite";
  state.bobberDip = 1;
  const perch = speciesById("reed-perch");
  state.pending = {
    species: perch, weightKg: 1.4, value: fishValueCoins(perch, 1.4),
    biteAt: 4, nibbles: [], nibbleIndex: 0, elapsed: 4, biteWindow: 0.9,
  };
  state.biteTimer = 0.62;
  state.prompt = "STRIKE NOW — SPACE or click!  (nibbles were the fake-outs)";
  state.banner = null;
  gatherShadows(state, 621, 489);
  state.ripples.push({ x: 621, y: 492, age: 0.25 }, { x: 621, y: 492, age: 0.65 });
}

function shotThreeMythicLanded(state) {
  state.clockMin = 18 * 60 + 25;
  state.weatherId = "drizzle";
  state.spotId = "lantern";
  state.baitId = "glow";
  state.baitStock = { crumb: 9, worm: 4, glow: 1 };
  state.upgrades = { rod: 2, line: 2, box: 1, charm: 3 };
  const mythic = logEntry("dawnveil-serpent", 10.6);
  seedLedger(state, 212, 402, 16,
    [logEntry("lanternfish", 3.1), logEntry("tempest-angler", 6.2),
     logEntry("glass-koi", 6.4), mythic],
    ["sunny-dace", "reed-perch", "mudskipper", "pebble-goby", "marsh-minnow",
     "dockside-smelt", "thicket-carp", "dune-loach", "harbor-roach", "prickleback",
     "silver-sprat", "copper-bream", "dusk-eel", "velvet-mudfish", "cobalt-runner",
     "cinder-tetra", "stonebarbel", "kelp-wrasse", "lanternfish", "channel-pike",
     "moon-trout", "inkfin-cuttle", "ember-catfish", "prism-ray",
     "tempest-angler", "scarlet-arowana", "glass-koi", "dawnveil-serpent"]);
  state.caughtLegendary = true;
  state.phase = "landed";
  state.landed = { species: mythic.species, weightKg: 10.6, value: mythic.value, t: 3.2 };
  state.banner = {
    title: "MYTHIC — Dawnveil Serpent landed!",
    sub: "NEW SPECIES · 10.6 kg · ★★★★★★ · worth " + mythic.value + " coins · collection 28/34",
    color: rarityColor(5), t: 3.2, rarity: 5,
  };
  state.prompt = "Catch #16 counted in the log — sell it or cast again";
  state.bobber = { x: 560, y: 520 };
  gatherShadows(state, 600, 520);
  state.ripples.push({ x: 330, y: 486, age: 0.3 }, { x: 352, y: 500, age: 0.7 });
  for (let i = 0; i < 30; i++) {
    state.particles.push({
      x: 336 + Math.sin(i * 2.7) * 90, y: 420 - (i % 7) * 16,
      vx: Math.sin(i) * 40, vy: -30 - (i % 5) * 22,
      size: 2.4 + (i % 3), age: 0.12, life: 0.9,
      color: i % 3 ? rarityColor(5) : "#ffffff",
    });
  }
}

function shotFourShopCollection(state) {
  state.clockMin = 18 * 60 + 5;
  state.weatherId = "drizzle";
  state.spotId = "lantern";
  state.baitId = "glow";
  state.baitStock = { crumb: 9, worm: 4, glow: 2 };
  state.upgrades = { rod: 2, line: 2, box: 1, charm: 2 };
  seedLedger(state, 286, 342, 15,
    [logEntry("lanternfish", 2.9), logEntry("ember-catfish", 5.8),
     logEntry("solar-manta", 7.2), logEntry("prism-ray", 4.4)],
    ["sunny-dace", "reed-perch", "mudskipper", "pebble-goby", "marsh-minnow",
     "dockside-smelt", "thicket-carp", "harbor-roach", "silver-sprat",
     "copper-bream", "dusk-eel", "cobalt-runner", "cinder-tetra", "kelp-wrasse",
     "lanternfish", "channel-pike", "moon-trout", "prism-gar", "saffron-sole",
     "inkfin-cuttle", "ember-catfish", "prism-ray", "gilded-sturgeon",
     "tempest-angler", "solar-manta"]);
  state.castPower = 0.8;
  state.depthZone = "far";
  state.bobber = { x: 734, y: 426 };
  state.phase = "wait";
  state.bobberDip = 0.35;
  const koi = speciesById("glass-koi");
  state.pending = {
    species: koi, weightKg: 6.8, value: fishValueCoins(koi, 6.8),
    biteAt: 5, nibbles: [1.2], nibbleIndex: 1, elapsed: 2.4, biteWindow: 0.6,
  };
  state.banner = {
    title: "Goal reached — 342 / 320 coins",
    sub: "Collection 25/34 · Glass Koi and Mythic still out there",
    color: "#ffd94d", t: 2.4,
  };
  state.prompt = "Glow lure at Lantern Pier, dusk drizzle — Epic+ odds are live";
  gatherShadows(state, 734, 426);
  state.shadows[0].species = koi;
  state.shadows[0].len = 118;
  state.ripples.push({ x: 734, y: 429, age: 0.4 });
}

export function applyScreenshotScene(state, shotNumber) {
  state.screenshotMode = true;
  state.timeMs = 42000;
  if (shotNumber === 1) shotOneLegendaryFight(state);
  else if (shotNumber === 2) shotTwoBitePlunge(state);
  else if (shotNumber === 3) shotThreeMythicLanded(state);
  else if (shotNumber === 4) shotFourShopCollection(state);
}
