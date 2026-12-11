import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("series and parallel resistance", () => {
  close(C.series([2, 3, 5]), 10, 1e-12, "series adds");
  close(C.parallel([4, 4]), 2, 1e-12, "two equal in parallel halve");
  close(C.parallel([2, 3, 6]), 1, 1e-12, "three in parallel");
  close(C.parallel([10]), 10, 1e-12, "one resistor");
  assert.throws(() => C.series([]), /مقاومة واحدة/);
  assert.throws(() => C.series([0, 5]), /أكبر من صفر/);
  assert.throws(() => C.parallel([2, -1]), /أكبر من صفر/);
});

test("Ohm's law fills in whichever value is missing", () => {
  const fromVI = C.ohm(12, 2, null);
  close(fromVI.R, 6, 1e-12, "R from V and I");
  const fromVR = C.ohm(12, null, 6);
  close(fromVR.I, 2, 1e-12, "I from V and R");
  const fromIR = C.ohm(null, 2, 6);
  close(fromIR.V, 12, 1e-12, "V from I and R");
  assert.throws(() => C.ohm(12, null, null), /قيمتين/, "one value is not enough");
  assert.throws(() => C.ohm(12, 2, 6), /قيمتين/, "three values is too many");
  assert.throws(() => C.ohm(12, 0, null), /صفرًا/, "zero current cannot give a resistance");
});

test("power, dividers and the cell with internal resistance", () => {
  close(C.power(12, 2), 24, 1e-12, "P = VI");
  const vd = C.voltageDivider(12, 4, 8);
  close(vd.v1, 4, 1e-12, "a third of the voltage");
  close(vd.v2, 8, 1e-12, "the rest");
  const cd = C.currentDivider(3, 2, 4);
  close(cd.i1, 2, 1e-12, "the smaller resistor takes more current");
  close(cd.i2, 1, 1e-12, "the rest");
});

test("a cell with internal resistance loses voltage as current rises", () => {
  const c = C.cell(12, 1, 5);
  close(c.I, 2, 1e-12, "I = emf / (R + r)");
  close(c.terminal, 10, 1e-12, "terminal voltage");
  close(c.lost, 4, 1e-12, "power lost inside the cell");
  close(c.external, 20, 1e-12, "power delivered outside");
  const shorted = C.cell(9, 3, 0.0001);
  assert.ok(shorted.terminal < 1, "a near short collapses the terminal voltage");
  assert.throws(() => C.cell(12, -1, 5), /سالبة/);
});

test("the Wheatstone bridge is balanced when the ratios match", () => {
  assert.equal(C.wheatstone(10, 20, 30, 60).balanced, true, "1:2 matches 1:2");
  assert.equal(C.wheatstone(10, 20, 30, 61).balanced, false, "off by one ohm");
  assert.equal(C.wheatstone(100, 100, 50, 50).balanced, true, "equal arms");
  assert.equal(C.wheatstone(1, 2, 3, 7).balanced, false);
});

test("energy in kilowatt hours", () => {
  close(C.energyKwh(1000, 2), 2, 1e-12, "a 1 kW heater for 2 hours");
  close(C.energyKwh(2000, 0.5), 1, 1e-12, "2 kW for half an hour");
  close(C.energyKwh(100, 0), 0, 1e-12, "no time, no energy");
  assert.throws(() => C.energyKwh(1000, -1), /سالبًا/);
  assert.throws(() => C.energyKwh(0, 2), /أكبر من صفر/);
});

test("series and parallel agree with the formulas over 200 random sets", () => {
  let seed = 31415;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const n = 2 + Math.floor(rnd() * 4);
    const rs = Array.from({ length: n }, () => Math.round((1 + rnd() * 100) * 10) / 10);
    const s = C.series(rs);
    close(s, rs.reduce((a, b) => a + b, 0), 1e-9, "series");
    const p = C.parallel(rs);
    const inv = rs.reduce((a, b) => a + 1 / b, 0);
    close(p, 1 / inv, 1e-9, "parallel");
    assert.ok(p < Math.min(...rs) + 1e-12, "parallel is smaller than the smallest branch");
    assert.ok(s > Math.max(...rs) - 1e-12, "series is larger than the largest branch");
  }
});

test("a divider and a cell agree with Ohm's law", () => {
  for (const [vin, r1, r2] of [[12, 4, 8], [9, 1, 2], [230, 100, 1000]]) {
    const d = C.voltageDivider(vin, r1, r2);
    close(d.v1 + d.v2, vin, 1e-9, "the two parts add to the supply");
    close(d.v1 / r1, d.v2 / r2, 1e-9, "the same current flows through both");
  }
  for (const [emf, r, R] of [[12, 1, 5], [1.5, 0.5, 2], [24, 2, 10]]) {
    const c = C.cell(emf, r, R);
    close(c.terminal + c.I * r, emf, 1e-9, "terminal plus the internal drop is the emf");
    close(c.lost + c.external, emf * c.I, 1e-9, "the total power comes from the cell");
  }
});
