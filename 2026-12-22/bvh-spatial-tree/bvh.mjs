import {centroid, unionAABB} from './aabb.mjs';

export function buildBVH(items, maxLeaf = 2) {
  if (items.length <= maxLeaf) {
    const bounds = items.slice(1).reduce((acc, it) => unionAABB(acc, it.box), items[0].box);
    return {leaf: true, bounds, items};
  }
  const bounds = items.slice(1).reduce((acc, it) => unionAABB(acc, it.box), items[0].box);
  const ext = [bounds.max[0] - bounds.min[0], bounds.max[1] - bounds.min[1], bounds.max[2] - bounds.min[2]];
  const axis = ext[0] >= ext[1] && ext[0] >= ext[2] ? 0 : ext[1] >= ext[2] ? 1 : 2;
  const sorted = [...items].sort((a, b) => centroid(a.box)[axis] - centroid(b.box)[axis]);
  const mid = sorted.length >> 1;
  return {
    leaf: false,
    bounds,
    left: buildBVH(sorted.slice(0, mid), maxLeaf),
    right: buildBVH(sorted.slice(mid), maxLeaf),
  };
}
