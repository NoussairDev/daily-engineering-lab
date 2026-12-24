import {fbm2D} from './fbm.mjs';

for (let i = 0; i < 50; i++) {
  const v = fbm2D(i * 0.37, i * 0.61, {octaves: 5});
  if (v < 0 || v > 1 || Number.isNaN(v)) {
    throw new Error(`Out-of-range fBm sample: ${v}`);
  }
}
const a = fbm2D(1.25, 2.5, {seed: 42});
const b = fbm2D(1.25, 2.5, {seed: 42});
if (a !== b) throw new Error('fBm must be deterministic');
console.log('noise-fbm-terrain OK:', a.toFixed(4));
