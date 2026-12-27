const test = require("node:test"), assert = require("node:assert/strict");
const {abrirApp, SIN_JSDOM} = require("./helpers");
for (const [fecha, quin, per] of [["2026-12-01T12:00:00", "1", "2026-12"], ["2026-12-15T12:00:00", "1", "2026-12"], ["2026-12-16T12:00:00", "2", "2026-12"], ["2027-01-02T12:00:00", "1", "2027-01"]]) {
  test("elige sola la quincena el " + fecha.slice(0, 10), {skip: SIN_JSDOM}, () => {
    const a = abrirApp({}, fecha);
    assert.equal(a.ev('document.getElementById("quin").value'), quin);
    assert.equal(a.ev('document.getElementById("per").value'), per);
    assert.equal(a.ev(`document.querySelector('.seg[data-for="quin"] button[aria-checked=true]').dataset.v`), quin);
    a.cerrar();
  });
}
