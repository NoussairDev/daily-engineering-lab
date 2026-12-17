import test from 'node:test';
import assert from 'node:assert/strict';
import {
  quat,
  quatLen,
  quatConjugate,
  quatMultiply,
  quatFromAxisAngle,
  quatFromUnitVectors,
  rotateVec3,
  quatSlerp,
} from './index.mjs';

function assertClose(actual, expected, tol = 1e-9) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `Expected ${actual} to be within ${tol} of ${expected}`
  );
}

function assertVecClose(a, b, tol = 1e-9) {
  assertClose(a.x, b.x, tol);
  assertClose(a.y, b.y, tol);
  assertClose(a.z, b.z, tol);
}

test('axis-angle rotation around Y rotates +Z to +X at +90 deg', () => {
  const q = quatFromAxisAngle({ x: 0, y: 1, z: 0 }, Math.PI / 2);
  assertClose(quatLen(q), 1);
  const rotated = rotateVec3(q, { x: 0, y: 0, z: 1 });
  assertVecClose(rotated, { x: 1, y: 0, z: 0 });
});

test('quaternion multiplication composes rotations in right-to-left local order', () => {
  const rx = quatFromAxisAngle({ x: 1, y: 0, z: 0 }, Math.PI / 2);
  const ry = quatFromAxisAngle({ x: 0, y: 1, z: 0 }, Math.PI / 2);
  // Apply rx first (+Z -> -Y), then ry (-Y stays -Y)
  const combined = quatMultiply(ry, rx);
  assertVecClose(rotateVec3(combined, { x: 0, y: 0, z: 1 }), { x: 0, y: -1, z: 0 });

  // Conjugate acts as inverse for unit quaternions
  const back = rotateVec3(quatConjugate(combined), { x: 0, y: -1, z: 0 });
  assertVecClose(back, { x: 0, y: 0, z: 1 });
});

test('quatFromUnitVectors handles parallel, orthogonal, and anti-parallel vectors', () => {
  const same = quatFromUnitVectors({ x: 0, y: 1, z: 0 }, { x: 0, y: 1, z: 0 });
  assertVecClose(rotateVec3(same, { x: 1, y: 2, z: 3 }), { x: 1, y: 2, z: 3 });

  const ortho = quatFromUnitVectors({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: -1 });
  assertVecClose(rotateVec3(ortho, { x: 1, y: 0, z: 0 }), { x: 0, y: 0, z: -1 });

  const opposite = quatFromUnitVectors({ x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 });
  assertClose(quatLen(opposite), 1);
  assertVecClose(rotateVec3(opposite, { x: 1, y: 0, z: 0 }), { x: -1, y: 0, z: 0 });
});

test('quatSlerp interpolates midpoint and takes shortest arc across sign flips', () => {
  const a = quat(0, 0, 0, 1);
  const b90 = quatFromAxisAngle({ x: 0, y: 1, z: 0 }, Math.PI / 2);
  // Negated quaternion represents the identical 3D orientation
  const bNeg = quat(-b90.x, -b90.y, -b90.z, -b90.w);

  const mid = quatSlerp(a, bNeg, 0.5);
  assertClose(quatLen(mid), 1);
  const v = rotateVec3(mid, { x: 0, y: 0, z: 1 });
  const s = Math.SQRT1_2;
  assertVecClose(v, { x: s, y: 0, z: s });
});

test('quatSlerp handles nearly identical quaternions without NaN', () => {
  const a = quatFromAxisAngle({ x: 0, y: 0, z: 1 }, 0.1);
  const b = quatFromAxisAngle({ x: 0, y: 0, z: 1 }, 0.1 + 1e-6);
  const res = quatSlerp(a, b, 0.5);
  assertClose(quatLen(res), 1);
  assert.ok(!Number.isNaN(res.x) && !Number.isNaN(res.w));
});
