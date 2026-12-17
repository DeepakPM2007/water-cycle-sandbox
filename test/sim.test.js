const assert = require('assert');
const { Sim } = require('../src/sim.js');

const a = new Sim(3), start = a.total();
for (const [x, t] of [[10, 'city'], [25, 'forest'], [40, 'raise'], [50, 'water'], [32, 'lower']]) a.paint(x, x, 6, t);
for (let i = 0; i < 2000; i++) a.step();
assert(Math.abs(a.total() - start) / start < 1e-9, 'water was created or lost');
assert(a.w.every(v => v > -1e-9) && a.s.every(v => v > -1e-9), 'negative water');
console.log('PASS: water is conserved');

function surface(cover) {
  const s = new Sim(3);
  s.cover.fill(cover); s.p.mode = 'on'; s.p.sun = 0;
  for (let i = 0; i < 200; i++) s.step();
  return s.w.reduce((x, y) => x + y, 0);
}
assert(surface(2) > surface(1), 'city should shed more water than forest');
console.log('PASS: city leaves more surface water than forest');
