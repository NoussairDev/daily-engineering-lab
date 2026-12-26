import {cullAABBs} from './frustum.mjs';

// Identity VP matrix represents clip-space [-1, 1]^3
const identity = [
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 1, 1,
];
// Use standard orthographic identity where clip box is [-1, 1]^3
const ortho = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1];
const boxes = [
  {id: 'inside', min: [-0.2, -0.2, -0.2], max: [0.2, 0.2, 0.2]},
  {id: 'outside-x', min: [2.0, -0.2, -0.2], max: [3.0, 0.2, 0.2]},
  {id: 'outside-z', min: [-0.2, -0.2, 2.5], max: [0.2, 0.2, 3.5]},
];
const visible = cullAABBs(ortho, boxes).map((b) => b.id);
if (visible.length !== 1 || visible[0] !== 'inside') {
  throw new Error(`Unexpected visible set: ${visible.join(',')}`);
}
console.log('frustum-culling OK:', visible);
