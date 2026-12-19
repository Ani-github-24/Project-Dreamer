import type { DomainClusterMeta } from '@/data/domainClusters';

export interface OrbitalPoint {
  id: string;
  x: number;
  y: number;
  radius: number;
  angleRad: number;
  ringIndex?: number;
  clusterId?: string;
  clusterCx?: number;
  clusterCy?: number;
}

export interface OrbitalStageBounds {
  width: number;
  height: number;
}

export interface OrbitalClusterCloud {
  cluster: DomainClusterMeta;
  cx: number;
  cy: number;
  clusterAngle: number;
  cloudRadius: number;
  labelX: number;
  labelY: number;
  nodeIds: string[];
}

export interface OrbitalLayoutResult {
  points: OrbitalPoint[];
  ringRadii: number[];
  maxRadius: number;
  clusterClouds: OrbitalClusterCloud[];
}

const MAX_JITTER_DEG = 8;
const MIN_RADIUS_PX = 260;
const MAX_SINGLE_RING_RADIUS_PX = 325;
const MULTI_RING_BASE_RADIUS_PX = 300;
const MULTI_RING_STEP_PX = 195;
const CLUSTER_MACRO_RING_RADIUS_PX = 960;
const CHILD_CARD_DIAMETER = 140;
const MIN_SIBLING_CENTER_GAP = CHILD_CARD_DIAMETER + 18; // 158px guarantees >= 18px physical card clearance

/**
 * Deterministic 32-bit FNV-1a string hash mapped into [0, 1].
 */
function hashToUnit(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) / 0xffffffff;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function ringMaxCapacity(radius: number): number {
  const targetChord = 190;
  const sinHalf = Math.min(0.92, targetChord / (2 * radius));
  return Math.max(6, Math.floor(Math.PI / Math.asin(sinHalf)));
}

/**
 * Computes base orbital radius for single-ring view (or innermost ring radius).
 */
export function computeBaseOrbitRadius(
  childCount: number,
  bounds: OrbitalStageBounds
): number {
  if (childCount > 10) {
    return MULTI_RING_BASE_RADIUS_PX;
  }

  const countFactor = clamp((childCount - 2) / 8, 0, 1);
  const idealRadius = 272 + countFactor * 52; // 272px..324px for up to 10 children

  const safeW = bounds.width > 0 ? bounds.width : 1280;
  const safeH = bounds.height > 0 ? bounds.height : 840;
  const maxViewportRadius =
    Math.min(safeW, safeH) / 2 - CHILD_CARD_DIAMETER / 2 - 20;

  const minChordRadius =
    childCount > 1
      ? MIN_SIBLING_CENTER_GAP / (2 * Math.sin(Math.PI / childCount)) + 16
      : MIN_RADIUS_PX;

  if (maxViewportRadius < MIN_RADIUS_PX) {
    return Math.max(minChordRadius, maxViewportRadius, 178);
  }

  return clamp(
    Math.max(idealRadius, minChordRadius),
    MIN_RADIUS_PX,
    Math.min(MAX_SINGLE_RING_RADIUS_PX + 10, Math.max(maxViewportRadius, minChordRadius))
  );
}

/**
 * Computes an auto-fit zoom factor so large constellations, clustered clouds, or 10-node rings fit cleanly.
 */
export function computeFitZoom(
  maxRadius: number,
  bounds: OrbitalStageBounds
): number {
  if (maxRadius <= 300) return 1;
  const safeW = bounds.width > 0 ? bounds.width : 1280;
  const safeH = bounds.height > 0 ? bounds.height : 760;
  const worldSpan = (maxRadius + CHILD_CARD_DIAMETER / 2 + 56) * 2;
  const fitX = Math.max(320, safeW - 64) / worldSpan;
  const fitY = Math.max(280, safeH - 48) / worldSpan;
  return clamp(Number(Math.min(fitX, fitY).toFixed(2)), 0.24, 1);
}

/**
 * Computes camera pan & zoom that centers and zooms smoothly onto one colored cluster cloud.
 */
export function computeClusterFocusViewport(
  cloud: OrbitalClusterCloud,
  bounds: OrbitalStageBounds
): { pan: { x: number; y: number }; zoom: number } {
  const safeW = bounds.width > 0 ? bounds.width : 1280;
  const safeH = bounds.height > 0 ? bounds.height : 760;
  const cloudDiameter = cloud.cloudRadius * 2 + 76;
  const fitX = Math.max(320, safeW - 90) / cloudDiameter;
  const fitY = Math.max(280, safeH - 110) / cloudDiameter;
  const zoom = clamp(Number(Math.min(fitX, fitY).toFixed(2)), 0.55, 1.05);

  return {
    zoom,
    pan: {
      x: -cloud.cx * zoom,
      y: -cloud.cy * zoom,
    },
  };
}

function allocateNodesAcrossRings(totalNodes: number): {
  ringRadii: number[];
  ringCounts: number[];
} {
  const ringRadii: number[] = [];
  const caps: number[] = [];
  let sumCap = 0;

  for (let ringIdx = 0; sumCap < totalNodes; ringIdx += 1) {
    const r = MULTI_RING_BASE_RADIUS_PX + ringIdx * MULTI_RING_STEP_PX;
    const cap = ringMaxCapacity(r);
    ringRadii.push(r);
    caps.push(cap);
    sumCap += cap;
  }

  const ringCounts = caps.map((cap) =>
    Math.min(cap, Math.max(1, Math.round((cap * totalNodes) / sumCap)))
  );

  let assigned = ringCounts.reduce((acc, c) => acc + c, 0);
  while (assigned < totalNodes) {
    let added = false;
    for (let i = ringCounts.length - 1; i >= 0 && assigned < totalNodes; i -= 1) {
      if (ringCounts[i] < caps[i]) {
        ringCounts[i] += 1;
        assigned += 1;
        added = true;
      }
    }
    if (!added) break;
  }

  while (assigned > totalNodes) {
    for (let i = ringCounts.length - 1; i >= 0 && assigned > totalNodes; i -= 1) {
      if (ringCounts[i] > 1) {
        ringCounts[i] -= 1;
        assigned -= 1;
      }
    }
  }

  return { ringRadii, ringCounts };
}

function layoutClusteredConstellation(
  nodeIds: string[],
  clusterLookup: (id: string) => DomainClusterMeta | undefined
): OrbitalLayoutResult | null {
  const grouped = new Map<
    string,
    { cluster: DomainClusterMeta; ids: string[] }
  >();
  const unmappedIds: string[] = [];

  for (const id of nodeIds) {
    const cluster = clusterLookup(id);
    if (!cluster) {
      unmappedIds.push(id);
      continue;
    }
    const bucket = grouped.get(cluster.id);
    if (bucket) {
      bucket.ids.push(id);
    } else {
      grouped.set(cluster.id, { cluster, ids: [id] });
    }
  }

  const clusterGroups = Array.from(grouped.values());
  if (clusterGroups.length < 2) return null;

  // Spread any unmapped nodes evenly into existing clusters if ever present
  unmappedIds.forEach((id, idx) => {
    clusterGroups[idx % clusterGroups.length].ids.push(id);
  });

  const kCount = clusterGroups.length;
  const macroStep = (Math.PI * 2) / kCount;
  const macroRadius = Math.max(
    CLUSTER_MACRO_RING_RADIUS_PX,
    kCount >= 7 ? 960 : 840
  );

  const points: OrbitalPoint[] = [];
  const clusterClouds: OrbitalClusterCloud[] = [];
  let maxExtent = macroRadius;

  clusterGroups.forEach((group, clusterIdx) => {
    const clusterAngle = -Math.PI / 2 + clusterIdx * macroStep;
    const cx = Math.cos(clusterAngle) * macroRadius;
    const cy = Math.sin(clusterAngle) * macroRadius;
    const m = group.ids.length;

    const hasCenterNode = m >= 8;
    const ringNodesCount = hasCenterNode ? m - 1 : m;
    const minLocalRing =
      ringNodesCount > 1
        ? MIN_SIBLING_CENTER_GAP / (2 * Math.sin(Math.PI / ringNodesCount)) + 18
        : 0;
    const localRadius = clamp(Math.max(hasCenterNode ? 236 : 206, minLocalRing), 195, 278);

    group.ids.forEach((id, localIdx) => {
      if (hasCenterNode && localIdx === 0) {
        const jx = (hashToUnit(`${id}:cx`) * 2 - 1) * 10;
        const jy = (hashToUnit(`${id}:cy`) * 2 - 1) * 10;
        const px = cx + jx;
        const py = cy + jy;
        points.push({
          id,
          x: px,
          y: py,
          radius: Math.hypot(px, py),
          angleRad: Math.atan2(py, px),
          ringIndex: clusterIdx,
          clusterId: group.cluster.id,
          clusterCx: cx,
          clusterCy: cy,
        });
        return;
      }

      const slotIdx = hasCenterNode ? localIdx - 1 : localIdx;
      const slotStep = (Math.PI * 2) / Math.max(1, ringNodesCount);
      const maxJitterRad = (5 * Math.PI) / 180;
      const angleJitter = (hashToUnit(`${id}:angle`) * 2 - 1) * maxJitterRad;
      const radiusJitter = (hashToUnit(`${id}:radius`) * 2 - 1) * 8;
      const rLocal = localRadius + radiusJitter;
      const thetaLocal =
        clusterAngle + Math.PI + slotIdx * slotStep + angleJitter;

      const px = cx + Math.cos(thetaLocal) * rLocal;
      const py = cy + Math.sin(thetaLocal) * rLocal;
      const distFromOrigin = Math.hypot(px, py);
      maxExtent = Math.max(maxExtent, distFromOrigin);

      points.push({
        id,
        x: px,
        y: py,
        radius: distFromOrigin,
        angleRad: Math.atan2(py, px),
        ringIndex: clusterIdx,
        clusterId: group.cluster.id,
        clusterCx: cx,
        clusterCy: cy,
      });
    });

    const cloudRadius = localRadius + 114;
    const labelDist = cloudRadius + 28;
    const labelX = cx + Math.cos(clusterAngle) * labelDist;
    const labelY = cy + Math.sin(clusterAngle) * labelDist;
    maxExtent = Math.max(maxExtent, Math.hypot(labelX, labelY) + 40);

    clusterClouds.push({
      cluster: group.cluster,
      cx,
      cy,
      clusterAngle,
      cloudRadius,
      labelX,
      labelY,
      nodeIds: group.ids,
    });
  });

  enforceMinimumSiblingSpacing(points);

  return {
    points,
    ringRadii: [macroRadius],
    maxRadius: maxExtent,
    clusterClouds,
  };
}

/**
 * Places child nodes around (0, 0) using polar coordinates (r, theta):
 * - <= 9 children: classic single concentric ring (260px..325px)
 * - >= 10 children with clusterLookup: 7 colored cluster constellations around (0, 0)
 * - >= 10 children without clusters: multi-ring galaxy layout
 */
export function computeOrbitalLayout(
  nodeIds: string[],
  bounds: OrbitalStageBounds,
  clusterLookup?: (id: string) => DomainClusterMeta | undefined
): OrbitalLayoutResult {
  const count = nodeIds.length;
  if (count === 0) {
    return { points: [], ringRadii: [], maxRadius: 0, clusterClouds: [] };
  }

  // Single-ring mode for <= 10 children (e.g. 10 sub-domains per domain)
  if (count <= 10) {
    const baseRadius = computeBaseOrbitRadius(count, bounds);
    const startAngle = count === 1 ? -Math.PI / 4 : -Math.PI / 2;
    const step = (Math.PI * 2) / count;
    const maxJitterRad = ((count >= 9 ? 5.5 : MAX_JITTER_DEG) * Math.PI) / 180;
    const minBound =
      baseRadius >= MIN_RADIUS_PX ? MIN_RADIUS_PX : baseRadius * 0.94;
    const maxBound = Math.max(baseRadius + 12, MAX_SINGLE_RING_RADIUS_PX + 15);

    const points: OrbitalPoint[] = nodeIds.map((id, index) => {
      const angleUnit = hashToUnit(`${id}:angle`);
      const radiusUnit = hashToUnit(`${id}:radius`);

      const angleJitter = count > 1 ? (angleUnit * 2 - 1) * maxJitterRad : 0;
      const radiusJitter = (radiusUnit * 2 - 1) * 12;

      const radius = clamp(baseRadius + radiusJitter, minBound, maxBound);
      const angleRad = startAngle + index * step + angleJitter;

      return {
        id,
        x: Math.cos(angleRad) * radius,
        y: Math.sin(angleRad) * radius,
        radius,
        angleRad,
        ringIndex: 0,
      };
    });

    enforceMinimumSiblingSpacing(points);

    const maxRadius = points.reduce((m, p) => Math.max(m, p.radius), baseRadius);
    return {
      points,
      ringRadii: [baseRadius],
      maxRadius,
      clusterClouds: [],
    };
  }

  // Clustered Colored Cloud mode when cluster metadata applies (e.g. 57 root CS domains)
  if (clusterLookup) {
    const clustered = layoutClusteredConstellation(nodeIds, clusterLookup);
    if (clustered) return clustered;
  }

  // Fallback unclustered multi-ring galaxy mode for 10+ children
  const { ringRadii, ringCounts } = allocateNodesAcrossRings(count);
  const points: OrbitalPoint[] = [];
  let cursor = 0;

  for (let ringIdx = 0; ringIdx < ringRadii.length; ringIdx += 1) {
    const ringCount = ringCounts[ringIdx];
    const ringRadius = ringRadii[ringIdx];
    const step = (Math.PI * 2) / ringCount;
    const startAngle =
      -Math.PI / 2 + (ringIdx % 2 === 1 ? step / 2 : 0) + ringIdx * 0.21;
    const maxJitterRad = ((ringCount > 14 ? 4.2 : 5.8) * Math.PI) / 180;

    for (let slot = 0; slot < ringCount && cursor < count; slot += 1) {
      const id = nodeIds[cursor];
      cursor += 1;

      const angleUnit = hashToUnit(`${id}:angle`);
      const radiusUnit = hashToUnit(`${id}:radius`);

      const angleJitter = (angleUnit * 2 - 1) * maxJitterRad;
      const radiusJitter = (radiusUnit * 2 - 1) * 9;

      const radius = ringRadius + radiusJitter;
      const angleRad = startAngle + slot * step + angleJitter;

      points.push({
        id,
        x: Math.cos(angleRad) * radius,
        y: Math.sin(angleRad) * radius,
        radius,
        angleRad,
        ringIndex: ringIdx,
      });
    }
  }

  enforceMinimumSiblingSpacing(points);

  const maxRadius = points.reduce(
    (m, p) => Math.max(m, p.radius),
    ringRadii[ringRadii.length - 1] ?? MULTI_RING_BASE_RADIUS_PX
  );

  return {
    points,
    ringRadii,
    maxRadius,
    clusterClouds: [],
  };
}

function enforceMinimumSiblingSpacing(points: OrbitalPoint[]): void {
  if (points.length < 2) return;

  for (let pass = 0; pass < 14; pass += 1) {
    let adjusted = false;
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i];
        const b = points[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist < MIN_SIBLING_CENTER_GAP) {
          adjusted = true;
          const pushDist = (MIN_SIBLING_CENTER_GAP - dist) / 2 + 4;
          const nx = dist > 0.01 ? dx / dist : 1;
          const ny = dist > 0.01 ? dy / dist : 0;
          a.x -= nx * pushDist;
          a.y -= ny * pushDist;
          b.x += nx * pushDist;
          b.y += ny * pushDist;
          a.radius = Math.hypot(a.x, a.y);
          a.angleRad = Math.atan2(a.y, a.x);
          b.radius = Math.hypot(b.x, b.y);
          b.angleRad = Math.atan2(b.y, b.x);
        }
      }
    }
    if (!adjusted) break;
  }
}

export function computeSeededOrbitalPositions(
  nodeIds: string[],
  bounds: OrbitalStageBounds,
  clusterLookup?: (id: string) => DomainClusterMeta | undefined
): OrbitalPoint[] {
  return computeOrbitalLayout(nodeIds, bounds, clusterLookup).points;
}
