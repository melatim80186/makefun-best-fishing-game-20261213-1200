// tension-fight.js — the hooked-fish fight. Hold to reel: distance
// shrinks but tension climbs. Release to give line: tension falls but
// the fish gains water. Surges are telegraphed (flash + warning) so the
// decision is reading the fish, never mashing. Red too long snaps the
// line; slack too long lets it shake free. Gear upgrades move the zones.

import { spotById, weatherById } from "./spots-and-weather.js";

export function greenZone(state) {
  // Better rod = wider safe band.
  return { low: 26 - state.upgrades.rod * 3, high: 68 + state.upgrades.rod * 5 };
}

export function snapThreshold(state) {
  return 88 + state.upgrades.line * 5; // stronger line forgives more red
}

export function startFight(state, rng) {
  const pending = state.pending;
  const species = pending.species;
  const weightFactor = 0.75 + (pending.weightKg / species.maxKg) * 0.6;
  state.fight = {
    species, weightKg: pending.weightKg, value: pending.value,
    distance: 34 + state.castPower * 58,      // 0 = at the pier, 100+ = gone
    tension: 42,
    stamina: species.stamina * weightFactor,
    maxStamina: species.stamina * weightFactor,
    pull: species.pull * weightFactor,
    surgePhase: "calm",                        // calm -> warn -> surge
    surgeTimer: 1.6 + rng() * 2.2,
    snapTimer: 0, slackTimer: 0,
    fishAngle: Math.PI, fishWag: 0, flash: 0,
    reelClickTimer: 0, elapsed: 0,
  };
  state.phase = "fight";
}

// Returns null while fighting, or "landed" | "snapped" | "escaped".
export function updateFight(state, dt, reeling, rng, events) {
  const fight = state.fight;
  if (!fight) return null;
  fight.elapsed += dt;
  fight.fishWag += dt * (5 + fight.pull * 3);
  fight.flash = Math.max(0, fight.flash - dt * 2.4);

  const spot = spotById(state.spotId);
  const weather = weatherById(state.weatherId);
  const surgeStrength = 1 + spot.surgeBonus + weather.surgeBonus;
  const tired = 1 - 0.55 * (1 - fight.stamina / fight.maxStamina);

  // --- surge cycle, telegraphed so easing off is a read, not a guess ---
  fight.surgeTimer -= dt;
  if (fight.surgePhase === "calm" && fight.surgeTimer <= 0) {
    const bursty = fight.species.fight === "bursty" || fight.species.fight === "legend";
    fight.surgePhase = "warn";
    fight.surgeTimer = bursty ? 0.55 : 0.8;
    fight.flash = 0.85;
    events.onSurgeWarning();
  } else if (fight.surgePhase === "warn" && fight.surgeTimer <= 0) {
    fight.surgePhase = "surge";
    const base = { steady: 0.7, bursty: 1.15, diver: 1.0, dancer: 0.85, legend: 1.3 }[fight.species.fight];
    fight.surgeTimer = base * (0.8 + rng() * 0.5);
    events.onSurge();
  } else if (fight.surgePhase === "surge" && fight.surgeTimer <= 0) {
    fight.surgePhase = "calm";
    const gap = { steady: 2.6, bursty: 1.7, diver: 2.1, dancer: 1.9, legend: 1.45 }[fight.species.fight];
    fight.surgeTimer = gap * (0.75 + rng() * 0.6);
  }
  const surging = fight.surgePhase === "surge" ? surgeStrength : 1;
  const diverSpike = fight.species.fight === "diver" && fight.surgePhase === "surge" ? 1.35 : 1;

  // --- reel vs give line ---
  const zone = greenZone(state);
  if (reeling) {
    const reelRate = (7.5 + state.upgrades.rod * 1.6) * (fight.tension > zone.high ? 0.45 : 1);
    fight.distance -= reelRate * dt * (fight.surgePhase === "surge" ? 0.25 : 1);
    fight.tension += (15 + fight.pull * 13 * surging * diverSpike) * tired * dt;
    if (fight.tension >= zone.low && fight.tension <= zone.high) {
      fight.stamina -= (6.5 + state.upgrades.rod * 1.2) * dt; // green drains it
    } else if (fight.tension > zone.high) {
      fight.stamina -= 2.2 * dt;
    }
    fight.reelClickTimer -= dt;
    if (fight.reelClickTimer <= 0) { fight.reelClickTimer = 0.09; events.onReelClick(); }
  } else {
    fight.tension -= 34 * dt;
    fight.distance += fight.pull * 4.6 * surging * tired * dt;
    if (fight.surgePhase === "surge") fight.stamina -= 1.4 * dt; // it tires itself
  }
  fight.tension = Math.max(0, Math.min(112, fight.tension));
  fight.stamina = Math.max(0, fight.stamina);

  // A spent fish can be wound in even against its pull.
  if (fight.stamina <= 0) {
    fight.distance -= (reeling ? 13 : 3.5) * dt;
    fight.tension = Math.min(fight.tension, zone.high - 4);
  }

  // --- failure clocks: red snaps, slack frees ---
  if (fight.tension >= snapThreshold(state)) {
    fight.snapTimer += dt;
    if (fight.snapTimer > 0.55) return "snapped";
  } else {
    fight.snapTimer = Math.max(0, fight.snapTimer - dt * 2);
  }
  if (fight.tension < 9 && fight.stamina > 0) {
    fight.slackTimer += dt;
    if (fight.slackTimer > 1.6) return "escaped";
  } else {
    fight.slackTimer = Math.max(0, fight.slackTimer - dt * 2);
  }
  if (fight.distance > 112) return "escaped";
  if (fight.distance <= 7) return "landed";
  return null;
}

// Where the hooked fish sits on screen: far casts start near the horizon,
// reeling walks it down-left toward the pier. Surges make it leap/splash.
export function fightFishPosition(state) {
  const fight = state.fight;
  const t = Math.max(0, Math.min(1, fight.distance / 100));
  const x = 318 + t * (state.bobber.x - 318);
  const surfaceY = 468 + t * (state.bobber.y - 468);
  const depthDip = fight.species.fight === "diver" && fight.surgePhase === "surge" ? 44 : 16;
  const leap = fight.surgePhase === "surge"
    ? Math.abs(Math.sin(state.timeMs / 190)) * 20 : 0;
  return { x, y: surfaceY + depthDip - leap, surfaceY };
}
