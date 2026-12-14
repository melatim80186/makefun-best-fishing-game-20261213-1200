// Tideledger — scene renderer: dawn-to-dusk harbor sky, layered animated
// water, pier with lanterns, angler + bending rod + taut line, rival Marla
// on the far pier, weather, particles, and every in-scene overlay (cast
// power meter, bite strike ring, surge warning, tension meter, landed
// banner, shop, day ledger). The right-hand panel lives in render-panel.js.
"use strict";

TL.SCENE_W = 880;
TL.WATER_Y = 468;
TL.DECK_Y = 438;

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mixHex(a, b, t) {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  const c = ca.map(function (v, i) { return Math.round(TL.lerp(v, cb[i], t)); });
  return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
}

const SKY_KEYS = [
  { top: "#2c3e70", mid: "#b85c7a", horizon: "#f2a65a", sun: "#ffd9a0" }, // dawn
  { top: "#3a7bd5", mid: "#7ec3e8", horizon: "#dff3f7", sun: "#fff3c4" }, // morning
  { top: "#2f6fb8", mid: "#6fb3dd", horizon: "#f7e3b0", sun: "#ffe9a8" }, // afternoon
  { top: "#241f4e", mid: "#8c3f6e", horizon: "#f2762e", sun: "#ff9a4d" }, // dusk
];

function skyAt(dayT) {
  const scaled = TL.clamp(dayT, 0, 0.999) * 3;
  const i = Math.floor(scaled);
  const f = scaled - i;
  const a = SKY_KEYS[i];
  const b = SKY_KEYS[Math.min(3, i + 1)];
  return {
    top: mixHex(a.top, b.top, f), mid: mixHex(a.mid, b.mid, f),
    horizon: mixHex(a.horizon, b.horizon, f), sun: mixHex(a.sun, b.sun, f),
  };
}

TL.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

function drawSky(ctx, state, t) {
  const sky = skyAt(state.dayT);
  const grad = ctx.createLinearGradient(0, 0, 0, TL.WATER_Y);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.55, sky.mid);
  grad.addColorStop(1, sky.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TL.SCENE_W, TL.WATER_Y + 2);
  // Stars fade in at dawn and dusk.
  const starAlpha = TL.clamp(Math.abs(state.dayT - 0.5) * 2 - 0.55, 0, 0.8);
  if (starAlpha > 0.02) {
    const rng = TL.mulberry32(42);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = starAlpha * (0.4 + rng() * 0.6);
      ctx.fillRect(rng() * TL.SCENE_W, rng() * 240, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun arcs dawn -> dusk; moon takes over late.
  const sunX = TL.lerp(110, 770, state.dayT);
  const sunY = 400 - Math.sin(state.dayT * Math.PI) * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, sky.sun);
  glow.addColorStop(0.25, "rgba(255,190,110,0.45)");
  glow.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = sky.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  if (state.dayT > 0.82) {
    ctx.fillStyle = "#f4f1de";
    ctx.beginPath();
    ctx.arc(790, 74, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath();
    ctx.arc(800, 68, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Drifting clouds.
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 210 + t * (4 + i)) % 1020) - 70;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 36, cy + 5, 42, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38, cy + 6, 38, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Harbor hills + crane silhouettes.
  ctx.fillStyle = "rgba(24,32,58,0.75)";
  ctx.beginPath();
  ctx.moveTo(0, TL.WATER_Y);
  ctx.quadraticCurveTo(180, 356, 360, 428);
  ctx.quadraticCurveTo(540, 380, 700, 432);
  ctx.quadraticCurveTo(800, 404, TL.SCENE_W, 440);
  ctx.lineTo(TL.SCENE_W, TL.WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(24,32,58,0.85)";
  ctx.lineWidth = 5;
  [618, 700].forEach(function (cx) {
    ctx.beginPath();
    ctx.moveTo(cx, 452);
    ctx.lineTo(cx, 372);
    ctx.lineTo(cx + 66, 372);
    ctx.moveTo(cx + 52, 372);
    ctx.lineTo(cx + 52, 404);
    ctx.stroke();
  });
  // Lighthouse on the point.
  ctx.fillStyle = "rgba(20,26,48,0.9)";
  ctx.fillRect(52, 372, 20, 84);
  ctx.fillStyle = "#e8e2d0";
  ctx.fillRect(52, 392, 20, 12);
  ctx.fillRect(52, 420, 20, 12);
  const lampGlow = ctx.createRadialGradient(62, 364, 2, 62, 364, 44);
  lampGlow.addColorStop(0, "rgba(255,240,180,0.9)");
  lampGlow.addColorStop(1, "rgba(255,240,180,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(14, 316, 96, 96);
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath();
  ctx.arc(62, 364, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawWater(ctx, state, t) {
  const spot = TL.SPOTS[state.spot];
  const duskMix = TL.clamp((state.dayT - 0.62) / 0.38, 0, 1);
  const grad = ctx.createLinearGradient(0, TL.WATER_Y, 0, 720);
  grad.addColorStop(0, mixHex(spot.waterTop, "#2a3560", duskMix * 0.55));
  grad.addColorStop(1, mixHex(spot.waterDeep, "#0c1430", duskMix * 0.6));
  ctx.fillStyle = grad;
  ctx.fillRect(0, TL.WATER_Y, TL.SCENE_W, 720 - TL.WATER_Y);
  // Sun glitter column.
  const sunX = TL.lerp(110, 770, state.dayT);
  ctx.fillStyle = "rgba(255,205,130,0.35)";
  const rng = TL.mulberry32(9);
  for (let i = 0; i < 42; i++) {
    const y = TL.WATER_Y + 8 + rng() * 220;
    const spread = 14 + (y - TL.WATER_Y) * 0.32;
    const x = sunX + (rng() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 4;
    ctx.globalAlpha = 0.12 + rng() * 0.3;
    ctx.fillRect(x, y, 12 + rng() * 26, 2.5);
  }
  ctx.globalAlpha = 1;
  // Layered wave strokes.
  for (let row = 0; row < 7; row++) {
    const y = TL.WATER_Y + 16 + row * 34;
    ctx.strokeStyle = "rgba(255,255,255," + (0.16 - row * 0.015) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= TL.SCENE_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * (1.4 + row * 0.22) + row * 2) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Shallows sandbar / channel depth buoys.
  if (state.spot === 0) {
    ctx.fillStyle = "rgba(232,214,160,0.35)";
    ctx.beginPath();
    ctx.ellipse(620, 668, 300, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.spot === 2) {
    [470, 640, 790].forEach(function (bx, i) {
      const by = TL.WATER_Y + 26 + Math.sin(t * 2 + i * 2) * 3;
      ctx.fillStyle = "#d8544a";
      ctx.beginPath();
      ctx.moveTo(bx - 9, by);
      ctx.lineTo(bx + 9, by);
      ctx.lineTo(bx, by - 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(bx - 6, by - 8, 12, 4);
    });
  }
  if (state.spot === 1) {
    // Reedbed fringe on the right bank.
    for (let i = 0; i < 26; i++) {
      const rx = 700 + (i % 13) * 14 + Math.sin(i * 7) * 4;
      const rh = 90 + ((i * 37) % 70);
      const sway = Math.sin(t * 1.6 + i) * 5;
      ctx.strokeStyle = i % 3 ? "#2e6b46" : "#3f8a58";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx, 640);
      ctx.quadraticCurveTo(rx + sway * 0.4, 640 - rh * 0.6, rx + sway, 640 - rh);
      ctx.stroke();
      ctx.fillStyle = "#7a5a34";
      ctx.fillRect(rx + sway - 3, 640 - rh - 16, 6, 20);
    }
  }
}

function drawLantern(ctx, x, y, lit, t, seed) {
  ctx.strokeStyle = "#2a2118";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 86);
  ctx.lineTo(x + 22, y - 86);
  ctx.stroke();
  const flicker = 0.9 + Math.sin(t * 9 + seed * 3) * 0.1;
  if (lit > 0.05) {
    const glow = ctx.createRadialGradient(x + 22, y - 72, 2, x + 22, y - 72, 64 * flicker);
    glow.addColorStop(0, "rgba(255,214,120," + 0.85 * lit + ")");
    glow.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 46, y - 140, 140, 140);
    // Reflection shimmer under the lamp.
    ctx.fillStyle = "rgba(255,190,90," + 0.28 * lit + ")";
    for (let i = 0; i < 5; i++) {
      const ry = TL.WATER_Y + 14 + i * 26;
      ctx.fillRect(x + 8 + Math.sin(t * 3 + i * 2 + seed) * 6, ry, 30 - i * 3, 3);
    }
  }
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(x + 13, y - 84, 18, 24);
  ctx.fillStyle = lit > 0.05 ? "#ffd678" : "#8a7a5c";
  ctx.fillRect(x + 16, y - 80, 12, 16);
}

function drawPierAndAnglers(ctx, state, t) {
  const lit = TL.clamp((state.dayT - 0.55) / 0.4, 0.12, 1) * (state.spot === 3 ? 1 : 0.75);
  // Main pier (left), deck + posts + planks.
  ctx.fillStyle = "#5a4230";
  ctx.fillRect(0, TL.DECK_Y, 330, 16);
  ctx.fillStyle = "#6e5238";
  for (let x = 4; x < 330; x += 34) ctx.fillRect(x, TL.DECK_Y, 28, 5);
  ctx.fillStyle = "#42301f";
  [26, 120, 214, 304].forEach(function (px) { ctx.fillRect(px, TL.DECK_Y + 14, 13, 150); });
  // Crates, barrel, tackle box.
  ctx.fillStyle = "#7a5c38";
  ctx.fillRect(38, TL.DECK_Y - 34, 40, 34);
  ctx.strokeStyle = "#543d22";
  ctx.lineWidth = 3;
  ctx.strokeRect(38, TL.DECK_Y - 34, 40, 34);
  ctx.beginPath();
  ctx.moveTo(38, TL.DECK_Y - 34);
  ctx.lineTo(78, TL.DECK_Y);
  ctx.moveTo(78, TL.DECK_Y - 34);
  ctx.lineTo(38, TL.DECK_Y);
  ctx.stroke();
  ctx.fillStyle = "#8a4a3a";
  ctx.fillRect(92, TL.DECK_Y - 30, 26, 30);
  ctx.fillStyle = "#2e6b7a";
  ctx.fillRect(140, TL.DECK_Y - 18, 34, 18);
  drawLantern(ctx, 300, TL.DECK_Y, lit, t, 1);
  if (state.spot === 3) {
    drawLantern(ctx, 196, TL.DECK_Y, lit, t, 2);
    drawLantern(ctx, 84, TL.DECK_Y, lit, t, 3);
  }
  // Far pier with rival Marla.
  ctx.fillStyle = "#4c3826";
  ctx.fillRect(796, TL.DECK_Y + 8, 84, 12);
  ctx.fillRect(812, TL.DECK_Y + 18, 10, 120);
  ctx.fillRect(856, TL.DECK_Y + 18, 10, 120);
  drawLantern(ctx, 806, TL.DECK_Y + 8, lit, t, 4);
  drawAngler(ctx, 848, TL.DECK_Y + 8, -1, "#8c3f6e", t + 2, 0.72);
  ctx.fillStyle = "rgba(10,16,30,0.72)";
  TL.roundRect(ctx, 792, TL.DECK_Y - 96, 82, 22, 6);
  ctx.fill();
  ctx.fillStyle = "#ffd9e8";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MARLA", 833, TL.DECK_Y - 81);
  // You.
  drawAngler(ctx, 222, TL.DECK_Y, 1, "#1f6f7a", t, 1);
}

function drawAngler(ctx, x, deckY, dir, jacket, t, scale) {
  ctx.save();
  ctx.translate(x, deckY);
  ctx.scale(dir * scale, scale);
  const bob = Math.sin(t * 2) * 1.6;
  // Legs + boots.
  ctx.strokeStyle = "#26303e";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(-9, -2);
  ctx.moveTo(2, -44);
  ctx.lineTo(13, -2);
  ctx.stroke();
  // Torso jacket.
  ctx.fillStyle = jacket;
  TL.roundRect(ctx, -13, -88 + bob, 28, 48, 9);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-13, -62 + bob, 28, 6);
  // Head + cap.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath();
  ctx.arc(3, -100 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2a65a";
  ctx.beginPath();
  ctx.arc(3, -104 + bob, 12.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(3, -106 + bob, 20, 5);
  // Arm reaching to the rod handle.
  ctx.strokeStyle = jacket;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(8, -78 + bob);
  ctx.lineTo(30, -64 + bob);
  ctx.stroke();
  ctx.restore();
}

// Rod geometry shared by scene + line drawing. The rod bends harder as
// tension climbs, which is the fight's most readable signal.
TL.rodTip = function (state, t) {
  const handX = 252;
  const handY = TL.DECK_Y - 64;
  let angle = -0.82 + Math.sin(t * 1.8) * 0.03;
  if (state.mode === "power") angle = -0.82 + Math.sin(state.powerT * 5.2) * 0.38;
  if (state.mode === "cast") angle = -0.35;
  if (state.mode === "fight") angle = -0.95 + (state.tension / 100) * 0.42;
  if (state.mode === "landed") angle = -1.15;
  const len = 196;
  return {
    handX: handX, handY: handY,
    x: handX + Math.cos(angle) * len,
    y: handY + Math.sin(angle) * len,
    angle: angle,
  };
};

function drawRodAndLine(ctx, state, t) {
  const rod = TL.rodTip(state, t);
  // Rod blank with a bend curve.
  const bend = state.mode === "fight" ? state.tension / 100 : 0.12;
  const midX = (rod.handX + rod.x) / 2;
  const midY = (rod.handY + rod.y) / 2 - 14 + bend * 34;
  ctx.strokeStyle = "#3a2c1c";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(rod.handX - 26, rod.handY + 16);
  ctx.lineTo(rod.handX, rod.handY);
  ctx.stroke();
  ctx.strokeStyle = "#2e2013";
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(rod.handX, rod.handY);
  ctx.quadraticCurveTo(midX, midY, rod.x, rod.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = "#c9d2dc";
  ctx.beginPath();
  ctx.arc(rod.handX + 4, rod.handY + 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d6570";
  ctx.beginPath();
  ctx.arc(rod.handX + 4, rod.handY + 12, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Line to bobber / hooked fish.
  let target = null;
  if (state.mode === "cast" || state.mode === "wait" || state.mode === "bite") {
    target = { x: state.bobber.x, y: state.bobber.y };
  } else if (state.mode === "fight" && state.fightFish) {
    target = { x: state.fightFish.x - state.fightFish.len * 0.44, y: state.fightFish.y - 6 };
  }
  if (!target) return;
  const tension = state.mode === "fight" ? state.tension / 100 : 0.25;
  const sag = (1 - tension) * 46;
  const vib = tension > 0.72 ? Math.sin(t * 46) * 2.2 : 0;
  ctx.strokeStyle = tension > 0.8 ? "rgba(255,120,90,0.95)" : "rgba(240,248,255,0.9)";
  ctx.lineWidth = tension > 0.6 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(rod.x, rod.y);
  ctx.quadraticCurveTo((rod.x + target.x) / 2, (rod.y + target.y) / 2 + sag + vib, target.x, target.y);
  ctx.stroke();
}

function drawBobberAndShadows(ctx, state, t) {
  // Fish shadows cruising under the surface, gathering near the bobber.
  state.shadows.forEach(function (sh) {
    TL.drawFish(ctx, sh.species, sh.x, sh.y, sh.len, sh.dir, t + sh.seed, { silhouette: true, alpha: 0.8 });
  });
  if (state.mode !== "cast" && state.mode !== "wait" && state.mode !== "bite") return;
  const b = state.bobber;
  // Depth ring where the cast landed.
  if (state.mode === "wait" || state.mode === "bite") {
    const ringR = 30 + Math.sin(t * 3) * 5;
    ctx.strokeStyle = state.castQuality > 0.6 ? "rgba(120,255,170,0.8)" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(b.x, TL.WATER_Y + 12, ringR, ringR * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (state.castQuality > 0.6 && state.mode === "wait") {
      ctx.fillStyle = "rgba(120,255,170,0.95)";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DEEP RING +ODDS", b.x, TL.WATER_Y + 52);
    }
  }
  // Bobber body, dipping on nibbles and plunging on the real bite.
  const dip = state.mode === "bite" ? 15 : (state.nibbleDip || 0);
  const by = b.y + Math.sin(t * 3.2) * 2.4 + dip;
  ctx.fillStyle = "#e8e2d0";
  ctx.beginPath();
  ctx.arc(b.x, by, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d83a34";
  ctx.beginPath();
  ctx.arc(b.x, by, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,20,30,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(b.x, by, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#3a2c1c";
  ctx.beginPath();
  ctx.moveTo(b.x, by - 9);
  ctx.lineTo(b.x, by - 20);
  ctx.stroke();
  if (state.mode === "bite") {
    const remain = TL.clamp(state.biteRemain / state.biteWindow, 0, 1);
    ctx.strokeStyle = "#ffd23e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(b.x, TL.WATER_Y + 12, 26 + remain * 74, (26 + remain * 74) * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    // BITE marker.
    const pulse = 1 + Math.sin(t * 14) * 0.08;
    ctx.save();
    ctx.translate(b.x, by - 74);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#d83a34";
    TL.roundRect(ctx, -62, -24, 124, 42, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, 18);
    ctx.lineTo(10, 18);
    ctx.lineTo(0, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BITE!", 0, 7);
    ctx.restore();
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(10,16,30,0.85)";
    ctx.strokeText("STRIKE — press SPACE now!", b.x, by - 118);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("STRIKE — press SPACE now!", b.x, by - 118);
  } else if (state.mode === "wait" && state.nibbleDip > 2) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("nibble… wait for the plunge", b.x, by - 44);
  }
}

function drawParticlesAndRain(ctx, state, t) {
  state.particles.forEach(function (p) {
    ctx.globalAlpha = TL.clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  if (state.weather === "drizzle") {
    ctx.strokeStyle = "rgba(190,220,245,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const rng = TL.mulberry32(77);
    for (let i = 0; i < 90; i++) {
      const rx = (rng() * 940 + t * 130) % 900 - 10;
      const ry = (rng() * 760 + t * 520) % 730;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 15);
    }
    ctx.stroke();
    // Rain rings on the water.
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    for (let i = 0; i < 12; i++) {
      const rx = (i * 173 + Math.floor(t * 2) * 61) % TL.SCENE_W;
      const ry = TL.WATER_Y + 20 + ((i * 97) % 200);
      const rr = 4 + ((t * 26 + i * 7) % 14);
      ctx.beginPath();
      ctx.ellipse(rx, ry, rr, rr * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawSceneChip(ctx, state) {
  const spot = TL.SPOTS[state.spot];
  const phase = TL.PHASES[TL.phaseOf(state.dayT)];
  ctx.fillStyle = "rgba(10,16,30,0.66)";
  TL.roundRect(ctx, 16, 14, 392, 54, 10);
  ctx.fill();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillText(spot.name.toUpperCase() + "  ·  " + phase.name + " " + phase.clock, 30, 39);
  ctx.fillStyle = "#bcd2e8";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(spot.tag + (state.weather === "drizzle" ? "  ·  drizzle +Epic odds" : "  ·  clear"), 30, 59);
  // Tide Favor pips: released fish the tide is still remembering.
  if (state.tideFavor > 0) {
    ctx.fillStyle = "rgba(10,16,30,0.66)";
    TL.roundRect(ctx, 16, 76, 236, 30, 10);
    ctx.fill();
    ctx.fillStyle = "#6ee7d8";
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillText("TIDE FAVOR ×" + state.tideFavor + "  " +
      "●".repeat(state.tideFavor) + "○".repeat(5 - state.tideFavor), 30, 96);
  }
}

function drawPowerMeter(ctx, state) {
  if (state.mode !== "power") return;
  const x = 230;
  const y = 636;
  const w = 420;
  ctx.fillStyle = "rgba(10,16,30,0.78)";
  TL.roundRect(ctx, x - 18, y - 44, w + 36, 86, 12);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CAST POWER — SPACE to lock the deep ring", x + w / 2, y - 18);
  ctx.fillStyle = "#26344a";
  TL.roundRect(ctx, x, y, w, 22, 8);
  ctx.fill();
  const sweet = TL.sweetZone(state);
  ctx.fillStyle = "rgba(87,196,106,0.85)";
  ctx.fillRect(x + sweet[0] * w, y, (sweet[1] - sweet[0]) * w, 22);
  ctx.fillStyle = "#ffd23e";
  ctx.fillRect(x + state.power * w - 4, y - 5, 8, 32);
  ctx.fillStyle = "#bcd2e8";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("short cast = shallow commons        deep ring = rare water", x + w / 2, y + 40);
}

function drawFightMeters(ctx, state, t) {
  if (state.mode !== "fight" || !state.current) return;
  const rarity = TL.RARITIES[state.current.species.tier];
  // Species badge top-center: what is on the line.
  ctx.fillStyle = "rgba(10,16,30,0.78)";
  TL.roundRect(ctx, 252, 78, 376, 58, 12);
  ctx.fill();
  ctx.fillStyle = rarity.color;
  TL.roundRect(ctx, 252, 78, 376, 10, 5);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 23px system-ui, sans-serif";
  const stars = "★".repeat(rarity.stars);
  ctx.fillText(rarity.name.toUpperCase() + " " + stars + "  " + state.current.species.name, 440, 116);
  // Surge warning.
  if (state.surgeState === "telegraph" || state.surgeState === "surge") {
    const flash = Math.sin(t * 16) > -0.2;
    ctx.fillStyle = flash ? "#d83a34" : "#8c1f1a";
    TL.roundRect(ctx, 272, 146, 336, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText(state.surgeState === "telegraph" ? "SURGE INCOMING — RELEASE!" : "SURGE! GIVE LINE!", 440, 173);
  }
  // Tension + distance meters, big and readable.
  const x = 190;
  const w = 500;
  ctx.fillStyle = "rgba(10,16,30,0.82)";
  TL.roundRect(ctx, x - 18, 596, w + 36, 108, 14);
  ctx.fill();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 16px system-ui, sans-serif";
  ctx.fillText("LINE TENSION", x, 622);
  ctx.textAlign = "right";
  ctx.fillStyle = state.tension > 80 ? "#ff7a5c" : "#bcd2e8";
  ctx.fillText(Math.round(state.tension) + "%" + (state.tension > 80 ? "  SNAP RISK!" : ""), x + w, 622);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#57c46a");
  grad.addColorStop(0.55, "#ffd23e");
  grad.addColorStop(0.82, "#f2762e");
  grad.addColorStop(1, "#d83a34");
  ctx.fillStyle = "#26344a";
  TL.roundRect(ctx, x, 630, w, 20, 8);
  ctx.fill();
  ctx.save();
  TL.roundRect(ctx, x, 630, w, 20, 8);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, 630, (state.tension / 100) * w, 20);
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + (state.tension / 100) * w - 3, 626, 6, 28);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("FISH TO PIER", x, 674);
  ctx.fillStyle = "#26344a";
  TL.roundRect(ctx, x + 118, 662, w - 118, 14, 7);
  ctx.fill();
  ctx.fillStyle = rarity.color;
  TL.roundRect(ctx, x + 118, 662, (1 - state.distance / 100) * (w - 118), 14, 7);
  ctx.fill();
  ctx.fillStyle = "#bcd2e8";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(state.holding ? "REELING…" : "hold SPACE to reel · release on surge", x, 694);
}

function drawLandedBanner(ctx, state, t) {
  if (state.mode !== "landed" || !state.lastCatch) return;
  const c = state.lastCatch;
  const rarity = TL.RARITIES[c.species.tier];
  ctx.fillStyle = "rgba(8,12,26,0.42)";
  ctx.fillRect(0, 0, TL.SCENE_W, 720);
  const bobY = Math.sin(t * 2.4) * 6;
  const len = Math.min(384, 236 + c.species.tier * 30);
  TL.drawFish(ctx, c.species, 440, 268 + bobY, len, 1, t, { halo: true, rotate: Math.sin(t * 2) * 0.04 });
  // Sparkles for Epic and up.
  if (c.species.tier >= 3) {
    ctx.fillStyle = rarity.color;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + t * 0.8;
      const r = len * (0.55 + 0.12 * Math.sin(t * 3 + i));
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 + i * 2);
      ctx.beginPath();
      ctx.arc(440 + Math.cos(a) * r, 268 + bobY + Math.sin(a) * r * 0.55, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "rgba(10,16,30,0.92)";
  TL.roundRect(ctx, 190, 392, 500, 196, 16);
  ctx.fill();
  ctx.fillStyle = rarity.color;
  TL.roundRect(ctx, 190, 392, 500, 14, 7);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = rarity.color;
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText(rarity.name.toUpperCase() + "  " + "★".repeat(rarity.stars), 440, 448);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 42px system-ui, sans-serif";
  ctx.fillText(c.species.name, 440, 494);
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillStyle = "#ffd678";
  ctx.fillText(c.kg.toFixed(1) + " kg   ·   worth +" + c.value + " coins", 440, 532);
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillStyle = c.isNew ? "#7dffb0" : "#bcd2e8";
  ctx.fillText(c.isNew ? "NEW SPECIES — collection " + state.collection.size + "/34" : "Collection " + state.collection.size + "/34", 440, 558);
  // The hook decision, spelled out on the banner itself.
  const gain = c.species.tier >= 3 ? 2 : 1;
  const nextFavor = Math.min(5, state.tideFavor + gain);
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillStyle = "#ffd678";
  ctx.fillText("SPACE  KEEP +" + c.value + "c", 330, 620);
  ctx.fillStyle = "#6ee7d8";
  ctx.fillText("R  RELEASE → favor ×" + nextFavor, 562, 620);
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = "#8fa8c4";
  ctx.fillText("released fish bend every later cast today toward legend", 440, 642);
}

function drawToast(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = "900 20px system-ui, sans-serif";
  const w = ctx.measureText(state.message).width + 44;
  ctx.fillStyle = "rgba(10,16,30,0.85)";
  TL.roundRect(ctx, 440 - w / 2, 196, w, 42, 10);
  ctx.fill();
  ctx.fillStyle = state.messageColor || "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(state.message, 440, 224);
}

TL.drawShopCard = function (ctx, state, x, y, w) {
  ctx.fillStyle = "rgba(10,16,30,0.94)";
  TL.roundRect(ctx, x, y, w, 356, 16);
  ctx.fill();
  ctx.strokeStyle = "#ffd678";
  ctx.lineWidth = 2;
  TL.roundRect(ctx, x, y, w, 356, 16);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd678";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("TACKLE SHOP", x + 22, y + 38);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText(state.coins + " coins", x + w - 22, y + 38);
  TL.UPGRADES.forEach(function (up, i) {
    const ry = y + 58 + i * 88;
    const lvl = state.upgrades[up.key];
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    TL.roundRect(ctx, x + 16, ry, w - 32, 78, 10);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(up.name, x + 30, ry + 28);
    // Level pips.
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? "#ffd23e" : "#3a4a63";
      ctx.beginPath();
      ctx.arc(x + 34 + p * 20, ry + 52, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#bcd2e8";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText(up.effect, x + 104, ry + 57);
    const price = lvl >= 3 ? null : up.prices[lvl];
    const bx = x + w - 128;
    const by = ry + 16;
    ctx.fillStyle = price === null ? "#3a4a63" : (state.coins >= price ? "#2c7a3e" : "#5c3a3a");
    TL.roundRect(ctx, bx, by, 96, 46, 9);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(price === null ? "MAXED" : "BUY " + price, bx + 48, by + 29);
    if (price !== null) TL.buttons.push({ x: bx, y: by, w: 96, h: 46, action: "buy:" + up.key });
  });
  ctx.fillStyle = "#8fa8c4";
  ctx.font = "14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("S / click SHOP to close", x + w / 2, y + 340);
};

TL.drawDayLedger = function (ctx, state, x, y, w) {
  const s = state.daySummary;
  if (!s) return;
  ctx.fillStyle = "rgba(10,16,30,0.94)";
  TL.roundRect(ctx, x, y, w, 356, 16);
  ctx.fill();
  ctx.strokeStyle = "#7ec3e8";
  ctx.lineWidth = 2;
  TL.roundRect(ctx, x, y, w, 356, 16);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#7ec3e8";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("DAY " + s.day + " LEDGER", x + 22, y + 38);
  const rows = [
    ["Fish landed", s.catches + ""],
    ["Coins earned", s.earned + ""],
    ["Contracts done", s.contractsDone + "/3"],
    ["New species", s.newSpecies + ""],
    ["Released · favor peak", (s.released || 0) + " · ×" + (s.favorPeak || 0)],
    ["Best catch", s.best],
    ["You vs Marla", s.earned + " — " + s.rival],
  ];
  ctx.font = "bold 18px system-ui, sans-serif";
  rows.forEach(function (row, i) {
    const ry = y + 72 + i * 30;
    ctx.textAlign = "left";
    ctx.fillStyle = "#bcd2e8";
    ctx.fillText(row[0], x + 24, ry);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(row[1], x + w - 24, ry);
  });
  ctx.textAlign = "center";
  ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillStyle = s.won ? "#7dffb0" : "#ff9a7a";
  ctx.fillText(s.won ? "YOU BEAT MARLA  +" + TL.RIVAL_BONUS + " bonus" : "Marla takes the day", x + w / 2, y + 292);
  ctx.fillStyle = "#2c7a3e";
  TL.roundRect(ctx, x + w / 2 - 110, y + 306, 220, 40, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText("START DAY " + (s.day + 1), x + w / 2, y + 332);
  TL.buttons.push({ x: x + w / 2 - 110, y: y + 306, w: 220, h: 40, action: "nextday" });
};

TL.drawScene = function (ctx, state, t) {
  drawSky(ctx, state, t);
  drawWater(ctx, state, t);
  drawBobberAndShadows(ctx, state, t);
  // Hooked fish thrashing at the surface, line taut to its mouth.
  if (state.mode === "fight" && state.current && state.fightFish) {
    const f = state.fightFish;
    TL.drawFish(ctx, state.current.species, f.x, f.y, f.len, -1, t * 1.7, { halo: state.current.species.tier >= 3 });
  }
  drawPierAndAnglers(ctx, state, t);
  drawRodAndLine(ctx, state, t);
  drawParticlesAndRain(ctx, state, t);
  drawSceneChip(ctx, state);
  drawPowerMeter(ctx, state);
  drawFightMeters(ctx, state, t);
  drawToast(ctx, state);
  drawLandedBanner(ctx, state, t);
  if (state.shopOpen && state.mode === "dayend") {
    ctx.fillStyle = "rgba(8,12,26,0.45)";
    ctx.fillRect(0, 0, TL.SCENE_W, 720);
    TL.drawShopCard(ctx, state, 24, 176, 408);
    TL.drawDayLedger(ctx, state, 448, 176, 408);
  } else if (state.shopOpen) {
    ctx.fillStyle = "rgba(8,12,26,0.45)";
    ctx.fillRect(0, 0, TL.SCENE_W, 720);
    TL.drawShopCard(ctx, state, 220, 176, 440);
  } else if (state.mode === "dayend") {
    ctx.fillStyle = "rgba(8,12,26,0.45)";
    ctx.fillRect(0, 0, TL.SCENE_W, 720);
    TL.drawDayLedger(ctx, state, 220, 176, 440);
  }
};
