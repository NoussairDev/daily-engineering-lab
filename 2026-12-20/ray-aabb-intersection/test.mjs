import test from 'node:test';
import assert from 'node:assert/strict';
import {
  vec3,
  ray,
  rayAt,
  aabb,
  aabbFromCenter,
  intersectRayAABB,
  intersectRaySphere,
  intersectRayPlane,
  raycastClosest,
} from './index.mjs';

function assertClose(actual, expected, tol = 1e-9) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `Expected ${actual} to be within ${tol} of ${expected}`
  );
}

function assertVecClose(actual, expected, tol = 1e-9) {
  assertClose(actual.x, expected.x, tol);
  assertClose(actual.y, expected.y, tol);
  assertClose(actual.z, expected.z, tol);
}

test('ray normalizes direction and rayAt evaluates parametric distance', () => {
  const r = ray(vec3(1, 2, 3), vec3(0, 3, 4));
  assertVecClose(r.direction, vec3(0, 0.6, 0.8));
  assertVecClose(rayAt(r, 5), vec3(1, 5, 7));
  assert.throws(() => ray(vec3(), vec3(0, 0, 0)), RangeError);
});

test('intersectRayAABB computes entry point, exit distance, and outward face normal', () => {
  const box = aabbFromCenter(vec3(0, 0, 0), vec3(1, 2, 1));
  const r = ray(vec3(-5, 0.5, 0), vec3(1, 0, 0));
  const hit = intersectRayAABB(r, box);

  assert.ok(hit);
  assert.equal(hit.inside, false);
  assertClose(hit.t, 4);
  assertClose(hit.tEnter, 4);
  assertClose(hit.tExit, 6);
  assertVecClose(hit.point, vec3(-1, 0.5, 0));
  assertVecClose(hit.normal, vec3(-1, 0, 0));
});

test('intersectRayAABB handles axis-parallel rays inside and outside slab bounds', () => {
  const box = aabb(vec3(2, -1, -1), vec3(4, 1, 1));

  // Parallel to Y and Z, within Y/Z slabs: hits X min face
  const hit = intersectRayAABB(ray(vec3(0, 1, -1), vec3(1, 0, 0)), box);
  assert.ok(hit);
  assertClose(hit.t, 2);
  assertVecClose(hit.normal, vec3(-1, 0, 0));

  // Parallel to Y and Z, outside Y slab: misses cleanly without NaN
  const miss = intersectRayAABB(ray(vec3(0, 1.5, 0), vec3(1, 0, 0)), box);
  assert.equal(miss, null);
});

test('intersectRayAABB handles interior origins, behind-ray boxes, and maxDist culling', () => {
  const box = aabb(vec3(-1, -1, -1), vec3(1, 1, 1));

  const insideHit = intersectRayAABB(ray(vec3(0, 0, 0), vec3(0, 0, 1)), box);
  assert.ok(insideHit);
  assert.equal(insideHit.inside, true);
  assertClose(insideHit.t, 0);
  assertClose(insideHit.tEnter, -1);
  assertClose(insideHit.tExit, 1);
  assertVecClose(insideHit.point, vec3(0, 0, 0));

  const behind = intersectRayAABB(ray(vec3(5, 0, 0), vec3(1, 0, 0)), box);
  assert.equal(behind, null);

  const culled = intersectRayAABB(ray(vec3(-5, 0, 0), vec3(1, 0, 0)), box, 3.5);
  assert.equal(culled, null);
});

test('intersectRaySphere handles exterior hits, tangents, interior origins, and misses', () => {
  const center = vec3(0, 0, -5);
  const r = ray(vec3(0, 0, 0), vec3(0, 0, -1));

  const hit = intersectRaySphere(r, center, 2);
  assert.ok(hit);
  assert.equal(hit.inside, false);
  assertClose(hit.t, 3);
  assertClose(hit.tExit, 7);
  assertVecClose(hit.point, vec3(0, 0, -3));
  assertVecClose(hit.normal, vec3(0, 0, 1));

  const tangent = intersectRaySphere(ray(vec3(2, 0, 0), vec3(0, 0, -1)), center, 2);
  assert.ok(tangent);
  assertClose(tangent.t, 5);
  assertVecClose(tangent.normal, vec3(1, 0, 0));

  const inside = intersectRaySphere(ray(vec3(0, 0, -5), vec3(0, 1, 0)), center, 2);
  assert.ok(inside);
  assert.equal(inside.inside, true);
  assertClose(inside.t, 0);
  assertClose(inside.tExit, 2);

  const miss = intersectRaySphere(ray(vec3(3, 0, 0), vec3(0, 0, -1)), center, 2);
  assert.equal(miss, null);
});

test('intersectRayPlane detects front/back faces and skips parallel rays', () => {
  const rDown = ray(vec3(0, 4, 0), vec3(0, -1, 0));
  const front = intersectRayPlane(rDown, vec3(0, 1, 0), vec3(0, 2, 0));
  assert.ok(front);
  assert.equal(front.frontFace, true);
  assertClose(front.t, 3);
  assertVecClose(front.point, vec3(0, 1, 0));
  assertVecClose(front.normal, vec3(0, 1, 0));

  const back = intersectRayPlane(
    ray(vec3(0, -2, 0), vec3(0, 1, 0)),
    vec3(0, 1, 0),
    vec3(0, 1, 0)
  );
  assert.ok(back);
  assert.equal(back.frontFace, false);
  assertClose(back.t, 3);

  const parallel = intersectRayPlane(
    ray(vec3(0, 4, 0), vec3(1, 0, 0)),
    vec3(0, 1, 0),
    vec3(0, 1, 0)
  );
  assert.equal(parallel, null);
});

test('raycastClosest returns the nearest intersected shape within maxDist', () => {
  const shapes = [
    { id: 'far-plane', type: 'plane', point: vec3(0, 0, -20), normal: vec3(0, 0, 1) },
    { id: 'mid-box', type: 'aabb', box: aabbFromCenter(vec3(0, 0, -8), vec3(1, 1, 1)) },
    { id: 'near-sphere', type: 'sphere', center: vec3(0, 0, -4), radius: 1 },
  ];

  const r = ray(vec3(0, 0, 0), vec3(0, 0, -1));
  const closest = raycastClosest(r, shapes);
  assert.ok(closest);
  assert.equal(closest.shape.id, 'near-sphere');
  assertClose(closest.t, 3);

  const capped = raycastClosest(r, shapes, 2.5);
  assert.equal(capped, null);
});
