const test = require("node:test"), assert = require("node:assert/strict");
const {abrirApp, SIN_JSDOM} = require("./helpers");
test("historial: resumen del año, editar y borrar", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    const txt = id => app.w.document.getElementById(id).textContent;
    app.ev('S.hist = {"2026-10": {m: "", a: "1000", b: "2000", n1: 800, n2: 1600}}; HV.tipo = "q"; HV.met = "neto"; HV.sel = ""; pintarHist()');
    assert.match(txt("hAnio"), /Resumen 2026/); assert.match(txt("hAnio"), /2\.400/);
    app.ev('$("hDet").querySelector("[data-acc=editar]").click(); $("hEdNeto").value = "1700"; $("hDet").querySelector("[data-acc=ok]").click()');
    assert.equal(app.ev('S.hist["2026-10"].n2'), 1700);
    app.ev('$("hDet").querySelector("[data-acc=borrar]").click(); $("hDet").querySelector("[data-acc=borrar]").click()');
    assert.equal(app.ev('S.hist["2026-10"].b'), ""); assert.equal(app.ev('S.hist["2026-10"].n1'), 800);
    assert.ok(app.ev('S.hist["2026-10"].t > 0'));
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
test("historial: editar horas recalcula sin tocar el perfil", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    app.ev('$("modo").value = "gen"; $("quin").value = "2"; $("per").value = "2026-10"; $("pvRepicky").onclick(); const n = perfilActual().items.find(x => x.n === "Horas normales"); n.u = 7000; n.cant = 90; todo(); $("guardar").click()');
    const antes = app.ev('S.hist["2026-10"].n2');
    app.ev('HV.tipo = "q"; HV.met = "neto"; HV.sel = ""; pintarHist(); $("hDet").querySelector("[data-acc=editar]").click()');
    app.ev('const id = String(perfilActual().items.find(x => x.n === "Horas normales").id); $("hEdit").querySelector(`[data-ed="${id}"][data-k="cant"]`).value = "99"; $("hDet").querySelector("[data-acc=ok]").click()');
    assert.ok(app.ev('S.hist["2026-10"].n2') > antes);
    assert.equal(app.ev('S.hist["2026-10"].det[2].rem["Horas normales"][1]'), 99);
    assert.equal(app.ev('perfilActual().items.find(x => x.n === "Horas normales").cant'), 90);
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
test("historial: sin cambios no altera montos, y al borrar todo no queda el resumen", {skip: SIN_JSDOM}, () => {
  const app = abrirApp({}, new Date("2026-10-20T10:00:00"));
  try {
    app.ev('$("modo").value = "gen"; $("quin").value = "2"; $("per").value = "2026-10"; $("pvRepicky").onclick(); const n = perfilActual().items.find(x => x.n === "Horas normales"); n.u = 6942.35; n.cant = 96; todo(); $("guardar").click()');
    const antes = app.ev('JSON.stringify(S.hist["2026-10"].det[2])');
    app.ev('HV.tipo = "q"; HV.met = "neto"; HV.sel = ""; pintarHist(); $("hDet").querySelector("[data-acc=editar]").click(); $("hDet").querySelector("[data-acc=ok]").click()');
    assert.equal(app.ev('JSON.stringify(S.hist["2026-10"].det[2])'), antes);
    app.ev('$("hDet").querySelector("[data-acc=borrar]").click(); $("hDet").querySelector("[data-acc=borrar]").click()');
    assert.equal(app.w.document.getElementById("hAnio").textContent, "");
  } finally { app.cerrar(); }
});
