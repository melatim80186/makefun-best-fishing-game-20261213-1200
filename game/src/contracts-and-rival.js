// Tideledger — 3 daily contracts + rival angler Marla.
// Contracts are drawn deterministically from the day number, progress live
// in the panel, and pay coin rewards the moment they complete. Marla's
// score climbs in visible bursts all day; beat her by dusk for a bonus.
"use strict";

const CONTRACT_POOL = [
  { kind: "rarePlus",  target: 2,   reward: 120, text: "Land 2 Rare-or-better fish" },
  { kind: "epic",      target: 1,   reward: 220, text: "Land any Epic fish" },
  { kind: "channelKg", target: 1,   reward: 160, text: "Catch a Channel fish over 4 kg" },
  { kind: "earn",      target: 300, reward: 100, text: "Earn 300 coins before dusk" },
  { kind: "catches",   target: 8,   reward: 90,  text: "Land 8 fish today" },
  { kind: "heavyKg",   target: 12,  reward: 130, text: "Land 12 kg of fish in total" },
  { kind: "lantern",   target: 3,   reward: 110, text: "Land 3 fish at Lantern Pier" },
  { kind: "uncommon",  target: 3,   reward: 100, text: "Land 3 Uncommon-or-better" },
  { kind: "reedbed",   target: 2,   reward: 140, text: "Land 2 fish in the Reedbed" },
];

TL.newContracts = function (day) {
  const rng = TL.mulberry32(1000 + day * 7919);
  const pool = CONTRACT_POOL.slice();
  const picked = [];
  while (picked.length < 3 && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    const c = pool.splice(idx, 1)[0];
    picked.push({
      kind: c.kind, target: c.target, reward: c.reward, text: c.text,
      progress: 0, done: false,
    });
  }
  return picked;
};

// Feed one landed catch into every open contract. Returns total reward
// coins from contracts completed by this catch.
TL.updateContracts = function (state, caught) {
  let reward = 0;
  state.contracts.forEach(function (c) {
    if (c.done) return;
    if (c.kind === "rarePlus" && caught.species.tier >= 2) c.progress += 1;
    else if (c.kind === "epic" && caught.species.tier >= 3) c.progress += 1;
    else if (c.kind === "channelKg" && caught.spot === 2 && caught.kg > 4) c.progress += 1;
    else if (c.kind === "earn") c.progress = state.dayEarned;
    else if (c.kind === "catches") c.progress += 1;
    else if (c.kind === "heavyKg") c.progress = Math.round((c.progress + caught.kg) * 10) / 10;
    else if (c.kind === "lantern" && caught.spot === 3) c.progress += 1;
    else if (c.kind === "uncommon" && caught.species.tier >= 1) c.progress += 1;
    else if (c.kind === "reedbed" && caught.spot === 1) c.progress += 1;
    if (c.progress >= c.target) {
      c.progress = c.target;
      c.done = true;
      reward += c.reward;
      state.contractsDone += 1;
    }
  });
  return reward;
};

// Marla fishes the far pier all day. Her score ticks up in bursts so the
// rival bar in the panel is a live race, not a static number.
TL.updateRival = function (state, dt) {
  if (state.phase === "dayend" || state.frozen) return;
  state.rivalTimer -= dt;
  if (state.rivalTimer <= 0) {
    state.rivalTimer = 5 + Math.random() * 6;
    const burst = Math.round(4 + Math.random() * 16 + state.dayT * 14);
    state.rivalCoins += burst;
    state.rivalFlash = 1;
  }
  if (state.rivalFlash > 0) state.rivalFlash = Math.max(0, state.rivalFlash - dt * 1.4);
};

TL.RIVAL_BONUS = 150;
