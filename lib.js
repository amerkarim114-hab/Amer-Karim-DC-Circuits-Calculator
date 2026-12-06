// Amer Karim DC Circuits Calculator (no DOM, SI)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function pos(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function list(arr) {
    if (!arr || !arr.length) throw new Error('محتاج مقاومة واحدة على الأقل');
    return arr.map(function (v, i) { return pos(v, 'R' + (i + 1)); });
  }

  function series(arr) { return list(arr).reduce(function (s, v) { return s + v; }, 0); }
  function parallel(arr) {
    var inv = list(arr).reduce(function (s, v) { return s + 1 / v; }, 0);
    return 1 / inv;
  }

  // Ohm's law: give any two of V, I, R
  function ohm(V, I, Rr) {
    var has = [V, I, Rr].filter(function (v) { return v !== '' && v !== null && v !== undefined; }).length;
    if (has !== 2) throw new Error('اكتب قيمتين من الثلاثة (الجهد، التيار، المقاومة)');
    if (V === '' || V === null || V === undefined) return { V: real(I, 'I') * pos(Rr, 'R'), I: real(I, 'I'), R: pos(Rr, 'R') };
    if (I === '' || I === null || I === undefined) return { V: real(V, 'V'), I: real(V, 'V') / pos(Rr, 'R'), R: pos(Rr, 'R') };
    var v = real(V, 'V'), i = real(I, 'I');
    if (i === 0) throw new Error('التيار لا يكون صفرًا عند حساب المقاومة');
    return { V: v, I: i, R: v / i };
  }

  function power(V, I) { return real(V, 'V') * real(I, 'I'); }

  function voltageDivider(vin, r1, r2) {
    r1 = pos(r1, 'R1'); r2 = pos(r2, 'R2');
    var v1 = real(vin, 'Vin') * r1 / (r1 + r2);
    return { v1: v1, v2: real(vin, 'Vin') - v1 };
  }
  function currentDivider(itotal, r1, r2) {
    r1 = pos(r1, 'R1'); r2 = pos(r2, 'R2');
    var i1 = real(itotal, 'I') * r2 / (r1 + r2);
    return { i1: i1, i2: real(itotal, 'I') - i1 };
  }

  // A cell with internal resistance: I = emf / (R + r), terminal voltage drops as the current rises
  function cell(emf, internalR, externalR) {
    emf = real(emf, 'emf'); internalR = real(internalR, 'r');
    if (internalR < 0) throw new Error('المقاومة الداخلية لا تكون سالبة');
    externalR = pos(externalR, 'R');
    var I = emf / (externalR + internalR);
    return { I: I, terminal: emf - I * internalR, lost: I * I * internalR, external: I * I * externalR };
  }

  // Two resistors in a Wheatstone bridge: balanced when R1/R2 = R3/R4
  function wheatstone(r1, r2, r3, r4) {
    r1 = pos(r1, 'R1'); r2 = pos(r2, 'R2'); r3 = pos(r3, 'R3'); r4 = pos(r4, 'R4');
    return { balanced: Math.abs(r1 * r4 - r2 * r3) < 1e-9 * Math.abs(r1 * r4), left: r1 / r2, right: r3 / r4 };
  }

  function energyKwh(powerW, hours) {
    powerW = pos(powerW, 'القدرة'); hours = real(hours, 'الزمن');
    if (hours < 0) throw new Error('الزمن لا يكون سالبًا');
    return powerW * hours / 1000;
  }

  var api = {
    series: series, parallel: parallel, ohm: ohm, power: power,
    voltageDivider: voltageDivider, currentDivider: currentDivider,
    cell: cell, wheatstone: wheatstone, energyKwh: energyKwh
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CircCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
