import {cross3, dot3, norm3} from './vec3.mjs';
import {mat4Mul, mat4Translate, mat4Scale, mat4RotY, mat4TransformVec4} from './mat4.mjs';
import {degToRad, mat4LookAt, mat4Perspective, projectPoint} from './camera.mjs';

const approx = (a, b, eps = 1e-5) => { if (Math.abs(a - b) > eps) throw new Error(`${a} != ${b}`); };
approx(dot3(cross3([1,0,0], [0,1,0]), [0,0,1]), 1);
approx(Math.hypot(...norm3([3, 4, 0])), 1);
