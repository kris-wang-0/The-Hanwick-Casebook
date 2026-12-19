// Deterministic, seamless vellum. Pipe the uncompressed PGM to any WebP encoder.
let seed = 1896;
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296 - 0.5;
const N = 4096,
  field = new Float32Array(N * N);
for (const [scale, strength] of [
  [512, 12],
  [128, 13],
  [32, 10],
  [8, 11],
  [3, 18],
  [1, 27],
]) {
  const count = Math.ceil(N / scale),
    grid = Float32Array.from({ length: count * count }, rand);
  for (let y = 0; y < N; y++) {
    const v = (y * count) / N,
      a = Math.floor(v),
      dy = v - a;
    for (let x = 0; x < N; x++) {
      const u = (x * count) / N,
        b = Math.floor(u),
        dx = u - b;
      const i = a * count,
        j = ((a + 1) % count) * count,
        k = (b + 1) % count;
      field[y * N + x] +=
        strength *
        ((1 - dy) * (grid[i + b] * (1 - dx) + grid[i + k] * dx) +
          dy * (grid[j + b] * (1 - dx) + grid[j + k] * dx));
    }
  }
}
for (let n = 0; n < 95000; n++) {
  const x = Math.floor((rand() + 0.5) * N),
    y = Math.floor((rand() + 0.5) * N),
    theta = rand() * 6.28,
    len = 1 + (rand() + 0.5) ** 4 * 27;
  const dark = rand() * 80 - 24;
  for (let k = 0; k < len; k++) {
    const i =
      ((N + Math.round(y + Math.sin(theta) * k)) % N) * N +
      ((N + Math.round(x + Math.cos(theta) * k)) % N);
    field[i] += dark * (1 - k / len);
  }
}
process.stdout.write('P5\n4096 4096\n255\n');
process.stdout.write(Buffer.from(field.map((x) => Math.min(255, Math.max(0, 198 + x)))));
