// Tideledger — 4 fishing spots, 3 baits, day phases, weather, and the
// live rarity-odds engine. Odds are recomputed from spot + bait + hour +
// weather + Lucky Charm level and shown in the panel before every cast,
// so hunting a Mythic is a readable decision, not a slot machine.
"use strict";
/* global TL */

TL.SPOTS = [
  {
    name: "Shallows", tag: "sandy flats · Prism Ray, Solar Manta",
    base: [70, 16, 6, 2.4, 0.9, 0.02], favPhase: 1,
    waterTop: "#3d8fa8", waterDeep: "#1d5a74",
  },
  {
    name: "Reedbed", tag: "reed maze · Scarlet Arowana",
    base: [66, 20, 9, 3.5, 1.2, 0.05], favPhase: 3,
    waterTop: "#2f7d74", waterDeep: "#154a48",
  },
  {
    name: "Channel", tag: "deep cut · Gilded Sturgeon, Crownfish",
    base: [56, 24, 12, 5.5, 2.2, 0.25], favPhase: 2,
    waterTop: "#2a5f8f", waterDeep: "#10304f",
  },
  {
    name: "Lantern Pier", tag: "lamp water · Glass Koi, Dawnveil Serpent",
    base: [52, 26, 12, 6, 2.6, 0.7], favPhase: 3,
    waterTop: "#35507e", waterDeep: "#16264a",
  },
];

// Bait multipliers per rarity tier. Worm makes Mythic effectively zero;
// Royal Bait is expensive because it genuinely bends the table.
TL.BAITS = [
  { name: "Worm",       cost: 2,  mult: [1.15, 1.0, 0.8, 0.55, 0.4, 0.05], tag: "cheap · commons" },
  { name: "Glow Lure",  cost: 8,  mult: [0.95, 1.1, 1.25, 1.3, 1.35, 0.8], tag: "balanced · glow fish" },
  { name: "Royal Bait", cost: 25, mult: [0.8, 0.95, 1.3, 1.45, 1.75, 2.1],  tag: "pricey · trophy hunt" },
];

TL.PHASES = [
  { name: "Dawn",      clock: "05:40" },
  { name: "Morning",   clock: "09:20" },
  { name: "Afternoon", clock: "14:10" },
  { name: "Dusk",      clock: "18:35" },
];

TL.phaseOf = function (dayT) {
  return TL.clamp(Math.floor(dayT * 4), 0, 3);
};

// Live rarity odds as percentages. Starter setup (Shallows + Worm, morning,
// clear) lands near 77% Common; a tuned Lantern Pier dusk hunt with Royal
// Bait, drizzle and a maxed charm pushes Epic-or-better past 22% with
// Mythic around 3.5%. Tide Favor (released fish, 0-5 stacks) is the
// biggest lever the player controls: each stack multiplies Rare weight
// by 1.14 and Epic-or-better by 1.32, so a full ×5 favor more than
// doubles Epic-or-better water — paid for with five forfeited catches.
TL.computeOdds = function (spotIdx, baitIdx, phase, weather, charmLvl, castQuality, tideFavor) {
  const spot = TL.SPOTS[spotIdx];
  const bait = TL.BAITS[baitIdx];
  const favor = tideFavor || 0;
  const w = spot.base.slice();
  for (let tier = 0; tier < 6; tier++) {
    w[tier] *= bait.mult[tier];
    if (tier >= 2 && phase === spot.favPhase) w[tier] *= 1.25;
    if (tier >= 3 && weather === "drizzle") w[tier] *= 1.1;
    if (tier >= 3) w[tier] *= 1 + charmLvl * 0.06;
    if (tier >= 2 && castQuality) w[tier] *= 1 + castQuality * 0.22;
    if (tier === 2) w[tier] *= 1 + favor * 0.14;
    if (tier >= 3) w[tier] *= 1 + favor * 0.32;
  }
  // The Dawnveil Serpent only rises at Lantern Pier at dusk on Royal Bait.
  if (!(spotIdx === 3 && phase === 3 && baitIdx === 2)) w[5] *= 0.06;
  else w[5] *= 1.8;
  let total = 0;
  for (let i = 0; i < 6; i++) total += w[i];
  return w.map(function (x) { return (x / total) * 100; });
};

// Roll a tier from the odds table, then a species inside that tier weighted
// by favourite spot / hour / bait, then weight and coin value.
TL.rollCatch = function (odds, spotIdx, phase, baitIdx, rng, tideFavor) {
  const roll = rng() * 100;
  let acc = 0;
  let tier = 0;
  for (let i = 0; i < 6; i++) {
    acc += odds[i];
    if (roll <= acc) { tier = i; break; }
    tier = i;
  }
  const pool = TL.SPECIES_BY_TIER[tier];
  const weights = pool.map(function (s) {
    let x = 1;
    if (s.favSpot === spotIdx) x *= 6;
    if (s.favPhase === phase) x *= 2.5;
    if (s.favBait === baitIdx) x *= 2.5;
    return x;
  });
  let wTotal = 0;
  weights.forEach(function (x) { wTotal += x; });
  let pick = rng() * wTotal;
  let species = pool[0];
  for (let i = 0; i < pool.length; i++) {
    pick -= weights[i];
    if (pick <= 0) { species = pool[i]; break; }
  }
  const kg = species.kgMin + (species.kgMax - species.kgMin) * Math.pow(rng(), 1.55);
  // Favored water also pays richer: +12% coin value per favor stack.
  const favorMult = 1 + (tideFavor || 0) * 0.12;
  const value = Math.max(1, Math.round(kg * TL.RARITIES[tier].coinPerKg * (0.9 + rng() * 0.2) * favorMult));
  return { species: species, kg: Math.round(kg * 10) / 10, value: value };
};
