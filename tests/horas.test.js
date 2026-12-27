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
    assert.doesNotMatch(caja(app), /Te faltan/);   // 45 hs: faltan 3, no avisa
    // como en el navegador: al elegir en la lista salta «input» (que sube por la página) y después «change»
    app.ev('$("jornada").value = "48"; $("jornada").dispatchEvent(new window.Event("input", {bubbles: true})); $("jornada").dispatchEvent(new window.Event("change", {bubbles: true}))');
    assert.equal(app.ev("perfilActual().jornada"), 48);
    assert.match(caja(app), /faltan 9,6 hs/);
    app.ev('perfilActual().nombre = "Otra empresa"; pintarSueldo()');
    assert.ok(oculto(app)); assert.doesNotMatch(caja(app), /Te faltan/);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
test("horas de menos: reconoce «Hs Normales»", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    app.ev('$("modo").value = "gen"; $("pvRepicky").onclick(); const n = perfilActual().items.find(x => x.n === "Horas normales"); n.n = "Hs Normales"; n.u = 7000; n.cant = 60; pintarSueldo()');
    assert.match(caja(app), /Te faltan/);
  } finally { app.cerrar(); }
});

test("horas de menos: también en «Por hora», con 30 hs avisa y con la quincena completa no", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-12-27T10:00:00"));
  try {
    app.ev('$("modo").value = "hora"; $("quin").value = "2"; $("per").value = "2026-12"; $("vh").value = "7000"; $("hsN").value = "30"; $("hsF").value = "9"; pintarSueldo()');
    assert.ok(!oculto(app));
    assert.match(caja(app), /Te faltan 69 hs/); assert.match(caja(app), /Hablá con Recursos Humanos/);
    app.ev('$("hsN").value = "99"; pintarSueldo()');
    assert.equal(caja(app), "");
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});

test("adicional nocturno: «Por hora» da lo mismo que el perfil Repicky", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-12-27T10:00:00"));
  try {
    app.ev('$("quin").value = "2"; $("per").value = "2026-12"; $("modo").value = "gen"; $("pvRepicky").onclick()');
    app.ev('const I = perfilActual().items, h = I.find(x => x.n === "Horas normales"); h.u = 7000; h.cant = 80; I.find(x => x.n === "Hs Adic Noc").cant = 16');
    const neto = app.ev("calcSueldo().neto");
    app.ev('sincHoraDeItems(); $("modo").value = "hora"');
    assert.equal(app.ev('$("hsNoc").value'), "16");
    assert.equal(app.ev("calcSueldo().neto"), neto);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});

test("cartel de RRHH en «Por hora»: muestra la plata que falta y las causas según el caso", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-12-27T10:00:00"));
  try {
    app.ev('$("modo").value = "hora"; $("quin").value = "2"; $("per").value = "2026-12"; $("vh").value = "7000"; $("hsN").value = "30"; pintarSueldo()');
    assert.match(caja(app), /brutos menos/); assert.match(caja(app), /todavía no cerró/);
    app.ev('$("per").value = "2026-11"; pintarSueldo()');
    assert.doesNotMatch(caja(app), /todavía no cerró/);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
