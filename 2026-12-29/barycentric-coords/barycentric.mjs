export function barycentric2D(p, a, b, c) {
  const v0x = b[0] - a[0], v0y = b[1] - a[1];
  const v1x = c[0] - a[0], v1y = c[1] - a[1];
  const v2x = p[0] - a[0], v2y = p[1] - a[1];
  const denom = v0x * v1y - v1x * v0y;
  if (Math.abs(denom) < 1e-12) return null;
  const v = (v2x * v1y - v1x * v2y) / denom;
  const w = (v0x * v2y - v2x * v0y) / denom;
  return [1 - v - w, v, w];
}

export function pointInTriangle2D(p, a, b, c) {
  const bc = barycentric2D(p, a, b, c);
  return bc !== null && bc[0] >= 0 && bc[1] >= 0 && bc[2] >= 0;
}
