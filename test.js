const C = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// series and parallel
close(C.series([10, 20, 30]), 60);
close(C.parallel([10, 10]), 5);
close(C.parallel([2, 3, 6]), 1);
a.ok(C.parallel([5]) === 5);
a.ok(C.parallel([1, 1e9]) > 0.999999 && C.parallel([1, 1e9]) < 1);

// Ohm's law, all three directions
close(C.ohm('', 2, 5).V, 10);
close(C.ohm(10, '', 5).I, 2);
close(C.ohm(10, 2, '').R, 5);
a.throws(() => C.ohm(10, 2, 5));
a.throws(() => C.ohm(10, '', ''));

// power
close(C.power(12, 0.5), 6);

// dividers
const vd = C.voltageDivider(12, 2, 4);
close(vd.v1, 4); close(vd.v2, 8);
const cd = C.currentDivider(3, 2, 4);
close(cd.i1, 2); close(cd.i2, 1);

// a cell: 9 V with 1 ohm internal and 8 ohm external gives 1 A and 8 V at the terminals
const cell = C.cell(9, 1, 8);
close(cell.I, 1); close(cell.terminal, 8);
close(cell.lost, 1); close(cell.external, 8);
close(cell.terminal + cell.I * 1, 9);
// short circuit: terminal voltage collapses to zero
const short = C.cell(9, 1, 1e-9);
close(short.I, 9, 1e-6);
a.ok(Math.abs(short.terminal) < 1e-6, 'terminal ' + short.terminal);

// Wheatstone
a.ok(C.wheatstone(10, 20, 30, 60).balanced);
a.ok(!C.wheatstone(10, 20, 30, 61).balanced);

// energy
close(C.energyKwh(2000, 3), 6);
close(C.energyKwh(100, 0.5), 0.05);

// validation
a.throws(() => C.series([]));
a.throws(() => C.series([0, 5]));
a.throws(() => C.parallel([-1]));
a.throws(() => C.cell(9, -1, 8));
a.throws(() => C.energyKwh(100, -1));

// random: series is the sum, parallel is below the smallest part, dividers conserve, cells conserve energy
let seed = 23;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const n = 1 + Math.floor(rnd() * 4);
  const rs = Array.from({ length: n }, () => 0.5 + rnd() * 100);
  const s = C.series(rs), p = C.parallel(rs);
  close(s, rs.reduce((x, y) => x + y, 0), 1e-9);
  a.ok(p <= Math.min(...rs) + 1e-9, 'parallel ' + p + ' above ' + Math.min(...rs));
  a.ok(p > 0);
  // Ohm round trip
  const I = 0.01 + rnd() * 5, Rr = 0.5 + rnd() * 50;
  const o = C.ohm('', I, Rr);
  close(o.V / Rr, I, 1e-9);
  close(C.power(o.V, I), I * I * Rr, 1e-9);
  // dividers add back to the input
  const vin = 1 + rnd() * 100, r1 = 0.5 + rnd() * 50, r2 = 0.5 + rnd() * 50;
  const d = C.voltageDivider(vin, r1, r2);
  close(d.v1 + d.v2, vin, 1e-9);
  close(d.v1 / r1, d.v2 / r2, 1e-9);
  const it = 0.1 + rnd() * 10;
  const cdv = C.currentDivider(it, r1, r2);
  close(cdv.i1 + cdv.i2, it, 1e-9);
  close(cdv.i1 * r1, cdv.i2 * r2, 1e-9);
  // cell energy: external plus internal equals the emf times the current
  const emf = 1.5 + rnd() * 12, rint = 0.01 + rnd() * 2, rext = 0.5 + rnd() * 50;
  const c = C.cell(emf, rint, rext);
  close(c.external + c.lost, emf * c.I, 1e-9);
  close(c.terminal, c.I * rext, 1e-9);
  // Wheatstone balance holds when the fourth resistor is built from the other three
  const w1 = 1 + rnd() * 100, w2 = 1 + rnd() * 100, w3 = 1 + rnd() * 100;
  a.ok(C.wheatstone(w1, w2, w3, w2 * w3 / w1).balanced);
}
console.log('circuits tests passed (500 random cases)');
