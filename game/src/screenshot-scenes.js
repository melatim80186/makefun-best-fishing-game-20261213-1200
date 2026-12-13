// screenshot-scenes.js — deterministic composed scenes (?shot=1..4) so
// screenshots are real renders of the game's own code at its best:
// a tension fight, the bite plunge, a landed catch, and the shop ledger.
// Each scene keeps water, line, fish, catch counter and log/shop visible.

import { speciesById, fishValueCoins } from "./species-catalog.js";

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

function shotOneTensionFight(state) {
  state.clockMin = 16 * 60 + 35;
  state.weatherId = "breeze";
  state.spotId = "channel";
  state.baitId = "worm";
  state.baitStock = { crumb: 14, worm: 6, glow: 3 };
  state.upgrades = { rod: 1, line: 1, box: 0, charm: 1 };
  seedLedger(state, 128, 214, 7,
    [logEntry("sunny-dace", 0.7), logEntry("reed-perch", 1.3), logEntry("copper-bream", 2.4),
     logEntry("silver-sprat", 0.9), logEntry("moon-trout", 2.8)],
    ["sunny-dace", "reed-perch", "copper-bream", "silver-sprat", "moon-trout", "mudskipper", "dusk-eel"]);
  state.castPower = 0.82;
  state.depthZone = "far";
  state.bobber = { x: 743, y: 421 };
  const pike = speciesById("channel-pike");
  state.phase = "fight";
  state.reeling = true;
  state.fight = {
    species: pike, weightKg: 4.6, value: fishValueCoins(pike, 4.6),
    distance: 47, tension: 59, stamina: 38, maxStamina: 72, pull: 1.55,
    surgePhase: "warn", surgeTimer: 0.5, snapTimer: 0, slackTimer: 0,
    fishAngle: Math.PI, fishWag: 2.2, flash: 0.8, reelClickTimer: 0, elapsed: 6.4,
  };
  state.prompt = null;
  state.banner = null;
  gatherShadows(state, 620, 470);
}

function shotTwoBitePlunge(state) {
  state.clockMin = 7 * 60 + 20;
  state.weatherId = "calm";
  state.spotId = "shallows";
  state.baitId = "crumb";
  state.baitStock = { crumb: 16, worm: 8, glow: 3 };
  state.upgrades = { rod: 0, line: 0, box: 0, charm: 0 };
  seedLedger(state, 46, 58, 3,
    [logEntry("mudskipper", 0.4), logEntry("sunny-dace", 0.8), logEntry("reed-perch", 1.1)],
    ["mudskipper", "sunny-dace", "reed-perch"]);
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

function shotThreeCatchLanded(state) {
  state.clockMin = 11 * 60 + 40;
  state.weatherId = "breeze";
  state.spotId = "reedbed";
  state.baitId = "worm";
  state.baitStock = { crumb: 12, worm: 5, glow: 3 };
  state.upgrades = { rod: 1, line: 0, box: 1, charm: 0 };
  const trout = logEntry("moon-trout", 3.2);
  seedLedger(state, 96, 188, 8,
    [logEntry("reed-perch", 1.5), logEntry("copper-bream", 2.6), logEntry("dusk-eel", 1.8),
     logEntry("silver-sprat", 1.0), trout],
    ["reed-perch", "copper-bream", "dusk-eel", "silver-sprat", "moon-trout", "sunny-dace", "mudskipper"]);
  state.phase = "landed";
  state.landed = { species: trout.species, weightKg: 3.2, value: trout.value, t: 2.4 };
  state.banner = {
    title: "Moon Trout landed!",
    sub: "3.2 kg · ★★★☆☆ Rare · worth " + trout.value + " coins",
    color: "#5ab0e8", t: 2.4,
  };
  state.prompt = "Catch #8 counted in the log — sell it or cast again";
  state.bobber = { x: 560, y: 520 };
  gatherShadows(state, 600, 520);
  state.ripples.push({ x: 330, y: 486, age: 0.3 }, { x: 352, y: 500, age: 0.7 });
}

function shotFourShopLedger(state) {
  state.clockMin = 18 * 60 + 20;
  state.weatherId = "drizzle";
  state.spotId = "lantern";
  state.baitId = "glow";
  state.baitStock = { crumb: 9, worm: 4, glow: 2 };
  state.upgrades = { rod: 2, line: 2, box: 1, charm: 2 };
  seedLedger(state, 286, 342, 14,
    [logEntry("lanternfish", 2.9), logEntry("ember-catfish", 5.8), logEntry("moon-trout", 3.6),
     logEntry("dusk-eel", 2.0), logEntry("prism-ray", 4.4)],
    ["sunny-dace", "reed-perch", "mudskipper", "silver-sprat", "copper-bream",
     "dusk-eel", "lanternfish", "channel-pike", "moon-trout", "ember-catfish"]);
  state.castPower = 0.78;
  state.depthZone = "far";
  state.bobber = { x: 725, y: 431 };
  state.phase = "wait";
  state.bobberDip = 0.35;
  const koi = speciesById("glass-koi");
  state.pending = {
    species: koi, weightKg: 6.8, value: fishValueCoins(koi, 6.8),
    biteAt: 5, nibbles: [1.2], nibbleIndex: 1, elapsed: 2.4, biteWindow: 0.6,
  };
  state.banner = {
    title: "Goal reached — 342 / 320 coins",
    sub: "Day worth " + (286 + state.catchLog.reduce((s, c) => s + c.value, 0)) +
      "c with the log · the Glass Koi is still out there",
    color: "#ffd94d", t: 2.4,
  };
  state.prompt = "Glow lure at Lantern Pier, dusk drizzle — rare fish rise";
  gatherShadows(state, 725, 431);
  state.shadows[0].species = koi;
  state.shadows[0].len = 118;
  state.ripples.push({ x: 725, y: 434, age: 0.4 });
}

export function applyScreenshotScene(state, shotNumber) {
  state.screenshotMode = true;
  state.timeMs = 42000;
  if (shotNumber === 1) shotOneTensionFight(state);
  else if (shotNumber === 2) shotTwoBitePlunge(state);
  else if (shotNumber === 3) shotThreeCatchLanded(state);
  else if (shotNumber === 4) shotFourShopLedger(state);
}
