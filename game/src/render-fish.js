// render-fish.js — every species is drawn from its own shape recipe:
// body profile (slim/deep/eel/ray/flat/bulky/long/round), tail kind,
// feature (spines, crest, horns, whiskers, lantern stalk, tentacles…)
// and pattern markings in canvas. No sprites, no recolored clones:
// a pike reads as a pike, a ray as a ray, the Mythic as itself.

import { RARITIES } from "./species-catalog.js";

const SHAPE_HEIGHT = {
  slim: 0.20, standard: 0.26, deep: 0.36, eel: 0.18, ray: 0.30,
  flat: 0.16, bulky: 0.34, long: 0.20, round: 0.33,
};

function bodyPath(ctx, len, hgt, species) {
  const L = len / 2;
  const shape = species.shape || "standard";
  ctx.beginPath();
  if (shape === "ray") {
    // wide diamond wings
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.2, -hgt * 1.6, -L * 0.55, -hgt * 0.25);
    ctx.quadraticCurveTo(-L * 0.2, 0, -L * 0.55, hgt * 0.25);
    ctx.quadraticCurveTo(L * 0.2, hgt * 1.6, L, 0);
  } else if (shape === "eel") {
    // long flowing body
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.3, -hgt * 0.8, -L * 0.8, -hgt * 0.24);
    ctx.quadraticCurveTo(-L, 0, -L * 0.8, hgt * 0.24);
    ctx.quadraticCurveTo(L * 0.3, hgt * 0.8, L, 0);
  } else if (species.snout === "long" || shape === "long") {
    // torpedo with a duckbill snout
    ctx.moveTo(L, -hgt * 0.10);
    ctx.lineTo(L * 0.55, -hgt * 0.42);
    ctx.quadraticCurveTo(0, -hgt * 0.62, -L * 0.85, -hgt * 0.18);
    ctx.quadraticCurveTo(-L, 0, -L * 0.85, hgt * 0.18);
    ctx.quadraticCurveTo(0, hgt * 0.62, L * 0.55, hgt * 0.36);
    ctx.lineTo(L, hgt * 0.14);
    ctx.closePath();
  } else if (shape === "deep" || shape === "round") {
    // deep round body
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.45, -hgt * 1.08, -L * 0.55, -hgt * 0.55);
    ctx.quadraticCurveTo(-L, 0, -L * 0.55, hgt * 0.55);
    ctx.quadraticCurveTo(L * 0.45, hgt * 1.08, L, 0);
  } else if (shape === "flat") {
    // low bottom-hugger, blunt head
    ctx.moveTo(L * 0.92, -hgt * 0.35);
    ctx.quadraticCurveTo(L * 0.4, -hgt * 1.05, -L * 0.6, -hgt * 0.5);
    ctx.quadraticCurveTo(-L, 0, -L * 0.6, hgt * 0.55);
    ctx.quadraticCurveTo(L * 0.45, hgt * 0.95, L * 0.92, hgt * 0.4);
    ctx.quadraticCurveTo(L, 0, L * 0.92, -hgt * 0.35);
  } else if (shape === "bulky") {
    // heavy shoulders, big blunt head
    ctx.moveTo(L, -hgt * 0.22);
    ctx.quadraticCurveTo(L * 0.55, -hgt * 1.1, -L * 0.35, -hgt * 0.78);
    ctx.quadraticCurveTo(-L * 0.95, -hgt * 0.3, -L * 0.9, 0);
    ctx.quadraticCurveTo(-L * 0.95, hgt * 0.3, -L * 0.35, hgt * 0.78);
    ctx.quadraticCurveTo(L * 0.55, hgt * 1.1, L, hgt * 0.28);
    ctx.quadraticCurveTo(L * 1.02, 0, L, -hgt * 0.22);
  } else {
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.35, -hgt, -L * 0.8, -hgt * 0.28);
    ctx.quadraticCurveTo(-L, 0, -L * 0.8, hgt * 0.28);
    ctx.quadraticCurveTo(L * 0.35, hgt, L, 0);
  }
  ctx.closePath();
}

function drawTail(ctx, len, hgt, species, wag) {
  const L = len / 2;
  ctx.beginPath();
  if (species.tail === "fork") {
    ctx.moveTo(-L * 0.82, 0);
    ctx.lineTo(-L * 1.28, -hgt * 0.85 + wag);
    ctx.lineTo(-L * 1.05, 0);
    ctx.lineTo(-L * 1.28, hgt * 0.85 + wag);
  } else if (species.tail === "crescent") {
    ctx.moveTo(-L * 0.82, -hgt * 0.12);
    ctx.quadraticCurveTo(-L * 1.42, -hgt * 1.05 + wag, -L * 1.18, wag * 0.6);
    ctx.quadraticCurveTo(-L * 1.42, hgt * 1.05 + wag, -L * 0.82, hgt * 0.12);
    ctx.quadraticCurveTo(-L * 0.95, 0, -L * 0.82, -hgt * 0.12);
  } else if (species.tail === "fan") {
    ctx.moveTo(-L * 0.8, -hgt * 0.22);
    ctx.quadraticCurveTo(-L * 1.34, -hgt * 0.95 + wag, -L * 1.38, wag);
    ctx.quadraticCurveTo(-L * 1.34, hgt * 0.95 + wag, -L * 0.8, hgt * 0.22);
  } else if (species.tail === "ribbon") {
    ctx.moveTo(-L * 0.8, -hgt * 0.2);
    ctx.quadraticCurveTo(-L * 1.45, -hgt * 0.9 + wag, -L * 1.6, wag * 1.6);
    ctx.quadraticCurveTo(-L * 1.45, hgt * 0.9 + wag, -L * 0.8, hgt * 0.2);
  } else if (species.tail === "paddle") {
    ctx.moveTo(-L * 0.8, -hgt * 0.3);
    ctx.quadraticCurveTo(-L * 1.35, -hgt * 0.55 + wag, -L * 1.3, wag);
    ctx.quadraticCurveTo(-L * 1.35, hgt * 0.55 + wag, -L * 0.8, hgt * 0.3);
  } else {
    ctx.moveTo(-L * 0.82, 0);
    ctx.quadraticCurveTo(-L * 1.3, -hgt * 0.7 + wag, -L * 1.22, wag);
    ctx.quadraticCurveTo(-L * 1.3, hgt * 0.7 + wag, -L * 0.82, 0);
  }
  ctx.closePath();
  ctx.fill();
}

// Signature extras, drawn in the caller's fill colour so silhouettes
// keep their identity too. Returns after drawing behind-body parts.
function drawFeatureBack(ctx, len, hgt, species, wag) {
  const L = len / 2;
  if (species.feature === "spines") {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const sx = L * 0.42 - i * L * 0.24;
      const sy = -hgt * (0.78 - Math.abs(i - 2) * 0.1);
      ctx.moveTo(sx - L * 0.07, sy + hgt * 0.18);
      ctx.lineTo(sx, sy - hgt * 0.52);
      ctx.lineTo(sx + L * 0.07, sy + hgt * 0.18);
    }
    ctx.fill();
  } else if (species.feature === "crest") {
    ctx.beginPath();
    ctx.moveTo(L * 0.52, -hgt * 0.5);
    ctx.quadraticCurveTo(L * 0.2, -hgt * 1.7, -L * 0.28, -hgt * 1.15);
    ctx.quadraticCurveTo(L * 0.05, -hgt * 0.75, L * 0.3, -hgt * 0.42);
    ctx.closePath();
    ctx.fill();
  } else if (species.feature === "crown") {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const sx = L * 0.55 - i * L * 0.2;
      ctx.moveTo(sx - L * 0.08, -hgt * 0.72);
      ctx.lineTo(sx, -hgt * 1.45 + (i % 2) * hgt * 0.22);
      ctx.lineTo(sx + L * 0.08, -hgt * 0.72);
    }
    ctx.fill();
  } else if (species.feature === "horns") {
    ctx.beginPath();
    for (const dir of [-1, 1]) {
      ctx.moveTo(L * 0.58, dir * hgt * 0.42);
      ctx.quadraticCurveTo(L * 0.86, dir * hgt * 1.15, L * 0.62, dir * hgt * 1.5);
      ctx.quadraticCurveTo(L * 0.72, dir * hgt * 0.95, L * 0.44, dir * hgt * 0.5);
    }
    ctx.fill();
  } else if (species.feature === "tentacles") {
    ctx.lineWidth = Math.max(1.6, len * 0.028);
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const ty = -hgt * 0.45 + i * hgt * 0.3;
      ctx.beginPath();
      ctx.moveTo(L * 0.82, ty);
      ctx.quadraticCurveTo(L * 1.18, ty + wag * 0.5, L * 1.08, ty + hgt * 0.55);
      ctx.stroke();
    }
  }
}

function drawPattern(ctx, len, hgt, species, timeMs) {
  const L = len / 2;
  ctx.save();
  bodyPath(ctx, len, hgt, species);
  ctx.clip();
  // pale belly
  ctx.fillStyle = species.belly;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(L * 0.1, hgt * 0.72, L * 0.85, hgt * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (species.pattern === "stripe" || species.pattern === "finstripe") {
    ctx.fillStyle = species.fin;
    ctx.fillRect(-L, -hgt * 0.14, len, hgt * 0.28);
    if (species.pattern === "finstripe") ctx.fillRect(-L, -hgt * 0.72, len, hgt * 0.16);
  } else if (species.pattern === "bars") {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.55 + i * L * 0.3, -hgt, L * 0.13, hgt * 2);
  } else if (species.pattern === "saddle") {
    ctx.fillStyle = species.fin;
    for (const sx of [-0.45, 0.05, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(sx * L, -hgt * 0.62, L * 0.2, hgt * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "spots" || species.pattern === "moonspots" ||
             species.pattern === "dots" || species.pattern === "star") {
    ctx.fillStyle = species.pattern === "moonspots" || species.pattern === "star"
      ? "#ffffff" : species.fin;
    const spots = [[-0.4, -0.3], [-0.05, 0.15], [0.3, -0.35], [0.55, 0.1], [-0.65, 0.25], [0.05, -0.55]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      const r = hgt * (species.pattern === "dots" ? 0.11 : 0.16);
      ctx.arc(sx * L, sy * hgt, r, 0, Math.PI * 2);
      ctx.fill();
      if (species.pattern === "star") {
        ctx.fillRect(sx * L - r * 1.7, sy * hgt - 1, r * 3.4, 2);
        ctx.fillRect(sx * L - 1, sy * hgt - r * 1.7, 2, r * 3.4);
      }
    }
  } else if (species.pattern === "shine") {
    const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.5, "rgba(160,190,215,0.25)");
    grad.addColorStop(1, "rgba(255,255,255,0.8)");
    ctx.fillStyle = grad;
    ctx.fillRect(-L, -hgt, len, hgt * 2);
  } else if (species.pattern === "scales") {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1, hgt * 0.05);
    for (let row = -2; row <= 2; row++) {
      for (let col = -3; col <= 3; col++) {
        ctx.beginPath();
        ctx.arc(col * L * 0.28 + (row % 2) * L * 0.14, row * hgt * 0.34, hgt * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === "band") {
    ctx.fillStyle = "#e8c96a";
    ctx.fillRect(L * 0.18, -hgt, L * 0.16, hgt * 2);
    ctx.fillRect(-L * 0.35, -hgt, L * 0.12, hgt * 2);
  } else if (species.pattern === "zigzag") {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = Math.max(1.5, hgt * 0.14);
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const zx = -L * 0.75 + i * L * 0.25;
      const zy = (i % 2 ? -1 : 1) * hgt * 0.34;
      if (i === 0) ctx.moveTo(zx, zy); else ctx.lineTo(zx, zy);
    }
    ctx.stroke();
  } else if (species.pattern === "rings") {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.5, hgt * 0.1);
    for (const rx of [-0.5, -0.12, 0.28, 0.62]) {
      ctx.beginPath();
      ctx.ellipse(rx * L, 0, L * 0.11, hgt * 0.92, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (species.pattern === "checker") {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.5;
    for (let row = -2; row < 2; row++) {
      for (let col = -3; col < 4; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(col * L * 0.26, row * hgt * 0.42, L * 0.26, hgt * 0.42);
        }
      }
    }
    ctx.globalAlpha = 1;
  } else if (species.pattern === "mask") {
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.ellipse(L * 0.62, -hgt * 0.12, L * 0.34, hgt * 0.72, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = species.belly;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(-L * 0.3, -hgt * 0.4, L * 0.42, hgt * 0.34, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (species.pattern === "lantern") {
    // glowing lure dots along the flank
    const pulse = 0.65 + 0.35 * Math.sin(timeMs / 240);
    for (let i = 0; i < 5; i++) {
      const gx = -L * 0.6 + i * L * 0.3;
      const glow = ctx.createRadialGradient(gx, hgt * 0.25, 1, gx, hgt * 0.25, hgt * 0.42);
      glow.addColorStop(0, "rgba(255,240,170," + pulse + ")");
      glow.addColorStop(1, "rgba(255,180,60,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, hgt * 0.25, hgt * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "chevrons") {
    ctx.strokeStyle = "#dce8b8";
    ctx.lineWidth = Math.max(1.5, hgt * 0.09);
    for (let i = 0; i < 4; i++) {
      const cx = -L * 0.5 + i * L * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx - L * 0.12, -hgt * 0.55);
      ctx.lineTo(cx + L * 0.1, 0);
      ctx.lineTo(cx - L * 0.12, hgt * 0.55);
      ctx.stroke();
    }
  } else if (species.pattern === "prism" || species.pattern === "aurora") {
    const hues = species.pattern === "prism"
      ? ["#ff8fb0", "#ffc46b", "#8fe8a8", "#6bc8ff", "#b48fff"]
      : ["#ff4fa3", "#ffb35c", "#ffe98a", "#57e8c8", "#3fa9f5"];
    hues.forEach((hue, i) => {
      ctx.fillStyle = hue;
      ctx.globalAlpha = species.pattern === "prism" ? 0.55 : 0.42;
      ctx.beginPath();
      if (species.pattern === "prism") {
        ctx.moveTo(L * 0.7, 0);
        ctx.lineTo(-L * 0.7, -hgt + i * hgt * 0.5);
        ctx.lineTo(-L * 0.7, -hgt + (i + 1) * hgt * 0.5);
      } else {
        const wave = Math.sin(timeMs / 380 + i * 1.4) * hgt * 0.16;
        ctx.moveTo(-L, -hgt + i * hgt * 0.44 + wave);
        ctx.quadraticCurveTo(0, -hgt + i * hgt * 0.44 - wave, L, -hgt + i * hgt * 0.44 + wave);
        ctx.lineTo(L, -hgt + (i + 1) * hgt * 0.44 + wave);
        ctx.quadraticCurveTo(0, -hgt + (i + 1) * hgt * 0.44 - wave, -L, -hgt + (i + 1) * hgt * 0.44 + wave);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  } else if (species.pattern === "crown") {
    ctx.fillStyle = "#e8b64c";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.55 + i * L * 0.28, -hgt * 0.42, hgt * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#e8b64c";
    ctx.lineWidth = Math.max(1.5, hgt * 0.09);
    ctx.beginPath();
    ctx.moveTo(-L * 0.8, hgt * 0.18);
    ctx.quadraticCurveTo(0, hgt * 0.42, L * 0.8, hgt * 0.1);
    ctx.stroke();
  } else if (species.pattern === "glass") {
    // translucent body, golden patches, visible spine
    ctx.fillStyle = "rgba(232,182,76,0.75)";
    ctx.beginPath(); ctx.ellipse(L * 0.35, -hgt * 0.3, L * 0.3, hgt * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-L * 0.35, hgt * 0.2, L * 0.36, hgt * 0.45, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(120,160,170,0.8)";
    ctx.lineWidth = Math.max(1, hgt * 0.06);
    ctx.beginPath();
    ctx.moveTo(L * 0.85, 0);
    ctx.quadraticCurveTo(0, hgt * 0.12, -L * 0.85, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// opts: { shadow, silhouette, flash, wagPhase, timeMs, alpha, glow }
export function drawFish(ctx, species, x, y, len, angle, opts = {}) {
  const hgt = len * (SHAPE_HEIGHT[species.shape] || 0.26);
  const wag = Math.sin((opts.wagPhase || 0)) * hgt * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  if (opts.glow) {
    const halo = ctx.createRadialGradient(0, 0, len * 0.1, 0, 0, len * 0.85);
    halo.addColorStop(0, opts.glow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.85, len * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
  }

  if (opts.shadow || opts.silhouette) {
    ctx.fillStyle = opts.silhouette ? "#40708c" : "rgba(8,38,54,0.55)";
    ctx.strokeStyle = ctx.fillStyle;
    drawFeatureBack(ctx, len, hgt, species, wag);
    drawTail(ctx, len, hgt, species, wag);
    bodyPath(ctx, len, hgt, species);
    ctx.fill();
    ctx.restore();
    return;
  }

  // dorsal fin + signature feature + tail, behind the body
  ctx.fillStyle = species.fin;
  ctx.strokeStyle = species.fin;
  if (!species.feature || species.feature === "whiskers" || species.feature === "barbels") {
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -hgt * 0.82);
    ctx.quadraticCurveTo(-len * 0.1, -hgt * 1.22, -len * 0.32, -hgt * 0.7);
    ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.55, len * 0.08, -hgt * 0.82);
    ctx.fill();
  }
  drawFeatureBack(ctx, len, hgt, species, wag);
  drawTail(ctx, len, hgt, species, wag);

  // body
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.58, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, hgt, species);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,40,55,0.35)";
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.stroke();

  drawPattern(ctx, len, hgt, species, opts.timeMs || 0);

  // pectoral fin, gill curve, eye
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, hgt * 0.38, len * 0.11, hgt * 0.34, 0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(10,40,55,0.45)";
  ctx.lineWidth = Math.max(1, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.62, -1.1, 1.1);
  ctx.stroke();

  if (species.feature === "whiskers" || species.pattern === "whiskers") {
    ctx.strokeStyle = "#e8d8e0";
    ctx.lineWidth = Math.max(1.2, len * 0.016);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, dir * hgt * 0.18);
      ctx.quadraticCurveTo(len * 0.72, dir * hgt * 0.55, len * 0.62, dir * hgt * 1.05);
      ctx.stroke();
    }
  }
  if (species.feature === "barbels") {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.1, len * 0.014);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.47, dir * hgt * 0.22);
      ctx.quadraticCurveTo(len * 0.62, dir * hgt * 0.5, len * 0.56, dir * hgt * 0.78);
      ctx.stroke();
    }
  }
  if (species.feature === "lantern") {
    // the little lamp on a stalk over its head
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.2, len * 0.018);
    ctx.beginPath();
    ctx.moveTo(len * 0.32, -hgt * 0.7);
    ctx.quadraticCurveTo(len * 0.55, -hgt * 1.5, len * 0.72, -hgt * 1.25);
    ctx.stroke();
    const lamp = ctx.createRadialGradient(len * 0.72, -hgt * 1.25, 1, len * 0.72, -hgt * 1.25, hgt * 0.55);
    lamp.addColorStop(0, "rgba(255,246,190,1)");
    lamp.addColorStop(1, "rgba(255,190,70,0)");
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(len * 0.72, -hgt * 1.25, hgt * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#10222e";
  ctx.beginPath();
  ctx.arc(len * 0.36, -hgt * 0.28, Math.max(1.6, len * 0.032), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(len * 0.37, -hgt * 0.34, Math.max(0.7, len * 0.013), 0, Math.PI * 2);
  ctx.fill();

  if (opts.flash) {
    ctx.globalAlpha = opts.flash;
    ctx.fillStyle = "#ffffff";
    bodyPath(ctx, len, hgt, species);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function fishLengthForWeight(species, weightKg) {
  const t = (weightKg - species.minKg) / Math.max(0.1, species.maxKg - species.minKg);
  return 62 + Math.max(0, Math.min(1, t)) * 112 + species.rarity * 10;
}

// Rarity pill badge: filled tier colour, dark text, star count.
// align: "left" | "center" | "right" around x. Returns badge width.
export function drawRarityBadge(ctx, x, y, rarity, fontPx = 15, align = "left") {
  const tier = RARITIES[rarity] || RARITIES[0];
  const label = tier.name.toUpperCase() + " " + "★".repeat(rarity + 1);
  ctx.save();
  ctx.font = "900 " + fontPx + "px system-ui, sans-serif";
  const w = ctx.measureText(label).width + fontPx * 1.15;
  const h = fontPx * 1.55;
  const bx = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  if (rarity >= 3) {
    ctx.shadowColor = tier.color;
    ctx.shadowBlur = fontPx * 0.9;
  }
  ctx.fillStyle = tier.color;
  ctx.beginPath();
  ctx.roundRect(bx, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(8,32,48,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = tier.dark;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, bx + w / 2, y + 1);
  ctx.restore();
  return w;
}

export function rarityBadgeWidth(ctx, rarity, fontPx = 15) {
  const tier = RARITIES[rarity] || RARITIES[0];
  ctx.save();
  ctx.font = "900 " + fontPx + "px system-ui, sans-serif";
  const w = ctx.measureText(tier.name.toUpperCase() + " " + "★".repeat(rarity + 1)).width + fontPx * 1.15;
  ctx.restore();
  return w;
}
