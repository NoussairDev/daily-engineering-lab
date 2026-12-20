// Day 3 (2026-12-20): Slab-method Ray-AABB, Ray-Sphere, and Ray-Plane intersection utilities

const EPS = 1e-9;

export const vec3 = (x = 0, y = 0, z = 0) => ({ x, y, z });

const sub = (a, b) => vec3(a.x - b.x, a.y - b.y, a.z - b.z);
const add = (a, b) => vec3(a.x + b.x, a.y + b.y, a.z + b.z);
const scale = (v, s) => vec3(v.x * s, v.y * s, v.z * s);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = (v) => Math.hypot(v.x, v.y, v.z);

function normalize(v) {
  const l = len(v);
  if (l < EPS) {
    throw new RangeError('Cannot normalize a zero-length vector');
  }
  return scale(v, 1 / l);
}

/**
 * Create a ray with a unit-length direction vector.
 */
export function ray(origin, direction) {
  return {
    origin: vec3(origin.x, origin.y, origin.z),
    direction: normalize(direction),
  };
}

/**
 * Evaluate a point along a ray at distance t.
 */
export const rayAt = (r, t) => add(r.origin, scale(r.direction, t));

/**
 * Create an axis-aligned bounding box from two corners, normalizing min/max ordering.
 */
export function aabb(min, max) {
  return {
    min: vec3(Math.min(min.x, max.x), Math.min(min.y, max.y), Math.min(min.z, max.z)),
    max: vec3(Math.max(min.x, max.x), Math.max(min.y, max.y), Math.max(min.z, max.z)),
  };
}

/**
 * Create an axis-aligned bounding box from center and half-extents.
 */
export function aabbFromCenter(center, halfExtents) {
  return aabb(sub(center, halfExtents), add(center, halfExtents));
}

/**
 * Slab-method Ray-AABB intersection.
 * Returns null on miss or beyond maxDist; otherwise returns hit details including
 * entry/exit distances and outward surface normal (zero normal when origin starts inside).
 */
export function intersectRayAABB(r, box, maxDist = Infinity) {
  const axes = ['x', 'y', 'z'];
  let tNear = -Infinity;
  let tFar = Infinity;
  let hitNormal = vec3(0, 0, 0);

  for (const axis of axes) {
    const o = r.origin[axis];
    const d = r.direction[axis];
    const bMin = box.min[axis];
    const bMax = box.max[axis];

    if (Math.abs(d) < EPS) {
      if (o < bMin || o > bMax) return null;
      continue;
    }

    const invD = 1 / d;
    let t1 = (bMin - o) * invD;
    let t2 = (bMax - o) * invD;
    let nSign = -1;

    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      nSign = 1;
    }

    if (t1 > tNear) {
      tNear = t1;
      hitNormal = vec3(0, 0, 0);
      hitNormal[axis] = nSign;
    }
    if (t2 < tFar) {
      tFar = t2;
    }

    if (tNear > tFar) return null;
  }

  if (tFar < 0) return null;

  const inside = tNear < 0;
  const t = inside ? 0 : tNear;
  if (t > maxDist) return null;

  return {
    t,
    tEnter: tNear,
    tExit: tFar,
    inside,
    point: rayAt(r, t),
    normal: inside ? vec3(0, 0, 0) : hitNormal,
  };
}

/**
 * Analytic Ray-Sphere intersection supporting arbitrary (non-zero) ray direction length.
 */
export function intersectRaySphere(r, center, radius, maxDist = Infinity) {
  if (radius < 0) {
    throw new RangeError('Sphere radius must be non-negative');
  }

  const a = dot(r.direction, r.direction);
  if (a < EPS * EPS) return null;

  const oc = sub(r.origin, center);
  const b = dot(oc, r.direction);
  const c = dot(oc, oc) - radius * radius;
  const disc = b * b - a * c;

  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / a;
  const t2 = (-b + sqrtDisc) / a;

  if (t2 < 0) return null;

  const inside = t1 < 0;
  const t = inside ? 0 : t1;
  if (t > maxDist) return null;

  const point = rayAt(r, t);
  const normal = inside || radius < EPS ? vec3(0, 0, 0) : normalize(sub(point, center));

  return {
    t,
    tEnter: t1,
    tExit: t2,
    inside,
    point,
    normal,
  };
}

/**
 * Ray-Plane intersection returning frontFace orientation relative to the plane normal.
 */
export function intersectRayPlane(r, planePoint, planeNormal, maxDist = Infinity) {
  const n = normalize(planeNormal);
  const denom = dot(r.direction, n);
  if (Math.abs(denom) < EPS) return null;

  const t = dot(sub(planePoint, r.origin), n) / denom;
  if (t < 0 || t > maxDist) return null;

  return {
    t,
    inside: false,
    frontFace: denom < 0,
    point: rayAt(r, t),
    normal: n,
  };
}

const SHAPE_INTERSECTORS = {
  aabb: (r, s, maxDist) => intersectRayAABB(r, s.box, maxDist),
  sphere: (r, s, maxDist) => intersectRaySphere(r, s.center, s.radius, maxDist),
  plane: (r, s, maxDist) => intersectRayPlane(r, s.point, s.normal, maxDist),
};

/**
 * Cast a ray against heterogeneous scene shapes and return the closest hit within maxDist.
 */
export function raycastClosest(r, shapes, maxDist = Infinity) {
  let bestHit = null;
  let bestDist = maxDist;

  for (const shape of shapes) {
    const intersect = SHAPE_INTERSECTORS[shape.type];
    if (!intersect) {
      throw new TypeError(`Unsupported shape type: ${shape.type}`);
    }
    const hit = intersect(r, shape, bestDist);
    if (hit && hit.t <= bestDist) {
      bestDist = hit.t;
      bestHit = { ...hit, shape };
    }
  }

  return bestHit;
}
