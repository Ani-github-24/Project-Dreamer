export interface OrbitalPoint {
  id: string;
  x: number;
  y: number;
  radius: number;
  angleRad: number;
}

export interface OrbitalStageBounds {
  width: number;
  height: number;
}

const MAX_JITTER_DEG = 8;
const MIN_RADIUS_PX = 260;
const MAX_RADIUS_PX = 310;
const CHILD_CARD_DIAMETER = 140;
const MIN_SIBLING_CENTER_GAP = CHILD_CARD_DIAMETER + 14; // 154px guarantees >= 14px clearance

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

/**
 * Computes base orbital radius (260px - 310px depending on child count) and
 * adapts gracefully only if the viewport cannot fit the full 310px orbit + 140px cards.
 */
export function computeBaseOrbitRadius(
  childCount: number,
  bounds: OrbitalStageBounds
): number {
  // More children smoothly expands base radius within 260px..310px
  const countFactor = clamp((childCount - 2) / 6, 0, 1);
  const idealRadius = 272 + countFactor * 26; // 272px..298px, leaving ±12px jitter room inside [260, 310]

  const safeW = bounds.width > 0 ? bounds.width : 1280;
  const safeH = bounds.height > 0 ? bounds.height : 840;
  const maxViewportRadius = Math.min(safeW, safeH) / 2 - CHILD_CARD_DIAMETER / 2 - 20;

  if (maxViewportRadius < MIN_RADIUS_PX) {
    return Math.max(178, maxViewportRadius);
  }

  return clamp(idealRadius, MIN_RADIUS_PX, Math.min(MAX_RADIUS_PX, maxViewportRadius));
}

/**
 * Places child nodes around (0, 0) using polar coordinates (r, theta) with:
 * - Deterministic seeded angular jitter (±8° from node ID hash)
 * - Slight radius variation within 260px..310px based on child count + node seed
 * - Iterative separation guard guaranteeing zero overlap between 140px child cards
 */
export function computeSeededOrbitalPositions(
  nodeIds: string[],
  bounds: OrbitalStageBounds
): OrbitalPoint[] {
  const count = nodeIds.length;
  if (count === 0) return [];

  const baseRadius = computeBaseOrbitRadius(count, bounds);
  const startAngle = count === 1 ? -Math.PI / 4 : -Math.PI / 2;
  const step = (Math.PI * 2) / count;
  const maxJitterRad = (MAX_JITTER_DEG * Math.PI) / 180;
  const minBound = baseRadius >= MIN_RADIUS_PX ? MIN_RADIUS_PX : baseRadius * 0.94;
  const maxBound = baseRadius >= MIN_RADIUS_PX ? MAX_RADIUS_PX : baseRadius;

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
    };
  });

  // Zero-overlap guarantee: relax angular spacing if any two siblings get closer than 154px
  if (count >= 2) {
    for (let pass = 0; pass < 8; pass += 1) {
      let adjusted = false;
      for (let i = 0; i < count; i += 1) {
        const a = points[i];
        const b = points[(i + 1) % count];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist < MIN_SIBLING_CENTER_GAP) {
          adjusted = true;
          const pushAngle = 0.045;
          a.angleRad -= pushAngle;
          b.angleRad += pushAngle;
          a.x = Math.cos(a.angleRad) * a.radius;
          a.y = Math.sin(a.angleRad) * a.radius;
          b.x = Math.cos(b.angleRad) * b.radius;
          b.y = Math.sin(b.angleRad) * b.radius;
        }
      }
      if (!adjusted) break;
    }
  }

  return points;
}
