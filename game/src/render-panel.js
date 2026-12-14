// Tideledger — right-hand ledger panel (400px, always visible): day clock,
// weather, coins, catch counter, live rarity odds for the water you are
// hunting, 3 daily contracts with progress, the You-vs-Marla rival race,
// the last 5 catches with rarity badges, collection chips, and every
// control (4 spots, 3 baits, contextual CAST/STRIKE/REEL, shop).
// Panel type never drops below 13px so it stays readable at 768x480.
"use strict";

const PANEL_X = 880;
const PAD = 14;
const INNER_X = PANEL_X + PAD;
const INNER_W = 400 - PAD * 2;

function sectionTitle(ctx, text, y, rightText) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fa8c4";
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.fillText(text, INNER_X, y);
  if (rightText) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#d7e6f5";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillText(rightText, INNER_X + INNER_W, y);
  }
  ctx.strokeStyle = "rgba(143,168,196,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(INNER_X, y + 6);
  ctx.lineTo(INNER_X + INNER_W, y + 6);
  ctx.stroke();
}

function fmtOdds(v) {
  return (v >= 9.95 ? v.toFixed(1) : v.toFixed(2)) + "%";
}

TL.drawPanel = function (ctx, state, t) {
  ctx.fillStyle = "#101a2c";
  ctx.fillRect(PANEL_X, 0, 400, 720);
  ctx.fillStyle = "#1b2a44";
  ctx.fillRect(PANEL_X, 0, 3, 720);
  const phase = TL.PHASES[TL.phaseOf(state.dayT)];

  // ---- Header: title, clock, weather, coins, catch counter ----
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd678";
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText("THE TIDE REMEMBERS", INNER_X, 34);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd23e";
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText(state.coins + "c", INNER_X + INNER_W, 34);
  ctx.textAlign = "left";
  ctx.fillStyle = "#d7e6f5";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillText("Day " + state.day + " · " + phase.name + " " + phase.clock +
    " · " + (state.weather === "drizzle" ? "Drizzle" : "Clear"), INNER_X, 58);
  ctx.textAlign = "right";
  ctx.fillStyle = "#7dffb0";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText("Catch " + state.catchCount, INNER_X + INNER_W, 58);
  // Day progress bar dawn -> dusk.
  ctx.fillStyle = "#26344a";
  TL.roundRect(ctx, INNER_X, 66, INNER_W, 7, 4);
  ctx.fill();
  const dayGrad = ctx.createLinearGradient(INNER_X, 0, INNER_X + INNER_W, 0);
  dayGrad.addColorStop(0, "#f2a65a");
  dayGrad.addColorStop(0.5, "#7ec3e8");
  dayGrad.addColorStop(1, "#f2762e");
  ctx.fillStyle = dayGrad;
  TL.roundRect(ctx, INNER_X, 66, INNER_W * TL.clamp(state.dayT, 0, 1), 7, 4);
  ctx.fill();

  // ---- Hunting here: live rarity odds ----
  const odds = TL.computeOdds(state.spot, state.bait, TL.phaseOf(state.dayT),
    state.weather, state.upgrades.charm, state.mode === "wait" || state.mode === "bite" ? state.castQuality : 0,
    state.tideFavor);
  state.odds = odds;
  const favorPips = "●".repeat(state.tideFavor) + "○".repeat(5 - state.tideFavor);
  sectionTitle(ctx, "HUNTING HERE — LIVE ODDS", 90,
    TL.SPOTS[state.spot].name + " · favor " + favorPips);
  odds.forEach(function (v, tier) {
    const y = 104 + tier * 17;
    const rarity = TL.RARITIES[tier];
    ctx.textAlign = "left";
    ctx.fillStyle = rarity.color;
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(rarity.name, INNER_X, y + 4);
    const barX = INNER_X + 92;
    const barW = 196;
    ctx.fillStyle = "#26344a";
    TL.roundRect(ctx, barX, y - 7, barW, 12, 6);
    ctx.fill();
    ctx.fillStyle = rarity.color;
    const fillW = Math.max(3, Math.sqrt(v / 100) * barW);
    TL.roundRect(ctx, barX, y - 7, fillW, 12, 6);
    ctx.fill();
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillText(fmtOdds(v), INNER_X + INNER_W, y + 5);
  });

  // ---- Daily contracts ----
  const doneCount = state.contracts.filter(function (c) { return c.done; }).length;
  sectionTitle(ctx, "DAILY CONTRACTS", 214, doneCount + "/3 done");
  state.contracts.forEach(function (c, i) {
    const y = 226 + i * 32;
    ctx.textAlign = "left";
    ctx.fillStyle = c.done ? "#7dffb0" : "#ffffff";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(c.text, INNER_X + 24, y + 6);
    // Check circle.
    ctx.beginPath();
    ctx.arc(INNER_X + 9, y + 1, 8, 0, Math.PI * 2);
    ctx.fillStyle = c.done ? "#2c7a3e" : "#26344a";
    ctx.fill();
    if (c.done) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(INNER_X + 4.5, y + 1);
      ctx.lineTo(INNER_X + 8, y + 5);
      ctx.lineTo(INNER_X + 14, y - 4);
      ctx.stroke();
    }
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffd678";
    ctx.font = "900 14px system-ui, sans-serif";
    const progText = (c.kind === "heavyKg" ? c.progress.toFixed(1) : Math.floor(c.progress)) +
      "/" + c.target + "  +" + c.reward + "c";
    ctx.fillText(progText, INNER_X + INNER_W, y + 6);
    ctx.fillStyle = "#26344a";
    TL.roundRect(ctx, INNER_X + 24, y + 12, INNER_W - 24, 8, 4);
    ctx.fill();
    ctx.fillStyle = c.done ? "#57c46a" : "#ffd23e";
    TL.roundRect(ctx, INNER_X + 24, y + 12, (INNER_W - 24) * TL.clamp(c.progress / c.target, 0, 1), 8, 4);
    ctx.fill();
  });

  // ---- Rival race ----
  sectionTitle(ctx, "RIVAL ANGLER", 326, state.dayEarned >= state.rivalCoins ? "you lead" : "Marla leads");
  const rivalMax = Math.max(state.dayEarned, state.rivalCoins, 100);
  const rows = [
    { label: "YOU", value: state.dayEarned, color: "#2ec4b6" },
    { label: "MARLA", value: state.rivalCoins, color: "#f0568c" },
  ];
  rows.forEach(function (row, i) {
    const y = 338 + i * 24;
    ctx.textAlign = "left";
    ctx.fillStyle = row.color;
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText(row.label, INNER_X, y + 5);
    const barX = INNER_X + 62;
    const barW = 232;
    ctx.fillStyle = "#26344a";
    TL.roundRect(ctx, barX, y - 7, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = row.color;
    if (i === 1 && state.rivalFlash > 0) ctx.globalAlpha = 0.65 + state.rivalFlash * 0.35;
    TL.roundRect(ctx, barX, y - 7, Math.max(4, (row.value / rivalMax) * barW), 14, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.fillText(row.value + "c", INNER_X + INNER_W, y + 6);
  });

  // ---- Catch log (last 5) ----
  sectionTitle(ctx, "CATCH LOG", 392, "today " + state.dayEarned + "c");
  if (state.log.length === 0) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#8fa8c4";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("Nothing landed yet — pick a spot and cast.", INNER_X, 416);
  }
  state.log.slice(0, 5).forEach(function (entry, i) {
    const y = 410 + i * 19;
    const rarity = TL.RARITIES[entry.species.tier];
    ctx.fillStyle = rarity.color;
    TL.roundRect(ctx, INNER_X, y - 11, 34, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#101a2c";
    ctx.font = "900 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(rarity.name.slice(0, 4).toUpperCase(), INNER_X + 17, y + 1);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(entry.species.name, INNER_X + 42, y + 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#bcd2e8";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText(entry.kg.toFixed(1) + "kg", INNER_X + INNER_W - 64, y + 2);
    ctx.fillStyle = entry.released ? "#6ee7d8" : "#ffd678";
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText(entry.released ? "REL" : "+" + entry.value + "c", INNER_X + INNER_W, y + 2);
  });

  // ---- Collection chips ----
  sectionTitle(ctx, "COLLECTION", 508, state.collection.size + "/34 species");
  TL.RARITIES.forEach(function (rarity, tier) {
    const x = INNER_X + tier * 63;
    const have = TL.SPECIES_BY_TIER[tier].filter(function (s) { return state.collection.has(s.id); }).length;
    const total = TL.SPECIES_BY_TIER[tier].length;
    ctx.fillStyle = have === total ? rarity.color : "#1b2a44";
    TL.roundRect(ctx, x, 518, 58, 30, 7);
    ctx.fill();
    ctx.strokeStyle = rarity.color;
    ctx.lineWidth = 1.6;
    TL.roundRect(ctx, x, 518, 58, 30, 7);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = have === total ? "#101a2c" : rarity.color;
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText(rarity.name[0] + " " + have + "/" + total, x + 29, 538);
  });

  // ---- Controls: spots, baits, action, shop ----
  const canChoose = state.mode === "idle";
  TL.SPOTS.forEach(function (spot, i) {
    const w = 89;
    const x = INNER_X + i * (w + 5);
    const y = 556;
    const selected = state.spot === i;
    ctx.globalAlpha = canChoose || selected ? 1 : 0.45;
    ctx.fillStyle = selected ? "#2c5f7a" : "#1b2a44";
    TL.roundRect(ctx, x, y, w, 34, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = "#7ec3e8";
      ctx.lineWidth = 2;
      TL.roundRect(ctx, x, y, w, 34, 8);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    const label = spot.name === "Lantern Pier" ? "Lantern" : spot.name;
    ctx.fillText(label, x + w / 2, y + 15);
    ctx.fillStyle = "#8fa8c4";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("key " + (i + 1), x + w / 2, y + 29);
    ctx.globalAlpha = 1;
    TL.buttons.push({ x: x, y: y, w: w, h: 34, action: "spot:" + i });
  });
  TL.BAITS.forEach(function (bait, i) {
    const w = 121;
    const x = INNER_X + i * (w + 5);
    const y = 595;
    const selected = state.bait === i;
    ctx.globalAlpha = canChoose || selected ? 1 : 0.45;
    ctx.fillStyle = selected ? "#6b4a1f" : "#1b2a44";
    TL.roundRect(ctx, x, y, w, 30, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = "#ffd678";
      ctx.lineWidth = 2;
      TL.roundRect(ctx, x, y, w, 30, 8);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(bait.name + " " + bait.cost + "c", x + w / 2, y + 20);
    ctx.globalAlpha = 1;
    TL.buttons.push({ x: x, y: y, w: w, h: 30, action: "bait:" + i });
  });
  // Contextual action button + shop toggle.
  const labels = {
    idle: "CAST  [SPACE]", power: "LOCK POWER!", cast: "CASTING…",
    wait: "WAIT FOR THE BITE…", bite: "STRIKE!  [SPACE]",
    fight: state.holding ? "REELING — release on surge" : "HOLD TO REEL  [SPACE]",
    landed: state.lastCatch ? "KEEP +" + state.lastCatch.value + "c  [SPACE]" : "KEEP  [SPACE]",
    dayend: "DAY DONE",
  };
  const hot = state.mode === "bite" || state.mode === "power";
  ctx.fillStyle = hot ? "#d83a34" : (state.mode === "fight" && state.holding ? "#2c7a3e" : "#1f6f7a");
  if (hot && Math.sin(t * 14) > 0.3) ctx.fillStyle = "#f04a42";
  TL.roundRect(ctx, INNER_X, 632, 258, 46, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(labels[state.mode] || "CAST", INNER_X + 129, 661);
  TL.buttons.push({ x: INNER_X, y: 632, w: 258, h: 46, action: "action" });
  // While a fish hangs in the banner, the shop slot becomes the
  // RELEASE half of the hook decision, favor gain spelled out.
  const choosing = state.mode === "landed" && state.lastCatch;
  const favorGain = choosing ? (state.lastCatch.species.tier >= 3 ? 2 : 1) : 0;
  ctx.fillStyle = choosing ? "#14532d" : (state.shopOpen ? "#6b4a1f" : "#1b2a44");
  TL.roundRect(ctx, INNER_X + 266, 632, 106, 46, 10);
  ctx.fill();
  ctx.strokeStyle = choosing ? "#6ee7d8" : "#ffd678";
  ctx.lineWidth = choosing ? 2.4 : 1.6;
  TL.roundRect(ctx, INNER_X + 266, 632, 106, 46, 10);
  ctx.stroke();
  ctx.fillStyle = choosing ? "#6ee7d8" : "#ffd678";
  ctx.font = choosing ? "900 13px system-ui, sans-serif" : "900 15px system-ui, sans-serif";
  ctx.fillText(choosing ? "RELEASE +" + favorGain + " [R]" : "SHOP [S]", INNER_X + 319, 661);
  TL.buttons.push({ x: INNER_X + 266, y: 632, w: 106, h: 46, action: choosing ? "release" : "shop" });
  ctx.fillStyle = "#8fa8c4";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(choosing
    ? "keep coins now — or release: tide favor bends later odds"
    : "1-4 spot · Q/W/E bait · Space cast/strike/reel/keep · R release",
    INNER_X + INNER_W / 2, 698);
};
