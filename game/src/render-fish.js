// Tideledger — procedural fish renderer. 9 body silhouettes (perch, koi,
// arowana, sturgeon, catfish, eel, serpent, ray, manta) crossed with
// stripes / spots / gradient / glow patterns and fin / whisker / horn /
// lantern features, so all 34 species read as themselves in the water
// and on the pier. No image assets anywhere.
"use strict";

// Body outline in local coords: head at +len/2, tail at -len/2.
function bodyPath(ctx, shape, len, t) {
  const h = len * (shape === "ray" || shape === "manta" ? 0.62
    : shape === "eel" || shape === "serpent" ? 0.27
    : shape === "arowana" || shape === "sturgeon" ? 0.3
    : shape === "catfish" ? 0.42 : 0.44);
  const wig = Math.sin(t * 6) * len * 0.02;
  ctx.beginPath();
  if (shape === "ray" || shape === "manta") {
    const flap = Math.sin(t * 4) * h * 0.16;
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -h * 0.55 - flap, -len * 0.42, -h * 0.28 - flap);
    ctx.quadraticCurveTo(-len * 0.3, 0, -len * 0.42, h * 0.28 + flap);
    ctx.quadraticCurveTo(len * 0.1, h * 0.55 + flap, len * 0.5, 0);
  } else if (shape === "eel" || shape === "serpent") {
    const seg = 14;
    const pts = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg; // 0 head -> 1 tail
      const x = len * 0.5 - u * len;
      const y = Math.sin(t * 5 - u * 7.5) * len * 0.105 * (0.25 + u);
      const taper = shape === "serpent" ? (1 - Math.pow(u, 1.6) * 0.92) : (1 - Math.pow(u, 1.4) * 0.95);
      const r = h * 0.5 * taper * (u < 0.1 ? 0.55 + u * 4.5 : 1);
      pts.push([x, y, r]);
    }
    ctx.moveTo(pts[0][0], pts[0][1] - pts[0][2]);
    pts.forEach(function (p) { ctx.lineTo(p[0], p[1] - p[2]); });
    for (let i = seg; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + pts[i][2]);
    ctx.closePath();
  } else {
    const snout = shape === "sturgeon" ? len * 0.56 : len * 0.5;
    ctx.moveTo(snout, wig * 0.2);
    ctx.quadraticCurveTo(len * 0.28, -h * 0.52, -len * 0.05, -h * 0.46);
    ctx.quadraticCurveTo(-len * 0.32, -h * 0.34, -len * 0.44, -h * 0.1 + wig);
    ctx.lineTo(-len * 0.44, h * 0.1 + wig);
    ctx.quadraticCurveTo(-len * 0.32, h * 0.36, -len * 0.02, h * 0.48);
    ctx.quadraticCurveTo(len * 0.3, h * 0.5, snout, wig * 0.2);
  }
  return h;
}

function tailAndFins(ctx, species, len, h, t, fill) {
  const wig = Math.sin(t * 6) * len * 0.05;
  ctx.fillStyle = fill;
  ctx.strokeStyle = "rgba(10,20,30,0.35)";
  ctx.lineWidth = Math.max(1, len * 0.012);
  const shape = species.shape;
  if (shape === "ray" || shape === "manta") {
    // Whip tail trailing behind the disc.
    ctx.beginPath();
    ctx.moveTo(-len * 0.4, 0);
    ctx.quadraticCurveTo(-len * 0.75, wig, -len * 1.05, wig * 1.6);
    ctx.lineWidth = Math.max(1.5, len * 0.02);
    ctx.strokeStyle = fill;
    ctx.stroke();
    if (shape === "manta") {
      ctx.beginPath();
      ctx.ellipse(len * 0.46, -h * 0.16, len * 0.09, h * 0.1, 0.5, 0, Math.PI * 2);
      ctx.ellipse(len * 0.46, h * 0.16, len * 0.09, h * 0.1, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (shape === "eel" || shape === "serpent") {
    // Ribbon fin along the back.
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = len * 0.35 - u * len * 0.8;
      const y = Math.sin(t * 5 - u * 7.5) * len * 0.105 * (0.25 + u) - h * (0.4 - u * 0.24);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y - h * 0.34 * Math.sin(u * Math.PI));
    }
    ctx.lineTo(-len * 0.45, wig);
    ctx.closePath();
    ctx.globalAlpha *= 0.75;
    ctx.fill();
    ctx.globalAlpha /= 0.75;
    return;
  }
  // Forked / flowing tail.
  const flow = shape === "koi" ? 1.22 : 1;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, wig * 0.4);
  ctx.quadraticCurveTo(-len * 0.62, -h * 0.42 * flow + wig, -len * (0.58 + 0.1 * flow), -h * 0.5 * flow + wig);
  ctx.quadraticCurveTo(-len * 0.52, wig, -len * (0.58 + 0.1 * flow), h * 0.5 * flow + wig);
  ctx.quadraticCurveTo(-len * 0.62, h * 0.42 * flow + wig, -len * 0.42, wig * 0.4);
  ctx.fill();
  ctx.stroke();
  // Dorsal fin (big sail when feature is "fin").
  const sail = species.feature === "fin" ? 1.7 : 1;
  ctx.beginPath();
  ctx.moveTo(len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.02, -h * (0.42 + 0.34 * sail), -len * 0.28, -h * 0.3);
  ctx.quadraticCurveTo(-len * 0.02, -h * 0.34, len * 0.18, -h * 0.42);
  ctx.fill();
  ctx.stroke();
  // Pectoral fin.
  ctx.beginPath();
  ctx.moveTo(len * 0.22, h * 0.18);
  ctx.quadraticCurveTo(len * 0.05, h * 0.55, -len * 0.08, h * 0.42);
  ctx.quadraticCurveTo(len * 0.08, h * 0.3, len * 0.22, h * 0.18);
  ctx.fill();
}

function patternLayer(ctx, species, len, h, t) {
  const p = species.pattern;
  if (p === "plain") return;
  if (p === "stripes") {
    ctx.fillStyle = species.accent;
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 5; i++) {
      const x = len * 0.3 - i * len * 0.16;
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.55);
      ctx.quadraticCurveTo(x - len * 0.05, 0, x, h * 0.55);
      ctx.lineTo(x - len * 0.055, h * 0.55);
      ctx.quadraticCurveTo(x - len * 0.1, 0, x - len * 0.055, -h * 0.55);
      ctx.fill();
    }
    ctx.globalAlpha /= 0.55;
  } else if (p === "spots") {
    ctx.fillStyle = species.accent;
    ctx.globalAlpha *= 0.7;
    const rng = TL.mulberry32(species.id * 131 + 7);
    for (let i = 0; i < 16; i++) {
      const x = (rng() - 0.55) * len * 0.85;
      const y = (rng() - 0.5) * h * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, len * (0.02 + rng() * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha /= 0.7;
  } else if (p === "glow") {
    ctx.fillStyle = "#fff6c9";
    const rng = TL.mulberry32(species.id * 57 + 3);
    for (let i = 0; i < 12; i++) {
      const x = (rng() - 0.5) * len * 0.85;
      const y = (rng() - 0.5) * h * 0.75;
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      ctx.globalAlpha *= 0.35 + tw * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, len * 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= (0.35 + tw * 0.6);
    }
  }
  // Belly light for every pattern: sells the round body.
  const grad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.55);
  grad.addColorStop(0, "rgba(255,255,255,0.20)");
  grad.addColorStop(0.55, "rgba(255,255,255,0)");
  grad.addColorStop(1, "rgba(255,255,255,0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(-len * 0.6, -h * 0.6, len * 1.25, h * 1.2);
}

function featureLayer(ctx, species, len, h, t) {
  const f = species.feature;
  ctx.strokeStyle = species.accent;
  ctx.fillStyle = species.accent;
  ctx.lineWidth = Math.max(1.2, len * 0.016);
  ctx.lineCap = "round";
  if (f === "whisker") {
    const n = species.shape === "catfish" ? 3 : 1;
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.moveTo(len * 0.44, s * h * 0.1);
        ctx.quadraticCurveTo(len * 0.62, s * h * (0.3 + i * 0.14),
          len * (0.7 - i * 0.05), s * h * (0.42 + i * 0.16) + Math.sin(t * 4 + i) * 2);
        ctx.stroke();
      }
    }
  } else if (f === "horn") {
    const crown = species.name === "Abyssal Crownfish" ? 3 : 1;
    for (let i = 0; i < crown; i++) {
      const x = len * (0.34 - i * 0.1);
      ctx.beginPath();
      ctx.moveTo(x - len * 0.035, -h * 0.34);
      ctx.lineTo(x + len * 0.02, -h * (0.72 - i * 0.08));
      ctx.lineTo(x + len * 0.06, -h * 0.3);
      ctx.closePath();
      ctx.fill();
    }
  } else if (f === "lantern") {
    const lx = len * 0.66;
    const ly = -h * 0.42 + Math.sin(t * 3) * len * 0.02;
    ctx.beginPath();
    ctx.moveTo(len * 0.4, -h * 0.3);
    ctx.quadraticCurveTo(len * 0.58, -h * 0.62, lx, ly);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, len * 0.16);
    glow.addColorStop(0, "rgba(255,240,170,0.95)");
    glow.addColorStop(0.35, "rgba(255,205,90,0.55)");
    glow.addColorStop(1, "rgba(255,205,90,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, len * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(2, len * 0.032), 0, Math.PI * 2);
    ctx.fill();
  }
  if (species.shape === "serpent") {
    // Dawn crest spikes along the spine.
    ctx.fillStyle = species.accent;
    for (let i = 0; i < 7; i++) {
      const u = 0.08 + i * 0.11;
      const x = len * 0.5 - u * len;
      const y = Math.sin(t * 5 - u * 7.5) * len * 0.105 * (0.25 + u) - h * 0.42;
      ctx.beginPath();
      ctx.moveTo(x - len * 0.03, y + h * 0.12);
      ctx.lineTo(x + len * 0.01, y - h * (0.42 - i * 0.035));
      ctx.lineTo(x + len * 0.045, y + h * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (species.shape === "sturgeon") {
    // Bony scutes marching down the back.
    ctx.fillStyle = species.accent;
    for (let i = 0; i < 6; i++) {
      const x = len * 0.3 - i * len * 0.12;
      ctx.beginPath();
      ctx.moveTo(x - len * 0.03, -h * 0.4);
      ctx.lineTo(x, -h * 0.58);
      ctx.lineTo(x + len * 0.03, -h * 0.4);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (species.shape === "arowana") {
    // Big coin scales.
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = Math.max(1, len * 0.01);
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(len * 0.28 - i * len * 0.12, (r - 0.5) * h * 0.42, len * 0.055, -1.2, 1.2);
        ctx.stroke();
      }
    }
  }
}

// Draw one fish. opts: alpha, silhouette (dark shadow in the water),
// halo (rarity glow ring behind a trophy), flip handled by dir.
TL.drawFish = function (ctx, species, x, y, len, dir, t, opts) {
  const o = opts || {};
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir < 0 ? -1 : 1, 1);
  if (o.rotate) ctx.rotate(o.rotate);
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  const rarity = TL.RARITIES[species.tier];
  if (o.halo) {
    const halo = ctx.createRadialGradient(0, 0, len * 0.1, 0, 0, len * 0.85);
    halo.addColorStop(0, rarity.color + "66");
    halo.addColorStop(1, rarity.color + "00");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, len * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  const bodyFill = o.silhouette ? "rgba(8,26,44,0.55)" : species.body;
  const accentFill = o.silhouette ? "rgba(8,26,44,0.55)" : species.accent;
  if (!o.silhouette && (species.pattern === "glow" || species.tier >= 3)) {
    ctx.shadowColor = rarity.color;
    ctx.shadowBlur = species.tier >= 4 ? 26 : 14;
  }
  const h = bodyPath(ctx, species.shape, len, t);
  tailAndFins(ctx, species, len, h, t, accentFill);
  bodyPath(ctx, species.shape, len, t);
  if (!o.silhouette && species.pattern === "gradient") {
    const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.55, 0);
    grad.addColorStop(0, species.accent);
    grad.addColorStop(0.55, species.body);
    grad.addColorStop(1, "#ffffff");
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = bodyFill;
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  if (!o.silhouette) {
    ctx.save();
    bodyPath(ctx, species.shape, len, t);
    ctx.clip();
    patternLayer(ctx, species, len, h, t);
    ctx.restore();
    bodyPath(ctx, species.shape, len, t);
    ctx.strokeStyle = "rgba(8,18,28,0.45)";
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.stroke();
    featureLayer(ctx, species, len, h, t);
    // Eye + gill curve.
    const eyeX = species.shape === "ray" || species.shape === "manta" ? len * 0.36 : len * 0.38;
    const eyeY = species.shape === "eel" || species.shape === "serpent"
      ? Math.sin(t * 5) * len * 0.02 - h * 0.12 : -h * 0.12;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, TL.clamp(len * 0.032, 2, 7), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#10202e";
    ctx.beginPath();
    ctx.arc(eyeX + len * 0.01, eyeY, TL.clamp(len * 0.018, 1.2, 4), 0, Math.PI * 2);
    ctx.fill();
    if (species.shape !== "ray" && species.shape !== "manta" &&
        species.shape !== "eel" && species.shape !== "serpent") {
      ctx.strokeStyle = "rgba(8,18,28,0.4)";
      ctx.lineWidth = Math.max(1, len * 0.012);
      ctx.beginPath();
      ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
      ctx.stroke();
    }
  }
  ctx.restore();
};
