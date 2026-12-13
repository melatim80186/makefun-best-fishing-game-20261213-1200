// Tideledger — game state and main loop. One day runs dawn to dusk:
// choose spot + bait against live odds, cast into the deep ring, read
// nibbles vs the real bite, win the tension fight, bank coins, finish
// contracts, out-fish Marla, upgrade tackle, read the day ledger.
"use strict";

TL.UPGRADES = [
  { key: "rod",   name: "Carbon Rod",   prices: [150, 320, 600], effect: "faster reel · deep ring+" },
  { key: "line",  name: "Braided Line", prices: [120, 260, 500], effect: "tension rises slower" },
  { key: "charm", name: "Lucky Charm",  prices: [180, 380, 700], effect: "Epic-or-better odds up" },
];

TL.buttons = [];

function freshShadows() {
  const pool = TL.SPECIES.filter(function (s) { return s.tier <= 2; });
  const shadows = [];
  for (let i = 0; i < 6; i++) {
    shadows.push({
      species: pool[Math.floor(Math.random() * pool.length)],
      x: 380 + Math.random() * 460,
      y: 540 + Math.random() * 130,
      baseY: 540 + Math.random() * 130,
      len: 62 + Math.random() * 66,
      dir: Math.random() < 0.5 ? -1 : 1,
      seed: Math.random() * 10,
      vx: 14 + Math.random() * 22,
    });
  }
  return shadows;
}

function newState() {
  return {
    mode: "idle", // idle power cast wait bite fight landed dayend
    time: 0, frozen: false,
    day: 1, dayT: 0.03, weather: "clear",
    spot: 0, bait: 0,
    coins: 150, catchCount: 0, dayEarned: 0,
    rivalCoins: 0, rivalTimer: 4, rivalFlash: 0,
    contracts: TL.newContracts(1), contractsDone: 0,
    log: [], collection: new Set(), newSpeciesToday: 0, bestCatch: null,
    upgrades: { rod: 0, line: 0, charm: 0 },
    shopOpen: false, daySummary: null,
    power: 0, powerT: 0, castQuality: 0, castT: 0,
    bobber: { x: 640, y: TL.WATER_Y + 8, fromX: 0, fromY: 0 },
    waitT: 0, biteAt: 0, nibbles: [], nibbleDip: 0,
    current: null, lastCatch: null,
    biteWindow: 0.8, biteRemain: 0,
    distance: 100, tension: 0, slack: 0, holding: false,
    surgeState: "idle", surgeTimer: 0, reelClickT: 0,
    fightFish: null,
    shadows: freshShadows(), particles: [],
    message: "", messageColor: "#ffffff", messageT: 0,
    odds: null,
  };
}

// Every resolved cast moves the clock dawn -> dusk (~24 casts a day) and
// may turn the weather; at dusk the ledger closes.
TL.advanceDay = function (state) {
  state.current = null;
  state.holding = false;
  state.dayT += 0.042;
  if (Math.random() < 0.22) {
    state.weather = state.weather === "clear" ? "drizzle" : "clear";
    TL.showMessage(state, state.weather === "drizzle"
      ? "Drizzle rolls in — Epic odds up" : "Skies clear", "#bcd2e8");
  }
  if (state.dayT >= 1) TL.endDay(state);
  else state.mode = "idle";
};

TL.landCatch = function (state) {
  const c = state.current;
  c.isNew = !state.collection.has(c.species.id);
  if (c.isNew) {
    state.collection.add(c.species.id);
    state.newSpeciesToday += 1;
  }
  state.coins += c.value;
  state.dayEarned += c.value;
  state.catchCount += 1;
  state.log.unshift(c);
  if (state.log.length > 12) state.log.pop();
  if (!state.bestCatch || c.value > state.bestCatch.value) state.bestCatch = c;
  const reward = TL.updateContracts(state, c);
  if (reward > 0) {
    state.coins += reward;
    TL.showMessage(state, "Contract complete! +" + reward + " coins", "#7dffb0");
    TL.sound.coin();
  }
  state.lastCatch = c;
  state.current = null;
  state.holding = false;
  state.mode = "landed";
  TL.spawnSplash(state, 440, TL.WATER_Y + 16, 30);
  TL.sound.splash();
  TL.sound.fanfare(c.species.tier);
};

TL.endDay = function (state) {
  const won = state.dayEarned > state.rivalCoins;
  if (won) state.coins += TL.RIVAL_BONUS;
  state.daySummary = {
    day: state.day,
    catches: state.catchCount,
    earned: state.dayEarned,
    contractsDone: state.contractsDone,
    newSpecies: state.newSpeciesToday,
    best: state.bestCatch
      ? state.bestCatch.species.name + " " + state.bestCatch.kg.toFixed(1) + "kg"
      : "—",
    rival: state.rivalCoins,
    won: won,
  };
  state.mode = "dayend";
  state.shopOpen = false;
};

TL.startNextDay = function (state) {
  state.day += 1;
  state.dayT = 0.03;
  state.weather = Math.random() < 0.3 ? "drizzle" : "clear";
  state.catchCount = 0;
  state.dayEarned = 0;
  state.rivalCoins = 0;
  state.rivalTimer = 4;
  state.contracts = TL.newContracts(state.day);
  state.contractsDone = 0;
  state.log = [];
  state.newSpeciesToday = 0;
  state.bestCatch = null;
  state.daySummary = null;
  state.shopOpen = false;
  state.mode = "idle";
  TL.showMessage(state, "Day " + state.day + " — dawn on the harbor", "#ffd678");
};

TL.buyUpgrade = function (state, key) {
  const up = TL.UPGRADES.filter(function (u) { return u.key === key; })[0];
  if (!up) return;
  const lvl = state.upgrades[key];
  if (lvl >= 3) return;
  const price = up.prices[lvl];
  if (state.coins < price) {
    TL.showMessage(state, "Need " + price + " coins for " + up.name, "#ff9a7a");
    return;
  }
  state.coins -= price;
  state.upgrades[key] = lvl + 1;
  TL.showMessage(state, up.name + " level " + (lvl + 1) + "!", "#7dffb0");
  TL.sound.coin();
};

function updateShadows(state, dt) {
  const gathering = state.mode === "wait" || state.mode === "bite";
  state.shadows.forEach(function (sh) {
    if (gathering) {
      const tx = state.bobber.x + Math.sin(state.time * 1.3 + sh.seed * 4) * 90;
      const ty = TL.WATER_Y + 62 + (sh.seed % 3) * 34;
      sh.dir = tx >= sh.x ? 1 : -1;
      sh.x += TL.clamp(tx - sh.x, -1, 1) * 46 * dt;
      sh.y += TL.clamp(ty - sh.y, -1, 1) * 30 * dt;
    } else {
      sh.x += sh.dir * sh.vx * dt;
      sh.y = sh.baseY + Math.sin(state.time * 1.6 + sh.seed) * 9;
      if (sh.x > 900) { sh.x = 900; sh.dir = -1; }
      if (sh.x < 350) { sh.x = 350; sh.dir = 1; }
    }
  });
}

function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function update(state, dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  TL.updateCastAndBite(state, dt);
  TL.updateFight(state, dt);
  TL.updateRival(state, dt);
  updateShadows(state, dt);
  updateParticles(state, dt);
}

(function boot() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const state = newState();
  TL.state = state;
  TL.applyShot(state);
  TL.initInput(canvas, state);
  let last = performance.now();
  function frame(now) {
    const dt = TL.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (!state.frozen) update(state, dt);
    TL.buttons = [];
    TL.drawScene(ctx, state, state.time);
    TL.drawPanel(ctx, state, state.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
