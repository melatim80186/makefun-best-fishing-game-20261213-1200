// species-catalog.js — the 34 original Tideledger species across six
// rarity tiers. Each species carries its own drawn shape, pattern,
// habitat taste and fight personality, so where, when and with what you
// cast really matters: every spot has signature commons and its own
// high-tier quarry, and rarity bends the odds, the fight and the price.

export const RARITIES = [
  { name: "Common", color: "#b9c6cf", dark: "#3d4a54" },
  { name: "Uncommon", color: "#57c96b", dark: "#14532a" },
  { name: "Rare", color: "#3fa9f5", dark: "#0d3d63" },
  { name: "Epic", color: "#b06ee8", dark: "#3d1a63" },
  { name: "Legendary", color: "#ff9f2e", dark: "#633a05" },
  { name: "Mythic", color: "#ff4fa3", dark: "#63123d" },
];
export const RARITY_NAMES = RARITIES.map((r) => r.name);

// fight: steady = even pull, bursty = telegraphed surges, diver = drags
// deep and spikes tension, dancer = darts side to side, legend = long
// and tricky with chained surges. shape/feature drive the drawn fish.
export const SPECIES = [
  // ---- Common (10): fast, friendly, everywhere if you read the water ----
  { id: "sunny-dace", name: "Sunny Dace", rarity: 0, minKg: 0.2, maxKg: 0.9, coinsPerKg: 9,
    spots: ["shallows", "reedbed"], depths: ["near", "mid"], baits: ["crumb", "worm"],
    bestHours: [6, 11], fight: "steady", pull: 0.55, stamina: 22,
    body: "#f2c14e", belly: "#fff3cf", fin: "#e07b39", pattern: "stripe", tail: "fork", snout: "round", shape: "standard" },
  { id: "reed-perch", name: "Reed Perch", rarity: 0, minKg: 0.4, maxKg: 1.6, coinsPerKg: 11,
    spots: ["reedbed", "shallows"], depths: ["near", "mid"], baits: ["worm", "crumb"],
    bestHours: [7, 13], fight: "bursty", pull: 0.7, stamina: 30,
    body: "#7fae4c", belly: "#eef3c8", fin: "#476b2a", pattern: "bars", tail: "round", snout: "point", shape: "deep" },
  { id: "mudskipper", name: "Puddle Mudskipper", rarity: 0, minKg: 0.15, maxKg: 0.6, coinsPerKg: 8,
    spots: ["shallows"], depths: ["near"], baits: ["crumb"],
    bestHours: [6, 18], fight: "dancer", pull: 0.45, stamina: 16,
    body: "#a9805a", belly: "#e8d3ae", fin: "#6e4f30", pattern: "spots", tail: "paddle", snout: "blunt", shape: "flat", feature: "crest" },
  { id: "pebble-goby", name: "Pebble Goby", rarity: 0, minKg: 0.2, maxKg: 0.8, coinsPerKg: 8,
    spots: ["shallows", "lantern"], depths: ["near"], baits: ["crumb", "worm"],
    bestHours: [6, 19], fight: "steady", pull: 0.5, stamina: 18,
    body: "#8d9299", belly: "#e6e2d4", fin: "#565d63", pattern: "saddle", tail: "fan", snout: "blunt", shape: "flat" },
  { id: "marsh-minnow", name: "Marsh Minnow", rarity: 0, minKg: 0.15, maxKg: 0.7, coinsPerKg: 10,
    spots: ["reedbed"], depths: ["near"], baits: ["crumb"],
    bestHours: [6, 9], fight: "dancer", pull: 0.5, stamina: 17,
    body: "#9fc98a", belly: "#f4f8dc", fin: "#5d8a45", pattern: "finstripe", tail: "fork", snout: "point", shape: "slim" },
  { id: "dockside-smelt", name: "Dockside Smelt", rarity: 0, minKg: 0.25, maxKg: 1.0, coinsPerKg: 10,
    spots: ["lantern", "channel"], depths: ["near", "mid"], baits: ["crumb", "glow"],
    bestHours: [16, 19], fight: "dancer", pull: 0.58, stamina: 21,
    body: "#a8c8dc", belly: "#ffffff", fin: "#5d84a3", pattern: "shine", tail: "fork", snout: "point", shape: "slim" },
  { id: "thicket-carp", name: "Thicket Carp", rarity: 0, minKg: 0.8, maxKg: 3.0, coinsPerKg: 9,
    spots: ["reedbed", "channel"], depths: ["mid"], baits: ["worm", "crumb"],
    bestHours: [9, 15], fight: "steady", pull: 0.85, stamina: 42,
    body: "#8a8f4d", belly: "#eef0c8", fin: "#5c602e", pattern: "scales", tail: "round", snout: "round", shape: "deep", feature: "barbels" },
  { id: "dune-loach", name: "Dune Loach", rarity: 0, minKg: 0.3, maxKg: 1.2, coinsPerKg: 11,
    spots: ["shallows", "reedbed"], depths: ["near", "mid"], baits: ["worm", "crumb"],
    bestHours: [11, 16], fight: "diver", pull: 0.62, stamina: 26,
    body: "#d9b878", belly: "#fbf0d2", fin: "#a37c3e", pattern: "spots", tail: "paddle", snout: "blunt", shape: "eel", feature: "barbels" },
  { id: "harbor-roach", name: "Harbor Roach", rarity: 0, minKg: 0.4, maxKg: 1.8, coinsPerKg: 9,
    spots: ["lantern", "shallows"], depths: ["near", "mid"], baits: ["crumb"],
    bestHours: [8, 14], fight: "steady", pull: 0.66, stamina: 30,
    body: "#b5bdc4", belly: "#ffffff", fin: "#c96a5a", pattern: "checker", tail: "round", snout: "round", shape: "round" },
  { id: "prickleback", name: "Prickleback", rarity: 0, minKg: 0.2, maxKg: 0.9, coinsPerKg: 12,
    spots: ["reedbed", "shallows"], depths: ["near"], baits: ["worm", "crumb"],
    bestHours: [7, 12], fight: "bursty", pull: 0.6, stamina: 24,
    body: "#6f9a8a", belly: "#e2f0e2", fin: "#3d6455", pattern: "bars", tail: "fan", snout: "point", shape: "slim", feature: "spines" },

  // ---- Uncommon (8): a step up in fight and price, bait starts to matter ----
  { id: "silver-sprat", name: "Silver Sprat", rarity: 1, minKg: 0.3, maxKg: 1.1, coinsPerKg: 16,
    spots: ["shallows", "channel", "lantern"], depths: ["near", "mid", "far"], baits: ["crumb", "glow"],
    bestHours: [6, 9], fight: "dancer", pull: 0.65, stamina: 26,
    body: "#c9d8e2", belly: "#ffffff", fin: "#7d9db5", pattern: "shine", tail: "fork", snout: "point", shape: "slim" },
  { id: "copper-bream", name: "Copper Bream", rarity: 1, minKg: 0.8, maxKg: 2.8, coinsPerKg: 17,
    spots: ["reedbed", "channel"], depths: ["mid"], baits: ["worm"],
    bestHours: [10, 16], fight: "steady", pull: 0.9, stamina: 44,
    body: "#c97b4a", belly: "#f6d9b8", fin: "#8a4b26", pattern: "scales", tail: "round", snout: "round", shape: "deep" },
  { id: "dusk-eel", name: "Dusk Eel", rarity: 1, minKg: 0.6, maxKg: 2.2, coinsPerKg: 19,
    spots: ["reedbed", "lantern"], depths: ["near", "mid"], baits: ["worm"],
    bestHours: [16, 19], fight: "diver", pull: 0.85, stamina: 40,
    body: "#4c5b73", belly: "#b9c4d4", fin: "#2c3648", pattern: "band", tail: "ribbon", snout: "point", shape: "eel" },
  { id: "velvet-mudfish", name: "Velvet Mudfish", rarity: 1, minKg: 0.9, maxKg: 3.2, coinsPerKg: 18,
    spots: ["reedbed"], depths: ["mid", "far"], baits: ["worm"],
    bestHours: [15, 19], fight: "steady", pull: 1.0, stamina: 52,
    body: "#5e4a3a", belly: "#d8c2a4", fin: "#38281c", pattern: "mask", tail: "paddle", snout: "blunt", shape: "bulky", feature: "whiskers" },
  { id: "cobalt-runner", name: "Cobalt Runner", rarity: 1, minKg: 0.7, maxKg: 2.6, coinsPerKg: 20,
    spots: ["channel", "shallows"], depths: ["near", "mid", "far"], baits: ["glow", "worm", "crumb"],
    bestHours: [6, 10], fight: "dancer", pull: 0.95, stamina: 42,
    body: "#2e6fb8", belly: "#dcefff", fin: "#173f6e", pattern: "zigzag", tail: "crescent", snout: "point", shape: "slim" },
  { id: "cinder-tetra", name: "Cinder Tetra", rarity: 1, minKg: 0.3, maxKg: 1.2, coinsPerKg: 21,
    spots: ["lantern"], depths: ["near", "mid"], baits: ["glow", "crumb"],
    bestHours: [16, 19], fight: "dancer", pull: 0.7, stamina: 28,
    body: "#e85d3a", belly: "#ffe3c2", fin: "#8a2a14", pattern: "dots", tail: "fan", snout: "round", shape: "round" },
  { id: "stonebarbel", name: "Stonebarbel", rarity: 1, minKg: 1.2, maxKg: 4.0, coinsPerKg: 17,
    spots: ["channel", "reedbed"], depths: ["mid", "far"], baits: ["worm"],
    bestHours: [12, 17], fight: "diver", pull: 1.05, stamina: 56,
    body: "#7a7f7a", belly: "#e8ead8", fin: "#4a4f4a", pattern: "bars", tail: "round", snout: "blunt", shape: "bulky", feature: "barbels" },
  { id: "kelp-wrasse", name: "Kelp Wrasse", rarity: 1, minKg: 0.8, maxKg: 3.0, coinsPerKg: 19,
    spots: ["shallows", "channel"], depths: ["near", "mid"], baits: ["worm", "glow", "crumb"],
    bestHours: [10, 15], fight: "steady", pull: 0.92, stamina: 46,
    body: "#3f9a6a", belly: "#d8f2dc", fin: "#6a4a9a", pattern: "rings", tail: "fan", snout: "round", shape: "deep" },

  // ---- Rare (7): right spot, right bait, right hour — or barely at all ----
  { id: "lanternfish", name: "Copper Lanternfish", rarity: 2, minKg: 1.0, maxKg: 3.4, coinsPerKg: 30,
    spots: ["lantern", "channel"], depths: ["mid", "far"], baits: ["glow"],
    bestHours: [16, 19], fight: "bursty", pull: 1.15, stamina: 58,
    body: "#e8913a", belly: "#ffe9c4", fin: "#b85c1e", pattern: "lantern", tail: "fork", snout: "round", shape: "round", feature: "lantern" },
  { id: "channel-pike", name: "Channel Pike", rarity: 2, minKg: 1.8, maxKg: 5.5, coinsPerKg: 28,
    spots: ["channel"], depths: ["far", "mid"], baits: ["worm", "glow"],
    bestHours: [8, 12], fight: "bursty", pull: 1.3, stamina: 66,
    body: "#5d7d5a", belly: "#dfe8c9", fin: "#38502f", pattern: "chevrons", tail: "fork", snout: "long", shape: "long" },
  { id: "moon-trout", name: "Moon Trout", rarity: 2, minKg: 1.2, maxKg: 4.0, coinsPerKg: 34,
    spots: ["channel", "lantern"], depths: ["far"], baits: ["glow", "worm"],
    bestHours: [6, 8], fight: "dancer", pull: 1.2, stamina: 60,
    body: "#8fb7d9", belly: "#f2f7ff", fin: "#5a84ad", pattern: "moonspots", tail: "round", snout: "round", shape: "standard" },
  { id: "prism-gar", name: "Prism Gar", rarity: 2, minKg: 1.5, maxKg: 4.8, coinsPerKg: 32,
    spots: ["channel"], depths: ["far"], baits: ["glow"],
    bestHours: [7, 11], fight: "bursty", pull: 1.35, stamina: 64,
    body: "#2e9a9a", belly: "#dcf7f0", fin: "#176363", pattern: "zigzag", tail: "fan", snout: "long", shape: "long", feature: "spines" },
  { id: "saffron-sole", name: "Saffron Sole", rarity: 2, minKg: 1.0, maxKg: 3.6, coinsPerKg: 29,
    spots: ["shallows"], depths: ["mid", "far"], baits: ["worm", "crumb"],
    bestHours: [11, 15], fight: "steady", pull: 1.1, stamina: 58,
    body: "#e0aa3a", belly: "#fff0cc", fin: "#9a6e1a", pattern: "checker", tail: "fan", snout: "blunt", shape: "flat" },
  { id: "inkfin-cuttle", name: "Inkfin Cuttle", rarity: 2, minKg: 0.9, maxKg: 3.2, coinsPerKg: 36,
    spots: ["lantern"], depths: ["mid", "far"], baits: ["glow"],
    bestHours: [17, 19], fight: "diver", pull: 1.25, stamina: 62,
    body: "#4a3a6e", belly: "#c9bce8", fin: "#2a1f45", pattern: "mask", tail: "fan", snout: "blunt", shape: "bulky", feature: "tentacles" },
  { id: "frostfin-char", name: "Frostfin Char", rarity: 2, minKg: 1.3, maxKg: 4.4, coinsPerKg: 33,
    spots: ["channel", "shallows"], depths: ["far", "mid"], baits: ["worm", "glow"],
    bestHours: [6, 9], fight: "dancer", pull: 1.28, stamina: 63,
    body: "#7ac8e0", belly: "#ffffff", fin: "#e87a8a", pattern: "star", tail: "fork", snout: "point", shape: "standard" },

  // ---- Epic (5): one signature quarry per spot, glow/worm hunts ----
  { id: "ember-catfish", name: "Ember Catfish", rarity: 3, minKg: 3.0, maxKg: 8.5, coinsPerKg: 42,
    spots: ["channel", "reedbed"], depths: ["far", "mid"], baits: ["worm"],
    bestHours: [15, 19], fight: "diver", pull: 1.42, stamina: 76,
    body: "#6b4a5e", belly: "#d9b8c4", fin: "#42293a", pattern: "whiskers", tail: "paddle", snout: "blunt", shape: "bulky", feature: "whiskers" },
  { id: "prism-ray", name: "Prism Ray", rarity: 3, minKg: 2.5, maxKg: 7.0, coinsPerKg: 48,
    spots: ["shallows", "channel"], depths: ["far"], baits: ["glow"],
    bestHours: [11, 15], fight: "steady", pull: 1.38, stamina: 72,
    body: "#7a6fd0", belly: "#e6e1ff", fin: "#4c4099", pattern: "prism", tail: "ribbon", snout: "blunt", shape: "ray" },
  { id: "gilded-sturgeon", name: "Gilded Sturgeon", rarity: 3, minKg: 3.5, maxKg: 9.0, coinsPerKg: 45,
    spots: ["channel"], depths: ["far"], baits: ["worm", "glow"],
    bestHours: [12, 17], fight: "diver", pull: 1.5, stamina: 82,
    body: "#a89a6a", belly: "#f2ead0", fin: "#6e6038", pattern: "crown", tail: "crescent", snout: "long", shape: "bulky", feature: "spines" },
  { id: "tempest-angler", name: "Tempest Angler", rarity: 3, minKg: 2.8, maxKg: 7.5, coinsPerKg: 52,
    spots: ["lantern"], depths: ["far"], baits: ["glow"],
    bestHours: [16, 19], fight: "bursty", pull: 1.46, stamina: 78,
    body: "#2e3a5e", belly: "#a8b8d8", fin: "#141f38", pattern: "lantern", tail: "fan", snout: "blunt", shape: "bulky", feature: "lantern" },
  { id: "scarlet-arowana", name: "Scarlet Arowana", rarity: 3, minKg: 2.6, maxKg: 7.2, coinsPerKg: 50,
    spots: ["reedbed", "channel"], depths: ["far", "mid"], baits: ["glow", "worm"],
    bestHours: [7, 11], fight: "dancer", pull: 1.42, stamina: 74,
    body: "#d83a3a", belly: "#ffe0d2", fin: "#8a1a1a", pattern: "scales", tail: "fan", snout: "point", shape: "long", feature: "barbels" },

  // ---- Legendary (3): the day-makers, one per hunting ground ----
  { id: "glass-koi", name: "Glass Koi", rarity: 4, minKg: 4.0, maxKg: 9.5, coinsPerKg: 85,
    spots: ["lantern", "reedbed"], depths: ["far", "mid"], baits: ["glow"],
    bestHours: [17, 19], fight: "legend", pull: 1.62, stamina: 104,
    body: "#f4fbf7", belly: "#ffffff", fin: "#e8b64c", pattern: "glass", tail: "ribbon", snout: "round", shape: "eel", feature: "barbels" },
  { id: "solar-manta", name: "Solar Manta", rarity: 4, minKg: 4.5, maxKg: 10.5, coinsPerKg: 78,
    spots: ["shallows"], depths: ["far"], baits: ["glow", "worm"],
    bestHours: [11, 15], fight: "legend", pull: 1.58, stamina: 100,
    body: "#e8a83a", belly: "#fff3d2", fin: "#9a6214", pattern: "aurora", tail: "ribbon", snout: "blunt", shape: "ray", feature: "crest" },
  { id: "abyssal-crownfish", name: "Abyssal Crownfish", rarity: 4, minKg: 5.0, maxKg: 11.5, coinsPerKg: 92,
    spots: ["channel"], depths: ["far"], baits: ["glow", "worm"],
    bestHours: [15, 19], fight: "legend", pull: 1.7, stamina: 112,
    body: "#3a2a6e", belly: "#c9b8f2", fin: "#e8b64c", pattern: "crown", tail: "crescent", snout: "blunt", shape: "bulky", feature: "crown" },

  // ---- Mythic (1): dusk, drizzle, glow lure, far cast — then hold on ----
  { id: "dawnveil-serpent", name: "Dawnveil Serpent", rarity: 5, minKg: 6.0, maxKg: 13.0, coinsPerKg: 150,
    spots: ["lantern", "reedbed"], depths: ["far"], baits: ["glow"],
    bestHours: [17, 19], fight: "legend", pull: 1.88, stamina: 134,
    body: "#2ec8b8", belly: "#ffe0f2", fin: "#ff4fa3", pattern: "aurora", tail: "ribbon", snout: "point", shape: "eel", feature: "horns" },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function rarityStars(rarity) {
  return "★".repeat(rarity + 1) + "☆".repeat(5 - rarity);
}

export function rarityColor(rarity) {
  return (RARITIES[rarity] || RARITIES[0]).color;
}

export function rarityName(rarity) {
  return (RARITIES[rarity] || RARITIES[0]).name;
}

export function rarityCounts(discovered) {
  const totals = [0, 0, 0, 0, 0, 0];
  const found = [0, 0, 0, 0, 0, 0];
  for (const s of SPECIES) {
    totals[s.rarity]++;
    if (discovered && discovered.has(s.id)) found[s.rarity]++;
  }
  return { found, totals };
}

// Bait bends the tier mix hard: crumb feeds commons, worm feeds the
// middle, the pricey glow lure pulls Rare-and-up toward the hook.
function baitTierFactor(baitId, rarity) {
  if (baitId === "crumb") return [1.45, 1.0, 0.6, 0.35, 0.2, 0.1][rarity];
  if (baitId === "worm") return [0.92, 1.28, 1.22, 1.05, 0.65, 0.4][rarity];
  return [0.68, 0.9, 1.45, 1.9, 2.4, 3.0][rarity]; // glow lure
}

// One species' unnormalised bite weight for a cast. Exported so the
// panel can show honest hunting hints from the same numbers.
export function speciesWeight(species, spotId, depthZone, baitId, hour, weatherId, charmLevel) {
  let w = [12, 13, 7.5, 3.2, 1.1, 0.33][species.rarity];
  w *= species.spots.includes(spotId) ? 2.0 : 0.45;
  w *= species.depths.includes(depthZone) ? 1.7 : 0.55;
  w *= species.baits.includes(baitId) ? 1.8 : 0.5;
  w *= baitTierFactor(baitId, species.rarity);
  const inBest = hour >= species.bestHours[0] && hour <= species.bestHours[1];
  w *= inBest ? 1.7 : 0.75;
  if (weatherId === "drizzle" && species.rarity >= 2) w *= species.rarity >= 5 ? 2.2 : 1.5;
  if (weatherId === "breeze" && species.fight === "dancer") w *= 1.3;
  if (weatherId === "calm" && species.rarity >= 4) w *= 1.25;
  if (species.rarity >= 2) w *= 1 + charmLevel * 0.3 * (species.rarity - 1);
  return w;
}

// Tier odds (0..1 per tier) for a cast, for hunting hints and tuning.
export function tierOdds(spotId, depthZone, baitId, hour, weatherId, charmLevel) {
  const sums = [0, 0, 0, 0, 0, 0];
  let total = 0;
  for (const s of SPECIES) {
    const w = speciesWeight(s, spotId, depthZone, baitId, hour, weatherId, charmLevel);
    sums[s.rarity] += w;
    total += w;
  }
  return sums.map((v) => v / total);
}

// Weighted pick: spot, depth zone, bait, hour and weather all bend the odds.
export function pickSpeciesForCast(rng, spotId, depthZone, baitId, hour, weatherId, charmLevel) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = speciesWeight(s, spotId, depthZone, baitId, hour, weatherId, charmLevel);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeightKg(rng, species) {
  const t = Math.pow(rng(), 1.35); // big ones are rarer than small ones
  return Math.round((species.minKg + t * (species.maxKg - species.minKg)) * 10) / 10;
}

export function fishValueCoins(species, weightKg) {
  return Math.max(2, Math.round(species.coinsPerKg * weightKg));
}
