// render-fish.js — every species is drawn from its own shape recipe:
// body profile, tail kind, snout, fins and pattern markings in canvas.
// No sprites, no recolored clones: a pike reads as a pike, a ray as a ray.

function bodyPath(ctx, len, hgt, species) {
  const L = len / 2;
  ctx.beginPath();
  if (species.id === "prism-ray") {
    // wide diamond wings
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.2, -hgt * 1.5, -L * 0.55, -hgt * 0.25);
    ctx.quadraticCurveTo(-L * 0.2, 0, -L * 0.55, hgt * 0.25);
    ctx.quadraticCurveTo(L * 0.2, hgt * 1.5, L, 0);
  } else if (species.id === "dusk-eel" || species.id === "glass-koi") {
    // long flowing body
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.3, -hgt * 0.75, -L * 0.8, -hgt * 0.22);
    ctx.quadraticCurveTo(-L, 0, -L * 0.8, hgt * 0.22);
    ctx.quadraticCurveTo(L * 0.3, hgt * 0.75, L, 0);
  } else if (species.snout === "long") {
    // pike: torpedo with a duckbill snout
    ctx.moveTo(L, -hgt * 0.10);
    ctx.lineTo(L * 0.55, -hgt * 0.42);
    ctx.quadraticCurveTo(0, -hgt * 0.62, -L * 0.85, -hgt * 0.18);
    ctx.quadraticCurveTo(-L, 0, -L * 0.85, hgt * 0.18);
    ctx.quadraticCurveTo(0, hgt * 0.62, L * 0.55, hgt * 0.36);
    ctx.lineTo(L, hgt * 0.14);
    ctx.closePath();
  } else if (species.id === "copper-bream" || species.id === "ember-catfish") {
    // deep round body
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.45, -hgt * 1.05, -L * 0.55, -hgt * 0.55);
    ctx.quadraticCurveTo(-L, 0, -L * 0.55, hgt * 0.55);
    ctx.quadraticCurveTo(L * 0.45, hgt * 1.05, L, 0);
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

  if (species.pattern === "stripe") {
    ctx.fillStyle = species.fin;
    ctx.fillRect(-L, -hgt * 0.14, len, hgt * 0.28);
  } else if (species.pattern === "bars") {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.55 + i * L * 0.3, -hgt, L * 0.13, hgt * 2);
  } else if (species.pattern === "spots" || species.pattern === "moonspots") {
    ctx.fillStyle = species.pattern === "moonspots" ? "#ffffff" : species.fin;
    const spots = [[-0.4, -0.3], [-0.05, 0.15], [0.3, -0.35], [0.55, 0.1], [-0.65, 0.25], [0.05, -0.55]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(sx * L, sy * hgt, hgt * 0.16, 0, Math.PI * 2);
      ctx.fill();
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
  } else if (species.pattern === "prism") {
    const hues = ["#ff8fb0", "#ffc46b", "#8fe8a8", "#6bc8ff", "#b48fff"];
    hues.forEach((hue, i) => {
      ctx.fillStyle = hue;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(L * 0.7, 0);
      ctx.lineTo(-L * 0.7, -hgt + i * hgt * 0.5);
      ctx.lineTo(-L * 0.7, -hgt + (i + 1) * hgt * 0.5);
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalAlpha = 1;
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

// opts: { shadow, silhouette, flash, wagPhase, timeMs, alpha }
export function drawFish(ctx, species, x, y, len, angle, opts = {}) {
  const hgt = len * (species.id === "prism-ray" ? 0.30 : species.id === "copper-bream" ? 0.34 : 0.26);
  const wag = Math.sin((opts.wagPhase || 0)) * hgt * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  if (opts.shadow || opts.silhouette) {
    ctx.fillStyle = opts.silhouette ? "#274b5e" : "rgba(8,38,54,0.55)";
    drawTail(ctx, len, hgt, species, wag);
    bodyPath(ctx, len, hgt, species);
    ctx.fill();
    ctx.restore();
    return;
  }

  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.08, -hgt * 0.82);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 1.22, -len * 0.32, -hgt * 0.7);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.55, len * 0.08, -hgt * 0.82);
  ctx.fill();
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

  // pectoral fin, gill curve, eye, mouth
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

  if (species.pattern === "whiskers") {
    ctx.strokeStyle = "#e8d8e0";
    ctx.lineWidth = Math.max(1.2, len * 0.016);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, dir * hgt * 0.18);
      ctx.quadraticCurveTo(len * 0.72, dir * hgt * 0.55, len * 0.62, dir * hgt * 1.05);
      ctx.stroke();
    }
  }
  if (species.pattern === "lantern") {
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
  return 64 + Math.max(0, Math.min(1, t)) * 118 + species.rarity * 9;
}
