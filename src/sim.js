// Water cycle model. No graphics here, so it can be tested on its own.
(function (root) {
  const N = 64, C = N * N;
  const COVER = { grass: 0, forest: 1, city: 2 };
  const SOAK = [0.012, 0.03, 0.0008];   // infiltration per step
  const CAP = [1.0, 1.5, 0.15];         // soil water capacity
  const TRANS = [0.0006, 0.0018, 0];    // evaporation from soil and plants

  class Sim {
    constructor(seed = 1) {
      this.p = { sun: 1, rain: 1, wind: 1, dir: 45, mode: 'auto' };
      this.generate(seed);
    }
    generate(seed) {
      let r = seed * 9301 + 7;
      const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
      const a = rand() * 6, b = rand() * 6;
      this.h = new Float64Array(C); this.w = new Float64Array(C);
      this.s = new Float64Array(C).fill(0.3); this.g = new Float64Array(C).fill(1);
      this.d = new Float64Array(C); this.wt = new Float64Array(C);
      this.cover = new Uint8Array(C);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x;
        const valley = Math.abs(x - 32 - 9 * Math.sin(y / 11 + a));
        this.h[i] = Math.max(0, 1 + valley * 0.2 + y * 0.05 +
          1.4 * Math.sin(x / 7 + a) * Math.cos(y / 9 + b) + 0.5 * Math.sin((x + y) / 4 + b));
        this.w[i] = Math.max(0, 2 - this.h[i]);
        if (Math.sin(x / 6 + b) + Math.cos(y / 5 + a) > 1.1) this.cover[i] = COVER.forest;
      }
      this.clouds = Array.from({ length: 7 }, () => ({ x: rand() * N, y: rand() * N }));
      this.vapour = 0.3 * C; this.raining = true;
    }
    total() {
      let t = this.vapour;
      for (let i = 0; i < C; i++) t += this.w[i] + this.s[i] + this.g[i];
      return t;
    }
    step() {
      const { h, w, s, g, d, cover, p } = this;
      const rad = p.dir * Math.PI / 180;
      for (const c of this.clouds) {
        c.x = (c.x + Math.cos(rad) * p.wind * 0.05 + N) % N;
        c.y = (c.y + Math.sin(rad) * p.wind * 0.05 + N) % N;
      }
      if (p.mode === 'on') this.raining = true;
      else if (p.mode === 'off') this.raining = false;
      else if (this.vapour > 0.22 * C) this.raining = true;
      else if (this.vapour < 0.08 * C) this.raining = false;
      if (this.raining) this.fall(Math.min(this.vapour, 0.0015 * C * p.rain));

      for (let i = 0; i < C; i++) {
        const k = cover[i];
        if (s[i] > CAP[k]) { w[i] += s[i] - CAP[k]; s[i] = CAP[k]; }
        const soak = Math.min(w[i], SOAK[k], CAP[k] - s[i]);
        w[i] -= soak; s[i] += soak;
        const perc = Math.max(0, s[i] - 0.35) * 0.004;
        s[i] -= perc; g[i] += perc;
        const base = g[i] * 0.0006;               // groundwater seeps back out
        g[i] -= base; w[i] += base;
        const open = Math.min(w[i], 0.0015 * p.sun);
        w[i] -= open;
        const soil = Math.min(s[i], (0.0002 + TRANS[k]) * p.sun);
        s[i] -= soil;
        this.vapour += open + soil;
      }
      this.flow(); this.flow();
    }
    fall(amount) {
      if (amount <= 0) return;
      let sum = 0;
      for (let i = 0; i < C; i++) {
        let v = 0.02;
        for (const c of this.clouds) {
          const q = (i % N - c.x) ** 2 + (Math.floor(i / N) - c.y) ** 2;
          if (q < 200) v += Math.exp(-q / 70);
        }
        this.wt[i] = v; sum += v;
      }
      for (let i = 0; i < C; i++) this.w[i] += amount * this.wt[i] / sum;
      this.vapour -= amount;
    }
    flow() {
      const { h, w, d } = this;
      d.fill(0);
      const nb = [0, 0, 0, 0], df = [0, 0, 0, 0];
      for (let i = 0; i < C; i++) {
        if (w[i] < 0.001) continue;
        const x = i % N, level = h[i] + w[i];
        nb[0] = x > 0 ? i - 1 : -1; nb[1] = x < N - 1 ? i + 1 : -1;
        nb[2] = i >= N ? i - N : -1; nb[3] = i < C - N ? i + N : -1;
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          df[k] = nb[k] < 0 ? 0 : Math.max(0, level - h[nb[k]] - w[nb[k]]);
          sum += df[k];
        }
        if (!sum) continue;
        const out = Math.min(w[i], sum * 0.2);
        d[i] -= out;
        for (let k = 0; k < 4; k++) if (df[k]) d[nb[k]] += out * df[k] / sum;
      }
      for (let i = 0; i < C; i++) w[i] += d[i];
    }
    paint(px, py, r, tool) {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dist = Math.hypot(x - px, y - py);
        if (dist > r) continue;
        const i = y * N + x, f = 1 - dist / (r + 1);
        if (tool === 'raise') this.h[i] = Math.min(16, this.h[i] + 0.3 * f);
        else if (tool === 'lower') this.h[i] = Math.max(0, this.h[i] - 0.3 * f);
        else if (tool === 'water') {
          const take = Math.min(this.vapour, 0.15 * f);
          this.vapour -= take; this.w[i] += take;
        } else this.cover[i] = COVER[tool];
      }
    }
  }
  const api = { Sim, N, COVER };
  if (typeof module !== 'undefined') module.exports = api;
  else root.WaterSim = api;
})(this);
