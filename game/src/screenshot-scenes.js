// THE TIDE REMEMBERS — deterministic screenshot scenes (?shot=1..4).
// Each scene forces a full game state and freezes animation on a good
// frame so the contact sheet shows the real game and its hook: a
// Legendary tension fight in ×4-favored water, the bite plunge, a
// Mythic landing with the keep-or-release choice on screen, and the
// shop + day ledger at dusk.
"use strict";

function shotLog(state, rows) {
  state.log = rows.map(function (r) {
    return { species: TL.speciesByName(r[0]), kg: r[1], value: r[2], spot: state.spot };
  });
}

function shotCollection(state, counts) {
  state.collection = new Set();
  counts.forEach(function (n, tier) {
    TL.SPECIES_BY_TIER[tier].slice(0, n).forEach(function (s) { state.collection.add(s.id); });
  });
}

function shotContracts(state, rows) {
  state.contracts = rows.map(function (r) {
    return { kind: r[0], text: r[1], progress: r[2], target: r[3], reward: r[4], done: r[2] >= r[3] };
  });
  state.contractsDone = state.contracts.filter(function (c) { return c.done; }).length;
}

function shotShadows(state, rows) {
  state.shadows = rows.map(function (r, i) {
    return {
      species: TL.speciesByName(r[0]), x: r[1], y: r[2], len: r[3],
      dir: r[4], seed: i * 1.37, vx: 0, baseY: r[2],
    };
  });
}

function shotSplash(state, x, y, n) {
  const rng = TL.mulberry32(1234);
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x: x + (rng() - 0.5) * 190, y: y - rng() * 46,
      vx: 0, vy: 0, r: 1.8 + rng() * 3.4,
      life: 0.8, maxLife: 0.9, color: "rgba(225,245,255,0.92)",
    });
  }
}

TL.applyShot = function (state) {
  const match = /[?&]shot=([1-4])/.exec(window.location.search);
  if (!match) return false;
  const shot = parseInt(match[1], 10);
  state.frozen = true;
  state.time = 12.34;
  state.particles = [];
  state.message = "";
  state.messageT = 0;
  state.holding = false;

  if (shot === 1) {
    // COVER: Legendary Glass Koi fight at Lantern Pier, dusk.
    state.day = 3;
    state.dayT = 0.88;
    state.weather = "clear";
    state.spot = 3;
    state.bait = 2;
    state.coins = 612;
    state.catchCount = 14;
    state.dayEarned = 486;
    state.rivalCoins = 462;
    state.upgrades = { rod: 1, line: 1, charm: 1 };
    state.tideFavor = 4;
    state.releasedToday = 4;
    state.favorPeak = 4;
    state.message = "Tide Favor ×4 — released fish bend the odds";
    state.messageColor = "#6ee7d8";
    state.messageT = 2.6;
    state.mode = "fight";
    state.current = { species: TL.speciesByName("Glass Koi"), kg: 4.6, value: 451, spot: 3 };
    state.tension = 68;
    state.distance = 38;
    state.surgeState = "telegraph";
    state.fightFish = { x: 578, y: TL.WATER_Y + 46, len: 254 };
    shotContracts(state, [
      ["rarePlus", "Land 2 Rare-or-better fish", 2, 2, 120],
      ["earn", "Earn 300 coins before dusk", 300, 300, 100],
      ["epic", "Land any Epic fish", 0, 1, 220],
    ]);
    shotLog(state, [
      ["Scarlet Arowana", 3.1, 105], ["Ember Koi", 1.8, 61], ["Jade Perch", 1.2, 22],
      ["Verdant Koi", 1.6, 29], ["Harbor Perch", 0.9, 9],
    ]);
    state.log[2].released = true;
    state.log[4].released = true;
    shotCollection(state, [8, 6, 3, 1, 1, 0]);
    shotShadows(state, [
      ["Violet Ray", 660, 590, 120, -1], ["Lantern Fry", 430, 612, 64, 1],
      ["Dockside Carp", 740, 640, 104, -1],
    ]);
    shotSplash(state, 545, TL.WATER_Y + 16, 30);
  } else if (shot === 2) {
    // BITE: bobber plunge + strike ring in the Reedbed, morning.
    state.day = 2;
    state.dayT = 0.34;
    state.weather = "clear";
    state.spot = 1;
    state.bait = 1;
    state.coins = 348;
    state.catchCount = 7;
    state.dayEarned = 186;
    state.rivalCoins = 171;
    state.upgrades = { rod: 1, line: 0, charm: 0 };
    state.mode = "bite";
    state.castQuality = 1;
    state.bobber.x = 638;
    state.bobber.y = TL.WATER_Y + 8;
    state.biteWindow = 0.8;
    state.biteRemain = 0.54;
    state.current = { species: TL.speciesByName("Scarlet Arowana"), kg: 2.9, value: 99, spot: 1 };
    shotContracts(state, [
      ["rarePlus", "Land 2 Rare-or-better fish", 1, 2, 120],
      ["reedbed", "Land 2 fish in the Reedbed", 1, 2, 140],
      ["earn", "Earn 300 coins before dusk", 186, 300, 100],
    ]);
    shotLog(state, [
      ["Verdant Koi", 1.9, 34], ["Jade Perch", 1.1, 20], ["Harbor Perch", 0.8, 8],
      ["Reed Dace", 0.6, 6], ["Mud Minnow", 0.4, 4],
    ]);
    shotCollection(state, [6, 4, 1, 0, 0, 0]);
    shotShadows(state, [
      ["Scarlet Arowana", 596, 548, 150, 1], ["Fern Ray", 690, 596, 118, -1],
      ["Ribbon Eel", 540, 622, 108, 1], ["Verdant Koi", 724, 552, 92, -1],
      ["Silt Catfish", 468, 648, 96, 1],
    ]);
    shotSplash(state, 638, TL.WATER_Y + 14, 18);
  } else if (shot === 3) {
    // LANDED: Mythic Dawnveil Serpent, halo, banner, contracts complete.
    state.day = 3;
    state.dayT = 0.93;
    state.weather = "clear";
    state.spot = 3;
    state.bait = 2;
    state.coins = 3412;
    state.catchCount = 15;
    state.dayEarned = 3246;
    state.rivalCoins = 512;
    state.upgrades = { rod: 2, line: 2, charm: 2 };
    state.tideFavor = 5;
    state.releasedToday = 5;
    state.favorPeak = 5;
    state.mode = "landed";
    state.lastCatch = { species: TL.speciesByName("Dawnveil Serpent"), kg: 18.4, value: 2760, spot: 3, isNew: true };
    shotContracts(state, [
      ["epic", "Land any Epic fish", 1, 1, 220],
      ["rarePlus", "Land 2 Rare-or-better fish", 2, 2, 120],
      ["earn", "Earn 300 coins before dusk", 300, 300, 100],
    ]);
    shotLog(state, [
      ["Dawnveil Serpent", 18.4, 2760], ["Glass Koi", 4.6, 451], ["Scarlet Arowana", 3.1, 105],
      ["Ember Koi", 1.8, 61], ["Jade Perch", 1.2, 22],
    ]);
    shotCollection(state, [6, 6, 4, 2, 2, 1]);
    shotShadows(state, [
      ["Violet Ray", 680, 606, 116, -1], ["Lantern Fry", 420, 628, 60, 1],
    ]);
    shotSplash(state, 440, TL.WATER_Y + 20, 24);
  } else {
    // SHOP + DAY LEDGER: dusk drizzle, upgrades, 3/3 contracts, rival beaten.
    state.day = 3;
    state.dayT = 0.97;
    state.weather = "drizzle";
    state.spot = 3;
    state.bait = 2;
    state.coins = 1284;
    state.catchCount = 16;
    state.dayEarned = 742;
    state.rivalCoins = 688;
    state.upgrades = { rod: 2, line: 1, charm: 2 };
    state.mode = "dayend";
    state.shopOpen = true;
    state.tideFavor = 3;
    state.releasedToday = 4;
    state.favorPeak = 5;
    state.daySummary = {
      day: 3, catches: 16, earned: 742, contractsDone: 3, newSpecies: 2,
      released: 4, favorPeak: 5,
      best: "Glass Koi 4.6kg", rival: 688, won: true,
    };
    shotContracts(state, [
      ["rarePlus", "Land 2 Rare-or-better fish", 2, 2, 120],
      ["channelKg", "Catch a Channel fish over 4 kg", 1, 1, 160],
      ["earn", "Earn 300 coins before dusk", 300, 300, 100],
    ]);
    shotLog(state, [
      ["Glass Koi", 4.6, 451], ["Cobalt Sturgeon", 4.8, 163], ["Scarlet Arowana", 3.1, 105],
      ["Amber Catfish", 2.6, 47], ["Jade Perch", 1.2, 22],
    ]);
    shotCollection(state, [8, 6, 4, 2, 2, 0]);
    shotShadows(state, [
      ["Violet Ray", 660, 600, 118, -1], ["Dockside Carp", 470, 636, 100, 1],
    ]);
  }
  return true;
};
