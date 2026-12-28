// Day 6 (2026-12-28): Cubic Hermite & Catmull-Rom spline interpolation utilities
export function hermite(p0, m0, p1, m1, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  return h00 * p0 + h10 * m0 + h01 * p1 + h11 * m1;
}

export function catmullRom(p0, p1, p2, p3, t) {
  return hermite(p1, 0.5 * (p2 - p0), p2, 0.5 * (p3 - p1), t);
}

const mid = catmullRom(0, 0, 10, 10, 0.5);
if (Math.abs(mid - 5) > 1e-9) throw new Error(`Expected 5, got ${mid}`);
console.log('hermite-spline OK:', mid);
