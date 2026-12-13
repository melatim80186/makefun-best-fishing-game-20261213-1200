// render-panel.js — the always-visible ledger: clock, coins, catch
// counter, spot and bait selectors, the catch log with the day's worth,
// the shop, and the species guide strip. Big type, readable shrunk.

import { SPECIES, rarityStars, rarityColor } from "./species-catalog.js";
import { SPOTS, BAITS, UPGRADES, baitPackPrice, formatClock, COIN_GOAL } from "./spots-and-weather.js";
import { drawFish } from "./render-fish.js";
import { roundRect } from "./render-scene.js";

export const PANEL_X = 860;
export const PANEL_W = 420;

function button(ctx, state, x, y, w, h, action, draw) {
  state.buttons.push({ x, y, w, h, action });
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
                state.mouse.y >= y && state.mouse.y <= y + h;
  draw(hover);
}

function sectionLabel(ctx, text, y) {
  ctx.fillStyle = "#8fc3dd";
  ctx.font = "900 15px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(text, PANEL_X + 20, y);
}

export function logValue(state) {
  return state.catchLog.reduce((sum, c) => sum + c.value, 0);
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
  ctx.fillText("12 species · 4 spots · tension fights", x + 20, 66);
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
  roundRect(ctx, x + 268, 130, 116, 11, 5); ctx.fill();
  ctx.fillStyle = state.earned >= COIN_GOAL ? "#57c96b" : "#f2c14e";
  const frac = Math.min(1, state.earned / COIN_GOAL);
  if (frac > 0.02) { roundRect(ctx, x + 268, 130, 116 * frac, 11, 5); ctx.fill(); }
  if (state.caughtLegendary) {
    ctx.fillStyle = "#ffd94d";
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText("GLASS KOI LANDED", x + 268, 158 - 14);
  }

  // spot selector 2x2
  sectionLabel(ctx, "SPOT  (keys 1-4 · switching takes time)", 176);
  SPOTS.forEach((spot, i) => {
    const bx = x + 16 + (i % 2) * 196;
    const by = 186 + Math.floor(i / 2) * 52;
    const active = state.spotId === spot.id;
    button(ctx, state, bx, by, 188, 46, "spot:" + spot.id, (hover) => {
      ctx.fillStyle = active ? "#f2c14e" : hover ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.09)";
      roundRect(ctx, bx, by, 188, 46, 10); ctx.fill();
      ctx.fillStyle = active ? "#3a2a05" : "#ffffff";
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(spot.key + " " + spot.name, bx + 12, by + 21);
      ctx.fillStyle = active ? "#6b520f" : "#a9cede";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(spot.depthLabel, bx + 12, by + 39);
    });
  });

  // bait selector 1x3 with stock; clicking the active bait buys a pack
  sectionLabel(ctx, "BAIT  (Q/W/E · click again to buy a pack)", 312);
  BAITS.forEach((bait, i) => {
    const bx = x + 16 + i * 131;
    const by = 322;
    const active = state.baitId === bait.id;
    const stock = state.baitStock[bait.id];
    button(ctx, state, bx, by, 124, 52, "bait:" + bait.id, (hover) => {
      ctx.fillStyle = active ? "#57c96b" : hover ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.09)";
      roundRect(ctx, bx, by, 124, 52, 10); ctx.fill();
      ctx.fillStyle = active ? "#0d3316" : "#ffffff";
      ctx.font = "900 15px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(bait.key + " " + bait.name.split(" ")[0], bx + 10, by + 21);
      ctx.fillStyle = active ? "#1d5c2e" : stock === 0 ? "#ff9a8a" : "#a9cede";
      ctx.font = "800 14px system-ui, sans-serif";
      ctx.fillText("×" + stock + " · pack " + baitPackPrice(bait, state.upgrades.box) + "c", bx + 10, by + 41);
    });
  });

  // catch log
  sectionLabel(ctx, "CATCH LOG — what the day is worth", 398);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  roundRect(ctx, x + 16, 408, PANEL_W - 32, 118, 12); ctx.fill();
  const recent = state.catchLog.slice(-5).reverse();
  if (recent.length === 0) {
    ctx.fillStyle = "#a9cede";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("No catches yet — cast into a depth zone.", x + 32, 448);
    ctx.fillText("Nibbles are fake-outs. Strike the plunge!", x + 32, 474);
  }
  recent.forEach((entry, i) => {
    const ly = 434 + i * 21;
    ctx.fillStyle = rarityColor(entry.species.rarity);
    ctx.beginPath(); ctx.arc(x + 34, ly - 5, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 16px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(entry.species.name, x + 48, ly);
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.fillStyle = "#ffd94d";
    const filled = "★".repeat(entry.species.rarity + 1);
    ctx.fillText(filled, x + 218, ly);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillText("☆".repeat(4 - entry.species.rarity),
      x + 218 + ctx.measureText(filled).width, ly);
    ctx.fillStyle = "#d7ecf7";
    ctx.font = "800 15px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(entry.weightKg.toFixed(1) + " kg · " + entry.value + "c", 1244, ly);
  });

  // day's worth + sell
  const worth = logValue(state);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText("In the log: " + worth + " coins", x + 20, 556);
  ctx.fillStyle = "#a9cede";
  ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText("Day total if sold: " + (state.coins + worth) + " coins", x + 20, 576);
  button(ctx, state, x + 252, 534, 152, 46, "sell", (hover) => {
    ctx.fillStyle = worth > 0 ? (hover ? "#6ad67f" : "#57c96b") : "rgba(255,255,255,0.14)";
    roundRect(ctx, x + 252, 534, 152, 46, 11); ctx.fill();
    ctx.fillStyle = worth > 0 ? "#0d3316" : "#8fa9ba";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SELL ALL (S)", x + 328, 564);
  });

  // shop 2x2
  sectionLabel(ctx, "SHOP — gear changes the fight", 606);
  UPGRADES.forEach((upgrade, i) => {
    const bw = 94;
    const bx = x + 16 + i * (bw + 4);
    const by = 614;
    const level = state.upgrades[upgrade.id];
    const maxed = level >= upgrade.maxLevel;
    const price = maxed ? null : upgrade.prices[level];
    const afford = !maxed && state.coins >= price;
    button(ctx, state, bx, by, bw, 62, "buy:" + upgrade.id, (hover) => {
      ctx.fillStyle = afford ? (hover ? "rgba(242,193,78,0.4)" : "rgba(242,193,78,0.22)")
        : "rgba(255,255,255,0.08)";
      roundRect(ctx, bx, by, bw, 62, 10); ctx.fill();
      ctx.strokeStyle = afford ? "#f2c14e" : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.6;
      roundRect(ctx, bx, by, bw, 62, 10); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 12.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(upgrade.name, bx + bw / 2, by + 19);
      // level pips
      for (let p = 0; p < upgrade.maxLevel; p++) {
        ctx.fillStyle = p < level ? "#ffd94d" : "rgba(255,255,255,0.25)";
        ctx.beginPath();
        ctx.arc(bx + bw / 2 - 16 + p * 16, by + 33, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = maxed ? "#57c96b" : afford ? "#ffd94d" : "#8fa9ba";
      ctx.font = "900 15px system-ui, sans-serif";
      ctx.fillText(maxed ? "MAX" : price + " coins", bx + bw / 2, by + 55);
    });
  });

  // species guide strip: discovered in colour, the rest silhouettes
  button(ctx, state, x + 16, 684, PANEL_W - 32, 30, "guide", () => {
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    roundRect(ctx, x + 16, 684, PANEL_W - 32, 30, 9); ctx.fill();
    SPECIES.forEach((species, i) => {
      const gx = x + 32 + i * 26;
      const found = state.discovered.has(species.id);
      drawFish(ctx, species, gx, 699, 26, 0,
        found ? { timeMs: state.timeMs } : { silhouette: true });
    });
    ctx.fillStyle = "#a9cede";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(state.discovered.size + "/12 · G", 1252, 704);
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
  const { x, y } = overlayCard(ctx, 760, 560);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("How to fish the Tideledger", x + 40, y + 54);
  const lines = [
    ["1 · Choose", "Spot (1-4) and bait (Q/W/E). Species care about both,"],
    ["", "and about the hour, the weather and the depth zone."],
    ["2 · Cast", "Move the mouse to aim, hold SPACE or mouse to charge,"],
    ["", "release to cast. NEAR is shallow, FAR is deep water."],
    ["3 · Read the bite", "Shadows gather. Small dips are nibbles — striking scares"],
    ["", "the fish. The real bite plunges with a ! — strike then!"],
    ["4 · Fight", "Hold to reel, release to give line. Keep tension in the"],
    ["", "GREEN to drain stamina. Flashes warn of a surge: ease off"],
    ["", "or the line snaps. Too much slack and it shakes free."],
    ["5 · Ledger", "Sell the log (S), buy gear, chase 320 coins and the"],
    ["", "legendary Glass Koi before dusk at 19:00."],
    ["Keys", "H help · G guide · P pause · R restart · S sell"],
  ];
  ctx.font = "700 19px system-ui, sans-serif";
  lines.forEach(([head, body], i) => {
    const ly = y + 102 + i * 34;
    ctx.fillStyle = "#ffd94d";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(head, x + 40, ly);
    ctx.fillStyle = "#eaf6fc";
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText(body, x + 218, ly);
  });
  ctx.fillStyle = "#a9cede";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Press H or click to close", 640, y + 532);
  void state;
}

function drawGuideOverlay(ctx, state) {
  const { x, y } = overlayCard(ctx, 900, 580);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("Species guide — " + state.discovered.size + " of 12 landed", x + 40, y + 54);
  SPECIES.forEach((species, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const cx = x + 40 + col * 288;
    const cy = y + 84 + row * 118;
    const found = state.discovered.has(species.id);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    roundRect(ctx, cx, cy, 272, 106, 13); ctx.fill();
    drawFish(ctx, species, cx + 72, cy + 42, 104, 0,
      found ? { timeMs: state.timeMs, wagPhase: state.timeMs / 300 } : { silhouette: true });
    ctx.fillStyle = found ? "#ffffff" : "#7d99ab";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.fillText(found ? species.name : "???", cx + 136, cy + 34);
    ctx.fillStyle = rarityColor(species.rarity);
    ctx.font = "800 15px system-ui, sans-serif";
    ctx.fillText(rarityStars(species.rarity), cx + 136, cy + 56);
    ctx.fillStyle = "#a9cede";
    ctx.font = "700 14px system-ui, sans-serif";
    const spots = species.spots.map((s) => SPOTS.find((sp) => sp.id === s).name.split(" ")[0]).join(" · ");
    ctx.fillText(found ? spots : "not landed yet", cx + 136, cy + 78);
    ctx.fillText(species.minKg + "–" + species.maxKg + " kg · " + species.fight, cx + 16, cy + 96);
  });
  ctx.fillStyle = "#a9cede";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Press G or click to close", 640, y + 556);
}

function drawSummaryOverlay(ctx, state) {
  const { x, y } = overlayCard(ctx, 680, 520);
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
    ["Species discovered", s.species + " / 12"],
    ["Best fish", s.best ? s.best.species.name + " · " + s.best.weightKg.toFixed(1) + " kg" : "—"],
    ["Coins earned", s.earned + " / " + COIN_GOAL],
    ["Glass Koi", s.legendary ? "LANDED" : "still out there"],
    ["Day grade", s.grade],
  ];
  rows.forEach(([label, value], i) => {
    const ly = y + 162 + i * 46;
    ctx.textAlign = "left";
    ctx.fillStyle = "#a9cede";
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillText(label, x + 80, ly);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText(value, x + 600, ly);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#57c96b";
  roundRect(ctx, 640 - 150, y + 448, 300, 50, 13); ctx.fill();
  ctx.fillStyle = "#0d3316";
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText("FISH AGAIN (R)", 640, y + 481);
  state.buttons.push({ x: 640 - 150, y: y + 448, w: 300, h: 50, action: "restart" });
}
