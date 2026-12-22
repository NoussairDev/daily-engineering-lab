import {aabb} from './aabb.mjs';
import {buildBVH} from './bvh.mjs';
import {queryBVH} from './hit.mjs';

const items = [
  {id: 'near', box: aabb([-1, -1, 2], [1, 1, 4])},
  {id: 'far', box: aabb([-1, -1, 8], [1, 1, 10])},
  {id: 'side', box: aabb([6, -1, 2], [8, 1, 4])},
];
const tree = buildBVH(items, 1);
const hits = queryBVH(tree, [0, 0, 0], [0, 0, 1]).map((x) => x.id);
if (hits.length !== 2 || !hits.includes('near') || !hits.includes('far')) {
  throw new Error('BVH query test failed');
}
console.log('bvh-spatial-tree OK:', hits);
