import {cross3, dot3, norm3, sub3} from './vec3.mjs';
import {mat4Identity} from './mat4.mjs';
export function mat4LookAt(eye, target, up = [0, 1, 0]) {
  const z = norm3(sub3(eye, target));
  const x = norm3(cross3(up, z));
  const y = cross3(z, x);
  const m = mat4Identity();
  m[0]=x[0]; m[4]=x[1]; m[8]=x[2]; m[12]=-dot3(x, eye);
  m[1]=y[0]; m[5]=y[1]; m[9]=y[2]; m[13]=-dot3(y, eye);
  m[2]=z[0]; m[6]=z[1]; m[10]=z[2]; m[14]=-dot3(z, eye);
  return m;
}
export function mat4Perspective(fovYRad, aspect, near, far) {
  const f = 1 / Math.tan(fovYRad * 0.5);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f; m[10] = (far + near) * nf; m[11] = -1; m[14] = 2 * far * near * nf;
  return m;
}
export function mat4Ortho(l, r, b, t, n, f) {
  const m = mat4Identity();
  m[0]=2/(r-l); m[5]=2/(t-b); m[10]=-2/(f-n);
  m[12]=-(r+l)/(r-l); m[13]=-(t+b)/(t-b); m[14]=-(f+n)/(f-n);
  return m;
}
export function projectPoint(mvp, p, width, height) {
  const x = mvp[0]*p[0]+mvp[4]*p[1]+mvp[8]*p[2]+mvp[12];
  const y = mvp[1]*p[0]+mvp[5]*p[1]+mvp[9]*p[2]+mvp[13];
  const z = mvp[2]*p[0]+mvp[6]*p[1]+mvp[10]*p[2]+mvp[14];
  const w = mvp[3]*p[0]+mvp[7]*p[1]+mvp[11]*p[2]+mvp[15];
  if (w <= 0) return null;
  return [((x / w) * 0.5 + 0.5) * width, (0.5 - (y / w) * 0.5) * height, z / w];
}
export const degToRad = (deg) => (deg * Math.PI) / 180;
