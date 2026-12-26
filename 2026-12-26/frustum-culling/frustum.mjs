import {extractFrustumPlanes} from './planes.mjs';

export function intersectsFrustumAABB(planes, min, max) {
  for (const [a, b, c, d] of planes) {
    const px = a >= 0 ? max[0] : min[0];
    const py = b >= 0 ? max[1] : min[1];
    const pz = c >= 0 ? max[2] : min[2];
    if (a * px + b * py + c * pz + d < 0) return false;
  }
  return true;
}

export function cullAABBs(vpMatrix, boxes) {
  const planes = extractFrustumPlanes(vpMatrix);
  return boxes.filter((box) => intersectsFrustumAABB(planes, box.min, box.max));
}
