import { ZONES } from "./data.js?v=20261209d";
import { StudioAvatar } from "./iso-avatar.js?v=20261209d";
import {
  INK,
  LOGICAL_H,
  LOGICAL_W,
  drawArchitecturalTree,
  drawBox,
  drawChair,
  drawColleague,
  drawDisc,
  drawDreamCloud,
  drawEscherIsland,
  drawEscherPortal,
  drawEscherStaircase,
  drawGlassCurtainWall,
  drawGlowOrb,
  drawHologramCone,
  drawLine,
  drawPlanterBox,
  drawPoly,
  drawRotatingNeuralCage,
  drawRotatingOctahedron,
  drawRoundedChip,
  drawSpotlightPool,
  drawWaterfallRibbon,
  hexToRgba,
  iso,
  pointInPoly,
  shadeHex
} from "./iso-primitives.js?v=20261209d";

const AMBIENT_MOTES = Array.from({ length: 18 }, (_, i) => ({
  x: 70 + ((i * 163) % 940),
  y: 60 + ((i * 127) % 520),
  r: 1.2 + (i % 3) * 0.65,
  speed: 0.22 + (i % 4) * 0.11,
  phase: i * 0.85
}));

/**
 * Physical 3D Escher staircases, sky-bridges, and floating landings connecting all 7 islands.
 * Each connector declares its bounding (x1, y1, x2, y2) for accurate isometric depth sorting.
 */
const ESCHER_CONNECTORS = [
  // S12: 01 Career (z=0.0) -> 02 Industries (z=0.9)
  {
    id: "S12",
    kind: "stair",
    x1: 4.6,
    y1: 11.3,
    x2: 6.2,
    y2: 12.1,
    xA: 4.6,
    yA: 11.7,
    zA: 0.0,
    xB: 6.2,
    yB: 11.7,
    zB: 0.9,
    width: 0.78,
    steps: 7,
    accent: "#C89B2B"
  },
  // S23a: 02 Industries (z=0.9) -> Corner Landing L23 (z=1.35)
  {
    id: "S23a",
    kind: "stair",
    x1: 9.6,
    y1: 11.3,
    x2: 11.4,
    y2: 12.1,
    xA: 9.6,
    yA: 11.7,
    zA: 0.9,
    xB: 11.4,
    yB: 11.7,
    zB: 1.35,
    width: 0.78,
    steps: 5,
    accent: "#2B7A5B"
  },
  // L23: Floating Escher Corner Landing (z=1.35) with slender arched stone pier
  {
    id: "L23",
    kind: "landing",
    x1: 11.4,
    y1: 11.2,
    x2: 12.4,
    y2: 12.2,
    z: 1.35,
    accent: "#2B7A5B"
  },
  // S23b: Corner Landing L23 (z=1.35) -> 03 Strategy & Leadership (z=1.8)
  {
    id: "S23b",
    kind: "stair",
    x1: 11.5,
    y1: 9.4,
    x2: 12.3,
    y2: 11.2,
    xA: 11.9,
    yA: 11.2,
    zA: 1.35,
    xB: 11.9,
    yB: 9.4,
    zB: 1.8,
    width: 0.78,
    steps: 5,
    accent: "#2B7A5B"
  },
  // S34: 03 Strategy & Leadership (z=1.8) -> 04 Engineering (z=2.5)
  {
    id: "S34",
    kind: "stair",
    x1: 11.1,
    y1: 4.4,
    x2: 11.9,
    y2: 5.8,
    xA: 11.5,
    yA: 5.8,
    zA: 1.8,
    xB: 11.5,
    yB: 4.4,
    zB: 2.5,
    width: 0.76,
    steps: 6,
    accent: "#C44B4B"
  },
  // S45a: 04 Engineering (z=2.5) -> Sky-Bridge Corner L45 (z=2.25)
  {
    id: "S45a",
    kind: "stair",
    x1: 7.9,
    y1: 3.3,
    x2: 8.8,
    y2: 4.1,
    xA: 8.8,
    yA: 3.7,
    zA: 2.5,
    xB: 7.9,
    yB: 3.7,
    zB: 2.25,
    width: 0.74,
    steps: 4,
    accent: "#2E66B8"
  },
  // L45: Sky-Bridge Corner Landing (z=2.25)
  {
    id: "L45",
    kind: "landing",
    x1: 7.1,
    y1: 3.3,
    x2: 7.9,
    y2: 4.1,
    z: 2.25,
    accent: "#2E66B8"
  },
  // S45b: L45 (z=2.25) -> 05 Data & Cloud (z=2.0)
  {
    id: "S45b",
    kind: "stair",
    x1: 7.1,
    y1: 4.1,
    x2: 7.9,
    y2: 5.4,
    xA: 7.5,
    yA: 4.1,
    zA: 2.25,
    xB: 7.5,
    yB: 5.4,
    zB: 2.0,
    width: 0.74,
    steps: 4,
    accent: "#2E66B8"
  },
  // S56: Grand Ascending Escher Stairway — 05 Data & Cloud (z=2.0) -> 06 Agentic AI Lab Summit (z=3.3)
  {
    id: "S56",
    kind: "stair",
    x1: 5.28,
    y1: 3.8,
    x2: 6.02,
    y2: 5.4,
    xA: 5.65,
    yA: 5.4,
    zA: 2.0,
    xB: 5.65,
    yB: 3.8,
    zB: 3.3,
    width: 0.74,
    steps: 9,
    accent: "#D96B27"
  },
  // S67: Garden Steps — 06 Agentic AI Lab (z=3.3) -> 07 Credentials & Culture Zen Garden (z=2.3)
  {
    id: "S67",
    kind: "stair",
    x1: 2.62,
    y1: 3.8,
    x2: 3.38,
    y2: 4.8,
    xA: 3.0,
    yA: 3.8,
    zA: 3.3,
    xB: 3.0,
    yB: 4.8,
    zB: 2.3,
    width: 0.76,
    steps: 7,
    accent: "#3C8491"
  },
  // S71: Dreamlike Escher Return Cascade — 07 Zen Garden (z=2.3) -> 01 Career Entrance (z=0.0)
  {
    id: "S71",
    kind: "stair",
    x1: 2.12,
    y1: 8.6,
    x2: 2.88,
    y2: 10.0,
    xA: 2.5,
    yA: 8.6,
    zA: 2.3,
    xB: 2.5,
    yB: 10.0,
    zB: 0.0,
    width: 0.74,
    steps: 10,
    accent: "#7B5EA7"
  },
  // S75: Arched Sky-Bridge — 07 Zen Garden (z=2.3) <-> 05 Data & Cloud (z=2.0)
  {
    id: "S75",
    kind: "stair",
    x1: 4.2,
    y1: 6.64,
    x2: 5.4,
    y2: 7.36,
    xA: 4.2,
    yA: 7.0,
    zA: 2.3,
    xB: 5.4,
    yB: 7.0,
    zB: 2.0,
    width: 0.7,
    steps: 5,
    accent: "#3C8491"
  },
  // S53: Arched Sky-Bridge — 05 Data & Cloud (z=2.0) <-> 03 Strategy & Leadership (z=1.8)
  {
    id: "S53",
    kind: "stair",
    x1: 9.2,
    y1: 7.04,
    x2: 10.6,
    y2: 7.76,
    xA: 9.2,
    yA: 7.4,
    zA: 2.0,
    xB: 10.6,
    yB: 7.4,
    zB: 1.8,
    width: 0.7,
    steps: 5,
    accent: "#2E66B8"
  },
  // S52: Central Stair-Bridge — 05 Data & Cloud (z=2.0) <-> 02 Industries (z=0.9)
  {
    id: "S52",
    kind: "stair",
    x1: 7.14,
    y1: 9.2,
    x2: 7.86,
    y2: 10.2,
    xA: 7.5,
    yA: 9.2,
    zA: 2.0,
    xB: 7.5,
    yB: 10.2,
    zB: 0.9,
    width: 0.72,
    steps: 7,
    accent: "#2E66B8"
  }
];

export class IsometricWorld {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onHover = options.onHover || (() => {});
    this.onSelect = options.onSelect || (() => {});
    this.onWalkStart = options.onWalkStart || (() => {});
    this.onWalkComplete = options.onWalkComplete || (() => {});
    this.lang = options.lang || "en";

    this.hoveredId = null;
    this.externalHoverId = null;
    this.selectedId = null;
    this.navigatingZoneId = null;
    this.hoverProgress = Object.fromEntries(ZONES.map((z) => [z.id, 0]));
    this.zoneScreenPolys = {};
    this.zoneAnchors = {};

    this.avatar = new StudioAvatar();

    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.startTime = performance.now();
    this.lastFrameTime = this.startTime;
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

  navigateToZone(zoneId, onArrive = null, options = {}) {
    const zone = ZONES.find((z) => z.id === zoneId);
    if (!zone) {
      if (onArrive) onArrive(zoneId);
      return;
    }

    const instant = Boolean(options.instant || this.reducedMotion);
    if (!instant) {
      this.navigatingZoneId = zoneId;
      this.onWalkStart(zoneId);
    }

    this.avatar.walkToZone(
      zoneId,
      zone.accent,
      (arrivedId) => {
        this.navigatingZoneId = null;
        this.onWalkComplete(arrivedId);
        if (onArrive) onArrive(arrivedId);
      },
      { instant }
    );

    if (instant) {
      this.draw(0);
    }
  }

  teleportAvatarToZone(zoneId) {
    const zone = ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    this.navigatingZoneId = null;
    this.avatar.teleportToZone(zoneId, zone.accent);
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
    if (this.reducedMotion) return;
    const tick = (now) => {
      const dt = (now - this.lastFrameTime) * 0.001;
      this.lastFrameTime = now;
      const t = (now - this.startTime) * 0.001;
      this.avatar.update(dt);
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
    const active = this.externalHoverId || this.hoveredId || this.navigatingZoneId;
    for (const z of ZONES) {
      const target = z.id === active ? 1 : 0;
      const cur = this.hoverProgress[z.id];
      this.hoverProgress[z.id] = cur + (target - cur) * 0.16;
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

  /**
   * Mathematically accurate isometric topological sort for all 7 floating islands,
   * all Escher staircases/landings, AND Danilo's Avatar!
   */
  getDepthSortedSceneItems() {
    const av = this.avatar.getPosition();
    const items = [];

    for (const z of ZONES) {
      items.push({
        type: "zone",
        id: z.id,
        zone: z,
        x1: z.grid.x1,
        y1: z.grid.y1,
        x2: z.grid.x2,
        y2: z.grid.y2,
        depth: (z.grid.x1 + z.grid.x2 + z.grid.y1 + z.grid.y2) * 0.5
      });
    }

    for (const c of ESCHER_CONNECTORS) {
      items.push({
        type: "connector",
        id: c.id,
        connector: c,
        x1: c.x1,
        y1: c.y1,
        x2: c.x2,
        y2: c.y2,
        depth: (c.x1 + c.x2 + c.y1 + c.y2) * 0.5
      });
    }

    items.push({
      type: "avatar",
      id: "__avatar__",
      x1: av.x - 0.08,
      y1: av.y - 0.08,
      x2: av.x + 0.08,
      y2: av.y + 0.08,
      depth: av.x + av.y + 0.05
    });

    const n = items.length;
    const adj = Array.from({ length: n }, () => []);
    const inDeg = new Array(n).fill(0);

    const addEdge = (behindIdx, frontIdx) => {
      adj[behindIdx].push(frontIdx);
      inDeg[frontIdx] += 1;
    };

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const A = items[i];
        const B = items[j];

        // If avatar stands on top of a zone or staircase, always draw that structure before the avatar!
        if (B.type === "avatar" && A.type !== "avatar") {
          if (av.x >= A.x1 - 0.08 && av.x <= A.x2 + 0.08 && av.y >= A.y1 - 0.08 && av.y <= A.y2 + 0.08) {
            addEdge(i, j);
            continue;
          }
        } else if (A.type === "avatar" && B.type !== "avatar") {
          if (av.x >= B.x1 - 0.08 && av.x <= B.x2 + 0.08 && av.y >= B.y1 - 0.08 && av.y <= B.y2 + 0.08) {
            addEdge(j, i);
            continue;
          }
        }

        const aBehindB =
          (A.x2 <= B.x1 + 0.04 && A.y1 < B.y2) || (A.y2 <= B.y1 + 0.04 && A.x1 < B.x2);
        const bBehindA =
          (B.x2 <= A.x1 + 0.04 && B.y1 < A.y2) || (B.y2 <= A.y1 + 0.04 && B.x1 < A.x2);

        if (aBehindB && !bBehindA) {
          addEdge(i, j);
        } else if (bBehindA && !aBehindB) {
          addEdge(j, i);
        }
      }
    }

    const ready = [];
    for (let i = 0; i < n; i++) {
      if (inDeg[i] === 0) ready.push(i);
    }

    const result = [];
    while (ready.length > 0) {
      ready.sort((a, b) => items[a].depth - items[b].depth);
      const cur = ready.shift();
      result.push(items[cur]);
      for (const nxt of adj[cur]) {
        inDeg[nxt] -= 1;
        if (inDeg[nxt] === 0) ready.push(nxt);
      }
    }

    if (result.length < n) {
      return items.sort((a, b) => a.depth - b.depth);
    }
    return result;
  }

  computeZoneHitPoly(zone, liftZ = 0, topHeight = 2.6) {
    const { x1, y1, x2, y2 } = zone.grid;
    const pad = 0.2;
    const ax1 = x1 - pad;
    const ay1 = y1 - pad;
    const ax2 = x2 + pad;
    const ay2 = y2 + pad;
    const zBase = (zone.elevation || 0) - 0.9 + liftZ;
    const zTop = (zone.elevation || 0) + topHeight + liftZ;
    return [
      iso(ax1, ay1, zTop),
      iso(ax2, ay1, zTop),
      iso(ax2, ay1, zBase),
      iso(ax2, ay2, zBase),
      iso(ax1, ay2, zBase),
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

    // 0. Dreamlike Escher Sky, Ethereal Constellation Grid & Drifting Clouds
    this.drawDreamSky(ctx, t);

    // 1. Depth-sorted 7 Floating Islands + 14 Escher Staircases/Landings + Danilo's Avatar
    const activeFocus = this.externalHoverId || this.hoveredId || this.navigatingZoneId;
    const sceneItems = this.getDepthSortedSceneItems();

    for (const item of sceneItems) {
      if (item.type === "connector") {
        this.drawConnector(ctx, item.connector, t);
        continue;
      }

      if (item.type === "avatar") {
        let avLift = 0;
        if (!this.avatar.isWalking && this.avatar.currentZoneId) {
          avLift = (this.hoverProgress[this.avatar.currentZoneId] || 0) * 0.16;
        }
        this.avatar.draw(ctx, t, avLift);
        continue;
      }

      const zone = item.zone;
      const hp = this.hoverProgress[zone.id] || 0;
      const isSelected = this.selectedId === zone.id || this.navigatingZoneId === zone.id;
      const isDimmed = activeFocus && activeFocus !== zone.id;

      ctx.save();
      if (isDimmed) {
        ctx.globalAlpha = 0.78;
      }

      const lift = hp * 0.16;
      const z0 = (zone.elevation || 0) + lift;
      const { x1, y1, x2, y2 } = zone.grid;
      const cx = (x1 + x2) * 0.5;
      const cy = (y1 + y2) * 0.5;

      switch (zone.id) {
        case "career":
          this.drawCareerEntrance(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.0);
          this.zoneAnchors[zone.id] = iso(cx - 0.15, cy - 0.1, z0 + 3.45);
          break;
        case "industries":
          this.drawIndustriesIsland(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.2);
          this.zoneAnchors[zone.id] = iso(cx, cy - 0.1, z0 + 3.55);
          break;
        case "leadership":
          this.drawLeadershipIsland(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.1);
          this.zoneAnchors[zone.id] = iso(cx + 0.1, cy - 0.1, z0 + 3.45);
          break;
        case "craft":
          this.drawEngineeringIsland(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.0);
          this.zoneAnchors[zone.id] = iso(cx, cy - 0.1, z0 + 3.35);
          break;
        case "data-cloud":
          this.drawDataCloudCitadel(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.6);
          this.zoneAnchors[zone.id] = iso(cx, cy - 0.15, z0 + 4.35);
          break;
        case "ai-lab":
          this.drawAiLabSummit(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.3);
          this.zoneAnchors[zone.id] = iso(cx, cy - 0.15, z0 + 3.75);
          break;
        case "credentials":
          this.drawCredentialsGarden(ctx, zone, t, z0, hp);
          this.zoneScreenPolys[zone.id] = this.computeZoneHitPoly(zone, lift, 3.1);
          this.zoneAnchors[zone.id] = iso(cx, cy - 0.1, z0 + 3.55);
          break;
      }

      // Active glow halo around island deck rim when hovered/selected
      if (hp > 0.02 || isSelected) {
        this.drawIslandRimGlow(ctx, zone, z0, hp, isSelected, t);
      }

      ctx.restore();
    }

    // 2. Avatar's glowing 3D path trail (drawn cleanly over bridges so route is unmistakably clear)
    this.avatar.drawPathTrail(ctx, t);

    // 3. Foreground ethereal mist wisp & subtle sunlit motes
    drawDreamCloud(ctx, 210 + Math.sin(t * 0.22) * 18, 565, 1.05, 0.34);
    drawDreamCloud(ctx, 845 + Math.cos(t * 0.19) * 20, 555, 0.95, 0.3);
    this.drawAmbientMotes(ctx, t);

    // 4. Floating crisp glassmorphic wing pins (01-07)
    const orderedZones = this.getDrawOrderZones();
    for (const zone of orderedZones) {
      const hp = this.hoverProgress[zone.id] || 0;
      const isSelected = this.selectedId === zone.id || this.navigatingZoneId === zone.id;
      const isAvatarHere = !this.avatar.isWalking && this.avatar.currentZoneId === zone.id;
      const anchor = this.zoneAnchors[zone.id];
      if (anchor) {
        this.drawPin(ctx, anchor.x, anchor.y, zone, hp, isSelected, isAvatarHere, t);
      }
    }

    ctx.restore();
  }

  drawDreamSky(ctx, t) {
    ctx.save();
    // Warm architectural halo behind the floating Escher citadel
    const sunGlow = ctx.createRadialGradient(540, 260, 30, 540, 310, 470);
    sunGlow.addColorStop(0, "rgba(255, 252, 244, 0.72)");
    sunGlow.addColorStop(0.55, "rgba(232, 224, 208, 0.18)");
    sunGlow.addColorStop(1, "rgba(232, 224, 208, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Faint dreamlike Escher drafting rings & geometric horizon ticks
    ctx.strokeStyle = "rgba(46, 102, 184, 0.065)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.ellipse(545, 345, 470, 225, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(545, 345, 350, 165, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft distant drifting dream clouds behind the citadel
    drawDreamCloud(ctx, 185 + Math.sin(t * 0.16) * 22, 185, 1.2, 0.48);
    drawDreamCloud(ctx, 885 + Math.cos(t * 0.14) * 24, 155, 1.1, 0.45);
    drawDreamCloud(ctx, 540 + Math.sin(t * 0.12 + 1) * 20, 540, 1.45, 0.4);
    drawDreamCloud(ctx, 945 + Math.sin(t * 0.15 + 2) * 16, 430, 0.9, 0.38);

    // Floating Escher decorative architectural monolith cubes suspended gently in the open sky
    const floaters = [
      { x: 0.2, y: 11.8, z: -0.6, s: 0.34, ph: 0.2 },
      { x: 13.8, y: 2.0, z: 2.2, s: 0.32, ph: 1.5 },
      { x: 6.4, y: -0.6, z: 3.1, s: 0.28, ph: 2.8 },
      { x: 13.6, y: 11.8, z: 0.8, s: 0.36, ph: 3.9 }
    ];
    for (const fl of floaters) {
      const bz = fl.z + Math.sin(t * 1.1 + fl.ph) * 0.14;
      drawBox(
        ctx,
        fl.x - fl.s,
        fl.y - fl.s,
        bz - fl.s,
        fl.x + fl.s,
        fl.y + fl.s,
        bz + fl.s,
        { top: "#F6F1E6", left: "#E0D7C6", right: "#CCC1AD" },
        { lineWidth: 0.85 }
      );
    }
    ctx.restore();
  }

  drawAmbientMotes(ctx, t) {
    ctx.save();
    for (const m of AMBIENT_MOTES) {
      const mx = m.x + Math.sin(t * m.speed + m.phase) * 18;
      const my = m.y - ((t * 8 * m.speed + m.phase * 40) % 70) + 35;
      const alpha = 0.15 + 0.16 * Math.sin(t * 1.3 + m.phase);
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(217, 155, 72, ${alpha.toFixed(2)})`;
      ctx.fill();
    }
    ctx.restore();
  }

  drawConnector(ctx, c, t) {
    if (c.kind === "landing") {
      // Sculptural floating Escher corner landing with slender stone pillar & arch shadow
      drawBox(
        ctx,
        c.x1 + 0.25,
        c.y1 + 0.25,
        c.z - 1.45,
        c.x2 - 0.25,
        c.y2 - 0.25,
        c.z - 0.22,
        { top: "#DDD4C3", left: "#CFC4B0", right: "#BDB19C" },
        { lineWidth: 0.9, rim: false }
      );
      drawBox(
        ctx,
        c.x1,
        c.y1,
        c.z - 0.24,
        c.x2,
        c.y2,
        c.z,
        { top: "#F4EFE6", left: "#DED5C4", right: "#CBC0AC" },
        { lineWidth: 1.0 }
      );
      return;
    }

    drawEscherStaircase(ctx, c.xA, c.yA, c.zA, c.xB, c.yB, c.zB, c.width, c.steps, {
      accent: c.accent
    });

    // Subtle animated light pulse travelling along the staircase rail
    const frac = (t * 0.45 + c.xA * 0.17) % 1;
    const px = c.xA + (c.xB - c.xA) * frac;
    const py = c.yA + (c.yB - c.yA) * frac;
    const pz = c.zA + (c.zB - c.zA) * frac + 0.08;
    const pt = iso(px, py, pz);
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(c.accent, 0.72);
    ctx.fill();
    ctx.restore();
  }

  drawIslandRimGlow(ctx, zone, z0, hp, isSelected, t) {
    const { x1, y1, x2, y2 } = zone.grid;
    const pad = 0.05;
    const pulse = isSelected ? 0.85 + 0.15 * Math.sin(t * 4) : hp;
    const alpha = Math.max(hp, isSelected ? pulse : 0);
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 0.95);
    // Glow cleanly along the two visible front cornice edges so it never crosses back walls!
    const pFL = iso(x1 - pad, y2 + pad, z0 + 0.01);
    const pFC = iso(x2 + pad, y2 + pad, z0 + 0.01);
    const pFR = iso(x2 + pad, y1 - pad, z0 + 0.01);
    ctx.beginPath();
    ctx.moveTo(pFL.x, pFL.y);
    ctx.lineTo(pFC.x, pFC.y);
    ctx.lineTo(pFR.x, pFR.y);
    ctx.strokeStyle = zone.accent;
    ctx.lineWidth = isSelected ? 3.2 : 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================================
   * 01 · CAREER TIMELINE — THE GRAND ENTRANCE (z = 0.0)
   * Grid: x [1.2, 4.6], y [10.0, 13.4] (3.4 x 3.4)
   * ========================================================================= */
  drawCareerEntrance(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.15,
      { top: "#F5F1FA", left: "#DFD6EC", right: "#C9BDD9" },
      zone.accent,
      hp,
      t
    );

    // Welcoming Entrance Steps ascending from the front-left void into the Studio!
    drawEscherStaircase(ctx, x1 - 0.85, y2 - 1.15, z0 - 0.55, x1, y2 - 1.15, z0, 0.9, 4, {
      accent: zone.accent
    });

    // Iconic Sculptural Escher Entrance Portal Arch framing arrival!
    drawEscherPortal(ctx, x1 + 0.22, y2 - 1.15, z0, "y", 1.25, 1.75, {
      top: "#F6F2FB",
      left: "#DED4EC",
      right: "#C6B9DA"
    });

    // Back gallery wall along north-left edge with archival niches
    drawBox(ctx, x1 + 0.1, y1 + 0.1, z0, x1 + 0.4, y1 + 1.85, z0 + 2.15, {
      top: "#EFE9F7",
      left: "#DBD0EB",
      right: "#C7B8DE"
    }, { shadow: true, shadowOpacity: 0.08 });
    for (let f = 0; f < 2; f++) {
      const fy = y1 + 0.32 + f * 0.72;
      drawBox(ctx, x1 + 0.4, fy, z0 + 0.95, x1 + 0.46, fy + 0.52, z0 + 1.65, {
        top: "#FFFFFF",
        left: "#F8F6FC",
        right: f === 0 ? "#7B5EA7" : "#A589CE"
      }, { lineWidth: 0.8, rim: false });
    }

    // Glowing chronological floor ribbon
    drawLine(ctx, iso(x1 + 0.95, y2 - 0.55, z0 + 0.02), iso(x2 - 0.55, y1 + 0.65, z0 + 0.02), "rgba(123, 94, 167, 0.55)", 3.0);

    // 5 Ascending Sculpted Era Monuments ('97 -> '03 -> '16 -> '17 -> '25)
    const steps = [
      { dx: 0.95, dy: 2.85, h: 0.45, top: "#C3B3DC", side: "#8A72B0", kind: "dba", yr: "'97" },
      { dx: 1.42, dy: 2.3, h: 0.78, top: "#AF99D0", side: "#7A5FA4", kind: "founder", yr: "'03" },
      { dx: 1.9, dy: 1.75, h: 1.12, top: "#9A7EC4", side: "#6B4F95", kind: "bi", yr: "'16" },
      { dx: 2.38, dy: 1.2, h: 1.5, top: "#8564B5", side: "#5D4187", kind: "cloud", yr: "'17" },
      { dx: 2.85, dy: 0.65, h: 1.95, top: "#6A479E", side: "#4B2E78", kind: "hudi", yr: "'25" }
    ];

    for (const s of steps) {
      const sx = x1 + s.dx;
      const sy = y1 + s.dy;
      drawBox(ctx, sx - 0.25, sy - 0.25, z0, sx + 0.25, sy + 0.25, z0 + s.h, {
        top: s.top,
        left: s.side,
        right: shadeHex(s.side, -0.18)
      }, { shadow: true, shadowOpacity: 0.1 });

      const yrPt = iso(sx, sy + 0.26, z0 + s.h * 0.44);
      ctx.save();
      ctx.font = "700 7px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.textAlign = "center";
      ctx.fillText(s.yr, yrPt.x, yrPt.y + 2);
      ctx.restore();

      const topZ = z0 + s.h;
      if (s.kind === "dba") {
        drawDisc(ctx, sx, sy, topZ + 0.02, 0.16, 0.16, 0.18, { top: "#EFE8FA", side: "#9B86C2" });
      } else if (s.kind === "founder") {
        drawBox(ctx, sx - 0.12, sy - 0.12, topZ + 0.03, sx + 0.12, sy + 0.12, topZ + 0.27, {
          top: "#F6CE52",
          left: "#D4A329",
          right: "#AE821B"
        }, { lineWidth: 0.75 });
      } else if (s.kind === "bi") {
        drawRotatingOctahedron(ctx, sx, sy, topZ + 0.22, 0.14, 0.18, t * 0.9, {
          topLight: "#D7C4F5",
          topDark: "#9A7EC4",
          botLight: "#7B5EA7",
          botDark: "#533A7A",
          stroke: "#FFFFFF"
        });
      } else if (s.kind === "cloud") {
        drawBox(ctx, sx - 0.13, sy - 0.13, topZ + 0.03, sx + 0.13, sy + 0.13, topZ + 0.3, {
          top: "#5FA0E8",
          left: "#2E66B8",
          right: "#1F498A"
        }, { lineWidth: 0.75 });
      } else if (s.kind === "hudi") {
        drawHologramCone(ctx, sx, sy, topZ, 0.25, topZ + 0.85, 0.4, "#7B5EA7", t);
        const hStarZ = topZ + 0.56 + Math.sin(t * 2.5) * 0.09;
        const bPt = iso(sx, sy, hStarZ);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(bPt.x, bPt.y, 13, 6, 0.2, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(245, 208, 66, 0.82)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
        drawRotatingOctahedron(ctx, sx, sy, hStarZ, 0.2, 0.28, t * 1.4, {
          topLight: "#FFF4B8",
          topDark: "#F6CE52",
          botLight: "#E0AE24",
          botDark: "#B28412",
          stroke: "#FFFFFF"
        });
      }
    }
  }

  /* =========================================================================
   * 02 · INDUSTRIES (z = 0.9)
   * Grid: x [6.2, 9.6], y [10.2, 13.4] (3.4 x 3.2)
   * ========================================================================= */
  drawIndustriesIsland(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.2,
      { top: "#FAF6EB", left: "#EAE0C6", right: "#D8C9A6" },
      zone.accent,
      hp,
      t
    );

    // 1. IoT & Industry 4.0 Telemetry Sensor Tower + Radar Rings
    drawBox(ctx, x2 - 1.1, y1 + 0.3, z0, x2 - 0.35, y1 + 1.05, z0 + 1.9, {
      top: "#E4BE56",
      left: "#C89B2B",
      right: "#A37B1C"
    }, { shadow: true });
    for (let v = 0; v < 4; v++) {
      const vz = z0 + 0.4 + v * 0.35;
      drawLine(ctx, iso(x2 - 1.0, y1 + 1.06, vz), iso(x2 - 0.45, y1 + 1.06, vz), "rgba(42, 34, 20, 0.35)", 1.4);
    }
    const mastBase = iso(x2 - 0.72, y1 + 0.68, z0 + 1.9);
    const mastTop = iso(x2 - 0.72, y1 + 0.68, z0 + 2.82);
    drawLine(ctx, mastBase, mastTop, "#3A342B", 2.3);
    drawGlowOrb(ctx, mastTop.x, mastTop.y, 3.0, "#F5C43D", "#FFFFFF");
    for (let r = 0; r < 2; r++) {
      const ringR = ((t * 17 + r * 13) % 25) + 5;
      const ringAlpha = Math.max(0, 1 - ringR / 30);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(mastTop.x, mastTop.y, ringR, ringR * 0.52, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(200, 155, 43, ${(ringAlpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Financial & Retail Animated KPI Bar Prisms
    const bars = [
      { dx: 0.35, dy: 0.42, h: 0.85 + Math.sin(t * 1.8) * 0.08, top: "#D9AD3B", side: "#A68224" },
      { dx: 0.82, dy: 0.42, h: 1.32 + Math.sin(t * 1.8 + 1) * 0.1, top: "#3D78CC", side: "#265396" },
      { dx: 1.29, dy: 0.42, h: 1.72 + Math.sin(t * 1.8 + 2) * 0.1, top: "#35946E", side: "#246B4F" }
    ];
    for (const b of bars) {
      drawBox(ctx, x1 + b.dx, y1 + b.dy, z0, x1 + b.dx + 0.35, y1 + b.dy + 0.35, z0 + b.h, {
        top: b.top,
        left: b.side,
        right: shadeHex(b.side, -0.2)
      }, { shadow: true, shadowOpacity: 0.1 });
    }

    // 3. Healthcare Live Sweeping ECG Analytics Kiosk
    drawBox(ctx, x1 + 0.35, y1 + 1.45, z0, x1 + 1.42, y1 + 2.6, z0 + 0.58, {
      top: "#FFFFFF",
      left: "#D8E5EE",
      right: "#BED1DF"
    }, { shadow: true });
    drawBox(ctx, x1 + 0.5, y1 + 1.62, z0 + 0.58, x1 + 0.66, y1 + 2.46, z0 + 1.35, {
      top: "#2D3238",
      left: "#1A2936",
      right: "#1C3547"
    });
    const ecg = [
      [1.7, 0.98],
      [1.9, 0.98],
      [2.0, 1.22],
      [2.09, 0.76],
      [2.19, 1.04],
      [2.38, 0.98]
    ];
    ctx.save();
    ctx.beginPath();
    ecg.forEach(([ey, ez], idx) => {
      const pt = iso(x1 + 0.68, y1 + ey, z0 + ez);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = "#4EE2AF";
    ctx.lineWidth = 1.75;
    ctx.stroke();
    const sweep = (t * 0.7) % 1;
    const scanPt = iso(x1 + 0.68, y1 + 1.7 + sweep * 0.68, z0 + 0.98);
    drawGlowOrb(ctx, scanPt.x, scanPt.y, 2.0, "#4EE2AF");
    ctx.restore();

    // 4. Articulated Industry 4.0 Robotic Arm
    const ax = x2 - 1.15;
    const ay = y1 + 1.45;
    drawDisc(ctx, ax, ay, z0, 0.2, 0.2, 0.16, { top: "#5A554E", side: "#3D3934" });
    const armSwing = Math.sin(t * 1.7) * 0.2;
    const armBase = iso(ax, ay, z0 + 0.16);
    const elbow = iso(ax - 0.15 + armSwing * 0.5, ay - 0.12, z0 + 0.68 + Math.cos(t * 1.7) * 0.08);
    const wrist = iso(ax - 0.45 + armSwing, ay + 0.08, z0 + 0.44 + Math.sin(t * 1.7) * 0.1);
    drawLine(ctx, armBase, elbow, "#D98A27", 3.2);
    drawLine(ctx, elbow, wrist, "#3A3632", 2.4);
    drawGlowOrb(ctx, elbow.x, elbow.y, 2.0, "#F5C43D");
    drawGlowOrb(ctx, wrist.x, wrist.y, 1.8, "#69D2C0");

    // 5. Automotive Showroom Turntable + Sculpted Red Coupe
    const carCx = x2 - 0.95;
    const carCy = y2 - 0.75;
    drawSpotlightPool(ctx, carCx, carCy, z0 + 0.02, 0.95, 0.95, "#C89B2B", 0.24);
    drawDisc(ctx, carCx, carCy, z0, 0.68, 0.68, 0.24, { top: "#EAE5DA", side: "#C2B9A7" }, { shadow: true });
    const tbTop = iso(carCx, carCy, z0 + 0.26);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(tbTop.x, tbTop.y, 20, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(200, 155, 43, 0.78)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    const bob = Math.sin(t * 2.4) * 0.025;
    drawBox(ctx, carCx - 0.44, carCy - 0.28, z0 + 0.28 + bob, carCx + 0.44, carCy + 0.28, z0 + 0.54 + bob, {
      top: "#D84A4A",
      left: "#B53535",
      right: "#8F2626"
    }, { lineWidth: 0.85 });
    drawBox(ctx, carCx - 0.24, carCy - 0.22, z0 + 0.54 + bob, carCx + 0.22, carCy + 0.22, z0 + 0.78 + bob, {
      top: "#D84A4A",
      left: "#7DAFD6",
      right: "#4A78A0"
    }, { lineWidth: 0.8 });
    const hl1 = iso(carCx + 0.45, carCy - 0.16, z0 + 0.42 + bob);
    const hl2 = iso(carCx + 0.45, carCy + 0.16, z0 + 0.42 + bob);
    drawGlowOrb(ctx, hl1.x, hl1.y, 1.8, "#FFE985", "#FFFFFF");
    drawGlowOrb(ctx, hl2.x, hl2.y, 1.8, "#FFE985", "#FFFFFF");
  }

  /* =========================================================================
   * 03 · STRATEGY & LEADERSHIP (z = 1.8) — NO corner tree column!
   * Grid: x [10.6, 14.4], y [5.8, 9.4] (3.8 x 3.6)
   * ========================================================================= */
  drawLeadershipIsland(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.3,
      { top: "#F3F6F3", left: "#DBE3DC", right: "#C5D2C8" },
      zone.accent,
      hp,
      t
    );

    // Warm oak plank boardroom floor inlay
    drawPoly(
      ctx,
      [iso(x1 + 0.35, y1 + 0.45, z0 + 0.01), iso(x2 - 0.45, y1 + 0.45, z0 + 0.01), iso(x2 - 0.45, y2 - 0.35, z0 + 0.01), iso(x1 + 0.35, y2 - 0.35, z0 + 0.01)],
      "#EFE3D1",
      "rgba(150, 120, 86, 0.24)",
      0.8
    );

    // Back architectural wall along north edge (leaving gap at x1+0.55..x1+1.3 for Stair S34!)
    drawBox(ctx, x1 + 1.35, y1 + 0.08, z0, x2 - 0.08, y1 + 0.36, z0 + 2.35, {
      top: "#EDF2EE",
      left: "#D9E4DC",
      right: "#C6D5CA"
    }, { shadow: true, shadowOpacity: 0.08 });

    // Overhead cedar architectural louvers
    for (let b = 0; b < 3; b++) {
      const bx = x1 + 1.55 + b * 0.85;
      drawBox(ctx, bx, y1 + 0.08, z0 + 2.3, bx + 0.14, y1 + 0.92, z0 + 2.42, {
        top: "#B58D63",
        left: "#96714B",
        right: "#7B5B3B"
      }, { lineWidth: 0.75, rim: false });
    }

    // Strategy OKR & Roadmap Glass Whiteboard
    drawBox(ctx, x1 + 1.55, y1 + 0.36, z0 + 0.75, x2 - 0.35, y1 + 0.43, z0 + 2.02, {
      top: "#FFFFFF",
      left: "#F8FBF9",
      right: "#DCE8E0"
    }, { lineWidth: 0.9 });
    const barColors = ["#2B7A5B", "#2E66B8", "#D96B27"];
    for (let b = 0; b < 3; b++) {
      const sx = x1 + 1.72 + b * 0.25;
      const ext = 0.85 + 0.12 * Math.sin(t * 1.6 + b);
      drawLine(ctx, iso(sx, y1 + 0.45, z0 + 1.74 - b * 0.28), iso(sx + ext, y1 + 0.45, z0 + 1.74 - b * 0.28), barColors[b], 3.6);
    }
    const spPts = [
      iso(x2 - 0.92, y1 + 0.45, z0 + 0.98),
      iso(x2 - 0.75, y1 + 0.45, z0 + 1.18),
      iso(x2 - 0.6, y1 + 0.45, z0 + 1.12),
      iso(x2 - 0.42, y1 + 0.45, z0 + 1.72)
    ];
    ctx.save();
    ctx.beginPath();
    spPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = "#2B7A5B";
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.restore();

    // Sculpted Executive Walnut Conference Table
    drawBox(ctx, x1 + 0.85, y1 + 1.25, z0, x1 + 2.65, y1 + 2.35, z0 + 0.62, {
      top: "#DFC49F",
      left: "#B99A73",
      right: "#9D7F5A"
    }, { shadow: true });
    drawPoly(
      ctx,
      [iso(x1 + 1.15, y1 + 1.48, z0 + 0.64), iso(x1 + 2.35, y1 + 1.48, z0 + 0.64), iso(x1 + 2.35, y1 + 2.12, z0 + 0.64), iso(x1 + 1.15, y1 + 2.12, z0 + 0.64)],
      "#235399",
      "#FFFFFF",
      0.85
    );
    // Hovering 3D Rotating Emerald Architectural Hologram above the table!
    drawHologramCone(ctx, x1 + 1.75, y1 + 1.8, z0 + 0.65, 0.38, z0 + 1.48, 0.56, "#2B7A5B", t);
    const hz = z0 + 1.14 + Math.sin(t * 2.1) * 0.08;
    drawRotatingOctahedron(ctx, x1 + 1.75, y1 + 1.8, hz, 0.3, 0.32, t * 0.8, {
      topLight: "rgba(96, 224, 168, 0.78)",
      topDark: "rgba(43, 148, 108, 0.68)",
      botLight: "rgba(43, 122, 91, 0.68)",
      botDark: "rgba(22, 74, 54, 0.76)",
      stroke: "rgba(210, 255, 236, 0.9)"
    });

    // Two attentive leadership colleagues
    drawColleague(ctx, x1 + 1.75, y1 + 0.92, z0, "#39526D", "#22201E", false, t);
    drawColleague(ctx, x1 + 2.85, y1 + 1.82, z0, "#2B7A5B", "#3B2D25", false, t);

    // Milanese Espresso Bar & Chrome Machine (cleanly tucked at right flank — no awkward tree!)
    drawBox(ctx, x2 - 0.82, y1 + 0.85, z0, x2 - 0.16, y1 + 2.15, z0 + 0.76, {
      top: "#594334",
      left: "#423126",
      right: "#30231B"
    }, { shadow: true });
    drawBox(ctx, x2 - 0.68, y1 + 1.05, z0 + 0.76, x2 - 0.28, y1 + 1.55, z0 + 1.28, {
      top: "#E4E0D8",
      left: "#BDB7AC",
      right: "#999388"
    });
    drawDisc(ctx, x2 - 0.45, y1 + 1.82, z0 + 0.76, 0.11, 0.11, 0.14, { top: "#FFFFFF", side: "#DEDAD2" });
    const st = iso(x2 - 0.45, y1 + 1.82, z0 + 0.95);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.quadraticCurveTo(st.x + Math.sin(t * 2.6) * 2.8, st.y - 6, st.x - Math.cos(t * 2.1) * 2.2, st.y - 12);
    ctx.strokeStyle = "rgba(180, 170, 158, 0.55)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();

    // Clean sleek glass balustrade along south-right edge (open at S23b entrance x1+0.9..x1+1.7!)
    drawGlassCurtainWall(ctx, x1 + 1.75, y2 - 0.08, z0, x2 - 0.12, y2 - 0.08, z0 + 1.02, {
      tint: "rgba(43, 122, 91, 0.14)",
      panes: 3,
      t
    });
    drawGlassCurtainWall(ctx, x2 - 0.08, y1 + 0.42, z0, x2 - 0.08, y2 - 0.12, z0 + 1.02, {
      tint: "rgba(43, 122, 91, 0.14)",
      panes: 3,
      t
    });
  }

  /* =========================================================================
   * 04 · ENGINEERING (z = 2.5)
   * Grid: x [8.8, 12.4], y [0.8, 4.4] (3.6 x 3.6)
   * ========================================================================= */
  drawEngineeringIsland(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.35,
      { top: "#F9F3F2", left: "#E6D5D4", right: "#D4BDBD" },
      zone.accent,
      hp,
      t
    );

    // Industrial dark-slate pegboard wall with warm workshop LED rail
    drawBox(ctx, x1 + 0.15, y1 + 0.12, z0, x1 + 2.45, y1 + 0.34, z0 + 1.9, {
      top: "#3D3A3E",
      left: "#2E2C30",
      right: "#232125"
    }, { shadow: true, shadowOpacity: 0.1 });
    drawLine(ctx, iso(x1 + 0.3, y1 + 0.38, z0 + 1.76), iso(x1 + 2.3, y1 + 0.38, z0 + 1.76), "rgba(255, 224, 178, 0.9)", 2.3);

    // Heavy Timber Engineering Workbench
    drawBox(ctx, x1 + 0.25, y1 + 0.4, z0, x1 + 2.35, y1 + 1.35, z0 + 0.65, {
      top: "#E2C9A4",
      left: "#C5A982",
      right: "#B0926B"
    }, { shadow: true });

    // Triple-Monitor Code Forge Rig (2 landscape + 1 vertical terminal)
    drawBox(ctx, x1 + 0.36, y1 + 0.48, z0 + 0.65, x1 + 1.08, y1 + 0.59, z0 + 1.3, {
      top: "#2A2826",
      left: "#1C2129",
      right: "#242D3A"
    });
    drawBox(ctx, x1 + 1.15, y1 + 0.48, z0 + 0.65, x1 + 1.85, y1 + 0.59, z0 + 1.3, {
      top: "#2A2826",
      left: "#1C2129",
      right: "#242D3A"
    });
    drawBox(ctx, x1 + 1.92, y1 + 0.48, z0 + 0.65, x1 + 2.22, y1 + 0.59, z0 + 1.42, {
      top: "#2A2826",
      left: "#1B2622",
      right: "#20332C"
    });

    // Animated syntax-highlighted code lines
    for (let c = 0; c < 4; c++) {
      const len1 = 0.22 + 0.28 * Math.abs(Math.sin(t * 2.1 + c * 1.1));
      const len2 = 0.24 + 0.26 * Math.abs(Math.cos(t * 1.9 + c * 0.9));
      drawLine(ctx, iso(x1 + 0.44, y1 + 0.6, z0 + 1.2 - c * 0.12), iso(x1 + 0.44 + len1, y1 + 0.6, z0 + 1.2 - c * 0.12), c === 0 ? "#E06C75" : c === 2 ? "#61AFEF" : "#98C379", 1.6);
      drawLine(ctx, iso(x1 + 1.22, y1 + 0.6, z0 + 1.2 - c * 0.12), iso(x1 + 1.22 + len2, y1 + 0.6, z0 + 1.2 - c * 0.12), c === 1 ? "#E5C07B" : "#56B6C2", 1.6);
    }
    if (Math.floor(t * 2.5) % 2 === 0) {
      drawLine(ctx, iso(x1 + 1.99, y1 + 0.6, z0 + 1.24), iso(x1 + 2.14, y1 + 0.6, z0 + 1.24), "#7CE8B2", 1.9);
    }

    // Steaming coffee mug on desk
    drawDisc(ctx, x1 + 2.15, y1 + 1.05, z0 + 0.65, 0.12, 0.12, 0.18, { top: "#FFFFFF", side: "#DEDAD2" });
    const steam = iso(x1 + 2.15, y1 + 1.05, z0 + 0.88);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(steam.x, steam.y);
    ctx.quadraticCurveTo(steam.x + Math.sin(t * 2.5) * 2.6, steam.y - 5, steam.x - Math.cos(t * 2.1) * 2.2, steam.y - 11);
    ctx.strokeStyle = "rgba(155, 145, 138, 0.5)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();

    // Stacked Corrugated Docker/K8s Containers + Animated Yellow Gantry Hoist!
    const hoistZ = 0.62 + Math.sin(t * 1.6) * 0.14;
    const cx0 = x1 + 2.48;
    const cy0 = y1 + 0.72;
    drawLine(ctx, iso(cx0 - 0.06, cy0 - 0.04, z0), iso(cx0 - 0.06, cy0 - 0.04, z0 + 1.78), "#47433E", 1.9);
    drawLine(ctx, iso(cx0 + 1.04, cy0 - 0.04, z0), iso(cx0 + 1.04, cy0 - 0.04, z0 + 1.78), "#47433E", 1.9);
    drawLine(ctx, iso(cx0 - 0.08, cy0 - 0.04, z0 + 1.78), iso(cx0 + 1.06, cy0 - 0.04, z0 + 1.78), "#D99B27", 2.5);
    drawLine(ctx, iso(cx0 + 0.48, cy0 + 0.24, z0 + 1.76), iso(cx0 + 0.48, cy0 + 0.24, z0 + hoistZ + 0.48), "rgba(50, 46, 42, 0.7)", 1.15);

    const containers = [
      { x: cx0, y: cy0, z: 0.0, top: "#3C7DD9", left: "#2B60AE", right: "#1F4887" },
      { x: cx0 + 0.52, y: cy0, z: 0.0, top: "#2E66B8", left: "#214E91", right: "#183B70" },
      { x: cx0 + 0.24, y: cy0, z: hoistZ, top: "#D15353", left: "#A83B3B", right: "#872B2B" }
    ];
    for (const cb of containers) {
      drawBox(ctx, cb.x, cb.y, z0 + cb.z, cb.x + 0.48, cb.y + 0.48, z0 + cb.z + 0.48, cb, {
        shadow: cb.z === 0.0,
        shadowOpacity: 0.1
      });
      for (let r = 1; r <= 3; r++) {
        const rx = cb.x + r * 0.12;
        drawLine(ctx, iso(rx, cb.y + 0.49, z0 + cb.z + 0.07), iso(rx, cb.y + 0.49, z0 + cb.z + 0.42), "rgba(255,255,255,0.22)", 0.85);
      }
    }

    // DevSecOps Security Vault Pillar + Floating Holographic Shield
    drawBox(ctx, x1 + 0.32, y1 + 1.95, z0, x1 + 1.02, y1 + 2.65, z0 + 1.02, {
      top: "#C95252",
      left: "#9F3939",
      right: "#7F2B2B"
    }, { shadow: true });
    const shPt = iso(x1 + 0.67, y1 + 2.3, z0 + 1.48 + Math.sin(t * 2.3) * 0.09);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(shPt.x, shPt.y - 9.5);
    ctx.lineTo(shPt.x + 7.5, shPt.y - 5.5);
    ctx.lineTo(shPt.x + 6, shPt.y + 2.8);
    ctx.lineTo(shPt.x, shPt.y + 8);
    ctx.lineTo(shPt.x - 6, shPt.y + 2.8);
    ctx.lineTo(shPt.x - 7.5, shPt.y - 5.5);
    ctx.closePath();
    ctx.fillStyle = "rgba(196, 75, 75, 0.28)";
    ctx.fill();
    ctx.strokeStyle = "#C44B4B";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(shPt.x - 2.8, shPt.y - 0.5);
    ctx.lineTo(shPt.x - 0.4, shPt.y + 2.3);
    ctx.lineTo(shPt.x + 3.5, shPt.y - 2.3);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================================
   * 05 · DATA & CLOUD — CENTRAL HEART CITADEL (z = 2.0)
   * Grid: x [5.4, 9.2], y [5.4, 9.2] (3.8 x 3.8)
   * ========================================================================= */
  drawDataCloudCitadel(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.45,
      { top: "#EDF3FB", left: "#C5D6EE", right: "#A7BFE3" },
      zone.accent,
      hp,
      t
    );

    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5 + 0.1;

    // Glowing architectural circuit ring around centerpiece
    const ringC = iso(cx, cy, z0 + 0.02);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ringC.x, ringC.y, 43, 21.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(46, 102, 184, 0.34)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Twin Sculpted Fabric & Azure Cloud Monoliths
    const towers = [
      { tx1: x1 + 0.25, ty1: y1 + 0.25, tx2: x1 + 1.05, ty2: y1 + 1.12 },
      { tx1: x2 - 1.05, ty1: y1 + 0.25, tx2: x2 - 0.25, ty2: y1 + 1.12 }
    ];
    for (let ti = 0; ti < towers.length; ti++) {
      const tw = towers[ti];
      drawBox(ctx, tw.tx1 - 0.04, tw.ty1 - 0.04, z0, tw.tx2 + 0.04, tw.ty2 + 0.04, z0 + 0.26, {
        top: "#4B6284",
        left: "#344968",
        right: "#273852"
      }, { shadow: true });
      drawBox(ctx, tw.tx1, tw.ty1, z0 + 0.26, tw.tx2, tw.ty2, z0 + 2.55, {
        top: "#4478C4",
        left: "#2D5B9E",
        right: "#1F447C"
      }, { shadow: true });
      drawBox(ctx, tw.tx1 + 0.12, tw.ty1 + 0.12, z0 + 2.55, tw.tx2 - 0.12, tw.ty2 - 0.12, z0 + 2.72, {
        top: "#7FD4FF",
        left: "#4FA3E0",
        right: "#367BB5"
      }, { lineWidth: 0.85 });

      const cxT = (tw.tx1 + tw.tx2) * 0.5;
      drawLine(ctx, iso(cxT, tw.ty2 + 0.01, z0 + 0.4), iso(cxT, tw.ty2 + 0.01, z0 + 2.42), "rgba(125, 249, 255, 0.72)", 2.1);

      for (let row = 0; row < 5; row++) {
        const blink = Math.sin(t * 3.8 + row * 1.1 + ti * 1.7) > -0.15;
        const p = iso(tw.tx2 + 0.01, tw.ty1 + 0.22 + (row % 2) * 0.22, z0 + 2.28 - row * 0.35);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.0, 0, Math.PI * 2);
        ctx.fillStyle = blink ? "#7DF9FF" : "#5D87C4";
        ctx.fill();
      }
    }

    // Overhead glowing mesh bridge linking the two towers
    drawLine(ctx, iso(x1 + 1.05, y1 + 0.68, z0 + 2.32), iso(x2 - 1.05, y1 + 0.68, z0 + 2.32), "rgba(125, 249, 255, 0.6)", 1.9, [4, 4]);
    const meshP = (t * 0.7) % 1;
    const mp = iso(x1 + 1.05 + (x2 - x1 - 2.1) * meshP, y1 + 0.68, z0 + 2.32);
    drawGlowOrb(ctx, mp.x, mp.y, 2.4, "#7DF9FF");

    // Centerpiece: Sapphire Light Moat + Levitating 3-Tier Medallion Stack + 3D Rotating Fabric Crystal!
    drawSpotlightPool(ctx, cx, cy, z0 + 0.02, 1.48, 1.48, "#2E66B8", 0.32);
    drawHologramCone(ctx, cx, cy, z0 + 0.02, 1.06, z0 + 2.75, 0.72, "#2E66B8", t);

    drawDisc(ctx, cx, cy, z0 + 0.05, 1.0, 1.0, 0.32, { top: "#CD935F", side: "#9F6B3E" }, { shadow: true });
    const silverZ = z0 + 0.52 + Math.sin(t * 1.9) * 0.05;
    drawDisc(ctx, cx, cy, silverZ, 0.76, 0.76, 0.3, { top: "#DFE6F0", side: "#AAB5C7" });
    const goldZ = z0 + 0.98 + Math.sin(t * 1.9 + 0.9) * 0.07;
    drawDisc(ctx, cx, cy, goldZ, 0.5, 0.5, 0.28, { top: "#F6CE52", side: "#C89B2B" });

    // Rising double data helix
    for (let sp = 0; sp < 6; sp++) {
      const frac = (t * 0.52 + sp / 6) % 1;
      const ang = t * 2.0 + sp * ((Math.PI * 2) / 6);
      const rad = 0.88 * (1 - frac * 0.65);
      const pt = iso(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, z0 + 0.25 + frac * 1.95);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = sp % 2 === 0
        ? `rgba(125, 249, 255, ${(1 - frac * 0.35).toFixed(2)})`
        : `rgba(255, 224, 122, ${(1 - frac * 0.35).toFixed(2)})`;
      ctx.fill();
    }

    const hZ = z0 + 2.1 + Math.sin(t * 2.4) * 0.12;
    const crystalCenter = iso(cx, cy, hZ);
    const aura = ctx.createRadialGradient(crystalCenter.x, crystalCenter.y, 2, crystalCenter.x, crystalCenter.y, 30);
    aura.addColorStop(0, "rgba(125, 249, 255, 0.62)");
    aura.addColorStop(0.5, "rgba(46, 102, 184, 0.22)");
    aura.addColorStop(1, "rgba(46, 102, 184, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(crystalCenter.x, crystalCenter.y, 30, 0, Math.PI * 2);
    ctx.fill();

    drawRotatingOctahedron(ctx, cx, cy, hZ, 0.42, 0.54, t * 0.95, {
      topLight: "rgba(146, 224, 255, 0.94)",
      topDark: "rgba(63, 133, 219, 0.92)",
      botLight: "rgba(46, 102, 184, 0.9)",
      botDark: "rgba(24, 58, 118, 0.94)",
      stroke: "#FFFFFF"
    });
  }

  /* =========================================================================
   * 06 · AGENTIC AI LAB — THE HIGH SUMMIT ATELIER (z = 3.3)
   * Grid: x [2.0, 6.0], y [0.2, 3.8] (4.0 x 3.6)
   * ========================================================================= */
  drawAiLabSummit(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.45,
      { top: "#FAF4EC", left: "#E8DDD0", right: "#D6C6B2" },
      zone.accent,
      hp,
      t
    );

    // Subtle interior amber studio rug under hologram dais
    drawPoly(
      ctx,
      [iso(x1 + 1.4, y1 + 1.0, z0 + 0.01), iso(x2 - 0.45, y1 + 1.0, z0 + 0.01), iso(x2 - 0.45, y2 - 0.5, z0 + 0.01), iso(x1 + 1.4, y2 - 0.5, z0 + 0.01)],
      "rgba(217, 107, 39, 0.08)",
      "rgba(217, 107, 39, 0.22)",
      0.8
    );

    // Back & left architectural limestone walls + cantilevered dark roof with amber LED strip
    drawBox(ctx, x1 + 0.06, y1 + 0.06, z0, x2 - 0.06, y1 + 0.34, z0 + 2.45, {
      top: "#F5ECE2",
      left: "#E9DDCE",
      right: "#DACAB6"
    }, { shadow: true, shadowOpacity: 0.08 });
    drawBox(ctx, x1 + 0.06, y1 + 0.34, z0, x1 + 0.34, y2 - 0.14, z0 + 2.45, {
      top: "#F5ECE2",
      left: "#E9DDCE",
      right: "#DACAB6"
    });
    drawBox(ctx, x1 + 0.04, y1 + 0.04, z0 + 2.42, x2 - 0.04, y1 + 0.78, z0 + 2.58, {
      top: "#332E2A",
      left: "#26221F",
      right: "#1D1A17"
    }, { lineWidth: 0.95 });
    drawLine(ctx, iso(x1 + 0.35, y1 + 0.78, z0 + 2.41), iso(x2 - 0.15, y1 + 0.78, z0 + 2.41), "rgba(217, 107, 39, 0.85)", 1.8);

    // Warm wood vertical acoustic louvers
    for (let s = 0; s < 4; s++) {
      const lx = x2 - 0.62 + s * 0.12;
      drawLine(ctx, iso(lx, y1 + 0.35, z0 + 0.25), iso(lx, y1 + 0.35, z0 + 2.2), "#A67C52", 1.9);
    }

    // Large LLM Neural Command Wall Screen
    drawBox(ctx, x1 + 0.6, y1 + 0.34, z0 + 0.85, x2 - 0.75, y1 + 0.42, z0 + 2.08, {
      top: "#2D2A27",
      left: "#1E222B",
      right: "#161920"
    }, { lineWidth: 0.9 });
    drawPoly(
      ctx,
      [iso(x1 + 0.68, y1 + 0.43, z0 + 0.93), iso(x2 - 0.83, y1 + 0.43, z0 + 0.93), iso(x2 - 0.83, y1 + 0.43, z0 + 2.0), iso(x1 + 0.68, y1 + 0.43, z0 + 2.0)],
      "#171E29"
    );
    for (let i = 0; i < 4; i++) {
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + i * 0.85));
      const a = iso(x1 + 0.8, y1 + 0.44, z0 + 1.82 - i * 0.22);
      const b = iso(x1 + 0.8 + 0.8 * pulse + 0.3, y1 + 0.44, z0 + 1.82 - i * 0.22);
      drawLine(ctx, a, b, i === 0 ? "#F28A3F" : i === 2 ? "#69D2C0" : "#F3C391", 2.1);
    }
    const nNodes = [
      iso(x2 - 1.55, y1 + 0.44, z0 + 1.78),
      iso(x2 - 1.55, y1 + 0.44, z0 + 1.28),
      iso(x2 - 1.22, y1 + 0.44, z0 + 1.54),
      iso(x2 - 0.94, y1 + 0.44, z0 + 1.76),
      iso(x2 - 0.94, y1 + 0.44, z0 + 1.28)
    ];
    drawLine(ctx, nNodes[0], nNodes[2], "rgba(242, 138, 63, 0.6)", 1.0);
    drawLine(ctx, nNodes[1], nNodes[2], "rgba(105, 210, 192, 0.6)", 1.0);
    drawLine(ctx, nNodes[2], nNodes[3], "rgba(242, 138, 63, 0.6)", 1.0);
    drawLine(ctx, nNodes[2], nNodes[4], "rgba(105, 210, 192, 0.6)", 1.0);
    nNodes.forEach((np, idx) => {
      ctx.beginPath();
      ctx.arc(np.x, np.y, idx === 2 ? 2.5 : 1.9, 0, Math.PI * 2);
      ctx.fillStyle = Math.sin(t * 3 + idx) > 0 ? "#F5A05B" : "#69D2C0";
      ctx.fill();
    });

    // GPU / Local LLM Compute Rack
    drawBox(ctx, x1 + 0.45, y1 + 0.62, z0, x1 + 1.12, y1 + 1.48, z0 + 1.85, {
      top: "#3D3A37",
      left: "#2E2C2A",
      right: "#22201E"
    }, { shadow: true });
    for (let r = 0; r < 5; r++) {
      const rz = z0 + 1.62 - r * 0.28;
      drawLine(ctx, iso(x1 + 1.13, y1 + 0.72, rz), iso(x1 + 1.13, y1 + 1.25, rz), "rgba(255,255,255,0.14)", 1.2);
      const led = iso(x1 + 1.14, y1 + 1.35, rz);
      ctx.beginPath();
      ctx.arc(led.x, led.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(t * 3.4 + r) % 2 === 0 ? "#F28A3F" : "#69D2C0";
      ctx.fill();
    }

    // Centerpiece: Multi-Agent Volumetric Hologram Dais + 3D Rotating Neural Geodesic Cage!
    const hx = x1 + 2.38;
    const hy = y1 + 2.02;
    drawSpotlightPool(ctx, hx, hy, z0 + 0.02, 1.35, 1.35, "#D96B27", 0.25);
    drawDisc(ctx, hx, hy, z0, 0.88, 0.88, 0.22, { top: "#DFD7CA", side: "#BFB4A2" }, { shadow: true });
    drawDisc(ctx, hx, hy, z0 + 0.22, 0.66, 0.66, 0.32, { top: "#312E2B", side: "#221F1D" });
    drawHologramCone(ctx, hx, hy, z0 + 0.55, 0.54, z0 + 2.25, 0.98, "#D96B27", t);

    const coreZ = z0 + 1.45 + Math.sin(t * 2.2) * 0.11;
    const corePt = iso(hx, hy, coreZ);
    drawRotatingNeuralCage(ctx, hx, hy, coreZ, 0.58, t, "#F29B52");

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(corePt.x, corePt.y, 32, 14, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(217, 107, 39, 0.48)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 5; k++) {
      const ang = t * 1.05 + (k * Math.PI * 2) / 5;
      const nx = hx + Math.cos(ang) * 0.92;
      const ny = hy + Math.sin(ang) * 0.92;
      const nz = coreZ + Math.sin(t * 2.5 + k * 1.2) * 0.14;
      const np = iso(nx, ny, nz);
      drawLine(ctx, corePt, np, "rgba(217, 107, 39, 0.55)", 1.1, [2.5, 2.5]);

      const pf = (t * 0.9 + k * 0.2) % 1;
      const px = corePt.x + (np.x - corePt.x) * pf;
      const py = corePt.y + (np.y - corePt.y) * pf;
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF4E0";
      ctx.fill();
      drawGlowOrb(ctx, np.x, np.y, 3.6, k % 2 === 0 ? "#F29B52" : "#5CC6B8");
    }

    drawRotatingOctahedron(ctx, hx, hy, coreZ, 0.24, 0.32, t * 1.1, {
      topLight: "rgba(255, 198, 128, 0.95)",
      topDark: "rgba(217, 107, 39, 0.92)",
      botLight: "rgba(235, 130, 52, 0.9)",
      botDark: "rgba(155, 65, 18, 0.92)",
      stroke: "#FFF2DF"
    });
    ctx.restore();

    // Coding Agent Workstation (Desk + Dual Monitors + Chair)
    drawBox(ctx, x1 + 0.5, y1 + 1.95, z0, x1 + 1.48, y1 + 3.05, z0 + 0.56, {
      top: "#E2C9A4",
      left: "#C7AA82",
      right: "#B3946B"
    }, { shadow: true });
    drawBox(ctx, x1 + 0.62, y1 + 2.1, z0 + 0.56, x1 + 0.72, y1 + 2.55, z0 + 1.12, {
      top: "#2A2826",
      left: "#1A2533",
      right: "#2E5B88"
    });
    drawBox(ctx, x1 + 0.62, y1 + 2.62, z0 + 0.56, x1 + 0.72, y1 + 2.96, z0 + 1.08, {
      top: "#2A2826",
      left: "#1A2533",
      right: "#D96B27"
    });
    drawChair(ctx, x1 + 1.32, y1 + 2.52, z0, "#383D47");

    // Front glass accent wall leaving open thresholds for S67 (x=3.0) & S56 (x=5.65)
    drawGlassCurtainWall(ctx, x1 + 1.45, y2 - 0.06, z0, x1 + 3.15, y2 - 0.06, z0 + 1.65, {
      tint: "rgba(217, 107, 39, 0.13)",
      panes: 2,
      t
    });
  }

  /* =========================================================================
   * 07 · CREDENTIALS & CULTURE — THE HANGING ZEN SKY-GARDEN (z = 2.3)
   * Grid: x [0.4, 4.2], y [4.8, 8.6] (3.8 x 3.8)
   * ========================================================================= */
  drawCredentialsGarden(ctx, zone, t, z0, hp) {
    const { x1, y1, x2, y2 } = zone.grid;
    drawEscherIsland(
      ctx,
      x1,
      y1,
      z0,
      x2,
      y2,
      1.35,
      { top: "#EDF6F7", left: "#CEE2E5", right: "#B5CFD4" },
      zone.accent,
      hp,
      t
    );

    // Lush lawn terrace strip on left-front + shimmering turquoise Zen reflection pond!
    drawPoly(
      ctx,
      [iso(x1 + 0.16, y1 + 0.2, z0 + 0.015), iso(x1 + 1.25, y1 + 0.2, z0 + 0.015), iso(x1 + 1.25, y2 - 0.2, z0 + 0.015), iso(x1 + 0.16, y2 - 0.2, z0 + 0.015)],
      "rgba(116, 178, 128, 0.28)",
      "rgba(77, 138, 94, 0.35)",
      0.8
    );

    // Zen Reflection Pond with Cascading Dream Waterfall spilling off the floating island edge!
    drawPoly(
      ctx,
      [iso(x1 + 0.28, y2 - 1.15, z0 + 0.02), iso(x1 + 1.45, y2 - 1.15, z0 + 0.02), iso(x1 + 1.45, y2 - 0.05, z0 + 0.02), iso(x1 + 0.28, y2 - 0.05, z0 + 0.02)],
      "rgba(96, 196, 208, 0.65)",
      "rgba(255, 255, 255, 0.65)",
      0.9
    );
    drawWaterfallRibbon(ctx, x1 + 0.86, y2 + 0.01, z0, z0 - 2.3, 0.56, t);

    // Dappled pergola slat shadows cast onto the sunlit teal stone terrace
    for (let p = 0; p < 4; p++) {
      const px = x1 + 1.38 + p * 0.56;
      drawPoly(
        ctx,
        [iso(px, y1 + 0.6, z0 + 0.018), iso(px + 0.14, y1 + 0.6, z0 + 0.018), iso(px + 0.36, y1 + 2.05, z0 + 0.018), iso(px + 0.22, y1 + 2.05, z0 + 0.018)],
        "rgba(36, 78, 86, 0.09)"
      );
    }

    // Hall of 8 Microsoft Certifications Gallery Wall (along back-right north edge, leaving room for S67!)
    drawBox(ctx, x1 + 1.25, y1 + 0.25, z0, x2 - 0.18, y1 + 0.52, z0 + 2.1, {
      top: "#F9FCFC",
      left: "#E1EEF0",
      right: "#CADEE2"
    }, { shadow: true, shadowOpacity: 0.09 });

    // 8 Illuminated Framed Microsoft Certification Plaques (2 rows x 4 cols)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const tx = x1 + 1.42 + col * 0.55;
        const tz = z0 + 1.42 - row * 0.52;
        const isFabric = col === 0 && row === 0;
        const shimmer = Math.sin(t * 2.2 - col * 0.7 - row * 0.5) > 0.72;
        drawBox(ctx, tx, y1 + 0.52, tz, tx + 0.44, y1 + 0.58, tz + 0.36, {
          top: isFabric ? "#E07D38" : "#4493A1",
          left: isFabric ? "#D96B27" : "#347885",
          right: isFabric ? "#B8551B" : "#28616C"
        }, { lineWidth: 0.8, rim: false });
        if (shimmer || isFabric) {
          drawLine(ctx, iso(tx + 0.08, y1 + 0.59, tz + 0.08), iso(tx + 0.36, y1 + 0.59, tz + 0.28), "rgba(255, 250, 230, 0.78)", 1.2);
        }
      }
    }

    // Warm Cedar Garden Pergola Columns & Overhead Slats
    drawBox(ctx, x1 + 1.28, y1 + 1.82, z0, x1 + 1.42, y1 + 1.96, z0 + 2.1, {
      top: "#B58D63",
      left: "#96714B",
      right: "#7A5B3B"
    });
    drawBox(ctx, x2 - 0.32, y1 + 1.82, z0, x2 - 0.18, y1 + 1.96, z0 + 2.1, {
      top: "#B58D63",
      left: "#96714B",
      right: "#7A5B3B"
    });
    drawBox(ctx, x1 + 1.25, y1 + 1.8, z0 + 2.08, x2 - 0.16, y1 + 1.98, z0 + 2.2, {
      top: "#C29B70",
      left: "#9E7850",
      right: "#805E3D"
    });
    for (let p = 0; p < 4; p++) {
      const px = x1 + 1.42 + p * 0.62;
      drawBox(ctx, px, y1 + 0.24, z0 + 2.1, px + 0.14, y1 + 1.96, z0 + 2.22, {
        top: "#C29B70",
        left: "#9E7850",
        right: "#805E3D"
      }, { lineWidth: 0.8, rim: false });
    }

    // Bilingual IT · EN Garden Monolith + Timber Meditation Bench
    drawBox(ctx, x2 - 1.55, y2 - 0.92, z0, x2 - 0.22, y2 - 0.26, z0 + 0.68, {
      top: "#4493A1",
      left: "#327582",
      right: "#255B66"
    }, { shadow: true });
    const badgePt = iso(x2 - 0.88, y2 - 0.59, z0 + 0.72);
    ctx.save();
    ctx.font = "700 9.5px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText("IT · EN", badgePt.x, badgePt.y + 2);
    ctx.restore();

    // Lush Zen Garden Planter & Sculpted Trees with Warm Golden Uplights
    drawPlanterBox(ctx, x1 + 0.24, y1 + 1.75, z0, x1 + 1.05, y1 + 2.22, t, 0.7);
    drawSpotlightPool(ctx, x1 + 0.68, y1 + 0.95, z0 + 0.02, 0.68, 0.68, "#F5C86A", 0.24);
    drawSpotlightPool(ctx, x1 + 0.58, y2 - 1.55, z0 + 0.02, 0.62, 0.62, "#F5C86A", 0.24);
    drawArchitecturalTree(ctx, x1 + 0.68, y1 + 0.95, z0, 0.92, 0.4, t);
    drawArchitecturalTree(ctx, x1 + 0.58, y2 - 1.55, z0, 0.78, 1.8, t);
    drawArchitecturalTree(ctx, x2 - 0.36, y2 - 1.32, z0, 0.62, 2.7, t);
  }

  /* =========================================================================
   * FLOATING GLASSMORPHIC WING PINS (01-07 + Clean Short Titles)
   * ========================================================================= */
  drawPin(ctx, x, y, zone, hp, isSelected, isAvatarHere, t) {
    const liftPx = hp * 6 + (isSelected ? 4 : 0);
    const py = y - liftPx;
    const isActive = hp > 0.25 || isSelected;
    const label = zone[this.lang]?.shortTitle || zone.en.shortTitle;

    ctx.save();
    drawLine(ctx, { x, y: py + 12 }, { x, y: y + 20 }, hexToRgba(zone.accent, isActive ? 0.95 : 0.65), isActive ? 1.8 : 1.3);
    ctx.beginPath();
    ctx.arc(x, y + 20, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = zone.accent;
    ctx.fill();

    ctx.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
    const textW = ctx.measureText(label).width;
    const badgeW = 24;
    const padR = 10;
    const padL = 4;
    const pillW = padL + badgeW + 6 + textW + padR;
    const pillH = 24;
    const px = x - pillW / 2;
    const topY = py - pillH / 2;

    ctx.save();
    ctx.shadowColor = isActive ? hexToRgba(zone.accent, 0.34) : "rgba(23, 22, 20, 0.14)";
    ctx.shadowBlur = isActive ? 14 : 8;
    ctx.shadowOffsetY = 3;
    drawRoundedChip(ctx, px, topY, pillW, pillH, 12);
    ctx.fillStyle = isActive ? zone.accent : "rgba(255, 255, 255, 0.95)";
    ctx.fill();
    ctx.restore();

    drawRoundedChip(ctx, px, topY, pillW, pillH, 12);
    ctx.strokeStyle = isActive ? INK : hexToRgba(zone.accent, 0.65);
    ctx.lineWidth = isActive ? 1.5 : 1.15;
    ctx.stroke();

    drawRoundedChip(ctx, px + padL, topY + 3.5, badgeW, pillH - 7, 8.5);
    ctx.fillStyle = isActive ? "rgba(255, 255, 255, 0.24)" : zone.accent;
    ctx.fill();

    ctx.font = "700 9.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(zone.num, px + padL + badgeW / 2, py + 0.5);

    ctx.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isActive ? "#FFFFFF" : "#1E1B18";
    ctx.fillText(label, px + padL + badgeW + 6, py + 0.5);

    if (isAvatarHere) {
      const pulse = 1 + Math.sin(t * 4) * 0.2;
      ctx.beginPath();
      ctx.arc(px + pillW - 4, topY + 4, 3.4 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "#556B45";
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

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
