// Tideledger — cast and bite: oscillating power meter with a deep-ring
// sweet zone (widened by rod upgrades), bobber flight, fake nibbles you
// must read past, then the real plunge with a shrinking strike ring.
// Strike early and the fish spooks; strike late and it slips the hook.
"use strict";

TL.sweetZone = function (state) {
  const widen = state.upgrades.rod * 0.045;
  return [0.62 - widen, 0.86 + widen];
};

TL.spawnSplash = function (state, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y,
      vx: (Math.random() - 0.5) * 130,
      vy: -(60 + Math.random() * 150),
      r: 1.6 + Math.random() * 3.2,
      life: 0.55 + Math.random() * 0.4,
      maxLife: 0.9,
      color: color || "rgba(220,242,255,0.9)",
    });
  }
};

TL.showMessage = function (state, text, color) {
  state.message = text;
  state.messageColor = color || "#ffffff";
  state.messageT = 2.6;
};

TL.startPower = function (state) {
  const bait = TL.BAITS[state.bait];
  if (state.coins < bait.cost) {
    TL.showMessage(state, "Not enough coins for " + bait.name + " — Worm it is", "#ff9a7a");
    state.bait = 0;
    if (state.coins < TL.BAITS[0].cost) state.coins = TL.BAITS[0].cost;
    return;
  }
  state.mode = "power";
  state.powerT = 0;
  state.power = 0;
  TL.sound.unlock();
};

TL.lockPower = function (state) {
  const bait = TL.BAITS[state.bait];
  state.coins -= bait.cost;
  const sweet = TL.sweetZone(state);
  if (state.power >= sweet[0] && state.power <= sweet[1]) {
    state.castQuality = 1;
  } else {
    const dist = state.power < sweet[0] ? sweet[0] - state.power : state.power - sweet[1];
    state.castQuality = TL.clamp(0.55 - dist * 1.6, 0, 0.55);
  }
  const rod = TL.rodTip(state, state.time);
  state.bobber.fromX = rod.x;
  state.bobber.fromY = rod.y;
  state.bobber.x = 430 + state.power * 320;
  state.bobber.y = TL.WATER_Y + 8;
  state.castT = 0;
  state.mode = "cast";
  TL.sound.cast();
};

TL.updateCastAndBite = function (state, dt) {
  if (state.mode === "power") {
    state.powerT += dt;
    state.power = (Math.sin(state.powerT * 2.7 - Math.PI / 2) + 1) / 2;
    return;
  }
  if (state.mode === "cast") {
    state.castT += dt / 0.55;
    const u = TL.clamp(state.castT, 0, 1);
    const targetX = 430 + state.power * 320;
    state.bobber.x = TL.lerp(state.bobber.fromX, targetX, u);
    state.bobber.y = TL.lerp(state.bobber.fromY, TL.WATER_Y + 8, u) - Math.sin(u * Math.PI) * 130;
    if (state.castT >= 1) {
      state.bobber.x = targetX;
      state.bobber.y = TL.WATER_Y + 8;
      state.mode = "wait";
      state.waitT = 0;
      state.biteAt = 2.1 + Math.random() * 3.3;
      state.nibbles = [];
      const n = Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) state.nibbles.push(0.7 + Math.random() * (state.biteAt - 1.1));
      state.nibbles.sort();
      TL.spawnSplash(state, state.bobber.x, TL.WATER_Y + 10, 14);
      TL.sound.splash();
      if (state.castQuality >= 1) TL.showMessage(state, "Deep ring! Rare water — odds boosted", "#7dffb0");
    }
    return;
  }
  if (state.mode === "wait") {
    state.waitT += dt;
    state.nibbleDip = Math.max(0, (state.nibbleDip || 0) - dt * 16);
    while (state.nibbles.length > 0 && state.waitT >= state.nibbles[0]) {
      state.nibbles.shift();
      state.nibbleDip = 7;
      TL.sound.nibble();
      TL.spawnSplash(state, state.bobber.x, TL.WATER_Y + 10, 5);
    }
    if (state.waitT >= state.biteAt) {
      const odds = TL.computeOdds(state.spot, state.bait, TL.phaseOf(state.dayT),
        state.weather, state.upgrades.charm, state.castQuality, state.tideFavor);
      state.current = TL.rollCatch(odds, state.spot, TL.phaseOf(state.dayT), state.bait, Math.random, state.tideFavor);
      state.current.spot = state.spot;
      state.biteWindow = TL.RARITIES[state.current.species.tier].biteMs / 1000;
      state.biteRemain = state.biteWindow;
      state.mode = "bite";
      TL.spawnSplash(state, state.bobber.x, TL.WATER_Y + 10, 22);
      TL.sound.bite();
    }
    return;
  }
  if (state.mode === "bite") {
    state.biteRemain -= dt;
    if (state.biteRemain <= 0) {
      TL.showMessage(state, "Too slow — it slipped the hook", "#ff9a7a");
      TL.sound.escape();
      state.current = null;
      TL.advanceDay(state);
    }
  }
};

// One press of Space / action button, interpreted by mode. Holding is
// tracked separately for the reel; this is the discrete press.
TL.pressAction = function (state) {
  TL.sound.unlock();
  if (state.shopOpen) return;
  if (state.mode === "idle") TL.startPower(state);
  else if (state.mode === "power") TL.lockPower(state);
  else if (state.mode === "wait") {
    TL.showMessage(state, "Too early! You spooked it — bait lost", "#ff9a7a");
    TL.sound.escape();
    TL.spawnSplash(state, state.bobber.x, TL.WATER_Y + 10, 16);
    TL.advanceDay(state);
  } else if (state.mode === "bite") {
    TL.startFight(state);
  } else if (state.mode === "landed") {
    // Space keeps the fish. Releasing is the deliberate R / button
    // choice, never an accident of mashing through the banner.
    TL.resolveCatch(state, true);
  }
};
