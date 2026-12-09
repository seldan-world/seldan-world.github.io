export const LOGICAL_W = 1080;
export const LOGICAL_H = 650;
export const ORIGIN_X = 545;
export const ORIGIN_Y = 166;
export const ISO_X = 35;
export const ISO_Y = 17.5;
export const ISO_Z = 21;

export const INK = "#221E1A";
export const INK_SOFT = "rgba(34, 30, 26, 0.28)";

export function iso(x, y, z = 0) {
  return {
    x: ORIGIN_X + (x - y) * ISO_X,
    y: ORIGIN_Y + (x + y) * ISO_Y - z * ISO_Z
  };
}

export function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const rgbaCache = new Map();
export function hexToRgba(hex, alpha = 1) {
  const key = `${hex}_${alpha}`;
  if (rgbaCache.has(key)) return rgbaCache.get(key);
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const res = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  if (rgbaCache.size < 400) rgbaCache.set(key, res);
  return res;
}

const shadeCache = new Map();
export function shadeHex(hex, factor) {
  if (!hex || !hex.startsWith("#")) return hex;
  const key = `${hex}_${factor}`;
  if (shadeCache.has(key)) return shadeCache.get(key);
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  if (factor >= 0) {
    r = Math.round(r + (255 - r) * factor);
    g = Math.round(g + (255 - g) * factor);
    b = Math.round(b + (255 - b) * factor);
  } else {
    const k = 1 + factor;
    r = Math.round(r * k);
    g = Math.round(g * k);
    b = Math.round(b * k);
  }
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  const out = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  if (shadeCache.size < 400) shadeCache.set(key, out);
  return out;
}

export function drawPoly(ctx, pts, fill, stroke = null, lineWidth = 1.1) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

export function drawLine(ctx, a, b, stroke, lineWidth = 1.2, dash = null) {
  ctx.save();
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawRoundedChip(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Soft angled directional shadow cast onto a floor plane from upper-left sun.
 */
export function drawCastShadow(ctx, x1, y1, x2, y2, height, zFloor = 0.01, opacity = 0.12) {
  const sx = height * 0.36;
  const sy = height * 0.18;
  const pts = [
    iso(x2, y1, zFloor),
    iso(x2 + sx, y1 + sy, zFloor),
    iso(x2 + sx, y2 + sy, zFloor),
    iso(x1 + sx, y2 + sy, zFloor),
    iso(x1, y2, zFloor),
    iso(x2, y2, zFloor)
  ];
  drawPoly(ctx, pts, `rgba(28, 25, 22, ${opacity})`);
}

/**
 * Architectural shaded isometric box with subtle face gradients, AO, and top rim light.
 */
export function drawBox(ctx, x1, y1, z1, x2, y2, z2, colors, opts = {}) {
  const stroke = opts.stroke !== undefined ? opts.stroke : INK;
  const lineWidth = opts.lineWidth !== undefined ? opts.lineWidth : 1.05;
  const gradient = opts.gradient !== false;
  const rim = opts.rim !== false;

  if (opts.shadow) {
    drawCastShadow(ctx, x1, y1, x2, y2, z2 - z1, z1 + 0.005, opts.shadowOpacity || 0.11);
  }

  const p010 = iso(x1, y2, z1);
  const p110 = iso(x2, y2, z1);
  const p111 = iso(x2, y2, z2);
  const p011 = iso(x1, y2, z2);
  const p100 = iso(x2, y1, z1);
  const p101 = iso(x2, y1, z2);
  const p001 = iso(x1, y1, z2);

  const fl = [p010, p110, p111, p011];
  const fr = [p100, p110, p111, p101];
  const tp = [p001, p101, p111, p011];

  let leftFill = colors.left;
  let rightFill = colors.right;
  let topFill = colors.top;

  if (gradient && colors.left?.startsWith("#")) {
    const gL = ctx.createLinearGradient(p011.x, p011.y, p110.x, p110.y);
    gL.addColorStop(0, shadeHex(colors.left, 0.07));
    gL.addColorStop(1, shadeHex(colors.left, -0.1));
    leftFill = gL;
  }
  if (gradient && colors.right?.startsWith("#")) {
    const gR = ctx.createLinearGradient(p101.x, p101.y, p110.x, p110.y);
    gR.addColorStop(0, shadeHex(colors.right, 0.05));
    gR.addColorStop(1, shadeHex(colors.right, -0.14));
    rightFill = gR;
  }
  if (gradient && colors.top?.startsWith("#")) {
    const gT = ctx.createLinearGradient(p001.x, p001.y, p111.x, p111.y);
    gT.addColorStop(0, shadeHex(colors.top, 0.1));
    gT.addColorStop(1, shadeHex(colors.top, -0.05));
    topFill = gT;
  }

  drawPoly(ctx, fl, leftFill, stroke, lineWidth);
  drawPoly(ctx, fr, rightFill, stroke, lineWidth);
  drawPoly(ctx, tp, topFill, stroke, lineWidth);

  if (rim) {
    // Crisp warm sunlit rim along the top-front crest
    drawLine(ctx, p011, p111, "rgba(255, 255, 255, 0.45)", 0.9);
    drawLine(ctx, p111, p101, "rgba(255, 255, 255, 0.28)", 0.8);
  }
}

/**
 * Elevated architectural wing terrace with contact shadow, recessed glow strip, and beveled edge.
 */
export function drawBeveledPlinth(ctx, x1, y1, z1, x2, y2, z2, colors, accentColor, hp = 0) {
  // Ground contact shadow
  const shPad = 0.1;
  const shadowPoly = [
    iso(x1 + 0.06, y1 + 0.06, 0.01),
    iso(x2 + shPad, y1 + 0.06, 0.01),
    iso(x2 + shPad, y2 + shPad, 0.01),
    iso(x1 + 0.06, y2 + shPad, 0.01)
  ];
  drawPoly(ctx, shadowPoly, "rgba(25, 22, 18, 0.13)");

  // Main architectural plinth block
  drawBox(ctx, x1, y1, z1, x2, y2, z2, colors, { lineWidth: 1.1 });

  // Recessed LED / accent trim strip inlaid along front-left and front-right edges
  if (accentColor) {
    const zMid = z1 + (z2 - z1) * 0.42;
    const glowAlpha = 0.55 + hp * 0.45;
    drawLine(ctx, iso(x1 + 0.12, y2 + 0.01, zMid), iso(x2 - 0.06, y2 + 0.01, zMid), hexToRgba(accentColor, glowAlpha), 2.1);
    drawLine(ctx, iso(x2 + 0.01, y1 + 0.12, zMid), iso(x2 + 0.01, y2 - 0.06, zMid), hexToRgba(accentColor, glowAlpha * 0.8), 2.1);
  }
}

/**
 * Cylindrical disc with realistic curved metallic/matte lighting gradient and specular rim.
 */
export function drawDisc(ctx, cx, cy, z, rx, ry, h, colors, opts = {}) {
  const stroke = opts.stroke !== undefined ? opts.stroke : INK;
  const lineWidth = opts.lineWidth || 1.05;
  const bot = iso(cx, cy, z);
  const top = iso(cx, cy, z + h);
  const pxRx = rx * ISO_X;
  const pxRy = ry * ISO_Y;

  ctx.save();
  if (opts.shadow) {
    ctx.beginPath();
    ctx.ellipse(bot.x + 3, bot.y + 2, pxRx * 1.06, pxRy * 1.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(25, 22, 18, 0.14)";
    ctx.fill();
  }

  // Side cylinder with cylindrical shading
  ctx.beginPath();
  ctx.moveTo(bot.x - pxRx, bot.y);
  ctx.ellipse(bot.x, bot.y, pxRx, pxRy, 0, Math.PI, 0, true);
  ctx.lineTo(top.x + pxRx, top.y);
  ctx.ellipse(top.x, top.y, pxRx, pxRy, 0, 0, Math.PI, false);
  ctx.closePath();

  if (colors.side?.startsWith("#")) {
    const grad = ctx.createLinearGradient(bot.x - pxRx, bot.y, bot.x + pxRx, bot.y);
    grad.addColorStop(0, shadeHex(colors.side, 0.22));
    grad.addColorStop(0.32, shadeHex(colors.side, 0.34));
    grad.addColorStop(0.68, colors.side);
    grad.addColorStop(1, shadeHex(colors.side, -0.22));
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = colors.side;
  }
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Top face with radial sheen
  ctx.beginPath();
  ctx.ellipse(top.x, top.y, pxRx, pxRy, 0, 0, Math.PI * 2);
  if (colors.top?.startsWith("#")) {
    const tGrad = ctx.createRadialGradient(
      top.x - pxRx * 0.3,
      top.y - pxRy * 0.25,
      pxRx * 0.08,
      top.x,
      top.y,
      pxRx * 1.15
    );
    tGrad.addColorStop(0, shadeHex(colors.top, 0.24));
    tGrad.addColorStop(0.7, colors.top);
    tGrad.addColorStop(1, shadeHex(colors.top, -0.1));
    ctx.fillStyle = tGrad;
  } else {
    ctx.fillStyle = colors.top;
  }
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Subtle specular inner ring
  ctx.beginPath();
  ctx.ellipse(top.x, top.y, pxRx * 0.86, pxRy * 0.86, 0, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

/**
 * Multi-pane architectural glass curtain wall with mullions, brushed metal frame, and animated reflection.
 */
export function drawGlassCurtainWall(ctx, x1, y1, z1, x2, y2, z2, opts = {}) {
  const tint = opts.tint || "rgba(176, 214, 240, 0.24)";
  const frameColor = opts.frameColor || "rgba(52, 62, 74, 0.62)";
  const panes = opts.panes || 3;
  const t = opts.t || 0;

  const p0 = iso(x1, y1, z1);
  const p1 = iso(x2, y2, z1);
  const p2 = iso(x2, y2, z2);
  const p3 = iso(x1, y1, z2);

  ctx.save();
  // Glass gradient fill
  const grad = ctx.createLinearGradient(p3.x, p3.y, p1.x, p1.y);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.36)");
  grad.addColorStop(0.45, tint);
  grad.addColorStop(1, "rgba(255, 255, 255, 0.14)");
  drawPoly(ctx, [p0, p1, p2, p3], grad, frameColor, 1.3);

  // Clipped diagonal architectural glares
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.clip();

  const shift = ((t * 0.08) % 1) * 0.45;
  for (let g = 0; g < 2; g++) {
    const fA = (0.14 + g * 0.42 + shift) % 1.1;
    const fB = fA + 0.14;
    const ga = iso(x1 + (x2 - x1) * fA, y1 + (y2 - y1) * fA, z1);
    const gb = iso(x1 + (x2 - x1) * (fA + 0.12), y1 + (y2 - y1) * (fA + 0.12), z2);
    const gc = iso(x1 + (x2 - x1) * (fB + 0.12), y1 + (y2 - y1) * (fB + 0.12), z2);
    const gd = iso(x1 + (x2 - x1) * fB, y1 + (y2 - y1) * fB, z1);
    drawPoly(ctx, [ga, gd, gc, gb], "rgba(255, 255, 255, 0.22)");
  }
  ctx.restore();

  // Vertical mullions
  for (let i = 1; i < panes; i++) {
    const f = i / panes;
    const mx = x1 + (x2 - x1) * f;
    const my = y1 + (y2 - y1) * f;
    drawLine(ctx, iso(mx, my, z1), iso(mx, my, z2), frameColor, 1.0);
  }
  // Top handrail shimmer
  drawLine(ctx, p3, p2, "rgba(255, 255, 255, 0.72)", 1.4);
}

/**
 * Soft volumetric upward hologram cone with animated scan rings.
 */
export function drawHologramCone(ctx, cx, cy, zBase, rBase, zTop, rTop, colorHex, t = 0) {
  const b = iso(cx, cy, zBase);
  const top = iso(cx, cy, zTop);
  const bRx = rBase * ISO_X;
  const bRy = rBase * ISO_Y;
  const tRx = rTop * ISO_X;

  ctx.save();
  const grad = ctx.createLinearGradient(b.x, b.y, top.x, top.y);
  grad.addColorStop(0, hexToRgba(colorHex, 0.34));
  grad.addColorStop(0.55, hexToRgba(colorHex, 0.14));
  grad.addColorStop(1, hexToRgba(colorHex, 0.01));

  ctx.beginPath();
  ctx.moveTo(b.x - bRx, b.y);
  ctx.lineTo(top.x - tRx, top.y);
  ctx.lineTo(top.x + tRx, top.y);
  ctx.lineTo(b.x + bRx, b.y);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Base glowing emitter ring
  ctx.beginPath();
  ctx.ellipse(b.x, b.y, bRx, bRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(colorHex, 0.28);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(colorHex, 0.75);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Rising scanline ring inside cone
  const scanFrac = (t * 0.55) % 1;
  const sz = zBase + (zTop - zBase) * scanFrac;
  const sr = rBase + (rTop - rBase) * scanFrac;
  const sp = iso(cx, cy, sz);
  ctx.beginPath();
  ctx.ellipse(sp.x, sp.y, sr * ISO_X, sr * ISO_Y, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hexToRgba(colorHex, (1 - scanFrac) * 0.65);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

/**
 * Radial luminous orb with outer bloom halo.
 */
export function drawGlowOrb(ctx, x, y, radius, colorHex, coreColor = "#FFFFFF") {
  ctx.save();
  const bloom = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius * 2.5);
  bloom.addColorStop(0, hexToRgba(colorHex, 0.55));
  bloom.addColorStop(0.5, hexToRgba(colorHex, 0.18));
  bloom.addColorStop(1, hexToRgba(colorHex, 0));
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
  ctx.fillStyle = bloom;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = colorHex;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x - radius * 0.26, y - radius * 0.28, radius * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = coreColor;
  ctx.fill();
  ctx.restore();
}

/**
 * Sculpted architectural botanical tree with multi-cluster shaded foliage & gentle breeze sway.
 */
export function drawArchitecturalTree(ctx, x, y, z, scale = 1, phase = 0, t = 0) {
  const sway = Math.sin(t * 1.35 + phase) * 1.5;
  const base = iso(x, y, z);
  ctx.save();

  // Dappled directional ground shadow
  ctx.beginPath();
  ctx.ellipse(base.x + 8 * scale, base.y + 2 * scale, 16 * scale, 7.5 * scale, 0.1, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(28, 25, 20, 0.14)";
  ctx.fill();

  // Tapered warm timber trunk + small branch fork
  ctx.beginPath();
  ctx.moveTo(base.x - 2.3 * scale, base.y);
  ctx.lineTo(base.x + 2.3 * scale, base.y);
  ctx.lineTo(base.x + 1.4 * scale + sway * 0.3, base.y - 18 * scale);
  ctx.lineTo(base.x - 1.4 * scale + sway * 0.3, base.y - 18 * scale);
  ctx.closePath();
  ctx.fillStyle = "#7D5E43";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Multi-cluster sculptural canopy (shaded bottom -> mid -> sunlit top highlight)
  const clusters = [
    { dx: -7, dy: -21, rx: 9.5, ry: 7.5, c: "#3F7A52" },
    { dx: 7.5, dy: -20, rx: 9.2, ry: 7.2, c: "#356B47" },
    { dx: 0, dy: -25, rx: 13.5, ry: 10.2, c: "#4F8F62" },
    { dx: -4.5, dy: -31, rx: 9.2, ry: 7.4, c: "#64A774" },
    { dx: 4.5, dy: -30, rx: 8.5, ry: 6.8, c: "#549666" },
    { dx: -1.5, dy: -37, rx: 7.4, ry: 5.8, c: "#7EC28B" }
  ];

  for (const cl of clusters) {
    const cx = base.x + cl.dx * scale + sway * (Math.abs(cl.dy) / 34);
    const cy = base.y + cl.dy * scale;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cl.rx * scale, cl.ry * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = cl.c;
    ctx.fill();
    ctx.strokeStyle = "rgba(30, 42, 32, 0.55)";
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  // Sunlit leaf specular highlight
  ctx.beginPath();
  ctx.ellipse(
    base.x - 4 * scale + sway,
    base.y - 38.5 * scale,
    3.8 * scale,
    2.2 * scale,
    -0.25,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "rgba(225, 248, 224, 0.55)";
  ctx.fill();
  ctx.restore();
}

/**
 * Low architectural stone planter with manicured hedge bushes.
 */
export function drawPlanterBox(ctx, x1, y1, z, x2, y2, t = 0, phase = 0) {
  drawBox(ctx, x1, y1, z, x2, y2, z + 0.28, {
    top: "#DDD7CA",
    left: "#CCC4B4",
    right: "#B8AF9E"
  }, { lineWidth: 0.9, shadow: true, shadowOpacity: 0.09 });

  const steps = Math.max(2, Math.round(Math.max(x2 - x1, y2 - y1) * 2.2));
  for (let i = 0; i < steps; i++) {
    const f = (i + 0.5) / steps;
    const bx = x2 - x1 >= y2 - y1 ? x1 + (x2 - x1) * f : (x1 + x2) * 0.5;
    const by = y2 - y1 > x2 - x1 ? y1 + (y2 - y1) * f : (y1 + y2) * 0.5;
    const pt = iso(bx, by, z + 0.42);
    const sway = Math.sin(t * 1.5 + phase + i) * 0.7;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(pt.x + sway, pt.y, 7.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? "#4D8A5E" : "#5D9D6D";
    ctx.fill();
    ctx.strokeStyle = "rgba(30, 42, 32, 0.5)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(pt.x - 1.5 + sway, pt.y - 1.8, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#81C08D";
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Crisp miniature architectural office chair.
 */
export function drawChair(ctx, x, y, z, color = "#3D4249") {
  const b = iso(x, y, z);
  ctx.save();
  // Base star
  ctx.beginPath();
  ctx.ellipse(b.x, b.y, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(28, 25, 22, 0.16)";
  ctx.fill();
  // Seat cushion
  drawBox(ctx, x - 0.2, y - 0.2, z + 0.22, x + 0.2, y + 0.2, z + 0.34, {
    top: color,
    left: shadeHex(color, -0.15),
    right: shadeHex(color, -0.26)
  }, { lineWidth: 0.85, rim: false });
  // Backrest
  drawBox(ctx, x - 0.2, y - 0.2, z + 0.34, x - 0.1, y + 0.2, z + 0.78, {
    top: shadeHex(color, 0.12),
    left: color,
    right: shadeHex(color, -0.2)
  }, { lineWidth: 0.85, rim: false });
  ctx.restore();
}

/**
 * Subtle background studio colleague (intentionally smaller & calmer than Danilo's hero avatar).
 */
export function drawColleague(ctx, x, y, z, shirtColor, hairColor = "#2A2622", facingRight = true, t = 0) {
  const base = iso(x, y, z);
  const breathe = Math.sin(t * 2.0 + x * 1.7) * 0.6;
  ctx.save();
  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 1, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(23, 22, 20, 0.15)";
  ctx.fill();

  // Legs
  ctx.strokeStyle = "#363330";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(base.x - 1.8, base.y);
  ctx.lineTo(base.x - 1.8, base.y - 7.5);
  ctx.moveTo(base.x + 1.8, base.y);
  ctx.lineTo(base.x + 1.8, base.y - 7.5);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.roundRect(base.x - 5, base.y - 18.5 + breathe, 10, 12, 3.5);
  ctx.fillStyle = shirtColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(base.x, base.y - 23.5 + breathe, 4.3, 0, Math.PI * 2);
  ctx.fillStyle = "#F0C8A4";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Hair
  ctx.beginPath();
  ctx.arc(base.x + (facingRight ? -0.5 : 0.5), base.y - 24.7 + breathe, 4.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.restore();
}

/**
 * Emissive radial spotlight / ambient glow pool projected onto an isometric floor plane.
 */
export function drawSpotlightPool(ctx, cx, cy, z, rx, ry, colorHex, alpha = 0.25) {
  const p = iso(cx, cy, z);
  const pxRx = rx * ISO_X;
  const pxRy = ry * ISO_Y;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, pxRy / Math.max(1, pxRx));
  const grad = ctx.createRadialGradient(0, 0, pxRx * 0.08, 0, 0, pxRx);
  grad.addColorStop(0, hexToRgba(colorHex, alpha));
  grad.addColorStop(0.55, hexToRgba(colorHex, alpha * 0.35));
  grad.addColorStop(1, hexToRgba(colorHex, 0));
  ctx.beginPath();
  ctx.arc(0, 0, pxRx, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

/**
 * True 3D-rotated octahedral crystal projected into isometric space with depth-sorted shaded faces.
 */
export function drawRotatingOctahedron(ctx, cx, cy, cz, rXY, rZ, angle, palette) {
  const top = iso(cx, cy, cz + rZ);
  const bot = iso(cx, cy, cz - rZ);
  const ring = [];
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    const vx = Math.cos(a) * rXY;
    const vy = Math.sin(a) * rXY;
    ring.push({ pt: iso(cx + vx, cy + vy, cz), depth: vx + vy });
  }

  const faces = [];
  for (let i = 0; i < 4; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % 4];
    const avgDepth = (a.depth + b.depth) * 0.5;
    faces.push({
      pts: [top, a.pt, b.pt],
      depth: avgDepth + 0.05,
      fill: avgDepth > 0 ? palette.topLight : palette.topDark
    });
    faces.push({
      pts: [bot, a.pt, b.pt],
      depth: avgDepth - 0.05,
      fill: avgDepth > 0 ? palette.botLight : palette.botDark
    });
  }

  faces.sort((u, v) => u.depth - v.depth);
  for (const f of faces) {
    drawPoly(ctx, f.pts, f.fill, palette.stroke || "rgba(255, 255, 255, 0.85)", 0.9);
  }
}

/**
 * True 3D-rotated wireframe neural geodesic cage (dual tilted rings + meridian nodes).
 */
export function drawRotatingNeuralCage(ctx, cx, cy, cz, radius, t, colorHex) {
  const c = iso(cx, cy, cz);
  const segs = 8;
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const a = t * 0.85 + (i * Math.PI * 2) / segs;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    const z = Math.sin(a * 2 + t * 1.4) * (radius * 0.42);
    pts.push(iso(cx + x, cy + y, cz + z));
  }

  ctx.save();
  ctx.strokeStyle = hexToRgba(colorHex, 0.55);
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.stroke();

  // Cross-links through center
  for (let i = 0; i < segs; i += 2) {
    drawLine(ctx, c, pts[i], hexToRgba(colorHex, 0.35), 0.9);
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF4E4";
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Soft dreamlike floating cloud wisp drifting beneath the Escher citadel.
 */
export function drawDreamCloud(ctx, x, y, scale = 1, alpha = 0.55) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 22 * scale, y + 3 * scale, 26 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 24 * scale, y + 3 * scale, 24 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 6 * scale, y - 6 * scale, 20 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Escher-inspired floating architectural island terrace with recessed arch colonnades,
 * cantilevered cornice, LED accent trim, and a softly levitating stone counterweight echo underneath.
 */
export function drawEscherIsland(ctx, x1, y1, zTop, x2, y2, depth, colors, accentColor, hp = 0, t = 0) {
  const zBot = zTop - depth;
  const corniceH = 0.24;

  // Ethereal soft shadow projected far below in the mist
  const dropOff = 1.15;
  const mistShadow = [
    iso(x1 + 0.2, y1 + 0.2, zBot - dropOff),
    iso(x2 + 0.2, y1 + 0.2, zBot - dropOff),
    iso(x2 + 0.2, y2 + 0.2, zBot - dropOff),
    iso(x1 + 0.2, y2 + 0.2, zBot - dropOff)
  ];
  drawPoly(ctx, mistShadow, "rgba(42, 36, 30, 0.06)");

  // Floating Escher architectural counterweight crystal/plinth hovering subtly below the island!
  const bob = Math.sin(t * 1.3 + x1 * 0.7 + y1 * 0.5) * 0.08;
  const cx = (x1 + x2) * 0.5;
  const cy = (y1 + y2) * 0.5;
  drawBox(
    ctx,
    cx - 0.55,
    cy - 0.55,
    zBot - 0.52 + bob,
    cx + 0.55,
    cy + 0.55,
    zBot - 0.22 + bob,
    {
      top: shadeHex(colors.left, 0.05),
      left: shadeHex(colors.left, -0.14),
      right: shadeHex(colors.right, -0.22)
    },
    { lineWidth: 0.85, rim: false }
  );

  // Tapered recessed stone under-body
  const inset = 0.14;
  drawBox(
    ctx,
    x1 + inset,
    y1 + inset,
    zBot,
    x2 - inset,
    y2 - inset,
    zTop - corniceH,
    {
      top: colors.left,
      left: shadeHex(colors.left, -0.06),
      right: shadeHex(colors.right, -0.1)
    },
    { lineWidth: 1.0, rim: false }
  );

  // Carved semicircular Escher arches on Front-Left face (y = y2 - inset) and Front-Right face (x = x2 - inset)
  const archW = 0.72;
  const archH = Math.min(depth - corniceH - 0.12, 0.65);
  const flSpan = x2 - x1 - inset * 2;
  const flCount = Math.max(2, Math.floor(flSpan / 1.15));
  for (let i = 0; i < flCount; i++) {
    const ax = x1 + inset + ((i + 0.5) / flCount) * flSpan;
    const pBL = iso(ax - archW * 0.42, y2 - inset + 0.01, zBot + 0.02);
    const pBR = iso(ax + archW * 0.42, y2 - inset + 0.01, zBot + 0.02);
    const pTL = iso(ax - archW * 0.42, y2 - inset + 0.01, zBot + archH * 0.55);
    const pTR = iso(ax + archW * 0.42, y2 - inset + 0.01, zBot + archH * 0.55);
    const pTop = iso(ax, y2 - inset + 0.01, zBot + archH);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pBL.x, pBL.y);
    ctx.lineTo(pTL.x, pTL.y);
    ctx.quadraticCurveTo(pTop.x, pTop.y - 4, pTR.x, pTR.y);
    ctx.lineTo(pBR.x, pBR.y);
    ctx.closePath();
    ctx.fillStyle = "rgba(38, 33, 29, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "rgba(38, 33, 29, 0.35)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  const frSpan = y2 - y1 - inset * 2;
  const frCount = Math.max(2, Math.floor(frSpan / 1.15));
  for (let i = 0; i < frCount; i++) {
    const ay = y1 + inset + ((i + 0.5) / frCount) * frSpan;
    const pBL = iso(x2 - inset + 0.01, ay - archW * 0.42, zBot + 0.02);
    const pBR = iso(x2 - inset + 0.01, ay + archW * 0.42, zBot + 0.02);
    const pTL = iso(x2 - inset + 0.01, ay - archW * 0.42, zBot + archH * 0.55);
    const pTR = iso(x2 - inset + 0.01, ay + archW * 0.42, zBot + archH * 0.55);
    const pTop = iso(x2 - inset + 0.01, ay, zBot + archH);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pBL.x, pBL.y);
    ctx.lineTo(pTL.x, pTL.y);
    ctx.quadraticCurveTo(pTop.x, pTop.y - 4, pTR.x, pTR.y);
    ctx.lineTo(pBR.x, pBR.y);
    ctx.closePath();
    ctx.fillStyle = "rgba(28, 24, 21, 0.28)";
    ctx.fill();
    ctx.strokeStyle = "rgba(28, 24, 21, 0.4)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  // Cantilevered upper architectural deck cornice
  drawBox(ctx, x1, y1, zTop - corniceH, x2, y2, zTop, colors, { lineWidth: 1.15 });

  // Recessed glowing accent trim along front cornice edges
  if (accentColor) {
    const zMid = zTop - corniceH * 0.52;
    const glowAlpha = 0.62 + hp * 0.38;
    drawLine(ctx, iso(x1 + 0.1, y2 + 0.01, zMid), iso(x2 - 0.05, y2 + 0.01, zMid), hexToRgba(accentColor, glowAlpha), 2.2);
    drawLine(ctx, iso(x2 + 0.01, y1 + 0.1, zMid), iso(x2 + 0.01, y2 - 0.05, zMid), hexToRgba(accentColor, glowAlpha * 0.82), 2.2);
  }
}

/**
 * Real 3D isometric stone staircase / sky-bridge linking two elevations along X or Y axis,
 * complete with individual treads, risers, stepped undercarriage, and sleek Escher handrails.
 */
export function drawEscherStaircase(ctx, xA, yA, zA, xB, yB, zB, width = 0.78, steps = 6, opts = {}) {
  const colors = opts.colors || { top: "#F4EFE5", left: "#DCD3C2", right: "#C8BDA9" };
  const railColor = opts.railColor || "rgba(62, 55, 48, 0.68)";
  const accent = opts.accent || null;
  const alongX = Math.abs(xB - xA) >= Math.abs(yB - yA);
  const halfW = width * 0.5;
  const thickness = opts.thickness || 0.28;

  // Build steps sorted back-to-front so painter's order is always exact!
  const stepList = [];
  for (let i = 0; i < steps; i++) {
    const f0 = i / steps;
    const f1 = (i + 1) / steps;
    const zTop = zA + (zB - zA) * ((i + 0.5) / steps);
    const zBase = zTop - thickness;
    let sx1, sy1, sx2, sy2;
    if (alongX) {
      const xa = xA + (xB - xA) * f0;
      const xb = xA + (xB - xA) * f1;
      sx1 = Math.min(xa, xb);
      sx2 = Math.max(xa, xb);
      sy1 = yA - halfW;
      sy2 = yA + halfW;
    } else {
      const ya = yA + (yB - yA) * f0;
      const yb = yA + (yB - yA) * f1;
      sx1 = xA - halfW;
      sx2 = xA + halfW;
      sy1 = Math.min(ya, yb);
      sy2 = Math.max(ya, yb);
    }
    stepList.push({ sx1, sy1, sx2, sy2, zBase, zTop, depth: sx1 + sx2 + sy1 + sy2 });
  }

  stepList.sort((a, b) => a.depth - b.depth);

  for (const st of stepList) {
    drawBox(ctx, st.sx1, st.sy1, st.zBase, st.sx2, st.sy2, st.zTop, colors, {
      lineWidth: 0.85,
      rim: true
    });
  }

  // Sleek Escher architectural side handrails
  const railH = 0.42;
  if (alongX) {
    const s1a = iso(xA, yA - halfW, zA + railH);
    const s1b = iso(xB, yB - halfW, zB + railH);
    const s2a = iso(xA, yA + halfW, zA + railH);
    const s2b = iso(xB, yB + halfW, zB + railH);
    // Back rail + posts
    drawLine(ctx, iso(xA, yA - halfW, zA), s1a, railColor, 1.1);
    drawLine(ctx, iso(xB, yB - halfW, zB), s1b, railColor, 1.1);
    drawLine(ctx, s1a, s1b, railColor, 1.35);
    // Front rail + posts
    drawLine(ctx, iso(xA, yA + halfW, zA), s2a, railColor, 1.1);
    drawLine(ctx, iso(xB, yB + halfW, zB), s2b, railColor, 1.1);
    drawLine(ctx, s2a, s2b, accent ? hexToRgba(accent, 0.72) : railColor, 1.45);
  } else {
    const s1a = iso(xA - halfW, yA, zA + railH);
    const s1b = iso(xB - halfW, yB, zB + railH);
    const s2a = iso(xA + halfW, yA, zA + railH);
    const s2b = iso(xB + halfW, yB, zB + railH);
    drawLine(ctx, iso(xA - halfW, yA, zA), s1a, railColor, 1.1);
    drawLine(ctx, iso(xB - halfW, yB, zB), s1b, railColor, 1.1);
    drawLine(ctx, s1a, s1b, railColor, 1.35);
    drawLine(ctx, iso(xA + halfW, yA, zA), s2a, railColor, 1.1);
    drawLine(ctx, iso(xB + halfW, yB, zB), s2b, railColor, 1.1);
    drawLine(ctx, s2a, s2b, accent ? hexToRgba(accent, 0.72) : railColor, 1.45);
  }
}

/**
 * Sculptural Monument-Valley / Escher architectural portal archway.
 */
export function drawEscherPortal(ctx, cx, cy, zBase, axis = "x", span = 1.25, height = 1.85, colors = null) {
  const pal = colors || { top: "#F7F3EA", left: "#E4DCCE", right: "#D1C7B5" };
  const pillarW = 0.24;
  const half = span * 0.5;
  if (axis === "x") {
    // Two pillars along X, lintel across X
    drawBox(ctx, cx - half, cy - 0.14, zBase, cx - half + pillarW, cy + 0.14, zBase + height, pal, { shadow: true });
    drawBox(ctx, cx + half - pillarW, cy - 0.14, zBase, cx + half, cy + 0.14, zBase + height, pal, { shadow: true });
    drawBox(ctx, cx - half - 0.08, cy - 0.18, zBase + height, cx + half + 0.08, cy + 0.18, zBase + height + 0.26, pal);
  } else {
    // Two pillars along Y, lintel across Y
    drawBox(ctx, cx - 0.14, cy - half, zBase, cx + 0.14, cy - half + pillarW, zBase + height, pal, { shadow: true });
    drawBox(ctx, cx - 0.14, cy + half - pillarW, zBase, cx + 0.14, cy + half, zBase + height, pal, { shadow: true });
    drawBox(ctx, cx - 0.18, cy - half - 0.08, zBase + height, cx + 0.18, cy + half + 0.08, zBase + height + 0.26, pal);
  }
}

/**
 * Dreamy cascading turquoise light-waterfall pouring gently off a floating garden island.
 */
export function drawWaterfallRibbon(ctx, x, y, zTop, zBot, width = 0.42, t = 0) {
  const pTL = iso(x - width * 0.5, y, zTop);
  const pTR = iso(x + width * 0.5, y, zTop);
  const pBR = iso(x + width * 0.5, y, zBot);
  const pBL = iso(x - width * 0.5, y, zBot);

  ctx.save();
  const grad = ctx.createLinearGradient(pTL.x, pTL.y, pBL.x, pBL.y);
  grad.addColorStop(0, "rgba(110, 214, 224, 0.82)");
  grad.addColorStop(0.55, "rgba(110, 214, 224, 0.45)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  drawPoly(ctx, [pTL, pTR, pBR, pBL], grad);

  // Shimmering falling foam streaks
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.7 + i * 0.25) % 1;
    const z1 = zTop - f * (zTop - zBot);
    const z2 = Math.max(zBot, z1 - 0.45);
    const ox = ((i - 1.5) / 3) * width * 0.7;
    drawLine(ctx, iso(x + ox, y, z1), iso(x + ox, y, z2), "rgba(255, 255, 255, 0.78)", 1.3);
  }
  ctx.restore();
}


