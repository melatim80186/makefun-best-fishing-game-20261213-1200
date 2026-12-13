// render-panel.js — the always-visible ledger: clock, coins, catch
// counter, spot and bait selectors with their hunting targets, live
// rarity odds for the cast you are about to make, collection progress
// per tier, the catch log with rarity badges, and the shop.

import { SPECIES, RARITIES, rarityColor, rarityName, rarityCounts, tierOdds } from "./species-catalog.js";
import { SPOTS, BAITS, UPGRADES, baitPackPrice, formatClock, COIN_GOAL } from "./spots-and-weather.js";
import { depthZoneForPower } from "./cast-and-bite.js";
import { drawFish, drawRarityBadge } from "./render-fish.js";
import { roundRect } from "./render-scene.js";

export const PANEL_X = 860;
export const PANEL_W = 420;

function button(_ctx, state, x, y, w, h, action, draw) {
  state.buttons.push({ x, y, w, h, action });
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
                state.mouse.y >= y && state.mouse.y <= y + h;
  draw(hover);
}

function sectionLabel(ctx, text, y) {
  ctx.fillStyle = "#8fc3dd";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(text, PANEL_X + 20, y);
}

export function logValue(state) {
  return state.catchLog.reduce((sum, c) => sum + c.value, 0);
}

function pct(v) {
  if (v >= 0.095) return Math.round(v * 100) + "%";
  if (v >= 0.0095) return (v * 100).toFixed(1) + "%";
  return v > 0.0005 ? "<1%" : "0%";
}

export function drawPanel(ctx, state) {
  const x = PANEL_X;
  const grad = ctx.createLinearGradient(x, 0, 1280, 720);
  grad.addColorStop(0, "#123a52");
  grad.addColorStop(1, "#0b283c");
  ctx.fillStyle = grad;
  ctx.fillRect(x, 0, PANEL_W, 720);
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(x, 0, 4, 720);

  // title + clock + coins
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("TIDELEDGER", x + 20, 42);
  ctx.fillStyle = "#ffd94d";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("34 species · 6 rarity tiers", x + 20, 66);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(formatClock(state.clockMin), 1260, 42);
  ctx.fillStyle = "#bfe0f2";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("dusk 19:00", 1260, 66);

  // catch counter + coins + goal bar
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  roundRect(ctx, x + 16, 78, PANEL_W - 32, 74, 13); ctx.fill();
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fc3dd";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("CATCHES", x + 32, 100);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText(String(state.catchCount), x + 32, 140);
  ctx.fillStyle = "#8fc3dd";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("COINS", x + 150, 100);
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText(String(state.coins), x + 150, 140);
  ctx.fillStyle = "#8fc3dd";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("DAY GOAL", x + 268, 100);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.fillText(state.earned + " / " + COIN_GOAL, x + 268, 122);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  roundRect(ctx, x + 268, 127, 116, 10, 5); ctx.fill();
  ctx.fillStyle = state.earned >= COIN_GOAL ? "#57c96b" : "#f2c14e";
  const frac = Math.min(1, state.earned / COIN_GOAL);
  if (frac > 0.02) { roundRect(ctx, x + 268, 127, 116 * frac, 10, 5); ctx.fill(); }
  if (state.caughtLegendary) {
    ctx.fillStyle = "#ffd94d";
    ctx.font = "900 11.5px system-ui, sans-serif";
    ctx.fillText("LEGEND LANDED", x + 268, 150);
  }

  // spot selector 2x2, each with its signature quarry
  sectionLabel(ctx, "SPOT  (keys 1-4 · switching takes time)", 170);
  SPOTS.forEach((spot, i) => {
    const bx = x + 16 + (i % 2) * 196;
    const by = 178 + Math.floor(i / 2) * 50;
    const active = state.spotId === spot.id;
    button(ctx, state, bx, by, 188, 44, "spot:" + spot.id, (hover) => {
      ctx.fillStyle = active ? "#f2c14e" : hover ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.09)";
      roundRect(ctx, bx, by, 188, 44, 10); ctx.fill();
      if (active) {
        ctx.strokeStyle = rarityColor(spot.huntTier);
        ctx.lineWidth = 2.6;
        roundRect(ctx, bx, by, 188, 44, 10); ctx.stroke();
      }
      ctx.fillStyle = active ? "#3a2a05" : "#ffffff";
      ctx.font = "900 16.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(spot.key + " " + spot.name, bx + 11, by + 20);
      ctx.fillStyle = active ? "#6b520f" : rarityColor(spot.huntTier);
      ctx.font = "800 11.5px system-ui, sans-serif";
      ctx.fillText(spot.huntLabel, bx + 11, by + 37);
    });
  });

  // bait selector 1x3 with stock + tier range; re-click buys a pack
  sectionLabel(ctx, "BAIT  (Q/W/E · click again to buy a pack)", 292);
  BAITS.forEach((bait, i) => {
    const bx = x + 16 + i * 131;
    const by = 300;
    const active = state.baitId === bait.id;
    const stock = state.baitStock[bait.id];
    button(ctx, state, bx, by, 124, 52, "bait:" + bait.id, (hover) => {
      ctx.fillStyle = active ? "#57c96b" : hover ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.09)";
      roundRect(ctx, bx, by, 124, 52, 10); ctx.fill();
      ctx.fillStyle = active ? "#0d3316" : "#ffffff";
      ctx.font = "900 14.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(bait.key + " " + bait.name.split(" ")[0], bx + 10, by + 19);
      ctx.fillStyle = active ? "#1d5c2e" : stock === 0 ? "#ff9a8a" : "#a9cede";
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillText("×" + stock + " · pack " + baitPackPrice(bait, state.upgrades.box) + "c", bx + 10, by + 35);
      ctx.fillStyle = active ? "#0d3316" : "#ffd94d";
      ctx.font = "800 11.5px system-ui, sans-serif";
      ctx.fillText(bait.tierLabel, bx + 10, by + 48);
    });
  });

  // live hunting odds for this spot + bait + depth + hour + weather
  const depth = state.phase === "aim" ? depthZoneForPower(state.aimPower)
    : state.phase === "charge" ? depthZoneForPower(state.chargePower)
    : state.depthZone;
  const odds = tierOdds(state.spotId, depth, state.baitId,
    state.clockMin / 60, state.weatherId, state.upgrades.charm);
  const epicPlus = odds[3] + odds[4] + odds[5];
  const quarry = SPECIES
    .filter((s) => s.spots.includes(state.spotId) && s.baits.includes(state.baitId))
    .sort((a, b) => b.rarity - a.rarity || b.coinsPerKg - a.coinsPerKg)[0];
  ctx.fillStyle = "rgba(255,217,77,0.10)";
  roundRect(ctx, x + 16, 360, PANEL_W - 32, 42, 11); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,77,0.4)";
  ctx.lineWidth = 1.4;
  roundRect(ctx, x + 16, 360, PANEL_W - 32, 42, 11); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.fillText("HUNTING HERE · " + depth.toUpperCase() + " cast", x + 30, 378);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText("Rare+ " + pct(odds[2] + epicPlus) + " · Epic+ " + pct(epicPlus) +
    " · Leg. " + pct(odds[4]) + " · Mythic " + pct(odds[5]), x + 30, 396);
  if (quarry) {
    ctx.textAlign = "right";
    ctx.fillStyle = rarityColor(quarry.rarity);
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.fillText("top: " + (state.discovered.has(quarry.id) ? quarry.name : "??? " + rarityName(quarry.rarity)), 1246, 378);
  }

  // collection progress per rarity tier (click / G for the full guide)
  const counts = rarityCounts(state.discovered);
  sectionLabel(ctx, "COLLECTION", 424);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(state.discovered.size + " / " + SPECIES.length + " species · G", 1260, 424);
  button(ctx, state, x + 16, 432, PANEL_W - 32, 32, "guide", (hover) => {
    RARITIES.forEach((tier, i) => {
      const cw = 61;
      const cx = x + 16 + i * (cw + 4);
      ctx.fillStyle = hover ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)";
      roundRect(ctx, cx, 432, cw, 32, 9); ctx.fill();
      ctx.strokeStyle = tier.color;
      ctx.lineWidth = counts.found[i] === counts.totals[i] ? 2.6 : 1.4;
      roundRect(ctx, cx, 432, cw, 32, 9); ctx.stroke();
      ctx.fillStyle = tier.color;
      ctx.beginPath(); ctx.arc(cx + 12, 448, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 13.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(counts.found[i] + "/" + counts.totals[i], cx + 22, 453);
    });
  });

  // catch log with rarity badges
  sectionLabel(ctx, "CATCH LOG — what the day is worth", 486);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  roundRect(ctx, x + 16, 494, PANEL_W - 32, 92, 12); ctx.fill();
  const recent = state.catchLog.slice(-4).reverse();
  if (recent.length === 0) {
    ctx.fillStyle = "#a9cede";
    ctx.font = "700 15.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("No catches yet — cast into a depth zone.", x + 32, 530);
    ctx.fillText("Nibbles are fake-outs. Strike the plunge!", x + 32, 554);
  }
  recent.forEach((entry, i) => {
    const ly = 518 + i * 21;
    ctx.fillStyle = rarityColor(entry.species.rarity);
    ctx.beginPath(); ctx.arc(x + 32, ly - 5, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(entry.species.name, x + 46, ly);
    drawRarityBadge(ctx, x + 238, ly - 5, entry.species.rarity, 10.5, "center");
    ctx.fillStyle = "#d7ecf7";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(entry.weightKg.toFixed(1) + "kg " + entry.value + "c", 1244, ly);
  });

  // day's worth + sell
  const worth = logValue(state);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px system-ui, sans-serif";
  ctx.fillText("In the log: " + worth + " coins", x + 20, 612);
  ctx.fillStyle = "#a9cede";
  ctx.font = "700 13.5px system-ui, sans-serif";
  ctx.fillText("Day total if sold: " + (state.coins + worth) + " coins", x + 20, 630);
  button(ctx, state, x + 252, 594, 152, 44, "sell", (hover) => {
    ctx.fillStyle = worth > 0 ? (hover ? "#6ad67f" : "#57c96b") : "rgba(255,255,255,0.14)";
    roundRect(ctx, x + 252, 594, 152, 44, 11); ctx.fill();
    ctx.fillStyle = worth > 0 ? "#0d3316" : "#8fa9ba";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SELL ALL (S)", x + 328, 623);
  });

  // shop 1x4
  sectionLabel(ctx, "SHOP — gear changes the fight and the odds", 656);
  UPGRADES.forEach((upgrade, i) => {
    const bw = 94;
    const bx = x + 16 + i * (bw + 4);
    const by = 664;
    const level = state.upgrades[upgrade.id];
    const maxed = level >= upgrade.maxLevel;
    const price = maxed ? null : upgrade.prices[level];
    const afford = !maxed && state.coins >= price;
    button(ctx, state, bx, by, bw, 50, "buy:" + upgrade.id, (hover) => {
      ctx.fillStyle = afford ? (hover ? "rgba(242,193,78,0.4)" : "rgba(242,193,78,0.22)")
        : "rgba(255,255,255,0.08)";
      roundRect(ctx, bx, by, bw, 50, 10); ctx.fill();
      ctx.strokeStyle = afford ? "#f2c14e" : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.6;
      roundRect(ctx, bx, by, bw, 50, 10); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(upgrade.name, bx + bw / 2, by + 17);
      for (let p = 0; p < upgrade.maxLevel; p++) {
        ctx.fillStyle = p < level ? "#ffd94d" : "rgba(255,255,255,0.25)";
        ctx.beginPath();
        ctx.arc(bx + bw / 2 - 16 + p * 16, by + 29, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = maxed ? "#57c96b" : afford ? "#ffd94d" : "#8fa9ba";
      ctx.font = "900 13.5px system-ui, sans-serif";
      ctx.fillText(maxed ? "MAX" : price + " coins", bx + bw / 2, by + 45);
    });
  });
}

export function drawOverlays(ctx, state) {
  if (state.helpOpen) drawHelpOverlay(ctx, state);
  if (state.guideOpen) drawGuideOverlay(ctx, state);
  if (state.phase === "summary") drawSummaryOverlay(ctx, state);
  if (state.paused && state.phase !== "summary") {
    ctx.fillStyle = "rgba(6,24,38,0.55)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", 640, 350);
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillText("Press P to keep fishing", 640, 388);
  }
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = "rgba(6,24,38,0.62)";
  ctx.fillRect(0, 0, 1280, 720);
  const x = 640 - w / 2, y = 360 - h / 2;
  ctx.fillStyle = "#10334a";
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 20); ctx.stroke();
  return { x, y };
}

function drawHelpOverlay(ctx, state) {
  const { x, y } = overlayCard(ctx, 780, 580);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("How to fish the Tideledger", x + 40, y + 54);
  const lines = [
    ["1 · Choose", "Spot (1-4) and bait (Q/W/E). 34 species in 6 rarity"],
    ["", "tiers care about both, the hour, weather and depth."],
    ["2 · Cast", "Move the mouse to aim, hold SPACE or mouse to charge,"],
    ["", "release to cast. NEAR is shallow, FAR is deep water."],
    ["3 · Read the bite", "Shadows gather. Small dips are nibbles — striking scares"],
    ["", "the fish. The real bite plunges with a ! — strike then!"],
    ["4 · Fight", "Hold to reel, release to give line. Keep tension in the"],
    ["", "GREEN to drain stamina. Flashes warn of a surge: ease off"],
    ["", "or the line snaps. Too much slack and it shakes free."],
    ["5 · Rarity", "Common to Mythic: rarer = harder fight, chained surges,"],
    ["", "far more coins. Hunt with glow lures, dusk and drizzle;"],
    ["", "the panel shows your live Epic+ odds before you cast."],
    ["6 · Ledger", "Sell the log (S), buy gear, chase 320 coins, complete"],
    ["", "the 34-species collection before dusk at 19:00."],
    ["Keys", "H help · G guide · P pause · R restart · S sell"],
  ];
  ctx.font = "700 18.5px system-ui, sans-serif";
  lines.forEach(([head, body], i) => {
    const ly = y + 96 + i * 31;
    ctx.fillStyle = "#ffd94d";
    ctx.font = "900 18.5px system-ui, sans-serif";
    ctx.fillText(head, x + 40, ly);
    ctx.fillStyle = "#eaf6fc";
    ctx.font = "700 18.5px system-ui, sans-serif";
    ctx.fillText(body, x + 218, ly);
  });
  ctx.fillStyle = "#a9cede";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Press H or click to close", 640, y + 566);
  void state;
}

function drawGuideOverlay(ctx, state) {
  const { x, y } = overlayCard(ctx, 1030, 652);
  const counts = rarityCounts(state.discovered);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("Species collection — " + state.discovered.size + " of " + SPECIES.length + " landed", x + 28, y + 44);
  ctx.font = "800 15px system-ui, sans-serif";
  let hx = x + 28;
  RARITIES.forEach((tier, i) => {
    ctx.fillStyle = tier.color;
    const label = tier.name + " " + counts.found[i] + "/" + counts.totals[i];
    ctx.fillText(label, hx, y + 70);
    hx += ctx.measureText(label).width + 26;
  });
  SPECIES.forEach((species, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const cx = x + 21 + col * 166;
    const cy = y + 84 + row * 88;
    const found = state.discovered.has(species.id);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    roundRect(ctx, cx, cy, 158, 80, 11); ctx.fill();
    ctx.strokeStyle = rarityColor(species.rarity);
    ctx.lineWidth = found ? 2.2 : 1.1;
    ctx.globalAlpha = found ? 1 : 0.55;
    roundRect(ctx, cx, cy, 158, 80, 11); ctx.stroke();
    ctx.globalAlpha = 1;
    drawFish(ctx, species, cx + 44, cy + 29, 76, 0,
      found ? { timeMs: state.timeMs, wagPhase: state.timeMs / 300 } : { silhouette: true });
    drawRarityBadge(ctx, cx + 152, cy + 15, species.rarity, 9.5, "right");
    ctx.fillStyle = found ? "#ffffff" : "#7d99ab";
    ctx.font = "900 13.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(found ? species.name : "???", cx + 10, cy + 58);
    ctx.fillStyle = "#a9cede";
    ctx.font = "700 11px system-ui, sans-serif";
    const shortSpot = { shallows: "Sunny", reedbed: "Reed", channel: "Deep", lantern: "Lantern" };
    const spotNames = species.spots.map((s) => shortSpot[s]);
    const spots = spotNames.slice(0, 2).join("·") + (spotNames.length > 2 ? "+" : "");
    ctx.fillText(spots + " · " + species.bestHours[0] + "–" + species.bestHours[1] + "h", cx + 10, cy + 74);
  });
  ctx.fillStyle = "#a9cede";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Silhouettes are still out there — spot, bait, depth, hour and weather decide. Press G or click to close", 640, y + 632);
}

function drawSummaryOverlay(ctx, state) {
  const { x, y } = overlayCard(ctx, 700, 540);
  const s = state.summary;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 38px system-ui, sans-serif";
  ctx.fillText(s.title, 640, y + 66);
  ctx.fillStyle = "#eaf6fc";
  ctx.font = "800 21px system-ui, sans-serif";
  ctx.fillText(s.subtitle, 640, y + 102);
  const rows = [
    ["Catches landed", String(s.catches)],
    ["Species discovered", s.species + " / " + SPECIES.length],
    ["Best fish", s.best ? s.best.species.name + " (" + rarityName(s.best.species.rarity) +
      ") · " + s.best.weightKg.toFixed(1) + " kg" : "—"],
    ["Coins earned", s.earned + " / " + COIN_GOAL],
    ["Glass Koi / Mythic", s.legendary ? "LANDED" : "still out there"],
    ["Day grade", s.grade],
  ];
  rows.forEach(([label, value], i) => {
    const ly = y + 160 + i * 44;
    ctx.textAlign = "left";
    ctx.fillStyle = "#a9cede";
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillText(label, x + 70, ly);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.fillText(value, x + 630, ly);
  });
  if (s.rarityLine) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd94d";
    ctx.font = "800 16.5px system-ui, sans-serif";
    ctx.fillText(s.rarityLine, 640, y + 446);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#57c96b";
  roundRect(ctx, 640 - 150, y + 464, 300, 50, 13); ctx.fill();
  ctx.fillStyle = "#0d3316";
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText("FISH AGAIN (R)", 640, y + 497);
  state.buttons.push({ x: 640 - 150, y: y + 464, w: 300, h: 50, action: "restart" });
}
