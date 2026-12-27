// Aviso «Hablá con Recursos Humanos»: cuando el recibo queda por debajo del básico o le falta algo que venías cobrando.
const test = require("node:test"), assert = require("node:assert/strict");
const {abrirApp, SIN_JSDOM} = require("./helpers");
const opt = {skip: SIN_JSDOM};
const det = (rem, tr, bm, neto) => ({rem: Object.fromEntries(Object.entries(rem).map(([k, v]) => [k, [v, null]])), nr: 0, td: tr * .17, tr, neto: neto || tr * .83, bm});
const RRHH = /Hablá con Recursos Humanos/;
const previos = () => [det({"Horas normales": 500000, "Presentismo": 50000}, 550000, 500000), det({"Horas normales": 500000, "Presentismo": 50000}, 550000, 500000), det({"Horas normales": 500000, "Presentismo": 50000}, 550000, 500000)];

function alertas(app, d, prev) { return JSON.parse(app.ev("JSON.stringify(alertasConRRHH(" + JSON.stringify(d) + "," + JSON.stringify(prev) + "))")); }

test("rrhh: total remunerativo por debajo del básico avisa y explica por qué", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    const r = alertas(app, det({"Horas normales": 400000}, 400000, 500000), []);
    assert.ok(r.some(t => /por debajo del básico/.test(t)), "dice que quedó por debajo del básico");
    assert.ok(r.some(t => RRHH.test(t)) && /mal liquidado/.test(r[r.length - 1]));
  } finally { app.cerrar(); }
});

test("rrhh: si falta un premio que venías cobrando, avisa", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    const r = alertas(app, det({"Horas normales": 500000}, 500000, 500000), previos());
    assert.ok(r.some(t => /^Falta “Presentismo”/.test(t))); assert.ok(r.some(t => RRHH.test(t)));
  } finally { app.cerrar(); }
});

test("rrhh: las horas extras y los premios no hacen saltar el aviso del básico", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    assert.equal(alertas(app, det({"Horas normales": 500000, "Horas extra 50%": 90000}, 590000, 500000), []), null);
    const ok = alertas(app, det({"Horas normales": 500000, "Presentismo": 50000}, 550000, 500000), previos());
    assert.deepEqual(ok, [], "nada raro: lista vacía, sin aviso");
  } finally { app.cerrar(); }
});

test("rrhh: con pocos cobros anteriores y sin faltar al básico no inventa avisos", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try { assert.equal(alertas(app, det({"Horas normales": 500000}, 500000, 500000), [det({"Horas normales": 500000}, 500000, 500000)]), null); } finally { app.cerrar(); }
});

test("cálculo: el básico del recibo se calcula sin extras, y las faltas lo dejan por encima del total", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    app.ev('$("modo").value = "mes"; $("quin").value = "2"; $("faltas").value = "0"');
    const sin = JSON.parse(app.ev("JSON.stringify((c => ({b: c.basicoMonto, t: c.totalRem}))(calcSueldo()))"));
    assert.equal(sin.b, 425000); assert.ok(sin.t >= sin.b);
    app.ev('$("faltas").value = "3"');
    const con = JSON.parse(app.ev("JSON.stringify((c => ({b: c.basicoMonto, t: c.totalRem}))(calcSueldo()))"));
    assert.equal(con.b, 425000); assert.ok(con.t < con.b, "descontar días deja el total por debajo del básico");
  } finally { app.cerrar(); }
});

test("pantalla principal: el aviso sale debajo del recibo cuando las faltas dejan el total por debajo del básico, y se va si no", opt, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    app.ev('$("modo").value = "mes"; $("quin").value = "2"; $("faltas").value = "3"; pintarSueldo()');
    const caja = app.w.document.getElementById("rrhhAv");
    assert.match(caja.textContent, /por debajo del básico/); assert.match(caja.textContent, /Hablá con Recursos Humanos/);
    app.ev('$("faltas").value = "0"; pintarSueldo()');
    assert.equal(caja.textContent, "");
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});
