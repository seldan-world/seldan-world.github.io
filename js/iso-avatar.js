import { INK, hexToRgba, iso } from "./iso-primitives.js?v=20261209d";

/**
 * Multi-elevation Escher citadel walkable graph.
 * Connects all 7 floating islands via physical 3D staircases, sky-bridges, and floating landings.
 */
const WAYPOINT_NODES = {
  // 01 · Career Timeline (Grand Entrance, z = 0.0)
  "zone:career": { x: 3.7, y: 12.75, z: 0.0, zoneId: "career" },
  p_01_e: { x: 4.55, y: 11.7, z: 0.0 },
  p_01_n: { x: 2.5, y: 10.05, z: 0.0 },

  // 02 · Industries (Level 1, z = 0.9)
  p_02_w: { x: 6.25, y: 11.7, z: 0.9 },
  "zone:industries": { x: 7.35, y: 12.2, z: 0.9, zoneId: "industries" },
  p_02_n: { x: 7.5, y: 10.25, z: 0.9 },
  p_02_e: { x: 9.55, y: 11.7, z: 0.9 },

  // Floating Corner Escher Landing L23 (z = 1.35)
  p_L23: { x: 11.9, y: 11.7, z: 1.35 },

  // 03 · Strategy & Leadership (Executive Balcony, z = 1.8)
  p_03_s: { x: 11.9, y: 9.35, z: 1.8 },
  p_03_w: { x: 10.65, y: 7.4, z: 1.8 },
  "zone:leadership": { x: 11.55, y: 8.35, z: 1.8, zoneId: "leadership" },
  p_03_n: { x: 11.5, y: 5.85, z: 1.8 },

  // 04 · Engineering (Upper-Right Forge, z = 2.5)
  p_04_s: { x: 11.5, y: 4.35, z: 2.5 },
  "zone:craft": { x: 10.45, y: 3.65, z: 2.5, zoneId: "craft" },
  p_04_w: { x: 8.85, y: 3.7, z: 2.5 },

  // Sky-Bridge Corner Landing L45 (z = 2.25)
  p_L45: { x: 7.5, y: 3.7, z: 2.25 },

  // 05 · Data & Cloud (Central Heart Citadel, z = 2.0)
  p_05_n: { x: 7.5, y: 5.45, z: 2.0 },
  p_05_nw: { x: 5.65, y: 5.45, z: 2.0 },
  p_05_e: { x: 9.15, y: 7.4, z: 2.0 },
  p_05_w: { x: 5.45, y: 7.0, z: 2.0 },
  p_05_s: { x: 7.5, y: 9.15, z: 2.0 },
  "zone:data-cloud": { x: 7.35, y: 8.65, z: 2.0, zoneId: "data-cloud" },

  // 06 · Agentic AI Lab (High Summit Atelier, z = 3.3)
  p_06_se: { x: 5.65, y: 3.75, z: 3.3 },
  "zone:ai-lab": { x: 4.95, y: 3.25, z: 3.3, zoneId: "ai-lab" },
  p_06_sw: { x: 3.0, y: 3.75, z: 3.3 },

  // 07 · Credentials & Culture (Hanging Zen Sky-Garden, z = 2.3)
  p_07_n: { x: 3.0, y: 4.85, z: 2.3 },
  p_07_e: { x: 4.15, y: 7.0, z: 2.3 },
  p_07_s: { x: 2.5, y: 8.55, z: 2.3 },
  "zone:credentials": { x: 2.95, y: 7.0, z: 2.3, zoneId: "credentials" }
};

const GRAPH_EDGES = [
  // Within 01 Career
  ["zone:career", "p_01_e"],
  ["zone:career", "p_01_n"],
  // Staircase S12 (01 -> 02)
  ["p_01_e", "p_02_w"],

  // Within 02 Industries
  ["p_02_w", "zone:industries"],
  ["zone:industries", "p_02_e"],
  ["zone:industries", "p_02_n"],
  ["p_02_w", "p_02_n"],
  // L-Shaped Escher Staircase S23 (02 -> L23 -> 03)
  ["p_02_e", "p_L23"],
  ["p_L23", "p_03_s"],

  // Within 03 Leadership
  ["p_03_s", "zone:leadership"],
  ["p_03_w", "zone:leadership"],
  ["zone:leadership", "p_03_n"],
  ["p_03_w", "p_03_n"],
  // Ascending Staircase S34 (03 -> 04)
  ["p_03_n", "p_04_s"],

  // Within 04 Engineering
  ["p_04_s", "zone:craft"],
  ["zone:craft", "p_04_w"],
  // Sky-Bridge S45 (04 -> L45 -> 05)
  ["p_04_w", "p_L45"],
  ["p_L45", "p_05_n"],

  // Within 05 Data & Cloud
  ["p_05_n", "p_05_nw"],
  ["p_05_n", "p_05_e"],
  ["p_05_nw", "p_05_w"],
  ["p_05_e", "zone:data-cloud"],
  ["p_05_w", "zone:data-cloud"],
  ["p_05_s", "zone:data-cloud"],
  ["p_05_e", "p_05_s"],
  ["p_05_w", "p_05_s"],

  // Grand Summit Staircase S56 (05 -> 06)
  ["p_05_nw", "p_06_se"],
  // Within 06 Agentic AI Lab
  ["p_06_se", "zone:ai-lab"],
  ["zone:ai-lab", "p_06_sw"],

  // Garden Descent Steps S67 (06 -> 07)
  ["p_06_sw", "p_07_n"],
  // Within 07 Credentials & Culture Zen Garden
  ["p_07_n", "zone:credentials"],
  ["zone:credentials", "p_07_e"],
  ["zone:credentials", "p_07_s"],

  // Escher Interconnect Sky-Bridges & Loop Stairs
  ["p_07_s", "p_01_n"], // S71 Escher cascade stair back to Entrance
  ["p_05_s", "p_02_n"], // S52 Central bridge Data <-> Industries
  ["p_07_e", "p_05_w"], // S75 Garden bridge Credentials <-> Data
  ["p_05_e", "p_03_w"]  // S53 Executive bridge Data <-> Leadership
];

const ADJACENCY = {};
for (const key of Object.keys(WAYPOINT_NODES)) {
  ADJACENCY[key] = [];
}
for (const [a, b] of GRAPH_EDGES) {
  const na = WAYPOINT_NODES[a];
  const nb = WAYPOINT_NODES[b];
  const dist = Math.hypot(na.x - nb.x, na.y - nb.y, (na.z - nb.z) * 1.15);
  ADJACENCY[a].push({ id: b, dist });
  ADJACENCY[b].push({ id: a, dist });
}

function findShortestNodePath(startId, endId) {
  if (startId === endId) return [startId];
  const dist = { [startId]: 0 };
  const prev = {};
  const unvisited = new Set(Object.keys(WAYPOINT_NODES));

  while (unvisited.size > 0) {
    let best = null;
    let bestD = Infinity;
    for (const id of unvisited) {
      const d = dist[id] ?? Infinity;
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    }
    if (!best || bestD === Infinity) break;
    if (best === endId) break;
    unvisited.delete(best);

    for (const edge of ADJACENCY[best]) {
      if (!unvisited.has(edge.id)) continue;
      const alt = bestD + edge.dist;
      if (alt < (dist[edge.id] ?? Infinity)) {
        dist[edge.id] = alt;
        prev[edge.id] = best;
      }
    }
  }

  const path = [];
  let cur = endId;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  return path[0] === startId ? path : [endId];
}

function nearestNode(x, y, z) {
  let bestId = "zone:career";
  let bestD = Infinity;
  for (const [id, node] of Object.entries(WAYPOINT_NODES)) {
    const d = Math.hypot(node.x - x, node.y - y, (node.z - z) * 1.2);
    if (d < bestD) {
      bestD = d;
      bestId = id;
    }
  }
  return bestId;
}

export class StudioAvatar {
  constructor() {
    // Spawn Danilo right at the Grand Entrance (01 Career Timeline)!
    const start = WAYPOINT_NODES["zone:career"];
    this.x = start.x;
    this.y = start.y;
    this.z = start.z;
    this.currentNodeId = "zone:career";
    this.currentZoneId = "career";

    this.path = [];
    this.pathIndex = 0;
    this.isWalking = false;
    this.targetZoneId = null;
    this.accentColor = "#7B5EA7";

    this.walkCycle = 0;
    this.facingScreenX = 1;
    this.facingForward = true;
    this.hopTimer = 0;
    this.arrivalPulse = 0;
    this.pendingArrivalDelay = 0;
    this.onArriveCallback = null;
    this.speedUnitsPerSec = 6.8;
  }

  getPosition() {
    return { x: this.x, y: this.y, z: this.z };
  }

  teleportToZone(zoneId, accentColor = "#556B45") {
    const targetKey = `zone:${zoneId}`;
    const node = WAYPOINT_NODES[targetKey];
    if (!node) return;
    this.x = node.x;
    this.y = node.y;
    this.z = node.z;
    this.currentNodeId = targetKey;
    this.currentZoneId = zoneId;
    this.targetZoneId = null;
    this.path = [];
    this.pathIndex = 0;
    this.isWalking = false;
    this.pendingArrivalDelay = 0;
    this.onArriveCallback = null;
    this.accentColor = accentColor;
    this.arrivalPulse = 1;
    this.facingForward = true;
  }

  walkToZone(zoneId, accentColor, onArrive = null, options = {}) {
    const targetKey = `zone:${zoneId}`;
    const targetNode = WAYPOINT_NODES[targetKey];
    if (!targetNode) {
      if (onArrive) onArrive(zoneId);
      return;
    }

    this.accentColor = accentColor || this.accentColor;

    if (options.instant) {
      this.teleportToZone(zoneId, this.accentColor);
      if (onArrive) onArrive(zoneId);
      return;
    }

    const distToTarget = Math.hypot(targetNode.x - this.x, targetNode.y - this.y, targetNode.z - this.z);
    if (distToTarget < 0.28 && !this.isWalking) {
      this.currentZoneId = zoneId;
      this.targetZoneId = zoneId;
      this.hopTimer = 0.24;
      this.arrivalPulse = 1;
      this.pendingArrivalDelay = 0.22;
      this.onArriveCallback = onArrive;
      return;
    }

    let startNodeId = this.currentNodeId;
    if (this.isWalking) {
      const nextPt = this.path[this.pathIndex];
      startNodeId = nextPt?.nodeId || nearestNode(this.x, this.y, this.z);
    }

    const nodeIds = findShortestNodePath(startNodeId, targetKey);
    const waypoints = nodeIds.map((id) => ({ ...WAYPOINT_NODES[id], nodeId: id }));

    if (
      waypoints.length > 1 &&
      Math.hypot(waypoints[0].x - this.x, waypoints[0].y - this.y) < 0.16
    ) {
      waypoints.shift();
    }

    this.path = waypoints;
    this.pathIndex = 0;
    this.isWalking = true;
    this.targetZoneId = zoneId;
    this.pendingArrivalDelay = 0;
    this.onArriveCallback = onArrive;
  }

  update(dt) {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));

    if (this.arrivalPulse > 0) {
      this.arrivalPulse = Math.max(0, this.arrivalPulse - safeDt * 1.45);
    }
    if (this.hopTimer > 0) {
      this.hopTimer = Math.max(0, this.hopTimer - safeDt);
    }

    if (this.isWalking && this.pathIndex < this.path.length) {
      const target = this.path[this.pathIndex];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dz = target.z - this.z;
      const dist = Math.hypot(dx, dy, dz * 0.9);

      const screenDx = dx - dy;
      const screenDy = dx + dy;
      if (Math.abs(screenDx) > 0.01) {
        this.facingScreenX = screenDx >= 0 ? 1 : -1;
      }
      this.facingForward = screenDy >= -0.05;

      // Slightly gentler pace when climbing/descending staircases
      const isStair = Math.abs(dz) > 0.12;
      const step = (isStair ? this.speedUnitsPerSec * 0.78 : this.speedUnitsPerSec) * safeDt;
      if (dist <= step) {
        this.x = target.x;
        this.y = target.y;
        this.z = target.z;
        this.currentNodeId = target.nodeId;
        this.pathIndex += 1;

        if (this.pathIndex >= this.path.length) {
          this.isWalking = false;
          this.currentZoneId = this.targetZoneId;
          this.facingForward = true;
          this.hopTimer = 0.22;
          this.arrivalPulse = 1;
          this.pendingArrivalDelay = 0.2;
        }
      } else {
        const ratio = step / dist;
        this.x += dx * ratio;
        this.y += dy * ratio;
        this.z += dz * ratio;
      }

      this.walkCycle += safeDt * (isStair ? 17 : 14.5);
    } else if (this.pendingArrivalDelay > 0) {
      this.pendingArrivalDelay -= safeDt;
      if (this.pendingArrivalDelay <= 0) {
        this.pendingArrivalDelay = 0;
        const cb = this.onArriveCallback;
        const arrivedZone = this.targetZoneId;
        this.onArriveCallback = null;
        this.targetZoneId = null;
        if (cb) cb(arrivedZone);
      }
    }
  }

  /**
   * Draw glowing 3D path ribbon climbing across terraces and staircases while Danilo walks.
   */
  drawPathTrail(ctx, t) {
    if (!this.isWalking || this.pathIndex >= this.path.length) return;

    const pts = [{ x: this.x, y: this.y, z: this.z }, ...this.path.slice(this.pathIndex)];
    if (pts.length < 2) return;

    ctx.save();
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const sp = iso(p.x, p.y, p.z + 0.08);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.strokeStyle = hexToRgba(this.accentColor, 0.28);
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -t * 36;
    ctx.strokeStyle = this.accentColor;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.setLineDash([]);

    const dest = pts[pts.length - 1];
    const dp = iso(dest.x, dest.y, dest.z + 0.06);
    const pulse = 0.5 + 0.5 * Math.sin(t * 6.5);
    ctx.beginPath();
    ctx.ellipse(dp.x, dp.y, 13 + pulse * 5, (13 + pulse * 5) * 0.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(this.accentColor, 0.85 - pulse * 0.35);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(dp.x, dp.y, 6, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(this.accentColor, 0.38);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw Danilo's hero Avatar: light brown hair, olive-green outfit, signature glasses!
   */
  draw(ctx, t, zoneLift = 0) {
    const hopOffset = this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.24) * Math.PI) * 7.5 : 0;
    const walkBob = this.isWalking ? Math.abs(Math.sin(this.walkCycle)) * 3.4 : 0;
    const idleBreathe = this.isWalking ? 0 : Math.sin(t * 2.4) * 0.85;
    const liftY = hopOffset + walkBob;

    const base = iso(this.x, this.y, this.z + zoneLift);
    const dir = this.facingScreenX;
    const stride = this.isWalking ? Math.sin(this.walkCycle) * 4.4 : 0;
    const armSwing = this.isWalking ? Math.sin(this.walkCycle) * 4.0 : Math.sin(t * 1.8) * 0.6;

    ctx.save();

    // 1. Expanding arrival celebration halo
    if (this.arrivalPulse > 0.01) {
      const p = 1 - this.arrivalPulse;
      const rx = 12 + p * 26;
      const ry = rx * 0.5;
      ctx.beginPath();
      ctx.ellipse(base.x, base.y + 1, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(this.accentColor, this.arrivalPulse * 0.85);
      ctx.lineWidth = 2.4 * this.arrivalPulse + 0.6;
      ctx.stroke();
    }

    // 2. Underfoot glowing locator ring
    const ringPulse = 1 + Math.sin(t * 3.2) * 0.08;
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 1.5, 11.5 * ringPulse, 5.8 * ringPulse, 0, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(this.accentColor, 0.16);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(this.accentColor, 0.72);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Soft contact ground shadow
    const shScale = Math.max(0.7, 1 - liftY * 0.025);
    ctx.beginPath();
    ctx.ellipse(base.x + 1.5, base.y + 1.5, 8.2 * shScale, 4.1 * shScale, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(23, 22, 20, 0.24)";
    ctx.fill();

    const bodyY = base.y - liftY;

    // 3. Articulated Legs (dark olive-slate trousers) + Shoes
    ctx.lineCap = "round";
    const leftFootX = base.x - 2.6 + stride * dir;
    const leftFootY = bodyY - Math.max(0, stride) * 0.45;
    const rightFootX = base.x + 2.6 - stride * dir;
    const rightFootY = bodyY - Math.max(0, -stride) * 0.45;

    ctx.strokeStyle = "#31362B";
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(base.x - 2.2, bodyY - 10);
    ctx.lineTo(leftFootX, leftFootY - 1);
    ctx.stroke();

    ctx.strokeStyle = "#3E4537";
    ctx.beginPath();
    ctx.moveTo(base.x + 2.2, bodyY - 10);
    ctx.lineTo(rightFootX, rightFootY - 1);
    ctx.stroke();

    // Warm leather shoes
    ctx.fillStyle = "#3E2C1E";
    ctx.beginPath();
    ctx.ellipse(leftFootX + dir * 0.8, leftFootY, 2.5, 1.4, 0, 0, Math.PI * 2);
    ctx.ellipse(rightFootX + dir * 0.8, rightFootY, 2.5, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Back Arm (olive green sleeve)
    ctx.strokeStyle = "#485A34";
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(base.x - dir * 5.2, bodyY - 21 + idleBreathe);
    ctx.lineTo(base.x - dir * 6.5 - armSwing * dir * 0.55, bodyY - 13.5 + idleBreathe);
    ctx.stroke();

    // 5. Olive-Green Tailored Outfit (Jacket / Sweater-Blazer)
    const torsoTop = bodyY - 24 + idleBreathe;
    ctx.beginPath();
    ctx.roundRect(base.x - 6.6, torsoTop, 13.2, 14.8, 4.5);
    const jacketGrad = ctx.createLinearGradient(base.x - 7, torsoTop, base.x + 7, torsoTop + 14);
    jacketGrad.addColorStop(0, "#6E844F");
    jacketGrad.addColorStop(1, "#495B34");
    ctx.fillStyle = jacketGrad;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    if (this.facingForward) {
      // Crisp warm-cream shirt collar inside olive jacket
      ctx.beginPath();
      ctx.moveTo(base.x - 2.4, torsoTop + 0.6);
      ctx.lineTo(base.x + 2.4, torsoTop + 0.6);
      ctx.lineTo(base.x, torsoTop + 6.8);
      ctx.closePath();
      ctx.fillStyle = "#FAF7F0";
      ctx.fill();

      // Subtle lapel highlight & pocket accent
      ctx.beginPath();
      ctx.roundRect(base.x + dir * 2.2 - 1.3, torsoTop + 4.8, 2.8, 1.8, 0.6);
      ctx.fillStyle = this.accentColor;
      ctx.fill();
    }

    // 6. Front Arm + Hand (olive green sleeve)
    const handX = base.x + dir * 6.4 + armSwing * dir * 0.65;
    const handY = bodyY - 13.2 + idleBreathe;
    ctx.strokeStyle = "#5F7444";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(base.x + dir * 5.2, bodyY - 21 + idleBreathe);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(handX, handY + 0.5, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#F2CAA6";
    ctx.fill();

    // 7. Head + Light Brown Hair + Glasses
    const headY = bodyY - 30.2 + idleBreathe;
    ctx.beginPath();
    ctx.arc(base.x, headY, 5.7, 0, Math.PI * 2);
    const faceGrad = ctx.createRadialGradient(base.x - 1.5, headY - 1.5, 1, base.x, headY, 6);
    faceGrad.addColorStop(0, "#F9DAC0");
    faceGrad.addColorStop(1, "#E5B48D");
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    // Light brown hair (capelli castano chiaro)
    ctx.beginPath();
    if (this.facingForward) {
      ctx.arc(base.x - dir * 0.35, headY - 1.2, 5.85, Math.PI * 0.94, Math.PI * 2.08);
      ctx.quadraticCurveTo(base.x + dir * 2.1, headY - 4.0, base.x - dir * 5.8, headY - 1);
    } else {
      ctx.arc(base.x, headY - 0.5, 5.85, Math.PI * 0.84, Math.PI * 2.16);
    }
    const hairGrad = ctx.createLinearGradient(base.x - 5, headY - 7, base.x + 5, headY - 1);
    hairGrad.addColorStop(0, "#B88C61");
    hairGrad.addColorStop(1, "#8C633F");
    ctx.fillStyle = hairGrad;
    ctx.fill();
    ctx.strokeStyle = "#6B492C";
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // Warm sunlit light-brown hair highlight
    ctx.beginPath();
    ctx.arc(base.x - 1.4, headY - 4.3, 2.3, Math.PI * 1.1, Math.PI * 1.88);
    ctx.strokeStyle = "rgba(244, 214, 174, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (this.facingForward) {
      // Signature modern glasses
      const gx = base.x + dir * 1.1;
      ctx.strokeStyle = "#1E1C1A";
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.roundRect(gx - 3.6, headY - 1.1, 2.8, 2.1, 0.7);
      ctx.roundRect(gx + 0.6, headY - 1.1, 2.8, 2.1, 0.7);
      ctx.moveTo(gx - 0.8, headY - 0.2);
      ctx.lineTo(gx + 0.6, headY - 0.2);
      ctx.stroke();

      // Friendly smile
      ctx.beginPath();
      ctx.arc(gx - 0.1, headY + 2.0, 1.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = "rgba(80, 48, 34, 0.7)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    // 8. Subtle floating "DANILO" micro-tag when idle
    if (!this.isWalking) {
      const tagY = headY - 16 + Math.sin(t * 2.6) * 1.6;
      const tagW = 46;
      const tagH = 15;
      ctx.beginPath();
      ctx.roundRect(base.x - tagW / 2, tagY - tagH / 2, tagW, tagH, 7.5);
      ctx.fillStyle = "rgba(23, 22, 20, 0.88)";
      ctx.fill();
      ctx.strokeStyle = hexToRgba("#6E844F", 0.95);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(base.x - 3, tagY + tagH / 2);
      ctx.lineTo(base.x + 3, tagY + tagH / 2);
      ctx.lineTo(base.x, tagY + tagH / 2 + 3.5);
      ctx.closePath();
      ctx.fillStyle = "rgba(23, 22, 20, 0.88)";
      ctx.fill();

      ctx.font = "700 8px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#F6F4EF";
      ctx.fillText("DANILO", base.x, tagY + 0.5);
    }

    ctx.restore();
  }
}
