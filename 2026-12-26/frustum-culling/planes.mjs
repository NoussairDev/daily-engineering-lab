export const normalizePlane = ([a, b, c, d]) => {
  const len = Math.hypot(a, b, c) || 1;
  return [a / len, b / len, c / len, d / len];
};

// Gribb-Hartmann frustum plane extraction from a column-major 4x4 View-Projection matrix
export function extractFrustumPlanes(m) {
  const row = (r) => [m[r], m[4 + r], m[8 + r], m[12 + r]];
  const add = (u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2], u[3] + v[3]];
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2], u[3] - v[3]];
  const r0 = row(0), r1 = row(1), r2 = row(2), r3 = row(3);
  return [
    normalizePlane(add(r3, r0)), // left
    normalizePlane(sub(r3, r0)), // right
    normalizePlane(add(r3, r1)), // bottom
    normalizePlane(sub(r3, r1)), // top
    normalizePlane(add(r3, r2)), // near
    normalizePlane(sub(r3, r2)), // far
  ];
}
