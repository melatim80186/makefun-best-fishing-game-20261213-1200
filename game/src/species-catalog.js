// Tideledger — species catalog: 34 original species across 6 rarity tiers.
// Every species carries its own weight range, coin value, favourite spot,
// favourite hour, favourite bait, body silhouette, pattern and feature,
// so the right spot + bait + hour decision visibly changes what you land.
"use strict";
window.TL = window.TL || {};

TL.RARITIES = [
  { name: "Common",    color: "#9aa3ad", dark: "#5d6570", coinPerKg: 10,  surgeRate: 0.25, chainChance: 0.05, biteMs: 950, stars: 1 },
  { name: "Uncommon",  color: "#57c46a", dark: "#2c7a3e", coinPerKg: 18,  surgeRate: 0.35, chainChance: 0.10, biteMs: 880, stars: 2 },
  { name: "Rare",      color: "#4a9be0", dark: "#25629c", coinPerKg: 34,  surgeRate: 0.50, chainChance: 0.18, biteMs: 800, stars: 3 },
  { name: "Epic",      color: "#a55eea", dark: "#6d34b8", coinPerKg: 62,  surgeRate: 0.68, chainChance: 0.30, biteMs: 720, stars: 4 },
  { name: "Legendary", color: "#f08c2e", dark: "#b45f10", coinPerKg: 98,  surgeRate: 0.85, chainChance: 0.45, biteMs: 640, stars: 5 },
  { name: "Mythic",    color: "#f0568c", dark: "#b81e58", coinPerKg: 150, surgeRate: 1.05, chainChance: 0.65, biteMs: 560, stars: 6 },
];

// Tuple: name, tier, shape, pattern, feature, kgMin, kgMax,
//        favSpot (0 Shallows, 1 Reedbed, 2 Channel, 3 Lantern Pier),
//        favPhase (0 Dawn, 1 Morning, 2 Afternoon, 3 Dusk),
//        favBait (0 Worm, 1 Glow Lure, 2 Royal Bait), body, accent
const SPECIES_ROWS = [
  // ---- Common (10) ----
  ["Harbor Perch",    0, "perch",    "stripes",  "fin",     0.3, 1.2, 0, 1, 0, "#8a93a6", "#5d6577"],
  ["Mud Minnow",      0, "perch",    "plain",    "none",    0.1, 0.5, 0, 0, 0, "#9a8f7a", "#6f6450"],
  ["Reed Dace",       0, "koi",      "stripes",  "fin",     0.2, 0.8, 1, 1, 0, "#a8b09a", "#71805e"],
  ["Pebble Trout",    0, "perch",    "spots",    "none",    0.4, 1.6, 2, 1, 0, "#8f9aa8", "#5f7086"],
  ["Brine Sprat",     0, "perch",    "gradient", "none",    0.1, 0.6, 0, 2, 0, "#b6c2cc", "#7d93a5"],
  ["Dockside Carp",   0, "koi",      "spots",    "whisker", 0.8, 3.2, 3, 2, 0, "#a08b62", "#77603c"],
  ["Silt Catfish",    0, "catfish",  "plain",    "whisker", 0.6, 2.8, 1, 3, 0, "#7c7f8c", "#555866"],
  ["Lantern Fry",     0, "koi",      "glow",     "lantern", 0.1, 0.4, 3, 3, 1, "#c9d6a8", "#93a86a"],
  ["Shallow Skimmer", 0, "ray",      "spots",    "fin",     0.5, 2.0, 0, 1, 0, "#b0a58e", "#857856"],
  ["Pebble Eel",      0, "eel",      "stripes",  "none",    0.3, 1.4, 2, 3, 0, "#8c8578", "#625c4e"],
  // ---- Uncommon (8) ----
  ["Verdant Koi",     1, "koi",      "spots",    "fin",     0.6, 2.4, 1, 0, 0, "#5f9e6e", "#2f6e44"],
  ["Mossback Trout",  1, "perch",    "spots",    "none",    0.5, 2.2, 1, 1, 0, "#6d9a72", "#3f6b4a"],
  ["Jade Perch",      1, "perch",    "stripes",  "fin",     0.4, 1.8, 0, 1, 1, "#4fae8a", "#2c7a5c"],
  ["Ribbon Eel",      1, "eel",      "gradient", "fin",     0.4, 2.0, 1, 3, 1, "#7ab648", "#4c7a2c"],
  ["Amber Catfish",   1, "catfish",  "spots",    "whisker", 1.0, 4.0, 2, 2, 0, "#b08a4a", "#7d5c26"],
  ["Fern Ray",        1, "ray",      "stripes",  "fin",     0.8, 3.4, 1, 2, 1, "#5e9e62", "#356b3c"],
  ["Brook Sturgeon",  1, "sturgeon", "spots",    "none",    1.0, 4.5, 2, 0, 0, "#7d9a8a", "#4c6b5c"],
  ["Clover Koi",      1, "koi",      "spots",    "fin",     0.5, 2.0, 0, 0, 1, "#86c46a", "#4c8a34"],
  // ---- Rare (7) ----
  ["Scarlet Arowana", 2, "arowana",  "gradient", "fin",     1.2, 4.5, 1, 3, 2, "#c93b3b", "#7e1d1d"],
  ["Cobalt Sturgeon", 2, "sturgeon", "stripes",  "horn",    2.0, 7.0, 2, 1, 1, "#3b6fc9", "#1f427e"],
  ["Violet Ray",      2, "ray",      "spots",    "lantern", 1.5, 5.0, 3, 3, 1, "#7a4fc9", "#4a2c86"],
  ["Ember Koi",       2, "koi",      "glow",     "lantern", 0.8, 3.0, 3, 3, 1, "#e06a2c", "#9c3f10"],
  ["Storm Eel",       2, "eel",      "stripes",  "horn",    1.0, 4.0, 2, 2, 1, "#4a6fa5", "#2a4468"],
  ["Jade Manta",      2, "manta",    "spots",    "fin",     2.0, 6.0, 0, 1, 2, "#2ca58d", "#176b5a"],
  ["Opal Catfish",    2, "catfish",  "gradient", "whisker", 1.5, 5.5, 2, 3, 2, "#cfd8e6", "#8fa3bd"],
  // ---- Epic (5) ----
  ["Solar Manta",       3, "manta",    "glow",     "lantern", 3.0, 9.0,  0, 1, 2, "#e8a13a", "#a86a14"],
  ["Moonlit Arowana",   3, "arowana",  "glow",     "fin",     2.0, 6.5,  3, 3, 2, "#b8c7e8", "#6f84b8"],
  ["Obsidian Sturgeon", 3, "sturgeon", "spots",    "horn",    4.0, 12.0, 2, 3, 2, "#3a3f52", "#171a26"],
  ["Aurora Eel",        3, "eel",      "glow",     "lantern", 1.5, 5.0,  3, 3, 1, "#4fd8b0", "#1f8a6c"],
  ["Prism Ray",         3, "ray",      "gradient", "fin",     2.5, 8.0,  0, 0, 2, "#d86fd8", "#8c348c"],
  // ---- Legendary (3) ----
  ["Glass Koi",         4, "koi",      "glow",     "lantern", 2.5, 7.0,  3, 3, 2, "#8fc9dd", "#e8933a"],
  ["Gilded Sturgeon",   4, "sturgeon", "gradient", "horn",    6.0, 16.0, 2, 2, 2, "#d9a441", "#8a5f14"],
  ["Abyssal Crownfish", 4, "perch",    "glow",     "horn",    4.0, 11.0, 2, 3, 2, "#5a3fa8", "#2c1c5c"],
  // ---- Mythic (1) ----
  ["Dawnveil Serpent",  5, "serpent",  "glow",     "lantern", 12.0, 24.0, 3, 3, 2, "#e87aa8", "#a82c5e"],
];

TL.SPECIES = SPECIES_ROWS.map(function (r, i) {
  return {
    id: i, name: r[0], tier: r[1], shape: r[2], pattern: r[3], feature: r[4],
    kgMin: r[5], kgMax: r[6], favSpot: r[7], favPhase: r[8], favBait: r[9],
    body: r[10], accent: r[11],
  };
});

TL.SPECIES_BY_TIER = TL.RARITIES.map(function (_, tier) {
  return TL.SPECIES.filter(function (s) { return s.tier === tier; });
});

TL.speciesByName = function (name) {
  for (let i = 0; i < TL.SPECIES.length; i++) {
    if (TL.SPECIES[i].name === name) return TL.SPECIES[i];
  }
  return TL.SPECIES[0];
};

// Deterministic RNG (mulberry32) so daily contracts and screenshot
// scenes are stable, while live casts use Math.random.
TL.mulberry32 = function (seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

TL.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
TL.lerp = function (a, b, t) { return a + (b - a) * t; };
