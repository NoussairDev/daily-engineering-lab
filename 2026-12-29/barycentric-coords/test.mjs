import {barycentric2D, pointInTriangle2D} from './barycentric.mjs';

const a = [0, 0], b = [4, 0], c = [0, 4];
const center = barycentric2D([1, 1], a, b, c);
if (!center || Math.abs(center[0] - 0.5) > 1e-9 || Math.abs(center[1] - 0.25) > 1e-9) {
  throw new Error('Barycentric coordinate check failed');
}
if (!pointInTriangle2D([1, 1], a, b, c) || pointInTriangle2D([3, 3], a, b, c)) {
  throw new Error('pointInTriangle2D check failed');
}
console.log('barycentric-coords OK:', center);
