// cast-and-bite.js — aiming, casting, and reading the bite.
// The skill here is patience: nibbles are fake-outs that scare the fish
// if you strike, the real bite plunges the bobber and opens a short
// timing window. Spot, bait, depth zone, hour and weather all feed in.

import { pickSpeciesForCast, rollWeightKg, fishValueCoins } from "./species-catalog.js";
import { spotById, baitById, weatherById } from "./spots-and-weather.js";

export const SCENE_W = 860;
export const WATER_Y = 322;
export const PIER_Y = 458;
export const ROD_TIP = { x: 342, y: 292 };

// Farther cast = higher on screen (toward the horizon) and deeper water.
export function castTargetForPower(power) {
  const x = 372 + power * 452;
  const y = 628 - power * 252;
  return { x, y };
}

export function depthZoneForPower(power) {
  if (power < 0.36) return "near";
  if (power < 0.72) return "mid";
  return "far";
}

export function depthZoneLabel(zone) {
  return { near: "NEAR · shallow", mid: "MID · weed edge", far: "FAR · deep" }[zone];
}

// Roll who is coming and when. Returns the pending catch; the bite itself
// is scheduled so the player must watch the bobber, not a timer bar.
export function scheduleBite(state, rng) {
  const spot = spotById(state.spotId);
  const bait = baitById(state.baitId);
  const weather = weatherById(state.weatherId);
  const hour = state.clockMin / 60;
  const species = pickSpeciesForCast(
    rng, state.spotId, state.depthZone, state.baitId, hour, state.weatherId,
    state.upgrades.charm);
  const weightKg = rollWeightKg(rng, species);
  const speed = spot.biteSpeed * bait.biteSpeed * weather.biteSpeed;
  const waitSec = (2.6 + rng() * 3.8) / speed;
  const nibbleCount = rng() < 0.75 ? 1 + Math.floor(rng() * 3) : 0;
  const nibbles = [];
  for (let i = 0; i < nibbleCount; i++) {
    nibbles.push(waitSec * (0.25 + 0.6 * rng()));
  }
  nibbles.sort((a, b) => a - b);
  return {
    species, weightKg, value: fishValueCoins(species, weightKg),
    biteAt: waitSec, nibbles, nibbleIndex: 0, elapsed: 0,
    // rarer fish spit the hook faster: Mythic gives you ~0.6s
    biteWindow: Math.max(0.5, 0.98 - species.rarity * 0.075),
  };
}

// Advance the waiting phase. events: { onNibble, onBite, onMissedBite }
export function updateWaiting(state, dt, events) {
  const pending = state.pending;
  if (!pending) return;
  pending.elapsed += dt;
  while (pending.nibbleIndex < pending.nibbles.length &&
         pending.elapsed >= pending.nibbles[pending.nibbleIndex]) {
    pending.nibbleIndex++;
    state.bobberDip = 0.45;
    events.onNibble();
  }
  if (state.phase === "wait" && pending.elapsed >= pending.biteAt) {
    state.phase = "bite";
    state.biteTimer = pending.biteWindow;
    state.bobberDip = 1;
    events.onBite();
  } else if (state.phase === "bite") {
    state.biteTimer -= dt;
    if (state.biteTimer <= 0) events.onMissedBite();
  }
}

// Fish shadows drift toward the bobber as the bite approaches, so the
// player can read interest building before the plunge.
export function updateShadows(state, dt, rng) {
  const target = state.bobber;
  for (const shadow of state.shadows) {
    const dx = target.x - shadow.x;
    const dy = (target.y + 46) - shadow.y;
    const dist = Math.hypot(dx, dy) || 1;
    const interested = state.phase === "wait" || state.phase === "bite";
    const speed = interested ? 26 + shadow.curiosity * 30 : 14;
    if (dist > 42) {
      shadow.x += (dx / dist) * speed * dt;
      shadow.y += (dy / dist) * speed * dt * 0.6;
    } else {
      shadow.x += Math.sin(state.timeMs / 700 + shadow.seed) * 12 * dt;
      shadow.y += Math.cos(state.timeMs / 900 + shadow.seed) * 5 * dt;
    }
    shadow.angle = Math.atan2(dy, dx);
    shadow.wag += dt * (4 + shadow.curiosity * 4);
    if (shadow.x < 330) shadow.x = 330;
    if (shadow.x > SCENE_W - 24) shadow.x = SCENE_W - 24;
    if (shadow.y < WATER_Y + 26) shadow.y = WATER_Y + 26;
    if (shadow.y > 700) shadow.y = 700;
    if (rng() < dt * 0.02) shadow.curiosity = 0.3 + rng() * 0.7;
  }
}

export function makeShadows(rng, speciesPool) {
  // ambient shadows are the everyday fish; Epic-and-up stay a surprise
  const everyday = speciesPool.filter((s) => s.rarity <= 2);
  const pool = everyday.length ? everyday : speciesPool;
  const shadows = [];
  for (let i = 0; i < 5; i++) {
    shadows.push({
      species: pool[Math.floor(rng() * pool.length)],
      x: 420 + rng() * 380, y: 420 + rng() * 220,
      angle: rng() * Math.PI * 2, wag: rng() * 6,
      seed: rng() * 10, curiosity: 0.3 + rng() * 0.7,
      len: 52 + rng() * 46,
    });
  }
  return shadows;
}
