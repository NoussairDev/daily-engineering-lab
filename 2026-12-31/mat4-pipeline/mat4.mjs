export const mat4Identity = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
export const mat4Zero = () => new Float32Array(16);
export function mat4Translate(tx, ty, tz) { const m = mat4Identity(); m[12]=tx; m[13]=ty; m[14]=tz; return m; }
export function mat4Scale(sx, sy, sz) { const m = mat4Identity(); m[0]=sx; m[5]=sy; m[10]=sz; return m; }
export function mat4RotX(rad) { const c=Math.cos(rad), s=Math.sin(rad), m=mat4Identity(); m[5]=c; m[6]=s; m[9]=-s; m[10]=c; return m; }
export function mat4RotY(rad) { const c=Math.cos(rad), s=Math.sin(rad), m=mat4Identity(); m[0]=c; m[2]=-s; m[8]=s; m[10]=c; return m; }
export function mat4RotZ(rad) { const c=Math.cos(rad), s=Math.sin(rad), m=mat4Identity(); m[0]=c; m[1]=s; m[4]=-s; m[5]=c; return m; }
export function mat4Mul(a, b) { const o = new Float32Array(16); for (let c=0;c<4;c++) for (let r=0;r<4;r++) o[c*4+r] = a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o; }
export function mat4TransformVec4(m, v) { return [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12]*v[3], m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13]*v[3], m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]*v[3], m[3]*v[0]+m[7]*v[1]+m[11]*v[2]+m[15]*v[3]]; }
export function mat4Transpose(m) { return new Float32Array([m[0],m[4],m[8],m[12], m[1],m[5],m[9],m[13], m[2],m[6],m[10],m[14], m[3],m[7],m[11],m[15]]); }
