export function hitAABB(box, origin, invDir, tMax = Infinity) {
  let t0 = 0;
  let t1 = tMax;
  for (let i = 0; i < 3; i++) {
    const a = (box.min[i] - origin[i]) * invDir[i];
    const b = (box.max[i] - origin[i]) * invDir[i];
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
    if (t1 < t0) return false;
  }
  return true;
}

export function queryBVH(node, origin, dir, out = []) {
  const invDir = [1 / dir[0], 1 / dir[1], 1 / dir[2]];
  const visit = (n) => {
    if (!hitAABB(n.bounds, origin, invDir)) return;
    if (n.leaf) out.push(...n.items);
    else { visit(n.left); visit(n.right); }
  };
  visit(node);
  return out;
}
