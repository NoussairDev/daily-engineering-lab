import {valueNoise2D} from './noise.mjs';

export function fbm2D(x, y, {octaves = 4, lacunarity = 2.0, gain = 0.5, seed = 1337} = {}) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq, seed + i * 31);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / (norm || 1);
}
