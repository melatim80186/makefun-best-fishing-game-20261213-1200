// species-catalog.js — the twelve original Tideledger species.
// Each species carries its own drawn shape, pattern, habitat taste and
// fight personality, so where, when and with what you cast really matters.

export const RARITY_NAMES = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];

// fight: steady = even pull, bursty = telegraphed surges, diver = drags deep
// and spikes tension, dancer = darts side to side, legend = long and tricky.
export const SPECIES = [
  { id: "sunny-dace", name: "Sunny Dace", rarity: 0, minKg: 0.2, maxKg: 0.9, coinsPerKg: 9,
    spots: ["shallows", "reedbed"], depths: ["near", "mid"], baits: ["crumb", "worm"],
    bestHours: [6, 11], fight: "steady", pull: 0.55, stamina: 22,
    body: "#f2c14e", belly: "#fff3cf", fin: "#e07b39", pattern: "stripe", tail: "fork", snout: "round" },
  { id: "reed-perch", name: "Reed Perch", rarity: 0, minKg: 0.4, maxKg: 1.6, coinsPerKg: 11,
    spots: ["reedbed", "shallows"], depths: ["near", "mid"], baits: ["worm", "crumb"],
    bestHours: [7, 13], fight: "bursty", pull: 0.7, stamina: 30,
    body: "#7fae4c", belly: "#eef3c8", fin: "#476b2a", pattern: "bars", tail: "round", snout: "point" },
  { id: "mudskipper", name: "Puddle Mudskipper", rarity: 0, minKg: 0.15, maxKg: 0.6, coinsPerKg: 8,
    spots: ["shallows"], depths: ["near"], baits: ["crumb"],
    bestHours: [6, 18], fight: "dancer", pull: 0.45, stamina: 16,
    body: "#a9805a", belly: "#e8d3ae", fin: "#6e4f30", pattern: "spots", tail: "paddle", snout: "blunt" },
  { id: "silver-sprat", name: "Silver Sprat", rarity: 1, minKg: 0.3, maxKg: 1.1, coinsPerKg: 16,
    spots: ["shallows", "channel", "lantern"], depths: ["mid", "far"], baits: ["crumb", "glow"],
    bestHours: [6, 9], fight: "dancer", pull: 0.65, stamina: 26,
    body: "#c9d8e2", belly: "#ffffff", fin: "#7d9db5", pattern: "shine", tail: "fork", snout: "point" },
  { id: "copper-bream", name: "Copper Bream", rarity: 1, minKg: 0.8, maxKg: 2.8, coinsPerKg: 17,
    spots: ["reedbed", "channel"], depths: ["mid"], baits: ["worm"],
    bestHours: [10, 16], fight: "steady", pull: 0.9, stamina: 44,
    body: "#c97b4a", belly: "#f6d9b8", fin: "#8a4b26", pattern: "scales", tail: "round", snout: "round" },
  { id: "dusk-eel", name: "Dusk Eel", rarity: 1, minKg: 0.6, maxKg: 2.2, coinsPerKg: 19,
    spots: ["reedbed", "lantern"], depths: ["near", "mid"], baits: ["worm"],
    bestHours: [16, 19], fight: "diver", pull: 0.85, stamina: 40,
    body: "#4c5b73", belly: "#b9c4d4", fin: "#2c3648", pattern: "band", tail: "ribbon", snout: "point" },
  { id: "lanternfish", name: "Copper Lanternfish", rarity: 2, minKg: 1.0, maxKg: 3.4, coinsPerKg: 30,
    spots: ["lantern", "channel"], depths: ["mid", "far"], baits: ["glow"],
    bestHours: [16, 19], fight: "bursty", pull: 1.15, stamina: 58,
    body: "#e8913a", belly: "#ffe9c4", fin: "#b85c1e", pattern: "lantern", tail: "fork", snout: "round" },
  { id: "channel-pike", name: "Channel Pike", rarity: 2, minKg: 1.8, maxKg: 5.5, coinsPerKg: 28,
    spots: ["channel"], depths: ["far", "mid"], baits: ["worm", "glow"],
    bestHours: [8, 12], fight: "bursty", pull: 1.3, stamina: 66,
    body: "#5d7d5a", belly: "#dfe8c9", fin: "#38502f", pattern: "chevrons", tail: "fork", snout: "long" },
  { id: "moon-trout", name: "Moon Trout", rarity: 2, minKg: 1.2, maxKg: 4.0, coinsPerKg: 34,
    spots: ["channel", "lantern"], depths: ["far"], baits: ["glow", "worm"],
    bestHours: [6, 8], fight: "dancer", pull: 1.2, stamina: 60,
    body: "#8fb7d9", belly: "#f2f7ff", fin: "#5a84ad", pattern: "moonspots", tail: "round", snout: "round" },
  { id: "ember-catfish", name: "Ember Catfish", rarity: 3, minKg: 3.0, maxKg: 8.5, coinsPerKg: 42,
    spots: ["channel", "reedbed"], depths: ["far", "mid"], baits: ["worm"],
    bestHours: [15, 19], fight: "diver", pull: 1.6, stamina: 95,
    body: "#6b4a5e", belly: "#d9b8c4", fin: "#42293a", pattern: "whiskers", tail: "paddle", snout: "blunt" },
  { id: "prism-ray", name: "Prism Ray", rarity: 3, minKg: 2.5, maxKg: 7.0, coinsPerKg: 48,
    spots: ["shallows", "channel"], depths: ["far"], baits: ["glow"],
    bestHours: [11, 15], fight: "steady", pull: 1.55, stamina: 90,
    body: "#7a6fd0", belly: "#e6e1ff", fin: "#4c4099", pattern: "prism", tail: "ribbon", snout: "blunt" },
  { id: "glass-koi", name: "Glass Koi", rarity: 4, minKg: 4.0, maxKg: 9.5, coinsPerKg: 85,
    spots: ["lantern", "reedbed"], depths: ["far", "mid"], baits: ["glow"],
    bestHours: [17, 19], fight: "legend", pull: 1.85, stamina: 140,
    body: "#f4fbf7", belly: "#ffffff", fin: "#e8b64c", pattern: "glass", tail: "ribbon", snout: "round" },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function rarityStars(rarity) {
  return "★".repeat(rarity + 1) + "☆".repeat(4 - rarity);
}

export function rarityColor(rarity) {
  return ["#9fb7a8", "#7fd08a", "#5ab0e8", "#c07fe8", "#f2c14e"][rarity] || "#ffffff";
}

// Weighted pick: spot, depth zone, bait, hour and weather all bend the odds.
export function pickSpeciesForCast(rng, spotId, depthZone, baitId, hour, weatherId, charmLevel) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = [26, 15, 7, 3.2, 0.9][s.rarity];
    if (!s.spots.includes(spotId)) w *= 0.04;
    if (!s.depths.includes(depthZone)) w *= 0.10;
    if (!s.baits.includes(baitId)) w *= 0.08;
    const inBest = hour >= s.bestHours[0] && hour <= s.bestHours[1];
    w *= inBest ? 2.1 : 0.55;
    if (weatherId === "drizzle" && s.rarity >= 2) w *= 1.5;
    if (weatherId === "breeze" && s.fight === "dancer") w *= 1.3;
    if (s.rarity >= 2) w *= 1 + charmLevel * 0.45;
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
