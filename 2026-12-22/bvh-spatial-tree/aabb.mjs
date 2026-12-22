export const aabb = (min, max) => ({min: [...min], max: [...max]});

export const unionAABB = (a, b) => aabb(
  [Math.min(a.min[0], b.min[0]), Math.min(a.min[1], b.min[1]), Math.min(a.min[2], b.min[2])],
  [Math.max(a.max[0], b.max[0]), Math.max(a.max[1], b.max[1]), Math.max(a.max[2], b.max[2])],
);

export const centroid = (box) => [
  (box.min[0] + box.max[0]) * 0.5,
  (box.min[1] + box.max[1]) * 0.5,
  (box.min[2] + box.max[2]) * 0.5,
];
