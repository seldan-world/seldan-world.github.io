import { ZONES } from "./data.js";

const LOGICAL_W = 1160;
const LOGICAL_H = 760;
const ORIGIN_X = 580;
const ORIGIN_Y = 175;
const ISO_X = 34;
const ISO_Y = 17;
const ISO_Z = 19;

const INK = "#1D1B18";
const INK_SOFT = "rgba(29, 27, 24, 0.32)";

function iso(x, y, z = 0) {
  return {
    x: ORIGIN_X + (x - y) * ISO_X,
    y: ORIGIN_Y + (x + y) * ISO_Y - z * ISO_Z
  };
}

function pointInPoly(px, py, poly) {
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

function drawPoly(ctx, pts, fill, stroke = null, lineWidth = 1.2) {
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

function drawLine(ctx, a, b, stroke, lineWidth = 1.2, dash = null) {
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

function drawBox(ctx, x1, y1, z1, x2, y2, z2, colors, stroke = INK, lineWidth = 1.15) {
  const { top, left, right } = colors;
  // Front-left face (y = y2)
  const fl = [iso(x1, y2, z1), iso(x2, y2, z1), iso(x2, y2, z2), iso(x1, y2, z2)];
  // Front-right face (x = x2)
  const fr = [iso(x2, y1, z1), iso(x2, y2, z1), iso(x2, y2, z2), iso(x2, y1, z2)];
  // Top face (z = z2)
  const tp = [iso(x1, y1, z2), iso(x2, y1, z2), iso(x2, y2, z2), iso(x1, y2, z2)];

  drawPoly(ctx, fl, left, stroke, lineWidth);
  drawPoly(ctx, fr, right, stroke, lineWidth);
  drawPoly(ctx, tp, top, stroke, lineWidth);
}

function drawDisc(ctx, cx, cy, z, rx, ry, h, colors, stroke = INK) {
  const bot = iso(cx, cy, z);
  const top = iso(cx, cy, z + h);
  const pxRx = rx * ISO_X;
  const pxRy = ry * ISO_Y;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bot.x - pxRx, bot.y);
  ctx.ellipse(bot.x, bot.y, pxRx, pxRy, 0, Math.PI, 0, true);
  ctx.lineTo(top.x + pxRx, top.y);
  ctx.ellipse(top.x, top.y, pxRx, pxRy, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = colors.side;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.ellipse(top.x, top.y, pxRx, pxRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = colors.top;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlassPanel(ctx, x1, y1, z1, x2, y2, z2, tint = "rgba(186, 220, 245, 0.36)") {
  const pts = [iso(x1, y1, z1), iso(x2, y2, z1), iso(x2, y2, z2), iso(x1, y1, z2)];
  drawPoly(ctx, pts, tint, "rgba(46, 102, 184, 0.52)", 1.15);
  // Subtle diagonal architectural glare
  const g1a = iso(x1 + (x2 - x1) * 0.2, y1 + (y2 - y1) * 0.2, z1 + (z2 - z1) * 0.12);
  const g1b = iso(x1 + (x2 - x1) * 0.45, y1 + (y2 - y1) * 0.45, z2 - (z2 - z1) * 0.12);
  drawLine(ctx, g1a, g1b, "rgba(255, 255, 255, 0.68)", 1.6);
  const g2a = iso(x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, z1 + (z2 - z1) * 0.18);
  const g2b = iso(x1 + (x2 - x1) * 0.72, y1 + (y2 - y1) * 0.72, z2 - (z2 - z1) * 0.25);
  drawLine(ctx, g2a, g2b, "rgba(255, 255, 255, 0.48)", 1.1);
}

function drawPerson(ctx, x, y, z, shirtColor, hairColor = "#2A2622", facingRight = true) {
  const base = iso(x, y, z);
  ctx.save();
  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 1, 7.5, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(23, 22, 20, 0.16)";
  ctx.fill();

  // Legs
  ctx.strokeStyle = "#2E2C29";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(base.x - 2, base.y);
  ctx.lineTo(base.x - 2, base.y - 8);
  ctx.moveTo(base.x + 2, base.y);
  ctx.lineTo(base.x + 2, base.y - 8);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.roundRect(base.x - 5.5, base.y - 20, 11, 13, 4);
  ctx.fillStyle = shirtColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(base.x, base.y - 25.5, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = "#F1C9A5";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Hair cap
  ctx.beginPath();
  ctx.arc(base.x + (facingRight ? -0.6 : 0.6), base.y - 26.8, 4.7, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = hairColor;
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx, x, y, z, scale = 1, phase = 0, t = 0) {
  const sway = Math.sin(t * 1.4 + phase) * 1.3;
  const base = iso(x, y, z);
  ctx.save();
  // Shadow
  ctx.beginPath();
  ctx.ellipse(base.x + 4, base.y + 1, 14 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(23, 22, 20, 0.12)";
  ctx.fill();

  // Trunk
  ctx.beginPath();
  ctx.moveTo(base.x - 2 * scale, base.y);
  ctx.lineTo(base.x + 2 * scale, base.y);
  ctx.lineTo(base.x + 1.4 * scale + sway * 0.3, base.y - 16 * scale);
  ctx.lineTo(base.x - 1.4 * scale + sway * 0.3, base.y - 16 * scale);
  ctx.closePath();
  ctx.fillStyle = "#7D6148";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Layered botanical canopy
  const layers = [
    { dy: -22, rx: 14, ry: 11, color: "#4D8A5E" },
    { dy: -30, rx: 11.5, ry: 9.5, color: "#5FA170" },
    { dy: -37, rx: 7.5, ry: 6.5, color: "#78B886" }
  ];
  for (const l of layers) {
    ctx.beginPath();
    ctx.ellipse(
      base.x + sway * (Math.abs(l.dy) / 36),
      base.y + l.dy * scale,
      l.rx * scale,
      l.ry * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = l.color;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawRoundedChip(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export class IsometricWorld {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onHover = options.onHover || (() => {});
    this.onSelect = options.onSelect || (() => {});
    this.lang = options.lang || "en";

    this.hoveredId = null;
    this.externalHoverId = null;
    this.selectedId = null;
    this.hoverProgress = Object.fromEntries(ZONES.map((z) => [z.id, 0]));
    this.zoneScreenPolys = {};
    this.zoneAnchors = {};

    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.startTime = performance.now();
    this.rafId = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerLeave = this.handlePointerLeave.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.renderFrame = this.renderFrame.bind(this);

    this.canvas.addEventListener("mousemove", this.handlePointerMove);
    this.canvas.addEventListener("mouseleave", this.handlePointerLeave);
    this.canvas.addEventListener("click", this.handleClick);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas.parentElement || this.canvas);

    this.resize();
    this.startLoop();
  }

  setLang(lang) {
    this.lang = lang;
    if (this.reducedMotion) this.draw(0);
  }

  setExternalHover(zoneId) {
    this.externalHoverId = zoneId || null;
    if (this.reducedMotion) this.draw(0);
  }

  setSelectedZone(zoneId) {
    this.selectedId = zoneId || null;
    if (this.reducedMotion) this.draw(0);
  }

  resize() {
    const parent = this.canvas.parentElement || this.canvas;
    const rect = parent.getBoundingClientRect();
    const cssW = Math.max(320, rect.width);
    const cssH = Math.max(260, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);

    const sx = cssW / LOGICAL_W;
    const sy = cssH / LOGICAL_H;
    this.scale = Math.min(sx, sy);
    this.offsetX = (cssW - LOGICAL_W * this.scale) * 0.5;
    this.offsetY = (cssH - LOGICAL_H * this.scale) * 0.5;

    this.renderFrame();
  }

  startLoop() {
    this.draw(0);
    if (this.reducedMotion) {
      return;
    }
    const tick = (now) => {
      const t = (now - this.startTime) * 0.001;
      this.updateHoverEasing();
      this.draw(t);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  renderFrame() {
    const t = (performance.now() - this.startTime) * 0.001;
    this.draw(t);
  }

  updateHoverEasing() {
    const active = this.externalHoverId || this.hoveredId;
    for (const z of ZONES) {
      const target = z.id === active ? 1 : 0;
      const cur = this.hoverProgress[z.id];
      this.hoverProgress[z.id] = cur + (target - cur) * 0.18;
    }
  }

  toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.offsetX) / this.scale;
    const y = (clientY - rect.top - this.offsetY) / this.scale;
    return { x, y };
  }

  toCssCoords(lx, ly) {
    return {
      x: this.offsetX + lx * this.scale,
      y: this.offsetY + ly * this.scale
    };
  }

  hitTest(lx, ly) {
    // Check zones in reverse draw order (front-most first)
    const sorted = this.getDrawOrderZones();
    for (let i = sorted.length - 1; i >= 0; i--) {
      const z = sorted[i];
      const poly = this.zoneScreenPolys[z.id];
      if (poly && pointInPoly(lx, ly, poly)) {
        return z.id;
      }
    }
    return null;
  }

  handlePointerMove(e) {
    const { x, y } = this.toLogical(e.clientX, e.clientY);
    const hit = this.hitTest(x, y);
    if (hit !== this.hoveredId) {
      this.hoveredId = hit;
      this.canvas.style.cursor = hit ? "pointer" : "default";
      const anchor = hit ? this.zoneAnchors[hit] : null;
      this.onHover(hit, anchor ? this.toCssCoords(anchor.x, anchor.y) : null);
      if (this.reducedMotion) {
        this.updateHoverEasing();
        this.draw(0);
      }
    } else if (hit && this.zoneAnchors[hit]) {
      const anchor = this.zoneAnchors[hit];
      this.onHover(hit, this.toCssCoords(anchor.x, anchor.y));
    }
  }

  handlePointerLeave() {
    if (this.hoveredId !== null) {
      this.hoveredId = null;
      this.canvas.style.cursor = "default";
      this.onHover(null, null);
      if (this.reducedMotion) {
        this.updateHoverEasing();
        this.draw(0);
      }
    }
  }

  handleClick(e) {
    const { x, y } = this.toLogical(e.clientX, e.clientY);
    const hit = this.hitTest(x, y);
    if (hit) {
      this.onSelect(hit);
    }
  }

  getDrawOrderZones() {
    return [...ZONES].sort((a, b) => {
      const da = (a.grid.x1 + a.grid.x2 + a.grid.y1 + a.grid.y2) * 0.5;
      const db = (b.grid.x1 + b.grid.x2 + b.grid.y1 + b.grid.y2) * 0.5;
      return da - db;
    });
  }

  computeZoneHitPoly(zone, liftZ = 0, topHeight = 2.6) {
    const { x1, y1, x2, y2 } = zone.grid;
    const pad = 0.2;
    const ax1 = x1 - pad;
    const ay1 = y1 - pad;
    const ax2 = x2 + pad;
    const ay2 = y2 + pad;
    const zTop = topHeight + liftZ;
    // Outer silhouette hexagon of an axis-aligned isometric bounding box
    return [
      iso(ax1, ay1, zTop),
      iso(ax2, ay1, zTop),
      iso(ax2, ay1, 0),
      iso(ax2, ay2, 0),
      iso(ax1, ay2, 0),
      iso(ax1, ay2, zTop)
    ];
  }

  draw(t) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.scale(this.dpr, this.dpr);
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // 1. Base architectural plinth & ground slab
    this.drawBaseSlab(ctx, t);

    // 2. Data floor conduits from central Data & Cloud core to other wings
    this.drawFloorConduits(ctx, t);

    // 3. Draw 7 architectural wings back-to-front
    const activeHover = this.externalHoverId || this.hoveredId;
    const ordered = this.getDrawOrderZones();

    for (const zone of ordered) {
      const hp = this.hoverProgress[zone.id] || 0;
      const isSelected = this.selectedId === zone.id;
      const isDimmed = activeHover && activeHover !== zone.id;

      ctx.save();
      if (isDimmed) {
        ctx.globalAlpha = 0.72;
      }

      const lift = hp * 0.14;
      this.drawZoneFootprintHighlight(ctx, zone, hp, isSelected);

      switch (zone.id) {
        case "ai-lab":
          this.drawAiLab(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.6);
          this.zoneAnchors[zone.id] = iso(2.8, 2.7, 4.1 + lift);
          break;
        case "leadership":
          this.drawLeadershipWing(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.4);
          this.zoneAnchors[zone.id] = iso(9.7, 2.5, 3.9 + lift);
          break;
        case "career":
          this.drawCareerWing(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.5);
          this.zoneAnchors[zone.id] = iso(2.5, 7.7, 4.0 + lift);
          break;
        case "data-cloud":
          this.drawDataCloudCore(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 4.0);
          this.zoneAnchors[zone.id] = iso(7.4, 7.4, 4.4 + lift);
          break;
        case "industries":
          this.drawIndustriesWing(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.8);
          this.zoneAnchors[zone.id] = iso(11.8, 7.6, 4.3 + lift);
          break;
        case "craft":
          this.drawCraftWing(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.2);
          this.zoneAnchors[zone.id] = iso(3.1, 11.9, 3.6 + lift);
          break;
        case "credentials":
          this.drawCredentialsWing(ctx, zone, t, lift);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.4);
          this.zoneAnchors[zone.id] = iso(9.6, 11.9, 3.8 + lift);
          break;
      }
      ctx.restore();
    }

    // 4. Floating crisp numbered pins (01-07) always legible on top
    for (const zone of ordered) {
      const hp = this.hoverProgress[zone.id] || 0;
      const isSelected = this.selectedId === zone.id;
      const anchor = this.zoneAnchors[zone.id];
      if (anchor) {
        this.drawPin(ctx, anchor.x, anchor.y, zone, hp, isSelected);
      }
    }

    ctx.restore();
  }

  drawBaseSlab(ctx) {
    // Soft ambient shadow under the studio slab
    const sh = [
      iso(-0.2, 0.2, -0.95),
      iso(14.3, 0.2, -0.95),
      iso(14.3, 14.3, -0.95),
      iso(-0.2, 14.3, -0.95)
    ];
    drawPoly(ctx, sh, "rgba(23, 22, 20, 0.09)");

    // Main architectural warm limestone plinth (0..14 x 0..14)
    drawBox(
      ctx,
      0,
      0,
      -0.85,
      14,
      14,
      0,
      {
        top: "#F3EFE6",
        left: "#DDD6C7",
        right: "#CFC7B6"
      },
      INK,
      1.35
    );

    // Subtle courtyard paving grid
    ctx.save();
    for (let i = 1; i < 14; i++) {
      drawLine(ctx, iso(i, 0, 0), iso(i, 14, 0), "rgba(29, 27, 24, 0.055)", 0.8);
      drawLine(ctx, iso(0, i, 0), iso(14, i, 0), "rgba(29, 27, 24, 0.055)", 0.8);
    }
    ctx.restore();

    // Subtle walkways between wings
    const aisleV = [iso(4.9, 0.3, 0.01), iso(5.4, 0.3, 0.01), iso(5.4, 13.7, 0.01), iso(4.9, 13.7, 0.01)];
    drawPoly(ctx, aisleV, "rgba(220, 214, 200, 0.55)");
    const aisleH = [iso(0.3, 5.0, 0.01), iso(13.7, 5.0, 0.01), iso(13.7, 5.4, 0.01), iso(0.3, 5.4, 0.01)];
    drawPoly(ctx, aisleH, "rgba(220, 214, 200, 0.55)");
    const aisleH2 = [iso(0.3, 9.8, 0.01), iso(13.7, 9.8, 0.01), iso(13.7, 10.2, 0.01), iso(0.3, 10.2, 0.01)];
    drawPoly(ctx, aisleH2, "rgba(220, 214, 200, 0.55)");
  }

  drawFloorConduits(ctx, t) {
    const paths = [
      { pts: [[6.2, 5.4], [6.2, 4.8], [3.8, 4.8], [3.8, 4.5]], color: "#D96B27" },
      { pts: [[8.5, 5.4], [8.5, 4.6]], color: "#2B7A5B" },
      { pts: [[5.4, 7.4], [4.4, 7.4]], color: "#7B5EA7" },
      { pts: [[9.4, 7.4], [10.2, 7.4]], color: "#C89B2B" },
      { pts: [[6.2, 9.4], [6.2, 10.0], [3.8, 10.0], [3.8, 10.4]], color: "#C44B4B" },
      { pts: [[8.6, 9.4], [8.6, 10.4]], color: "#3C8491" }
    ];

    for (let idx = 0; idx < paths.length; idx++) {
      const p = paths[idx];
      ctx.save();
      ctx.beginPath();
      p.pts.forEach(([x, y], i) => {
        const pt = iso(x, y, 0.02);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = "rgba(46, 102, 184, 0.26)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      // Animated data pulse travelling along conduit
      const seg = p.pts;
      const frac = (t * 0.45 + idx * 0.19) % 1;
      const totalSegs = seg.length - 1;
      const segPos = frac * totalSegs;
      const sIdx = Math.min(totalSegs - 1, Math.floor(segPos));
      const localT = segPos - sIdx;
      const px = seg[sIdx][0] + (seg[sIdx + 1][0] - seg[sIdx][0]) * localT;
      const py = seg[sIdx][1] + (seg[sIdx + 1][1] - seg[sIdx][1]) * localT;
      const dot = iso(px, py, 0.04);

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 3.1, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }
  }

  drawZoneFootprintHighlight(ctx, zone, hp, isSelected) {
    const { x1, y1, x2, y2 } = zone.grid;
    const pad = 0.08;
    const base = [
      iso(x1 - pad, y1 - pad, 0.02),
      iso(x2 + pad, y1 - pad, 0.02),
      iso(x2 + pad, y2 + pad, 0.02),
      iso(x1 - pad, y2 + pad, 0.02)
    ];

    if (hp > 0.02 || isSelected) {
      const alpha = Math.max(hp, isSelected ? 0.85 : 0);
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha * 0.25);
      drawPoly(ctx, base, zone.accent);
      ctx.globalAlpha = Math.min(1, alpha * 0.95);
      drawPoly(ctx, base, null, zone.accent, isSelected ? 2.4 : 2);
      ctx.restore();
    } else {
      drawPoly(ctx, base, null, "rgba(29, 27, 24, 0.14)", 0.9);
    }
  }

  drawAiLab(ctx, zone, t, lift) {
    const z0 = lift;
    // Elevated terrace platform
    drawBox(ctx, 0.6, 0.6, z0, 5.0, 4.8, z0 + 0.32, {
      top: "#FAF4EC",
      left: "#E9DFCF",
      right: "#DDD0BD"
    });
    // Back structural wall
    drawBox(ctx, 0.65, 0.65, z0 + 0.32, 4.95, 0.95, z0 + 2.85, {
      top: "#F6ECE0",
      left: "#ECE0D1",
      right: "#DFD0BE"
    });
    // Left structural wing wall
    drawBox(ctx, 0.65, 0.95, z0 + 0.32, 0.95, 4.6, z0 + 2.85, {
      top: "#F6ECE0",
      left: "#ECE0D1",
      right: "#DFD0BE"
    });

    // Wall accent banner (Agentic AI strip)
    drawBox(ctx, 1.4, 0.96, z0 + 1.4, 4.3, 1.02, z0 + 2.35, {
      top: "#2A2522",
      left: "#24201D",
      right: "#1B1815"
    });
    // Animated AI prompt wave lines on wall screen
    for (let i = 0; i < 4; i++) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.1 + i * 0.7));
      const a = iso(1.65, 1.03, z0 + 2.12 - i * 0.18);
      const b = iso(1.65 + 1.2 * pulse + 0.7, 1.03, z0 + 2.12 - i * 0.18);
      drawLine(ctx, a, b, i === 0 ? "#D96B27" : "#F3B686", 2.2);
    }

    // LLM Rack on left side
    drawBox(ctx, 1.15, 1.35, z0 + 0.32, 1.85, 2.2, z0 + 2.1, {
      top: "#3A3532",
      left: "#2F2B28",
      right: "#24211E"
    });
    for (let r = 0; r < 5; r++) {
      const led = iso(1.86, 1.55 + r * 0.1, z0 + 1.9 - r * 0.26);
      ctx.beginPath();
      ctx.arc(led.x, led.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = (Math.floor(t * 3 + r) % 2 === 0) ? "#D96B27" : "#70C1B3";
      ctx.fill();
    }

    // Central Holographic Multi-Agent Pedestal & Orbiting Nodes
    drawDisc(ctx, 3.25, 2.95, z0 + 0.32, 0.85, 0.85, 0.62, {
      top: "#EFE8DC",
      side: "#D2C6B4"
    });
    const coreZ = z0 + 1.45 + Math.sin(t * 2.2) * 0.12;
    const corePt = iso(3.25, 2.95, coreZ);
    ctx.save();
    ctx.beginPath();
    ctx.arc(corePt.x, corePt.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(217, 107, 39, 0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(corePt.x, corePt.y, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#D96B27";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 4 Orbiting Agent Nodes connected to center
    for (let k = 0; k < 4; k++) {
      const ang = t * 1.15 + (k * Math.PI) / 2;
      const nx = 3.25 + Math.cos(ang) * 0.88;
      const ny = 2.95 + Math.sin(ang) * 0.88;
      const nz = coreZ + Math.sin(t * 2.4 + k) * 0.14;
      const np = iso(nx, ny, nz);
      drawLine(ctx, corePt, np, "rgba(217, 107, 39, 0.65)", 1.3, [3, 3]);
      ctx.beginPath();
      ctx.arc(np.x, np.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? "#F6C28B" : "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // Coding Agent Desk + Dual Monitors
    drawBox(ctx, 1.3, 3.2, z0 + 0.32, 2.35, 4.35, z0 + 0.92, {
      top: "#DFC8A7",
      left: "#C7AF8B",
      right: "#B89E79"
    });
    drawBox(ctx, 1.45, 3.4, z0 + 0.92, 1.56, 3.9, z0 + 1.48, {
      top: "#2A2826",
      left: "#1E2A38",
      right: "#2F4E73"
    });
    drawBox(ctx, 1.45, 3.98, z0 + 0.92, 1.56, 4.28, z0 + 1.45, {
      top: "#2A2826",
      left: "#1E2A38",
      right: "#D96B27"
    });

    // Engineer figure at desk
    drawPerson(ctx, 2.05, 3.85, z0 + 0.32, "#D96B27", "#231F20", false);

    // Front glass showcase wall
    drawGlassPanel(ctx, 2.5, 4.75, z0 + 0.32, 4.85, 4.75, z0 + 2.25, "rgba(217, 107, 39, 0.14)");
  }

  drawLeadershipWing(ctx, zone, t, lift) {
    const z0 = lift;
    // Elevated executive terrace
    drawBox(ctx, 6.2, 0.6, z0, 13.2, 4.6, z0 + 0.32, {
      top: "#F3F5F2",
      left: "#DCE3DD",
      right: "#CBD5CD"
    });
    // Back architectural wall
    drawBox(ctx, 6.25, 0.65, z0 + 0.32, 13.15, 0.95, z0 + 2.8, {
      top: "#EEF2EE",
      left: "#DCE5DE",
      right: "#CBD8CE"
    });

    // Strategy Roadmap Board on back wall
    drawBox(ctx, 7.1, 0.96, z0 + 1.15, 10.6, 1.03, z0 + 2.45, {
      top: "#FFFFFF",
      left: "#FAFBF9",
      right: "#E4ECE6"
    });
    // Roadmap Gantt bars on the board
    const barColors = ["#2B7A5B", "#2E66B8", "#D96B27"];
    for (let b = 0; b < 3; b++) {
      const s = 7.45 + b * 0.5;
      drawLine(
        ctx,
        iso(s, 1.05, z0 + 2.15 - b * 0.32),
        iso(s + 1.65, 1.05, z0 + 2.15 - b * 0.32),
        barColors[b],
        4.2
      );
    }

    // Executive Strategy Table
    drawBox(ctx, 7.6, 2.1, z0 + 0.32, 10.6, 3.6, z0 + 0.98, {
      top: "#E8D5B9",
      left: "#CFBA9B",
      right: "#BEA685"
    });
    // Blueprint sheet on table
    const bp = [
      iso(8.1, 2.45, z0 + 0.99),
      iso(9.9, 2.45, z0 + 0.99),
      iso(9.9, 3.25, z0 + 0.99),
      iso(8.1, 3.25, z0 + 0.99)
    ];
    drawPoly(ctx, bp, "#2E66B8", "#FFFFFF", 0.9);
    drawLine(ctx, iso(8.3, 2.7, z0 + 1.0), iso(9.6, 2.7, z0 + 1.0), "rgba(255,255,255,0.75)", 1);
    drawLine(ctx, iso(8.3, 3.0, z0 + 1.0), iso(9.3, 3.0, z0 + 1.0), "rgba(255,255,255,0.75)", 1);

    // Danilo presenting + 2 leadership team members
    drawPerson(ctx, 7.2, 2.8, z0 + 0.32, "#2B7A5B", "#3A2E28", true);
    drawPerson(ctx, 8.9, 1.75, z0 + 0.32, "#39526D", "#22201E", false);
    drawPerson(ctx, 10.85, 2.9, z0 + 0.32, "#D96B27", "#2B2623", false);

    // Espresso & Hospitality Lounge Corner
    drawBox(ctx, 11.4, 1.2, z0 + 0.32, 12.85, 2.3, z0 + 1.12, {
      top: "#4A3A2E",
      left: "#3B2D23",
      right: "#2C211A"
    });
    // Espresso machine
    drawBox(ctx, 11.75, 1.45, z0 + 1.12, 12.35, 1.95, z0 + 1.62, {
      top: "#D8D4CC",
      left: "#B5B0A6",
      right: "#8E897F"
    });

    // Architectural glass balustrade on right front
    drawGlassPanel(ctx, 6.4, 4.5, z0 + 0.32, 12.9, 4.5, z0 + 1.45, "rgba(43, 122, 91, 0.14)");
    drawGlassPanel(ctx, 13.1, 1.1, z0 + 0.32, 13.1, 4.45, z0 + 1.45, "rgba(43, 122, 91, 0.14)");
  }

  drawDataCloudCore(ctx, zone, t, lift) {
    const z0 = lift;
    // Central raised blue-trimmed plinth
    drawBox(ctx, 5.4, 5.4, z0, 9.4, 9.4, z0 + 0.45, {
      top: "#EDF2FA",
      left: "#C7D6EE",
      right: "#AEC3E5"
    });

    // Twin Server / Cloud Monoliths (Fabric & Azure)
    drawBox(ctx, 5.75, 5.75, z0 + 0.45, 6.55, 6.65, z0 + 2.95, {
      top: "#3E6FB5",
      left: "#2B5696",
      right: "#214378"
    });
    drawBox(ctx, 8.25, 5.75, z0 + 0.45, 9.05, 6.65, z0 + 2.95, {
      top: "#3E6FB5",
      left: "#2B5696",
      right: "#214378"
    });

    // Blinking Fabric/Azure telemetry LEDs on monoliths
    for (let row = 0; row < 6; row++) {
      const blink = Math.sin(t * 3.5 + row * 1.1) > 0;
      const p1 = iso(6.56, 6.0, z0 + 2.65 - row * 0.32);
      const p2 = iso(9.06, 6.0, z0 + 2.65 - row * 0.32);
      for (const p of [p1, p2]) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = blink ? "#7DF9FF" : "#A9C8F5";
        ctx.fill();
      }
    }

    // Centerpiece: Animated 3-tier Medallion Architecture Stack (Bronze -> Silver -> Gold)
    const cx = 7.4;
    const cy = 7.7;
    drawDisc(ctx, cx, cy, z0 + 0.45, 1.05, 1.05, 0.38, {
      top: "#C58B59",
      side: "#9E6A3D"
    });
    drawDisc(ctx, cx, cy, z0 + 0.9 + Math.sin(t * 1.8) * 0.04, 0.78, 0.78, 0.35, {
      top: "#D8DEE9",
      side: "#AEB8C8"
    });
    drawDisc(ctx, cx, cy, z0 + 1.35 + Math.sin(t * 1.8 + 0.8) * 0.06, 0.5, 0.5, 0.32, {
      top: "#F3C94C",
      side: "#C89B2B"
    });

    // Floating holographic Fabric diamond above Gold layer
    const hZ = z0 + 2.25 + Math.sin(t * 2.4) * 0.1;
    const topP = iso(cx, cy, hZ + 0.35);
    const leftP = iso(cx - 0.35, cy, hZ);
    const botP = iso(cx, cy, hZ - 0.35);
    const rightP = iso(cx + 0.35, cy, hZ);
    drawPoly(ctx, [topP, rightP, botP, leftP], "rgba(46, 102, 184, 0.82)", "#FFFFFF", 1.2);
  }

  drawCareerWing(ctx, zone, t, lift) {
    const z0 = lift;
    // Plinth
    drawBox(ctx, 0.6, 5.8, z0, 4.4, 9.6, z0 + 0.25, {
      top: "#F4F1F8",
      left: "#DFD7EB",
      right: "#CDC2DF"
    });

    // Gallery wall
    drawBox(ctx, 0.65, 5.85, z0 + 0.25, 1.0, 9.5, z0 + 2.55, {
      top: "#EDE7F5",
      left: "#DBD1EA",
      right: "#CBBEE0"
    });

    // 5 Ascending Career Milestone Pedestals (1997 -> 2003 -> 2016 -> 2017 -> 2025)
    const steps = [
      { x: 1.5, y: 8.85, h: 0.55, color: "#B8A8D1" },
      { x: 2.05, y: 8.2, h: 0.9, color: "#A28EC4" },
      { x: 2.6, y: 7.55, h: 1.25, color: "#8E77B6" },
      { x: 3.15, y: 6.9, h: 1.65, color: "#7B5EA7" },
      { x: 3.7, y: 6.25, h: 2.1, color: "#5E3F8D" }
    ];

    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      drawBox(ctx, s.x - 0.28, s.y - 0.28, z0 + 0.25, s.x + 0.28, s.y + 0.28, z0 + 0.25 + s.h, {
        top: s.color,
        left: "#6B5194",
        right: "#553E79"
      });
      if (i === steps.length - 1) {
        // Illuminated current HUDi milestone beacon
        const bPt = iso(s.x, s.y, z0 + 0.45 + s.h + Math.sin(t * 2.5) * 0.08);
        ctx.beginPath();
        ctx.arc(bPt.x, bPt.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(123, 94, 167, 0.26)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bPt.x, bPt.y, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#F5D042";
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
  }

  drawIndustriesWing(ctx, zone, t, lift) {
    const z0 = lift;
    // Plinth
    drawBox(ctx, 10.2, 5.6, z0, 13.4, 9.6, z0 + 0.28, {
      top: "#FAF6EB",
      left: "#EAE0C8",
      right: "#DDD0B0"
    });

    // IoT / Industry 4.0 Sensor Tower
    drawBox(ctx, 12.25, 6.0, z0 + 0.28, 12.95, 6.7, z0 + 2.1, {
      top: "#E2BA52",
      left: "#C89B2B",
      right: "#A67E1E"
    });
    const mastTop = iso(12.6, 6.35, z0 + 3.05);
    const mastBase = iso(12.6, 6.35, z0 + 2.1);
    drawLine(ctx, mastBase, mastTop, INK, 2.2);

    // Pulsing IoT telemetry rings
    const ringR = ((t * 16) % 22) + 4;
    const ringAlpha = Math.max(0, 1 - ringR / 26);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mastTop.x, mastTop.y, ringR, ringR * 0.55, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(200, 155, 43, ${ringAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Financial & Retail KPI Bar Prisms
    const bars = [
      { x: 10.7, y: 6.1, h: 0.9, c: "#C89B2B" },
      { x: 11.2, y: 6.1, h: 1.35, c: "#2E66B8" },
      { x: 11.7, y: 6.1, h: 1.75, c: "#2B7A5B" }
    ];
    for (const b of bars) {
      drawBox(ctx, b.x, b.y, z0 + 0.28, b.x + 0.36, b.y + 0.36, z0 + 0.28 + b.h, {
        top: b.c,
        left: "#8B7B58",
        right: "#6F6245"
      });
    }

    // Healthcare Analytics Screen Stand
    drawBox(ctx, 10.65, 7.6, z0 + 0.28, 11.8, 8.95, z0 + 0.9, {
      top: "#FFFFFF",
      left: "#D9E4EC",
      right: "#C2D2DE"
    });
    drawBox(ctx, 10.8, 7.8, z0 + 0.9, 10.95, 8.75, z0 + 1.65, {
      top: "#2A2826",
      left: "#1F2D3A",
      right: "#24394B"
    });
    // Animated ECG / analytics pulse line
    const pA = iso(10.97, 7.9, z0 + 1.25);
    const pB = iso(10.97, 8.18, z0 + 1.25);
    const pC = iso(10.97, 8.32, z0 + 1.48);
    const pD = iso(10.97, 8.46, z0 + 1.06);
    const pE = iso(10.97, 8.65, z0 + 1.25);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.lineTo(pC.x, pC.y);
    ctx.lineTo(pD.x, pD.y);
    ctx.lineTo(pE.x, pE.y);
    ctx.strokeStyle = "#5AD2A6";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Automotive / Smart Mobility Pedestal
    drawDisc(ctx, 12.45, 8.5, z0 + 0.28, 0.58, 0.58, 0.35, {
      top: "#E2DED4",
      side: "#C0B9AA"
    });
    drawBox(ctx, 12.1, 8.2, z0 + 0.63, 12.8, 8.75, z0 + 1.02, {
      top: "#C44B4B",
      left: "#9D3737",
      right: "#7F2A2A"
    });
  }

  drawCraftWing(ctx, zone, t, lift) {
    const z0 = lift;
    // Studio workshop floor
    drawBox(ctx, 1.0, 10.4, z0, 5.2, 13.4, z0 + 0.25, {
      top: "#F9F2F2",
      left: "#E7D6D6",
      right: "#D9C3C3"
    });

    // Workbench Desk
    drawBox(ctx, 1.35, 10.8, z0 + 0.25, 3.65, 11.75, z0 + 0.92, {
      top: "#DFC8A7",
      left: "#C7AF8B",
      right: "#B89E79"
    });

    // Dual Code Monitors
    drawBox(ctx, 1.55, 10.9, z0 + 0.92, 2.35, 11.02, z0 + 1.58, {
      top: "#2A2826",
      left: "#1E2229",
      right: "#28303D"
    });
    drawBox(ctx, 2.5, 10.9, z0 + 0.92, 3.3, 11.02, z0 + 1.58, {
      top: "#2A2826",
      left: "#1E2229",
      right: "#28303D"
    });
    // Animated code lines
    for (let c = 0; c < 3; c++) {
      const len = 0.35 + 0.25 * Math.sin(t * 2.3 + c);
      drawLine(
        ctx,
        iso(1.65, 11.03, z0 + 1.42 - c * 0.14),
        iso(1.65 + len, 11.03, z0 + 1.42 - c * 0.14),
        c === 0 ? "#C44B4B" : "#70C1B3",
        1.8
      );
      drawLine(
        ctx,
        iso(2.6, 11.03, z0 + 1.42 - c * 0.14),
        iso(2.6 + len, 11.03, z0 + 1.42 - c * 0.14),
        c === 1 ? "#F3C94C" : "#9CC4F2",
        1.8
      );
    }

    // Coffee Mug with gentle steam
    drawDisc(ctx, 3.45, 11.4, z0 + 0.92, 0.14, 0.14, 0.2, {
      top: "#FFFFFF",
      side: "#DFDBD2"
    });
    const steamBase = iso(3.45, 11.4, z0 + 1.18);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(steamBase.x, steamBase.y);
    ctx.quadraticCurveTo(
      steamBase.x + Math.sin(t * 2.5) * 3,
      steamBase.y - 6,
      steamBase.x - Math.cos(t * 2.2) * 2,
      steamBase.y - 12
    );
    ctx.strokeStyle = "rgba(150, 140, 130, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Stacked Docker / Kubernetes Container Cubes
    const cubes = [
      { x: 3.9, y: 11.6, z: 0.25, c: "#2E66B8" },
      { x: 4.45, y: 11.6, z: 0.25, c: "#3B7AD6" },
      { x: 4.15, y: 11.6, z: 0.78, c: "#C44B4B" }
    ];
    for (const cb of cubes) {
      drawBox(ctx, cb.x, cb.y, z0 + cb.z, cb.x + 0.48, cb.y + 0.48, z0 + cb.z + 0.52, {
        top: cb.c,
        left: "#244D8A",
        right: "#1C3C6D"
      });
    }

    // Security & Governance Shield Pillar
    drawBox(ctx, 1.45, 12.25, z0 + 0.25, 2.15, 12.95, z0 + 1.45, {
      top: "#C44B4B",
      left: "#9E3838",
      right: "#802B2B"
    });
  }

  drawCredentialsWing(ctx, zone, t, lift) {
    const z0 = lift;
    // Courtyard terrace
    drawBox(ctx, 6.4, 10.4, z0, 12.8, 13.4, z0 + 0.22, {
      top: "#EDF5F6",
      left: "#D2E4E7",
      right: "#BBD3D8"
    });

    // Certification Gallery Wall
    drawBox(ctx, 6.7, 10.65, z0 + 0.22, 10.8, 10.95, z0 + 2.35, {
      top: "#F9FCFC",
      left: "#E3EEF0",
      right: "#CFE0E3"
    });

    // 8 Framed Microsoft Certification Tiles (2 rows x 4 columns)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const tx = 7.05 + col * 0.88;
        const tz = z0 + 1.65 - row * 0.62;
        drawBox(ctx, tx, 10.95, tz, tx + 0.62, 11.02, tz + 0.42, {
          top: "#3C8491",
          left: "#2E6A75",
          right: col === 0 && row === 0 ? "#D96B27" : "#3C8491"
        });
      }
    }

    // Timber Pergola Beams overhead
    for (let p = 0; p < 4; p++) {
      const px = 6.9 + p * 1.2;
      drawBox(ctx, px, 10.6, z0 + 2.35, px + 0.16, 12.4, z0 + 2.48, {
        top: "#B58D63",
        left: "#96714B",
        right: "#7A5B3B"
      });
    }

    // IT · EN Welcome Plinth
    drawBox(ctx, 7.2, 12.15, z0 + 0.22, 8.9, 12.95, z0 + 0.88, {
      top: "#3C8491",
      left: "#2E6974",
      right: "#24545D"
    });
    const badgePt = iso(8.05, 12.55, z0 + 0.92);
    ctx.save();
    ctx.font = "700 10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText("IT · EN", badgePt.x, badgePt.y + 2);
    ctx.restore();

    // Stylized Studio Trees in the courtyard
    drawTree(ctx, 11.65, 11.55, z0 + 0.22, 0.92, 0.3, t);
    drawTree(ctx, 12.1, 12.65, z0 + 0.22, 0.78, 1.8, t);
    drawPerson(ctx, 9.75, 12.2, z0 + 0.22, "#3C8491", "#2B2420", false);
  }

  drawPin(ctx, x, y, zone, hp, isSelected) {
    const liftPx = hp * 5 + (isSelected ? 3 : 0);
    const py = y - liftPx;
    const isActive = hp > 0.25 || isSelected;

    ctx.save();
    // Subtle vertical tether
    drawLine(ctx, { x, y: py + 11 }, { x, y: y + 18 }, zone.accent, 1.4);

    const w = 32;
    const h = 22;
    drawRoundedChip(ctx, x - w / 2, py - h / 2, w, h, 11);
    ctx.fillStyle = isActive ? zone.accent : "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = isActive ? INK : zone.accent;
    ctx.lineWidth = isActive ? 1.8 : 1.5;
    ctx.stroke();

    ctx.font = "700 10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isActive ? "#FFFFFF" : zone.accent;
    ctx.fillText(zone.num, x, py + 0.5);
    ctx.restore();
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("mousemove", this.handlePointerMove);
    this.canvas.removeEventListener("mouseleave", this.handlePointerLeave);
    this.canvas.removeEventListener("click", this.handleClick);
  }
}
