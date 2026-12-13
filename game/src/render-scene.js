// render-scene.js — sky that runs dawn to dusk, layered water, the pier,
// the fisher, the rod and line, bobber, aim arc, tension meter, banners.
// Everything is drawn in canvas; the scene carries the mood of the day.

import { drawFish, fishLengthForWeight, drawRarityBadge } from "./render-fish.js";
import { rarityColor } from "./species-catalog.js";
import { spotById, weatherById, dayPhaseName } from "./spots-and-weather.js";
import { SCENE_W, WATER_Y, PIER_Y, ROD_TIP, castTargetForPower, depthZoneForPower, depthZoneLabel } from "./cast-and-bite.js";
import { greenZone, snapThreshold, fightFishPosition } from "./tension-fight.js";

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return "rgb(" + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",") + ")";
}

// Sky keyframes across the day: [hour, top, horizon, sunColor]
const SKY_KEYS = [
  [6, "#7d9fd6", "#ffd9a3", "#ffdf8a"],
  [8, "#5aa7e0", "#cfeef7", "#fff3b0"],
  [12, "#3f96dd", "#d8f3fb", "#fff8cc"],
  [15, "#4a90cf", "#f2e3bb", "#ffe9a3"],
  [17.5, "#5d7fc0", "#ffb37a", "#ffb35c"],
  [19, "#3c4a7d", "#ff8f66", "#ff9a5c"],
];

export function skyAtHour(hour) {
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    const [h1, t1, b1, s1] = SKY_KEYS[i];
    const [h2, t2, b2, s2] = SKY_KEYS[i + 1];
    if (hour >= h1 && hour <= h2) {
      const t = (hour - h1) / (h2 - h1);
      return { top: mixColor(t1, t2, t), horizon: mixColor(b1, b2, t), sun: mixColor(s1, s2, t) };
    }
  }
  const last = SKY_KEYS[SKY_KEYS.length - 1];
  return { top: last[1], horizon: last[2], sun: last[3] };
}

function drawSkyAndHills(ctx, state) {
  const hour = state.clockMin / 60;
  const sky = skyAtHour(hour);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y + 2);

  // sun arcs across; at dusk it kisses the water
  const dayT = Math.max(0, Math.min(1, (hour - 6) / 13));
  const sunX = 120 + dayT * 620;
  const sunY = 262 - Math.sin(dayT * Math.PI) * 185;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 95);
  glow.addColorStop(0, sky.sun);
  glow.addColorStop(0.35, "rgba(255,230,160,0.55)");
  glow.addColorStop(1, "rgba(255,230,160,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sunX, sunY, 95, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();

  // drifting clouds
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 213 + state.timeMs / (90 + i * 22)) % (SCENE_W + 220)) - 110;
    const cy = 52 + i * 34;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 5, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36 * s, cy + 6, 34 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // birds
  ctx.strokeStyle = "rgba(30,55,80,0.65)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 260 + state.timeMs / 46) % (SCENE_W + 80)) - 40;
    const by = 84 + i * 26 + Math.sin(state.timeMs / 500 + i) * 5;
    const flap = Math.sin(state.timeMs / 160 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }

  // far hills + lighthouse silhouette
  ctx.fillStyle = "rgba(52,96,110,0.55)";
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(150, 238, 330, 292);
  ctx.quadraticCurveTo(520, 226, 700, 288);
  ctx.quadraticCurveTo(800, 262, SCENE_W, 292);
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(36,72,88,0.8)";
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(210, 272, 430, 306);
  ctx.quadraticCurveTo(640, 268, SCENE_W, 308);
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath(); ctx.fill();

  // lighthouse on the right headland, lamp lit toward dusk
  const lx = 778, ly = 300;
  ctx.fillStyle = "#f4efe4";
  ctx.beginPath();
  ctx.moveTo(lx - 11, ly); ctx.lineTo(lx - 7, ly - 62); ctx.lineTo(lx + 7, ly - 62); ctx.lineTo(lx + 11, ly);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d8574a";
  ctx.fillRect(lx - 9.4, ly - 44, 18.8, 12);
  ctx.fillRect(lx - 8.2, ly - 20, 16.4, 11);
  ctx.fillStyle = "#31465c";
  ctx.fillRect(lx - 9, ly - 74, 18, 12);
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 74); ctx.lineTo(lx, ly - 88); ctx.lineTo(lx + 12, ly - 74);
  ctx.closePath(); ctx.fill();
  if (hour > 16.4) {
    const beam = ctx.createRadialGradient(lx, ly - 68, 2, lx, ly - 68, 70);
    beam.addColorStop(0, "rgba(255,240,170,0.95)");
    beam.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.arc(lx, ly - 68, 70, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = hour > 16.4 ? "#ffe98a" : "#bcd6e4";
  ctx.fillRect(lx - 4, ly - 72, 8, 8);
}

function drawWater(ctx, state) {
  const spot = spotById(state.spotId);
  const weather = weatherById(state.weatherId);
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);

  // sun glitter path
  const hour = state.clockMin / 60;
  const dayT = Math.max(0, Math.min(1, (hour - 6) / 13));
  const sunX = 120 + dayT * 620;
  ctx.fillStyle = "rgba(255,236,170,0.20)";
  for (let i = 0; i < 26; i++) {
    const gy = WATER_Y + 14 + i * 15;
    const spread = 26 + i * 7;
    const gx = sunX + Math.sin(i * 12.9898 + Math.floor(state.timeMs / 420)) * spread;
    ctx.fillRect(gx - 14 - i, gy, 28 + i * 2, 3);
  }

  // layered wave strokes
  for (let row = 0; row < 9; row++) {
    const wy = WATER_Y + 26 + row * 44;
    ctx.strokeStyle = "rgba(255,255,255," + (0.20 - row * 0.012) + ")";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 16) {
      const y = wy + Math.sin(x / 58 + state.timeMs / 620 + row * 1.7) * weather.waveAmp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // depth-zone bands while aiming, so cast choice is visible
  if (state.phase === "aim" || state.phase === "charge") {
    const zones = [
      { power: 0.18, label: "NEAR" }, { power: 0.54, label: "MID" }, { power: 0.86, label: "FAR · DEEP" },
    ];
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const zone of zones) {
      const p = castTargetForPower(zone.power);
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 78, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillText(zone.label, p.x, p.y + 34);
    }
  }
}

function drawSpotDecor(ctx, state) {
  const decor = spotById(state.spotId).decor;
  const t = state.timeMs;
  if (decor === "reeds") {
    for (let i = 0; i < 26; i++) {
      const rx = 356 + i * 19 + Math.sin(i * 7.3) * 6;
      const baseY = 668 + Math.sin(i * 3.1) * 22;
      const sway = Math.sin(t / 800 + i) * 6;
      ctx.strokeStyle = i % 3 ? "#2e7d52" : "#46a068";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx, baseY);
      ctx.quadraticCurveTo(rx + sway * 0.4, baseY - 62, rx + sway, baseY - 118 - (i % 4) * 14);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = "#7a5230";
        ctx.fillRect(rx + sway - 4, baseY - 132 - (i % 4) * 14, 8, 26);
      }
    }
  } else if (decor === "rocks") {
    ctx.fillStyle = "#7d8b94";
    const rocks = [[430, 652, 66, 30], [612, 690, 92, 38], [760, 636, 54, 24], [520, 560, 40, 18]];
    for (const [rx, ry, rw, rh] of rocks) {
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw / 2, rh / 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(rx - rw * 0.14, ry - rh * 0.3, rw * 0.2, rh * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7d8b94";
    }
  } else if (decor === "buoy") {
    const bx = 742, by = 402 + Math.sin(t / 700) * 5;
    ctx.fillStyle = "#d8574a";
    ctx.beginPath();
    ctx.moveTo(bx - 17, by + 16); ctx.lineTo(bx, by - 26); ctx.lineTo(bx + 17, by + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx - 11, by - 4, 22, 8);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bx, by + 20, 34, 7, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (decor === "lanterns") {
    for (let i = 0; i < 4; i++) {
      const lx = 420 + i * 118;
      const ly = 352 + Math.sin(t / 900 + i * 2) * 4;
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 52);
      glow.addColorStop(0, "rgba(255,214,120,0.9)");
      glow.addColorStop(1, "rgba(255,180,80,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, ly, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffca6a";
      ctx.beginPath(); ctx.ellipse(lx, ly, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#a86a28";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(lx, ly, 13, 16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,190,90,0.35)";
      ctx.fillRect(lx - 8, ly + 22, 16, 42);
    }
  }
}

function drawPierAndFisher(ctx, state) {
  // pier deck + posts
  ctx.fillStyle = "#8a5a36";
  ctx.fillRect(0, PIER_Y, 318, 16);
  ctx.fillStyle = "#a06a3e";
  for (let x = 4; x < 318; x += 42) ctx.fillRect(x, PIER_Y + 2, 36, 5);
  ctx.fillStyle = "#6e4525";
  for (const px of [26, 128, 232, 300]) ctx.fillRect(px, PIER_Y + 14, 15, 150);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, PIER_Y + 16, 318, 10);

  // tackle box + bucket on the pier
  ctx.fillStyle = "#c2453a";
  ctx.fillRect(52, PIER_Y - 30, 58, 30);
  ctx.fillStyle = "#9c332a";
  ctx.fillRect(52, PIER_Y - 30, 58, 8);
  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(74, PIER_Y - 38, 14, 9);
  ctx.fillStyle = "#3f7fae";
  ctx.beginPath();
  ctx.moveTo(128, PIER_Y - 34); ctx.lineTo(164, PIER_Y - 34);
  ctx.lineTo(159, PIER_Y); ctx.lineTo(133, PIER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#bfe6f5";
  ctx.beginPath(); ctx.ellipse(146, PIER_Y - 34, 18, 5, 0, 0, Math.PI * 2); ctx.fill();

  // fisher: boots, legs, coat, scarf, hat, arms to the rod grip
  const fx = 212, feetY = PIER_Y;
  const lean = state.phase === "fight" ? 7 : state.phase === "charge" ? -4 : 0;
  ctx.strokeStyle = "#31465c";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(fx - 4, feetY - 58); ctx.lineTo(fx - 14, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 8, feetY - 58); ctx.lineTo(fx + 22, feetY - 4); ctx.stroke();
  ctx.fillStyle = "#26313d";
  ctx.fillRect(fx - 26, feetY - 8, 24, 8);
  ctx.fillRect(fx + 12, feetY - 8, 24, 8);
  // coat
  ctx.fillStyle = "#e0a83c";
  ctx.beginPath();
  ctx.moveTo(fx - 20, feetY - 52);
  ctx.quadraticCurveTo(fx - 24 + lean, feetY - 108, fx - 6 + lean, feetY - 122);
  ctx.lineTo(fx + 20 + lean, feetY - 122);
  ctx.quadraticCurveTo(fx + 30 + lean, feetY - 88, fx + 24, feetY - 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c78f2a";
  ctx.fillRect(fx + 2 + lean * 0.6, feetY - 120, 5, 66);
  // head + hat + scarf
  ctx.fillStyle = "#f0bd93";
  ctx.beginPath(); ctx.arc(fx + 7 + lean, feetY - 138, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b8452f";
  ctx.beginPath(); ctx.ellipse(fx + 7 + lean, feetY - 150, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 7 + lean, feetY - 152, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3f7fae";
  ctx.fillRect(fx - 8 + lean, feetY - 126, 32, 10);
  ctx.fillRect(fx - 14 + lean, feetY - 118, 9, 26);
  // arms to grip
  const grip = { x: fx + 52 + lean, y: feetY - 96 };
  ctx.strokeStyle = "#e0a83c";
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(fx + 16 + lean, feetY - 112); ctx.lineTo(grip.x - 8, grip.y + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 12 + lean, feetY - 100); ctx.lineTo(grip.x + 14, grip.y - 8); ctx.stroke();
  ctx.fillStyle = "#f0bd93";
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 3, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x + 15, grip.y - 9, 7, 0, Math.PI * 2); ctx.fill();
  return grip;
}

function rodTipForState(state, grip) {
  let bend = 0;
  if (state.phase === "fight" && state.fight) bend = state.fight.tension / 112;
  else if (state.phase === "bite") bend = 0.45;
  else if (state.phase === "charge") bend = -0.35 - state.chargePower * 0.3;
  return {
    x: ROD_TIP.x + bend * 26,
    y: ROD_TIP.y + bend * 58,
    bend,
    grip,
  };
}

function drawRodAndLine(ctx, state, grip) {
  const tip = rodTipForState(state, grip);
  // rod: two segments with a bend curve, guides as dots
  ctx.strokeStyle = "#5a3d24";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 16);
  ctx.quadraticCurveTo(
    grip.x + 44, grip.y - 34 - tip.bend * 10,
    tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#8a5a36";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(grip.x + 6, grip.y - 6);
  ctx.quadraticCurveTo(grip.x + 52, grip.y - 40 - tip.bend * 12, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#31465c";
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c9d8e2";
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 12, 5, 0, Math.PI * 2); ctx.fill();

  // line endpoint: bobber, cast lure, or hooked fish mouth
  let end = null;
  if (state.phase === "cast" && state.castAnim) end = state.castAnim.pos;
  else if (state.phase === "fight" && state.fight) {
    const pos = fightFishPosition(state);
    const len = fishLengthForWeight(state.fight.species, state.fight.weightKg);
    end = { x: pos.x + len * 0.42, y: pos.y - 4 };
  } else if (["wait", "bite"].includes(state.phase)) {
    end = { x: state.bobber.x, y: state.bobber.y - state.bobberDip * 13 };
  } else if (state.phase === "landed" && state.landed) {
    const len = fishLengthForWeight(state.landed.species, state.landed.weightKg);
    end = { x: 336 + len * 0.42, y: PIER_Y - 38 };
  }
  if (!end) return tip;

  const taut = state.phase === "fight";
  const vib = taut && state.fight.surgePhase === "surge"
    ? Math.sin(state.timeMs / 28) * 3.2 : 0;
  ctx.strokeStyle = taut ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.75)";
  ctx.lineWidth = taut ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = taut ? 4 : 42;
  ctx.quadraticCurveTo(
    (tip.x + end.x) / 2 + vib,
    (tip.y + end.y) / 2 + sag,
    end.x, end.y);
  ctx.stroke();
  return tip;
}

function drawBobberAndRipples(ctx, state) {
  for (const ripple of state.ripples) {
    ctx.strokeStyle = "rgba(255,255,255," + Math.max(0, 0.65 - ripple.age * 0.55) + ")";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 12 + ripple.age * 56, 4 + ripple.age * 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!["wait", "bite", "cast"].includes(state.phase)) return;
  const pos = state.phase === "cast" && state.castAnim ? state.castAnim.pos : state.bobber;
  const dip = state.phase === "cast" ? 0 : state.bobberDip * 13;
  const bob = Math.sin(state.timeMs / 480) * 2.4;
  if (state.phase !== "cast") {
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 3, 20 + Math.sin(state.timeMs / 400) * 4, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(pos.x, pos.y + bob + dip, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#e0453a";
  ctx.beginPath(); ctx.arc(pos.x, pos.y + bob + dip, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#31465c";
  ctx.fillRect(pos.x - 1.6, pos.y + bob + dip - 17, 3.2, 9);
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(pos.x, pos.y + bob + dip - 18, 3.6, 0, Math.PI * 2); ctx.fill();

  if (state.phase === "bite") {
    // the bite reads in the frame: splash ring + big marker + shrinking window
    const pulse = 1 + Math.sin(state.timeMs / 90) * 0.12;
    ctx.fillStyle = "#ffd94d";
    ctx.strokeStyle = "#8a5a00";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(pos.x, pos.y - 58, 21 * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5c3d00";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", pos.x, pos.y - 47);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    const frac = Math.max(0, state.biteTimer / (state.pending ? state.pending.biteWindow : 1));
    ctx.arc(pos.x, pos.y - 58, 28, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
  }
}

function drawAimAndPower(ctx, state) {
  if (state.phase !== "aim" && state.phase !== "charge") return;
  const power = state.phase === "charge" ? state.chargePower : state.aimPower;
  const target = castTargetForPower(power);
  // dotted arc preview
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 1; i <= 14; i++) {
    const t = i / 15;
    const x = lerp(ROD_TIP.x, target.x, t);
    const y = lerp(ROD_TIP.y, target.y, t) - Math.sin(t * Math.PI) * (70 + power * 90);
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(target.x, target.y, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(depthZoneLabel(depthZoneForPower(power)), target.x, target.y - 18);

  // power meter, bottom-left of the scene
  const mx = 26, my = 612, mw = 300, mh = 24;
  ctx.fillStyle = "rgba(8,32,48,0.72)";
  roundRect(ctx, mx - 10, my - 34, mw + 20, mh + 52, 12); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(state.phase === "charge" ? "CAST POWER — release!" : "Hold SPACE / mouse to charge cast", mx, my - 12);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  roundRect(ctx, mx, my, mw, mh, 8); ctx.fill();
  const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, "#7fd08a"); grad.addColorStop(0.55, "#ffd94d"); grad.addColorStop(1, "#e0453a");
  ctx.fillStyle = grad;
  if (power > 0.01) { roundRect(ctx, mx, my, mw * power, mh, 8); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "700 13px system-ui, sans-serif";
  for (const [p, label] of [[0.18, "NEAR"], [0.54, "MID"], [0.86, "FAR"]]) {
    ctx.textAlign = "center";
    ctx.fillText(label, mx + mw * p, my + mh + 16);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTensionMeter(ctx, state) {
  if (state.phase !== "fight" || !state.fight) return;
  const fight = state.fight;
  const mx = 180, my = 656, mw = 500, mh = 28;
  ctx.fillStyle = "rgba(8,32,48,0.78)";
  roundRect(ctx, mx - 14, my - 46, mw + 28, mh + 74, 14); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.textAlign = "left";
  const warn = fight.surgePhase === "warn";
  const surging = fight.surgePhase === "surge";
  ctx.fillText(
    surging ? "SURGE! Ease off the reel!" :
    warn ? "It flashes — surge coming, get ready to ease off" :
    state.reeling ? "Reeling… watch the green" : "Giving line… tension falling",
    mx, my - 22);
  // track with zones
  const zone = greenZone(state);
  const snap = snapThreshold(state);
  const xFor = (v) => mx + (Math.min(112, v) / 112) * mw;
  ctx.fillStyle = "#5b7d94";
  roundRect(ctx, mx, my, mw, mh, 9); ctx.fill();
  ctx.fillStyle = "#57c96b";
  ctx.fillRect(xFor(zone.low), my, xFor(zone.high) - xFor(zone.low), mh);
  ctx.fillStyle = "#e8b64c";
  ctx.fillRect(xFor(zone.high), my, xFor(snap) - xFor(zone.high), mh);
  ctx.fillStyle = "#e0453a";
  ctx.fillRect(xFor(snap), my, xFor(112) - xFor(snap), mh);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SLACK", xFor(zone.low / 2), my + 20);
  ctx.fillText("GREEN — reel here", xFor((zone.low + zone.high) / 2), my + 20);
  ctx.fillText("SNAP!", xFor((snap + 112) / 2), my + 20);
  // needle
  const nx = xFor(fight.tension);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#10222e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, my - 3); ctx.lineTo(nx - 8, my - 15); ctx.lineTo(nx + 8, my - 15);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, my - 6, 5, mh + 12);
  // distance + stamina readouts
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Distance " + Math.max(0, Math.round(fight.distance)) + " m", mx, my + mh + 22);
  ctx.textAlign = "right";
  const stamFrac = fight.stamina / fight.maxStamina;
  ctx.fillText("Fish stamina " + Math.round(stamFrac * 100) + "%", mx + mw, my + mh + 22);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(mx + mw * 0.36, my + mh + 12, mw * 0.28, 9);
  ctx.fillStyle = "#ffd94d";
  ctx.fillRect(mx + mw * 0.36, my + mh + 12, mw * 0.28 * stamFrac, 9);
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (state.weatherId === "drizzle") {
    ctx.strokeStyle = "rgba(210,235,250,0.55)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const rx = (i * 97 + state.timeMs / 3.2) % SCENE_W;
      const ry = (i * 61 + state.timeMs / 1.9) % 720;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 15);
    }
    ctx.stroke();
  }
}

// Hooked-fish identity card: name, rarity badge, weight and worth stay
// on screen for the whole fight so you know exactly what is at stake.
function drawFightHeader(ctx, state) {
  if (state.phase !== "fight" || !state.fight) return;
  const fight = state.fight;
  const rarity = fight.species.rarity;
  ctx.fillStyle = "rgba(8,32,48,0.78)";
  roundRect(ctx, 18, 84, 356, 72, 14); ctx.fill();
  ctx.strokeStyle = rarityColor(rarity);
  ctx.lineWidth = rarity >= 3 ? 3.4 : 2.2;
  if (rarity >= 3) { ctx.shadowColor = rarityColor(rarity); ctx.shadowBlur = 16; }
  roundRect(ctx, 18, 84, 356, 72, 14); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(fight.species.name, 36, 116);
  drawRarityBadge(ctx, 36, 138, rarity, 14, "left");
  ctx.fillStyle = "#d7ecf7";
  ctx.font = "800 15.5px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(fight.weightKg.toFixed(1) + " kg · " + fight.value + " coins", 358, 143);
}

function drawBannerAndPrompt(ctx, state) {
  if (state.banner && state.banner.t > 0) {
    const b = state.banner;
    const big = b.rarity !== undefined && b.rarity >= 3;
    const age = b.total !== undefined ? b.total - b.t : 1;
    const scale = age < 0.22 ? 1 + (0.22 - age) * (big ? 0.55 : 0.4) : 1;
    ctx.save();
    ctx.translate(SCENE_W / 2, big ? 138 : 128);
    ctx.scale(scale, scale);
    ctx.font = "900 " + (big ? 40 : 34) + "px system-ui, sans-serif";
    const titleW = ctx.measureText(b.title).width;
    ctx.font = "800 21px system-ui, sans-serif";
    const subW = ctx.measureText(b.sub).width;
    const cardW = Math.min(830, Math.max(560, Math.max(titleW, subW) + 72));
    const cardH = big ? 138 : 104;
    if (big) { ctx.shadowColor = b.color || "#ffd94d"; ctx.shadowBlur = 30; }
    ctx.fillStyle = "rgba(8,32,48,0.86)";
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 18); ctx.fill();
    ctx.strokeStyle = b.color || "#ffd94d";
    ctx.lineWidth = big ? 4.4 : 3.4;
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 18); ctx.stroke();
    ctx.shadowBlur = 0;
    if (b.rarity !== undefined) {
      drawRarityBadge(ctx, 0, -cardH / 2 + 26, b.rarity, big ? 17 : 14, "center");
    }
    const titleY = b.rarity !== undefined ? (big ? 22 : 16) : -6;
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 " + Math.min(big ? 40 : 34, (big ? 40 : 34) * (cardW - 60) / Math.max(1, titleW)) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(b.title, 0, titleY);
    ctx.fillStyle = b.color || "#ffd94d";
    ctx.font = "800 " + Math.min(21, 21 * (cardW - 60) / Math.max(1, subW)) + "px system-ui, sans-serif";
    ctx.fillText(b.sub, 0, titleY + 36);
    ctx.restore();
  }
  if (state.prompt && state.phase !== "fight") {
    ctx.font = "800 19px system-ui, sans-serif";
    const w = ctx.measureText(state.prompt).width + 44;
    ctx.fillStyle = "rgba(8,32,48,0.72)";
    roundRect(ctx, SCENE_W / 2 - w / 2, 664, w, 40, 20); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(state.prompt, SCENE_W / 2, 690);
  }
  // spot + phase chip, top-left of scene
  ctx.fillStyle = "rgba(8,32,48,0.66)";
  roundRect(ctx, 18, 16, 330, 58, 13); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 23px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(spotById(state.spotId).name, 34, 43);
  ctx.fillStyle = "#bfe0f2";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText(dayPhaseName(state.clockMin) + " · " + weatherById(state.weatherId).name +
    " · " + spotById(state.spotId).depthLabel, 34, 65);
}

export function drawScene(ctx, state) {
  drawSkyAndHills(ctx, state);
  drawWater(ctx, state);

  // ambient fish shadows under the surface
  for (const shadow of state.shadows) {
    drawFish(ctx, shadow.species, shadow.x, shadow.y, shadow.len,
      shadow.angle, { shadow: true, wagPhase: shadow.wag, alpha: 0.75 });
  }

  drawSpotDecor(ctx, state);

  // hooked fish, big and visible on the line
  if (state.phase === "fight" && state.fight) {
    const pos = fightFishPosition(state);
    const len = fishLengthForWeight(state.fight.species, state.fight.weightKg);
    const angle = Math.PI + Math.sin(state.timeMs / 260) * 0.16 +
      (state.fight.surgePhase === "surge" ? -0.22 : 0);
    // splash crown where it breaks the surface
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.surfaceY + 4, len * 0.52, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawFish(ctx, state.fight.species, pos.x, pos.y, len, angle, {
      wagPhase: state.fight.fishWag, flash: state.fight.flash * 0.32, timeMs: state.timeMs,
      glow: state.fight.species.rarity >= 3 ? rarityColor(state.fight.species.rarity) : null,
    });
  }

  // landed fish flopping on the pier — the catch you can see land.
  // Epic-and-up lands in a halo of its tier colour with rising sparkles.
  if (state.phase === "landed" && state.landed) {
    const flop = Math.abs(Math.sin(state.timeMs / 130)) * 16;
    const len = fishLengthForWeight(state.landed.species, state.landed.weightKg);
    const rarity = state.landed.species.rarity;
    if (rarity >= 3) {
      const pulse = 0.75 + 0.25 * Math.sin(state.timeMs / 220);
      ctx.strokeStyle = rarityColor(rarity);
      ctx.globalAlpha = 0.75 * pulse;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(336, PIER_Y - 34 - flop, len * 0.72, len * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = rarityColor(rarity);
      for (let i = 0; i < 14; i++) {
        const rise = ((state.timeMs / 14 + i * 47) % 130);
        const sx = 336 + Math.sin(i * 2.4) * len * 0.55;
        const sy = PIER_Y - 16 - rise;
        const sr = 2.2 + (i % 3);
        ctx.globalAlpha = Math.max(0, 1 - rise / 130);
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr * 2);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx, sy + sr * 2);
        ctx.lineTo(sx - sr, sy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawFish(ctx, state.landed.species, 336, PIER_Y - 30 - flop, len,
      Math.sin(state.timeMs / 130) * 0.28, {
        wagPhase: state.timeMs / 60, timeMs: state.timeMs,
        glow: rarity >= 3 ? rarityColor(rarity) : null,
      });
  }

  const grip = drawPierAndFisher(ctx, state);
  drawRodAndLine(ctx, state, grip);
  drawBobberAndRipples(ctx, state);
  drawAimAndPower(ctx, state);
  drawParticles(ctx, state);
  drawTensionMeter(ctx, state);
  drawFightHeader(ctx, state);
  drawBannerAndPrompt(ctx, state);
}
