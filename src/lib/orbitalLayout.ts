export interface OrbitalPoint {
  id: string;
  x: number;
  y: number;
  radius: number;
  angleRad: number;
  ringIndex?: number;
}

export interface OrbitalStageBounds {
  width: number;
  height: number;
}

export interface OrbitalLayoutResult {
  points: OrbitalPoint[];
  ringRadii: number[];
  maxRadius: number;
}

const MAX_JITTER_DEG = 8;
const MIN_RADIUS_PX = 260;
const MAX_SINGLE_RING_RADIUS_PX = 325;
const MULTI_RING_BASE_RADIUS_PX = 300;
const MULTI_RING_STEP_PX = 195;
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
  if (childCount > 9) {
    return MULTI_RING_BASE_RADIUS_PX;
  }

  const countFactor = clamp((childCount - 2) / 7, 0, 1);
  const idealRadius = 272 + countFactor * 42; // 272px..314px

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
    Math.min(MAX_SINGLE_RING_RADIUS_PX, Math.max(maxViewportRadius, minChordRadius))
  );
}

/**
 * Computes an auto-fit zoom factor so large multi-ring constellations fit inside the viewport.
 */
export function computeFitZoom(
  maxRadius: number,
  bounds: OrbitalStageBounds
): number {
  if (maxRadius <= 340) return 1;
  const safeW = bounds.width > 0 ? bounds.width : 1280;
  const safeH = bounds.height > 0 ? bounds.height : 760;
  const worldSpan = (maxRadius + CHILD_CARD_DIAMETER / 2 + 44) * 2;
  const fitX = Math.max(320, safeW - 64) / worldSpan;
  const fitY = Math.max(280, safeH - 48) / worldSpan;
  return clamp(Number(Math.min(fitX, fitY).toFixed(2)), 0.34, 1);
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

  // Proportional distribution so inner & outer rings look organically balanced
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

/**
 * Places child nodes around (0, 0) using polar coordinates (r, theta):
 * - <= 9 children: classic single concentric ring (260px..325px)
 * - >= 10 children: concentric multi-ring galaxy layout with staggered angles
 * - Deterministic seeded jitter + pairwise zero-overlap relaxation guard
 */
export function computeOrbitalLayout(
  nodeIds: string[],
  bounds: OrbitalStageBounds
): OrbitalLayoutResult {
  const count = nodeIds.length;
  if (count === 0) {
    return { points: [], ringRadii: [], maxRadius: 0 };
  }

  // Single-ring mode for <= 9 children
  if (count <= 9) {
    const baseRadius = computeBaseOrbitRadius(count, bounds);
    const startAngle = count === 1 ? -Math.PI / 4 : -Math.PI / 2;
    const step = (Math.PI * 2) / count;
    const maxJitterRad = (MAX_JITTER_DEG * Math.PI) / 180;
    const minBound =
      baseRadius >= MIN_RADIUS_PX ? MIN_RADIUS_PX : baseRadius * 0.94;
    const maxBound = Math.max(baseRadius + 12, MAX_SINGLE_RING_RADIUS_PX);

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
    };
  }

  // Multi-ring galaxy mode for 10+ children (e.g., 57 top-level CS domains)
  const { ringRadii, ringCounts } = allocateNodesAcrossRings(count);
  const points: OrbitalPoint[] = [];
  let cursor = 0;

  for (let ringIdx = 0; ringIdx < ringRadii.length; ringIdx += 1) {
    const ringCount = ringCounts[ringIdx];
    const ringRadius = ringRadii[ringIdx];
    const step = (Math.PI * 2) / ringCount;
    // Stagger alternate rings by half-step + golden offset so radial connectors weave cleanly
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
          if ((a.ringIndex ?? 0) === (b.ringIndex ?? 0)) {
            const pushAngle = 0.04;
            a.angleRad -= pushAngle;
            b.angleRad += pushAngle;
            a.x = Math.cos(a.angleRad) * a.radius;
            a.y = Math.sin(a.angleRad) * a.radius;
            b.x = Math.cos(b.angleRad) * b.radius;
            b.y = Math.sin(b.angleRad) * b.radius;
          } else {
            // Radial separation fallback if different rings ever drift close
            const outer = a.radius >= b.radius ? a : b;
            outer.radius += 12;
            outer.x = Math.cos(outer.angleRad) * outer.radius;
            outer.y = Math.sin(outer.angleRad) * outer.radius;
          }
        }
      }
    }
    if (!adjusted) break;
  }
}

export function computeSeededOrbitalPositions(
  nodeIds: string[],
  bounds: OrbitalStageBounds
): OrbitalPoint[] {
  return computeOrbitalLayout(nodeIds, bounds).points;
}
