import {cross3, dot3, norm3} from './vec3.mjs';
import {mat4Mul, mat4Translate, mat4Scale, mat4RotY, mat4TransformVec4} from './mat4.mjs';
import {degToRad, mat4LookAt, mat4Perspective, projectPoint} from './camera.mjs';

const approx = (a, b, eps = 1e-5) => { if (Math.abs(a - b) > eps) throw new Error(`${a} != ${b}`); };
approx(dot3(cross3([1,0,0], [0,1,0]), [0,0,1]), 1);
approx(Math.hypot(...norm3([3, 4, 0])), 1);
const t = mat4TransformVec4(mat4Translate(2, -3, 5), [1, 1, 1, 1]);
approx(t[0], 3); approx(t[1], -2); approx(t[2], 6);
const tr = mat4Mul(mat4Translate(1, 0, 0), mat4Scale(2, 3, 4));
const s = mat4TransformVec4(tr, [1, 1, 1, 1]);
approx(s[0], 3); approx(s[1], 3); approx(s[2], 4);
const r = mat4TransformVec4(mat4RotY(Math.PI / 2), [0, 0, 1, 1]);
approx(r[0], 1); approx(r[2], 0);
const vp = mat4Mul(mat4Perspective(degToRad(60), 16/9, 0.1, 100), mat4LookAt([0, 0, 5], [0, 0, 0]));
const px = projectPoint(vp, [0, 0, 0], 1920, 1080);
approx(px[0], 960); approx(px[1], 540);
console.log('mat4-pipeline OK:', px.map((v) => Number(v.toFixed(2))));
