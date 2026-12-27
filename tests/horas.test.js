// Aviso de horas de menos: solo perfil Repicky. Octubre 2026, 2ª quincena: 11 días de lunes a viernes.
const test = require("node:test"), assert = require("node:assert/strict");
const {abrirApp, SIN_JSDOM} = require("./helpers");
const caja = app => app.w.document.getElementById("rrhhAv").textContent;
const oculto = app => app.w.document.getElementById("jornadaBox").hidden;
test("horas de menos: solo en el perfil Repicky y con su jornada", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    app.ev('$("modo").value = "gen"; pintarSueldo()');
    assert.ok(oculto(app), "en otro perfil no aparece la jornada");
    app.ev('$("pvRepicky").onclick(); perfilActual().items.find(x => x.n === "Horas normales").cant = 96; perfilActual().items.find(x => x.n === "Horas normales").u = 7000; pintarSueldo()');
    assert.ok(!oculto(app));
    assert.doesNotMatch(caja(app), /hs de menos/);   // 45 hs: faltan 3, no avisa
    // como en el navegador: al elegir en la lista salta «input» (que sube por la página) y después «change»
    app.ev('$("jornada").value = "48"; $("jornada").dispatchEvent(new window.Event("input", {bubbles: true})); $("jornada").dispatchEvent(new window.Event("change", {bubbles: true}))');
    assert.equal(app.ev("perfilActual().jornada"), 48);
    assert.match(caja(app), /9,6 hs de menos/);
    app.ev('perfilActual().nombre = "Otra empresa"; pintarSueldo()');
    assert.ok(oculto(app)); assert.doesNotMatch(caja(app), /hs de menos/);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
test("horas de menos: reconoce «Hs Normales»", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    app.ev('$("modo").value = "gen"; $("pvRepicky").onclick(); const n = perfilActual().items.find(x => x.n === "Horas normales"); n.n = "Hs Normales"; n.u = 7000; n.cant = 60; pintarSueldo()');
    assert.match(caja(app), /hs de menos/);
  } finally { app.cerrar(); }
});
