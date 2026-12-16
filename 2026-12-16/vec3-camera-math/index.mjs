// Day 1 (2026-12-16): Lightweight Vec3 & spherical orbit camera math utilities
export const vec3 = (x = 0, y = 0, z = 0) => ({x, y, z});

export const add = (a, b) => vec3(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a, b) => vec3(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a, s) => vec3(a.x * s, a.y * s, a.z * s);
export const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const len = (a) => Math.hypot(a.x, a.y, a.z);
export const normalize = (a) => {
  const l = len(a) || 1;
  return scale(a, 1 / l);
};

export function orbitPosition(target, azRad, elRad, distance) {
  const cosEl = Math.cos(elRad);
  return add(target, {
    x: distance * cosEl * Math.sin(azRad),
    y: distance * Math.sin(elRad),
    z: distance * cosEl * Math.cos(azRad),
  });
}

// Self-check
const pos = orbitPosition(vec3(0, 0, 0), 0, 0, 5);
if (Math.abs(pos.z - 5) > 1e-9 || Math.abs(len(pos) - 5) > 1e-9) {
  throw new Error('orbitPosition self-check failed');
}
console.log('vec3-camera-math OK:', pos);
