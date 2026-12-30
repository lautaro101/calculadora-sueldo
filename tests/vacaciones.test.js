const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm");
const {leer} = require("./helpers");
const fuente = leer("index.html").match(/function promedioVariables[\s\S]*?\n\}/)[0];
const prom = vm.runInNewContext("(" + fuente + ")", {Date, Math, Object, String});
const q = (extra) => ({rem: {"Horas normales": [1000, 88], "Horas extra 50%": [extra, 4]}});
const hoy = new Date(2026, 11, 30);

test("suma las dos quincenas y promedia por mes, sin contar las horas normales", () => {
  const r = prom({"2026-12": {det: {1: q(100), 2: q(200)}}, "2026-11": {det: {0: q(500)}}}, 6, hoy);
  assert.equal(r.prom, 400); assert.equal(r.n, 2);
});
test("no cuenta meses incompletos ni fuera del período", () => {
  const r = prom({"2026-12": {det: {1: q(100)}}, "2026-01": {det: {0: q(900)}}}, 6, hoy);
  assert.equal(r.n, 0); assert.equal(r.incompletos, 1); assert.equal(r.prom, 0);
});
