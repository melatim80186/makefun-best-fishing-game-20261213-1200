// main.js — Tideledger game state and loop. Thirty-four species in six
// rarity tiers (Common to Mythic), four spots, three baits, bite-reading,
// tension fights, a shop and a day ledger: earn 320 coins, complete the
// collection and land a Legendary — or the Mythic — before dusk at 19:00.

import { SPECIES, rarityStars, rarityColor, rarityName, rarityCounts } from "./species-catalog.js";
import { SPOTS, BAITS, WEATHERS, UPGRADES, spotById, baitById, baitPackPrice,
  DAY_START_MIN, DAY_END_MIN, COIN_GOAL } from "./spots-and-weather.js";
import { castTargetForPower, depthZoneForPower, scheduleBite, updateWaiting,
  updateShadows, makeShadows, ROD_TIP } from "./cast-and-bite.js";
import { startFight, updateFight } from "./tension-fight.js";
import { drawScene } from "./render-scene.js";
import { drawPanel, drawOverlays, logValue } from "./render-panel.js";
import { attachInput, KEY_HELP } from "./input-controls.js";
import { applyScreenshotScene } from "./screenshot-scenes.js";
import { unlockAudio, sfx } from "./sound-effects.js";

const canvas = document.getElementById("tideledger-canvas");
const ctx = canvas.getContext("2d");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const shotNumber = Number(params.get("shot") || 0);
let rng = mulberry32(shotNumber ? 20261213 + shotNumber : (Date.now() % 2147483647));

const state = {
  phase: "aim", // aim charge cast wait bite fight landed summary
  timeMs: 0, clockMin: DAY_START_MIN, weatherId: "calm", weatherTimer: 95,
  spotId: "shallows", baitId: "crumb",
  baitStock: { crumb: 18, worm: 8, glow: 3 },
  coins: 40, earned: 0, catchCount: 0, catchLog: [],
  discovered: new Set(), caughtLegendary: false,
  upgrades: { rod: 0, line: 0, box: 0, charm: 0 },
  aimPower: 0.55, chargePower: 0, chargeDir: 1, castPower: 0.55, depthZone: "mid",
  bobber: { x: 620, y: 490 }, bobberDip: 0, biteTimer: 0,
  pending: null, fight: null, landed: null, castAnim: null,
  reeling: false, banner: null, prompt: "", summary: null,
  shadows: [], particles: [], ripples: [], buttons: [],
  mouse: { x: 620, y: 490 }, helpOpen: false, guideOpen: false,
  paused: false, screenshotMode: false, dayOver: false,
};
state.shadows = makeShadows(rng, SPECIES);

function showBanner(title, sub, color = "#ffd94d", seconds = 2.8, rarity = undefined) {
  state.banner = { title, sub, color, t: seconds, total: seconds, rarity };
}

function spawnSplash(x, y, count, color = "#eaf7ff") {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y, vx: (rng() - 0.5) * 190, vy: -60 - rng() * 170,
      size: 2 + rng() * 3.4, age: 0, life: 0.45 + rng() * 0.5, color,
    });
  }
  state.ripples.push({ x, y: y + 3, age: 0 });
}

function advanceClock(minutes) {
  state.clockMin += minutes;
  if (state.clockMin >= DAY_END_MIN && !state.dayOver) endDay();
}

function endDay() {
  state.dayOver = true;
  state.phase = "summary";
  const best = state.catchLog.reduce(
    (top, c) => (!top || c.value > top.value ? c : top), null);
  const goalMet = state.earned + logValue(state) >= COIN_GOAL;
  const grade = state.caughtLegendary && goalMet ? "S — Legend of the pier"
    : goalMet ? "A — Ledger master"
    : state.earned + logValue(state) >= COIN_GOAL * 0.66 ? "B — Fine day"
    : state.catchCount >= 5 ? "C — Honest work" : "D — The fish won today";
  const counts = rarityCounts(state.discovered);
  state.summary = {
    title: state.caughtLegendary ? "A legend is yours!" : "Dusk settles on the pier",
    subtitle: goalMet ? "Coin goal reached. The ledger smiles."
      : "The goal was " + COIN_GOAL + " coins — tomorrow, then.",
    catches: state.catchCount, species: state.discovered.size, best,
    earned: state.earned + logValue(state),
    legendary: state.caughtLegendary, grade,
    rarityLine: "Collection " + state.discovered.size + "/" + SPECIES.length + " · " +
      counts.found.map((f, i) => rarityName(i) + " " + f + "/" + counts.totals[i]).join(" · "),
  };
  sfx.dayEnd();
}

function resetDay() {
  const keepScreenshot = state.screenshotMode;
  Object.assign(state, {
    phase: "aim", clockMin: DAY_START_MIN, weatherId: "calm", weatherTimer: 95,
    spotId: "shallows", baitId: "crumb",
    baitStock: { crumb: 18, worm: 8, glow: 3 },
    coins: 40, earned: 0, catchCount: 0, catchLog: [],
    discovered: new Set(), caughtLegendary: false,
    upgrades: { rod: 0, line: 0, box: 0, charm: 0 },
    pending: null, fight: null, landed: null, castAnim: null,
    reeling: false, banner: null, summary: null,
    particles: [], ripples: [], helpOpen: false, guideOpen: false,
    paused: false, dayOver: false, screenshotMode: keepScreenshot,
  });
  state.shadows = makeShadows(rng, SPECIES);
  showBanner("A new day on the pier",
    "Earn " + COIN_GOAL + " coins · 34 species, Common to Mythic · dusk 19:00");
}

function switchSpot(spotId) {
  if (state.spotId === spotId) return;
  if (!["aim", "landed"].includes(state.phase)) {
    showBanner("Line is in the water", "Finish this cast before moving spots", "#ff9a8a", 1.6);
    return;
  }
  state.spotId = spotId;
  state.phase = "aim";
  advanceClock(12);
  const spot = spotById(spotId);
  showBanner(spot.name, spot.blurb, "#8fc3dd", 2.2);
}

function selectOrBuyBait(baitId) {
  const bait = baitById(baitId);
  if (state.baitId !== baitId) {
    state.baitId = baitId;
    showBanner(bait.name + " ready", bait.blurb + " Stock " + state.baitStock[baitId] + ".", "#57c96b", 1.8);
    return;
  }
  const price = baitPackPrice(bait, state.upgrades.box);
  if (state.coins < price) {
    sfx.denied();
    showBanner("Not enough coins", bait.name + " pack costs " + price + " coins", "#ff9a8a", 1.8);
    return;
  }
  state.coins -= price;
  state.baitStock[baitId] += bait.packSize;
  sfx.buyChime();
  showBanner(bait.name + " +" + bait.packSize, "Stock now " + state.baitStock[baitId] + " · paid " + price + " coins", "#57c96b", 1.8);
}

function sellAll() {
  const worth = logValue(state);
  if (worth <= 0) {
    sfx.denied();
    showBanner("Log is empty", "Land a fish first, then sell the day", "#ff9a8a", 1.6);
    return;
  }
  state.coins += worth;
  state.earned += worth;
  state.catchLog = [];
  sfx.coinClink();
  showBanner("Sold for " + worth + " coins",
    "Earned " + state.earned + " / " + COIN_GOAL + " · purse " + state.coins, "#57c96b", 2.4);
}

function buyUpgrade(upgradeId) {
  const upgrade = UPGRADES.find((u) => u.id === upgradeId);
  const level = state.upgrades[upgradeId];
  if (level >= upgrade.maxLevel) {
    showBanner(upgrade.name + " is maxed", upgrade.blurb, "#8fc3dd", 1.6);
    return;
  }
  const price = upgrade.prices[level];
  if (state.coins < price) {
    sfx.denied();
    showBanner("Not enough coins", upgrade.name + " Lv" + (level + 1) + " costs " + price + " — sell the log (S)", "#ff9a8a", 2);
    return;
  }
  state.coins -= price;
  state.upgrades[upgradeId]++;
  sfx.buyChime();
  showBanner(upgrade.name + " Lv" + state.upgrades[upgradeId], upgrade.blurb, "#ffd94d", 2.2);
}

function handleButtonAction(action) {
  if (action.startsWith("spot:")) switchSpot(action.slice(5));
  else if (action.startsWith("bait:")) selectOrBuyBait(action.slice(5));
  else if (action === "sell") sellAll();
  else if (action.startsWith("buy:")) buyUpgrade(action.slice(4));
  else if (action === "guide") state.guideOpen = true;
  else if (action === "restart") resetDay();
}

function beginCharge() {
  if (state.baitStock[state.baitId] <= 0) {
    sfx.denied();
    showBanner("Out of " + baitById(state.baitId).name,
      "Click the bait button again to buy a pack", "#ff9a8a", 2.2);
    return;
  }
  state.phase = "charge";
  state.chargePower = 0;
  state.chargeDir = 1;
}

function releaseCast() {
  state.castPower = state.chargePower;
  state.depthZone = depthZoneForPower(state.castPower);
  state.baitStock[state.baitId]--;
  const target = castTargetForPower(state.castPower);
  state.bobber = { x: target.x, y: target.y };
  state.castAnim = { t: 0, from: { x: ROD_TIP.x, y: ROD_TIP.y }, to: target, pos: { x: ROD_TIP.x, y: ROD_TIP.y } };
  state.phase = "cast";
  sfx.castWhoosh();
  advanceClock(3);
}

function strike() {
  if (state.phase === "bite") {
    sfx.hookSet();
    spawnSplash(state.bobber.x, state.bobber.y, 26);
    startFight(state, rng);
    const hooked = state.fight.species;
    showBanner("Hooked — " + hooked.name + "!",
      hooked.rarity >= 3
        ? rarityName(hooked.rarity) + "! It can chain surges — ease off on every flash"
        : "Hold to reel in the GREEN · release when it surges",
      rarityColor(hooked.rarity), 2.2, hooked.rarity);
  } else if (state.phase === "wait") {
    // Striking at a nibble scares the fish and wastes the bait.
    sfx.escape();
    spawnSplash(state.bobber.x, state.bobber.y, 14);
    state.pending = null;
    state.phase = "aim";
    showBanner("You struck at a nibble!", "The fish bolts. Wait for the plunge and the !", "#ff9a8a", 2.2);
  }
}

function landCatch() {
  const fight = state.fight;
  const entry = { species: fight.species, weightKg: fight.weightKg, value: fight.value };
  state.catchLog.push(entry);
  state.catchCount++;
  const isNew = !state.discovered.has(fight.species.id);
  state.discovered.add(fight.species.id);
  if (fight.species.rarity >= 4) state.caughtLegendary = true;
  state.landed = { species: fight.species, weightKg: fight.weightKg, value: fight.value, t: 3 };
  const rarity = fight.species.rarity;
  state.fight = null;
  state.pending = null;
  state.phase = "landed";
  state.reeling = false;
  spawnSplash(330, 470, 34);
  if (rarity >= 3) {
    // tier-coloured celebration burst for Epic and up
    spawnSplash(336, 430, 26 + rarity * 8, rarityColor(rarity));
    spawnSplash(336, 430, 18, "#ffffff");
  }
  sfx.catchFanfare(rarity);
  showBanner(
    (rarity >= 3 ? rarityName(rarity).toUpperCase() + " — " : "") +
      fight.species.name + " landed!",
    (isNew ? "NEW SPECIES · " : "") + fight.weightKg.toFixed(1) + " kg · " +
      rarityStars(rarity) + " · worth " + fight.value + " coins · catch #" +
      state.catchCount + " · collection " + state.discovered.size + "/" + SPECIES.length,
    rarityColor(rarity), rarity >= 3 ? 3.6 : 3, rarity);
  advanceClock(6);
}

function loseFish(reason) {
  const species = state.fight ? state.fight.species : null;
  state.fight = null;
  state.pending = null;
  state.phase = "aim";
  state.reeling = false;
  if (reason === "snapped") {
    sfx.lineSnap();
    showBanner("Line snapped!", "Too long in the red. Stronger line helps (shop).", "#ff9a8a", 2.4);
  } else {
    sfx.escape();
    showBanner("It shook free…", "Too much slack. Keep some tension on the line.", "#ff9a8a", 2.4);
  }
  if (species) spawnSplash(state.bobber.x, state.bobber.y, 18);
  advanceClock(4);
}

const fightEvents = {
  onSurgeWarning() { sfx.surgeWarning(); },
  onSurge() {
    if (state.fight) {
      const pos = state.bobber;
      spawnSplash(Math.min(pos.x, 700), pos.y + 30, 16);
    }
  },
  onReelClick() { sfx.reelClick(); },
};

const waitEvents = {
  onNibble() { sfx.nibble(); state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 3, age: 0 }); },
  onBite() { sfx.biteAlarm(); spawnSplash(state.bobber.x, state.bobber.y, 22); },
  onMissedBite() {
    sfx.escape();
    state.pending = null;
    state.phase = "aim";
    showBanner("Too slow — it spat the hook", "Strike inside the shrinking ring", "#ff9a8a", 2.2);
  },
};

function updatePrompt() {
  const prompts = {
    aim: "Aim with mouse · hold SPACE/click to charge · " + baitById(state.baitId).name +
      " ×" + state.baitStock[state.baitId],
    charge: "Release at the depth zone you want!",
    cast: "…",
    wait: "Watch the bobber — nibbles are fake-outs",
    bite: "STRIKE NOW — SPACE or click!",
    fight: null,
    landed: "Counted in the log — S sells, cast again when ready",
    summary: null,
  };
  state.prompt = prompts[state.phase];
}

function update(dt) {
  state.timeMs += dt * 1000;
  if (state.banner) {
    state.banner.t -= dt;
    if (state.banner.t <= 0) state.banner = null;
  }
  state.bobberDip = Math.max(state.phase === "bite" ? 1 : 0, state.bobberDip - dt * 2.2);

  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < 1.4);

  if (state.phase !== "summary") {
    advanceClock(dt / 0.9); // a game minute every 0.9 real seconds
    state.weatherTimer -= dt / 0.9;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = 80 + rng() * 70;
      const next = WEATHERS[Math.floor(rng() * WEATHERS.length)];
      if (next.id !== state.weatherId) {
        state.weatherId = next.id;
        showBanner("Weather turns: " + next.name, next.blurb, "#8fc3dd", 2);
      }
    }
  }

  if (state.phase === "charge") {
    state.chargePower += state.chargeDir * dt / 1.05;
    if (state.chargePower >= 1) { state.chargePower = 1; state.chargeDir = -1; }
    if (state.chargePower <= 0) { state.chargePower = 0; state.chargeDir = 1; }
  } else if (state.phase === "cast" && state.castAnim) {
    const anim = state.castAnim;
    anim.t += dt / 0.62;
    const t = Math.min(1, anim.t);
    anim.pos = {
      x: anim.from.x + (anim.to.x - anim.from.x) * t,
      y: anim.from.y + (anim.to.y - anim.from.y) * t - Math.sin(t * Math.PI) * (70 + state.castPower * 90),
    };
    if (anim.t >= 1) {
      state.castAnim = null;
      state.phase = "wait";
      state.pending = scheduleBite(state, rng);
      sfx.splash(false);
      spawnSplash(state.bobber.x, state.bobber.y, 18);
    }
  } else if (state.phase === "wait" || state.phase === "bite") {
    updateWaiting(state, dt, waitEvents);
  } else if (state.phase === "fight") {
    const outcome = updateFight(state, dt, state.reeling, rng, fightEvents);
    if (outcome === "landed") landCatch();
    else if (outcome) loseFish(outcome);
  } else if (state.phase === "landed" && state.landed) {
    state.landed.t -= dt;
    if (state.landed.t <= 0) { state.landed = null; state.phase = "aim"; }
  }

  updateShadows(state, dt, rng);
  updatePrompt();
}

function pressAt(point) {
  unlockAudio();
  if (state.helpOpen) { state.helpOpen = false; return; }
  if (state.guideOpen) { state.guideOpen = false; return; }
  for (const btn of state.buttons) {
    if (point.x >= btn.x && point.x <= btn.x + btn.w &&
        point.y >= btn.y && point.y <= btn.y + btn.h) {
      handleButtonAction(btn.action);
      return;
    }
  }
  if (state.paused || state.phase === "summary") return;
  if (state.phase === "aim") beginCharge();
  else if (state.phase === "wait" || state.phase === "bite") strike();
  else if (state.phase === "fight") state.reeling = true;
  else if (state.phase === "landed") { state.landed = null; state.phase = "aim"; }
}

function releasePress() {
  if (state.phase === "charge") releaseCast();
  if (state.phase === "fight") state.reeling = false;
}

attachInput(canvas, state, {
  onAim(point) {
    if (point.x < 860) {
      state.aimPower = Math.max(0, Math.min(1, (point.x - 372) / 452));
    }
  },
  onPress: pressAt,
  onRelease: releasePress,
  onKey(key, down) {
    unlockAudio();
    if (!down) {
      if (key === " ") releasePress();
      return;
    }
    if (key === " ") {
      if (state.helpOpen || state.guideOpen) { state.helpOpen = false; state.guideOpen = false; return; }
      if (state.paused || state.phase === "summary") return;
      if (state.phase === "aim") beginCharge();
      else if (state.phase === "wait" || state.phase === "bite") strike();
      else if (state.phase === "fight") state.reeling = true;
      else if (state.phase === "landed") { state.landed = null; state.phase = "aim"; }
    } else if (["1", "2", "3", "4"].includes(key)) {
      switchSpot(SPOTS[Number(key) - 1].id);
    } else if (key === "q" || key === "w" || key === "e") {
      const bait = BAITS.find((b) => b.key.toLowerCase() === key);
      if (bait && state.baitId !== bait.id) selectOrBuyBait(bait.id);
    } else if (key === "s") sellAll();
    else if (key === "h") state.helpOpen = !state.helpOpen;
    else if (key === "g") state.guideOpen = !state.guideOpen;
    else if (key === "p") state.paused = !state.paused;
    else if (key === "r") resetDay();
  },
});

if (shotNumber >= 1 && shotNumber <= 4) {
  applyScreenshotScene(state, shotNumber);
} else {
  showBanner("Tideledger", "34 species, Common to Mythic · earn " + COIN_GOAL + " coins · " + KEY_HELP, "#ffd94d", 4);
}

// Small debug hook for automated playtests; harmless in normal play.
window.__tide = {
  state,
  press: () => pressAt({ x: 500, y: 500 }),
  release: releasePress,
  sell: sellAll,
  buy: buyUpgrade,
  spot: switchSpot,
  bait: selectOrBuyBait,
  step(seconds, reeling) {
    if (reeling !== undefined) state.reeling = reeling;
    const steps = Math.max(1, Math.round(seconds / (1 / 60)));
    for (let i = 0; i < steps; i++) update(1 / 60);
  },
};

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.screenshotMode) {
    state.timeMs += dt * 160; // gentle life, composed state stays put
  } else if (!state.paused && !state.helpOpen && !state.guideOpen) {
    update(dt);
  } else {
    state.timeMs += dt * 1000;
  }
  state.buttons = [];
  drawScene(ctx, state);
  drawPanel(ctx, state);
  drawOverlays(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
