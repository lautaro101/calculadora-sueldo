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
    app.ev('$("jornada").value = "48"; $("jornada").dispatchEvent(new window.Event("change"))');
    assert.equal(app.ev("perfilActual().jornada"), 48);
    assert.match(caja(app), /9,6 hs de menos/);
    app.ev('perfilActual().nombre = "Otra empresa"; pintarSueldo()');
    assert.ok(oculto(app)); assert.doesNotMatch(caja(app), /hs de menos/);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
