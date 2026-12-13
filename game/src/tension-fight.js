// Tideledger — tension fight. Hold to reel: the fish comes closer and
// line tension climbs. Surges are telegraphed — release to give line or
// tension spikes toward a snap. Let the line go slack too long and the
// fish shakes free. Higher tiers surge harder and chain surges (the
// Mythic chains 65% of the time), so fights must be read, not mashed.
"use strict";

TL.startFight = function (state) {
  const tier = state.current.species.tier;
  state.mode = "fight";
  state.distance = 86 + tier * 3;
  state.tension = 34;
  state.slack = 0;
  state.surgeState = "idle";
  state.surgeTimer = 1.5 + Math.random() * 1.2;
  state.reelClickT = 0;
  state.fightFish = { x: 700, y: TL.WATER_Y + 36, len: 140 };
  TL.spawnSplash(state, state.bobber.x, TL.WATER_Y + 10, 26);
  TL.sound.splash();
};

function endFightLost(state, text) {
  TL.showMessage(state, text, "#ff9a7a");
  state.current = null;
  state.holding = false;
  TL.advanceDay(state);
}

TL.updateFight = function (state, dt) {
  if (state.mode !== "fight" || !state.current) return;
  const species = state.current.species;
  const tier = species.tier;
  const rarity = TL.RARITIES[tier];
  const rodLvl = state.upgrades.rod;
  const lineLvl = state.upgrades.line;

  // --- Surge cycle: idle -> telegraph (release!) -> surge -> chain? ---
  state.surgeTimer -= dt;
  if (state.surgeState === "idle" && state.surgeTimer <= 0) {
    state.surgeState = "telegraph";
    state.surgeTimer = 0.75;
    TL.sound.surgeWarn();
  } else if (state.surgeState === "telegraph" && state.surgeTimer <= 0) {
    state.surgeState = "surge";
    state.surgeTimer = 0.9 + tier * 0.13;
    TL.spawnSplash(state, state.fightFish.x, TL.WATER_Y + 14, 20);
  } else if (state.surgeState === "surge" && state.surgeTimer <= 0) {
    if (Math.random() < rarity.chainChance) {
      state.surgeState = "telegraph";
      state.surgeTimer = 0.55;
      TL.sound.surgeWarn();
      TL.showMessage(state, "Chain surge!", "#ffd23e");
    } else {
      state.surgeState = "idle";
      state.surgeTimer = (2.1 + Math.random() * 1.6) / (0.55 + rarity.surgeRate);
    }
  }
  const surging = state.surgeState === "surge";

  // --- Reel vs tension ---
  if (state.holding) {
    const reelRate = (15 + rodLvl * 4.5 - tier * 1.1) * (surging ? 0.22 : 1);
    state.distance -= reelRate * dt;
    let rise = (23 + tier * 3.6) * (1 - lineLvl * 0.13);
    if (surging) rise += 36 * (1 - lineLvl * 0.1);
    state.tension += rise * dt;
    state.reelClickT -= dt;
    if (state.reelClickT <= 0) {
      state.reelClickT = 0.13;
      TL.sound.reelClick();
    }
  } else {
    state.tension -= (37 + lineLvl * 4) * dt;
    state.distance += (surging ? 11.5 : 2.1) * dt;
  }
  state.tension = TL.clamp(state.tension, 0, 104);
  state.distance = TL.clamp(state.distance, 0, 104);

  // Slack line lets the fish shake the hook.
  if (state.tension < 7 && !surging) state.slack += dt;
  else state.slack = Math.max(0, state.slack - dt * 1.6);
  if (state.slack > 0.9 && state.slack < 2.6 && Math.random() < dt * 2) {
    TL.showMessage(state, "Line slack — reel or lose it!", "#ffd23e");
  }

  // Fish position + thrash splashes scale with tension.
  const f = state.fightFish;
  f.x = TL.lerp(372, 742, state.distance / 100);
  f.y = TL.WATER_Y + 38 + Math.sin(state.time * 7) * 7 - (state.tension / 100) * 16;
  f.len = Math.min(330, 118 + tier * 36 + state.current.kg * 4);
  if (Math.random() < dt * (4 + state.tension / 9)) {
    TL.spawnSplash(state, f.x + (Math.random() - 0.5) * f.len * 0.7, TL.WATER_Y + 14, 4);
  }

  if (state.tension >= 100) {
    TL.sound.snap();
    endFightLost(state, "LINE SNAPPED! The " + species.name + " is gone");
  } else if (state.slack >= 2.6) {
    TL.sound.escape();
    endFightLost(state, "It shook free on a slack line");
  } else if (state.distance <= 0) {
    TL.landCatch(state);
  }
};
