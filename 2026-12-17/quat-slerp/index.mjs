// Day 2 (2026-12-17): Quaternion orientation, shortest-arc, and SLERP utilities

const EPS = 1e-9;

export const quat = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });

export const quatDot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;

export const quatLen = (q) => Math.hypot(q.x, q.y, q.z, q.w);

export function quatNormalize(q) {
  const len = quatLen(q);
  if (len < EPS) return quat(0, 0, 0, 1);
  const inv = 1 / len;
  return quat(q.x * inv, q.y * inv, q.z * inv, q.w * inv);
}

export const quatConjugate = (q) => quat(-q.x, -q.y, -q.z, q.w);

export function quatMultiply(a, b) {
  return quat(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z
  );
}

export function quatFromAxisAngle(axis, angleRad) {
  const axLen = Math.hypot(axis.x, axis.y, axis.z);
  if (axLen < EPS) return quat(0, 0, 0, 1);
  const half = angleRad * 0.5;
  const s = Math.sin(half) / axLen;
  return quatNormalize(quat(axis.x * s, axis.y * s, axis.z * s, Math.cos(half)));
}

export function quatFromUnitVectors(from, to) {
  const d = from.x * to.x + from.y * to.y + from.z * to.z;
  if (d >= 1 - 1e-12) return quat(0, 0, 0, 1);
  if (d <= -1 + 1e-12) {
    // Pick an orthogonal axis when vectors are anti-parallel
    let ax = { x: 1, y: 0, z: 0 };
    if (Math.abs(from.x) > 0.9) ax = { x: 0, y: 1, z: 0 };
    const cx = from.y * ax.z - from.z * ax.y;
    const cy = from.z * ax.x - from.x * ax.z;
    const cz = from.x * ax.y - from.y * ax.x;
    return quatNormalize(quat(cx, cy, cz, 0));
  }
  const cx = from.y * to.z - from.z * to.y;
  const cy = from.z * to.x - from.x * to.z;
  const cz = from.x * to.y - from.y * to.x;
  return quatNormalize(quat(cx, cy, cz, 1 + d));
}

export function rotateVec3(q, v) {
  // v' = v + 2w(u x v) + 2(u x (u x v)) where q = (u, w)
  const ux = q.x, uy = q.y, uz = q.z, w = q.w;
  const tx = 2 * (uy * v.z - uz * v.y);
  const ty = 2 * (uz * v.x - ux * v.z);
  const tz = 2 * (ux * v.y - uy * v.x);
  return {
    x: v.x + w * tx + (uy * tz - uz * ty),
    y: v.y + w * ty + (uz * tx - ux * tz),
    z: v.z + w * tz + (ux * ty - uy * tx),
  };
}

export function quatSlerp(a, b, t) {
  const clamped = Math.max(0, Math.min(1, t));
  let qa = quatNormalize(a);
  let qb = quatNormalize(b);
  let dot = quatDot(qa, qb);

  // Flip sign to take the shortest arc on S^3
  if (dot < 0) {
    qb = quat(-qb.x, -qb.y, -qb.z, -qb.w);
    dot = -dot;
  }

  // Fallback to normalized linear interpolation when nearly identical
  if (dot > 0.9995) {
    return quatNormalize(
      quat(
        qa.x + clamped * (qb.x - qa.x),
        qa.y + clamped * (qb.y - qa.y),
        qa.z + clamped * (qb.z - qa.z),
        qa.w + clamped * (qb.w - qa.w)
      )
    );
  }

  const theta0 = Math.acos(Math.min(1, dot));
  const sinTheta0 = Math.sin(theta0);
  const theta = theta0 * clamped;
  const s0 = Math.sin(theta0 - theta) / sinTheta0;
  const s1 = Math.sin(theta) / sinTheta0;

  return quat(
    s0 * qa.x + s1 * qb.x,
    s0 * qa.y + s1 * qb.y,
    s0 * qa.z + s1 * qb.z,
    s0 * qa.w + s1 * qb.w
  );
}
