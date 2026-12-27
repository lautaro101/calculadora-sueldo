// Avisos con la app cerrada: el servidor de Cloudflare (worker/) y la parte del service worker y de la página que lo usan.
process.env.TZ = "UTC";
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm");
const {abrirSW, abrirApp, leer, SIN_JSDOM} = require("./helpers");

const kv = datos => ({list: async () => ({keys: Object.keys(datos).filter(k => k.startsWith("d:")).map(name => ({name}))}), get: async n => datos[n] === undefined ? null : datos[n], put: async (n, v) => { datos[n] = JSON.parse(v); }, delete: async n => { delete datos[n]; }});
async function subValida(endpoint) {
  const par = await crypto.subtle.generateKey({name: "ECDH", namedCurve: "P-256"}, true, ["deriveBits"]), {b64} = await import("../worker/push.mjs");
  return {endpoint, keys: {p256dh: b64(await crypto.subtle.exportKey("raw", par.publicKey)), auth: b64(crypto.getRandomValues(new Uint8Array(16)))}};
}
// Hora de Argentina (UTC-3): getTimezoneOffset() = 180. «Ahora» se fija en UTC; la hora local del dispositivo es 3 horas menos.
async function conReloj(utc, f) { const real = Date.now; Date.now = () => new Date(utc).getTime(); try { return await f(); } finally { Date.now = real; } }

test("push: el mensaje cifrado se puede descifrar como lo haría el navegador", async () => {
  const {cifrar, b64} = await import("../worker/push.mjs"), S = crypto.subtle, P = {name: "ECDH", namedCurve: "P-256"}, te = new TextEncoder();
  const ua = await S.generateKey(P, true, ["deriveBits"]), pub = Buffer.from(await S.exportKey("raw", ua.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
  const m = Buffer.from(await cifrar({keys: {p256dh: b64(pub), auth: b64(auth)}}, "hola")), sal = m.subarray(0, 16), as = m.subarray(21, 86);
  const sec = await S.deriveBits({name: "ECDH", public: await S.importKey("raw", as, P, false, [])}, ua.privateKey, 256);
  const hk = async (salt, ikm, info, n) => S.deriveBits({name: "HKDF", hash: "SHA-256", salt, info}, await S.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8);
  const ikm = await hk(auth, sec, Buffer.concat([Buffer.from("WebPush: info\0"), pub, as]), 32);
  const k = await S.importKey("raw", await hk(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["decrypt"]);
  const claro = Buffer.from(await S.decrypt({name: "AES-GCM", iv: await hk(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12)}, k, m.subarray(86)));
  assert.equal(claro.subarray(0, -1).toString(), "hola");
});

test("push: el servidor elige exactamente los mismos avisos que el service worker", async () => {
  const w = await import("../worker/avisos.mjs"), sw = abrirSW(), ahora = new Date("2026-11-19T09:00:00Z");
  const ev = [{f: "2026-11-20", t: "cobrás la 1ª quincena", c: "x"}, {f: "2026-11-22", t: "es feriado", av: [7, 3, 1], c: "y"}, {f: "2026-11-19", t: "cierra la 1ª quincena"}, {f: "2026-11-30", t: "lejos"}];
  for (const ya of [[], ["2026-11-19|cierra la 1ª quincena|hoy"]]) assert.deepEqual(w.avisosPendientes(ev, ahora, ya), JSON.parse(JSON.stringify(sw.avisosPendientes(ev, ahora, ya))));
});

test("servidor: rechaza pedidos sin la clave o con otra", async () => {
  const w = (await import("../worker/index.mjs")).default;
  assert.equal((await w.fetch(new Request("https://x.dev/api/clave"), {CLAVE: "secreta"})).status, 401);
  assert.equal((await w.fetch(new Request("https://x.dev/api/clave", {headers: {authorization: "Bearer otra"}}), {CLAVE: "secreta"})).status, 401);
  assert.equal((await w.fetch(new Request("https://x.dev/api/clave", {headers: {authorization: "Bearer undefined"}}), {})).status, 401, "sin CLAVE configurada no entra nadie");
});

test("servidor: crea su propia clave de avisos la primera vez y después usa siempre la misma", async () => {
  const w = (await import("../worker/index.mjs")).default, datos = {}, env = {CLAVE: "secreta", AVISOS: kv(datos)};
  const pedir = () => w.fetch(new Request("https://x.dev/api/clave", {headers: {authorization: "Bearer secreta"}}), env).then(r => r.json());
  const a = await pedir(), b = await pedir();
  assert.match(a.publica, /^[\w-]{87}$/); assert.equal(a.publica, b.publica); assert.ok(datos.vapid && datos.vapid.d);
});

test("servidor: si el secreto VAPID_JWK está mal escrito, avisa en vez de caerse", async () => {
  const w = (await import("../worker/index.mjs")).default;
  const r = await w.fetch(new Request("https://x.dev/api/clave", {headers: {authorization: "Bearer secreta"}}), {CLAVE: "secreta", VAPID_JWK: "no es json", AVISOS: kv({})});
  assert.equal(r.status, 500); assert.match((await r.json()).error, /VAPID_JWK/);
});

test("servidor: guarda el dispositivo con su hora y junta los avisos ya mostrados", async () => {
  const w = (await import("../worker/index.mjs")).default, datos = {}, env = {CLAVE: "s", AVISOS: kv(datos)}, sub = await subValida("https://push.example/uno");
  const guardar = d => w.fetch(new Request("https://x.dev/api/push", {method: "POST", headers: {authorization: "Bearer s"}, body: JSON.stringify(d)}), env);
  assert.equal((await guardar({sub, eventos: [{f: "2026-11-20", t: "A"}], min: 600, offset: 180, ya: ["uno"]})).status, 200);
  assert.equal((await guardar({sub, eventos: [], min: 99999, offset: 180, ya: ["dos"]})).status, 200);
  const d = Object.values(datos).find(x => x.sub);
  assert.deepEqual(d.ya, ["uno", "dos"]); assert.equal(d.min, 1439, "la hora se acota a un día");
  assert.equal((await guardar({sub: {endpoint: "http://sin-https"}})).status, 400);
});

test("servidor: manda el aviso recién cuando pasó la hora elegida, y una sola vez", async () => {
  const w = (await import("../worker/index.mjs")).default, enviados = [], fetchOrig = globalThis.fetch;
  globalThis.fetch = async url => { enviados.push(url); return {ok: true, status: 201}; };
  const datos = {"d:a": {sub: await subValida("https://a.example/push"), eventos: [{f: "2026-11-20", t: "cobrás la 1ª quincena"}], min: 600, offset: 180, ya: []}};
  const env = {CLAVE: "s", AVISOS: kv(datos)};
  try {
    await conReloj("2026-11-20T12:55:00Z", () => w.scheduled({}, env));   // 09:55 en Argentina: todavía no son las 10:00
    assert.equal(enviados.length, 0);
    await conReloj("2026-11-20T13:00:00Z", () => w.scheduled({}, env));   // 10:00
    assert.equal(enviados.length, 1);
    await conReloj("2026-11-20T13:05:00Z", () => w.scheduled({}, env));
    await conReloj("2026-11-20T20:00:00Z", () => w.scheduled({}, env));
    assert.equal(enviados.length, 1, "no repite el mismo aviso");
    assert.deepEqual(datos["d:a"].ya, ["2026-11-20|cobrás la 1ª quincena|hoy"]);
  } finally { globalThis.fetch = fetchOrig; }
});

test("servidor: usa el día del dispositivo, no el de UTC (de noche en Argentina ya es otro día en UTC)", async () => {
  const w = (await import("../worker/index.mjs")).default, enviados = [], fetchOrig = globalThis.fetch;
  globalThis.fetch = async url => { enviados.push(url); return {ok: true, status: 201}; };
  const datos = {"d:a": {sub: await subValida("https://a.example/push"), eventos: [{f: "2026-11-20", t: "A"}], min: 0, offset: 180, ya: []}};
  try {
    await conReloj("2026-11-21T01:00:00Z", () => w.scheduled({}, {AVISOS: kv(datos)}));   // 22:00 del 20 en Argentina: «hoy: A»
    assert.equal(enviados.length, 1); assert.deepEqual(datos["d:a"].ya, ["2026-11-20|A|hoy"]);
  } finally { globalThis.fetch = fetchOrig; }
});

test("servidor: si un dispositivo falla los demás igual reciben su aviso, y si el aviso no se pudo mandar se reintenta", async () => {
  const w = (await import("../worker/index.mjs")).default, enviados = [], fetchOrig = globalThis.fetch, log = console.error;
  globalThis.fetch = async url => { enviados.push(url); return String(url).includes("caido") ? {ok: false, status: 503} : {ok: true, status: 201}; };
  const ev = [{f: "2026-11-20", t: "A"}];
  const datos = {
    "d:roto": {sub: {endpoint: "https://roto.example/push", keys: {p256dh: "!!", auth: "!!"}}, eventos: ev, min: 0, offset: 0, ya: []},
    "d:caido": {sub: await subValida("https://caido.example/push"), eventos: ev, min: 0, offset: 0, ya: []},
    "d:ok": {sub: await subValida("https://ok.example/push"), eventos: ev, min: 0, offset: 0, ya: []}};
  console.error = () => {};
  try { await conReloj("2026-11-20T09:00:00Z", () => w.scheduled({}, {AVISOS: kv(datos)})); } finally { console.error = log; globalThis.fetch = fetchOrig; }
  assert.ok(enviados.includes("https://ok.example/push"));
  assert.equal(datos["d:ok"].ya.length, 1); assert.equal(datos["d:caido"].ya.length, 0, "si el servicio de avisos falló, queda para el próximo intento");
});

test("servidor: si el celu ya no acepta avisos (404 o 410) se borra el dispositivo", async () => {
  const w = (await import("../worker/index.mjs")).default, fetchOrig = globalThis.fetch;
  globalThis.fetch = async () => ({ok: false, status: 410});
  const datos = {"d:a": {sub: await subValida("https://a.example/push"), eventos: [{f: "2026-11-20", t: "A"}], min: 0, offset: 0, ya: []}};
  try { await conReloj("2026-11-20T09:00:00Z", () => w.scheduled({}, {AVISOS: kv(datos)})); } finally { globalThis.fetch = fetchOrig; }
  assert.equal(datos["d:a"], undefined);
});

// ---------- service worker ----------
function swCompleto(ahora) {
  const manej = {}, mem = {}, mostradas = [], Real = Date;
  const cache = {put: async (k, r) => { mem[k] = await r.json(); }, match: async k => mem[k] === undefined ? undefined : {json: async () => mem[k]}};
  const ctx = {self: {addEventListener: (t, f) => { manej[t] = f; }, clients: {claim: async () => {}, matchAll: async () => []}, skipWaiting() {},
      Notification: {permission: "granted"}, registration: {showNotification: async (t, o) => { mostradas.push({t, o}); }}},
    importScripts() {}, location: {origin: "https://prueba.test"}, URL, Promise, console, setTimeout, clearTimeout, Request: class {}, Response: class { constructor(c) { this.c = c; } async json() { return JSON.parse(this.c); } },
    fetch: () => Promise.reject(new Error("no")), caches: {open: async () => cache, keys: async () => [], delete: async () => true, match: async () => undefined},
    Date: class extends Real { constructor(...a) { super(...(a.length ? a : [ahora])); } static now() { return new Real(ahora).getTime(); } }};
  ctx.self.location = ctx.location; ctx.Notification = ctx.self.Notification; vm.createContext(ctx); vm.runInContext(leer("sw.js"), ctx);
  return {manej, mem, mostradas};
}
const EV = [{f: "2026-11-20", t: "cobrás la 1ª quincena", c: "x"}];

test("service worker: no muestra avisos antes de la hora elegida, y los muestra después", async () => {
  const antes = swCompleto("2026-11-19T08:00:00"); let p;
  antes.manej.message({data: {tipo: "avisos", eventos: EV, min: 600}, ports: [], waitUntil: x => { p = x; }}); await p;
  assert.equal(antes.mostradas.length, 0, "a las 8:00 todavía no es la hora de las 10:00");
  const despues = swCompleto("2026-11-19T10:30:00");
  despues.manej.message({data: {tipo: "avisos", eventos: EV, min: 600}, ports: [], waitUntil: x => { p = x; }}); await p;
  assert.equal(despues.mostradas.length, 1); assert.equal(despues.mostradas[0].t, "Mañana: cobrás la 1ª quincena");
});

test("service worker: le contesta a la página cuáles avisos ya mostró", async () => {
  const sw = swCompleto("2026-11-19T10:30:00"); let p, resp;
  sw.manej.message({data: {tipo: "avisos", eventos: EV, min: 0}, ports: [{postMessage: m => { resp = m; }}], waitUntil: x => { p = x; }}); await p;
  assert.deepEqual(JSON.parse(JSON.stringify(resp)), {ya: ["2026-11-20|cobrás la 1ª quincena|man"]});
});

test("service worker: un aviso del servidor se muestra y queda anotado para que no se repita", async () => {
  const sw = swCompleto("2026-11-20T10:00:00"); let p;
  sw.manej.push({data: {json: () => ({titulo: "Hoy: cobrás la 1ª quincena", cuerpo: "x", key: "k1"})}, waitUntil: x => { p = x; }}); await p;
  assert.equal(sw.mostradas.length, 1); assert.equal(sw.mostradas[0].o.tag, "k1"); assert.deepEqual(JSON.parse(JSON.stringify(sw.mem["avisados.json"])), ["k1"]);
  sw.manej.push({data: {json: () => { throw new Error("roto"); }}, waitUntil: () => { throw new Error("no debería esperar nada"); }});   // un mensaje ilegible se ignora
});

test("service worker: el servidor de avisos (/api/) nunca se guarda en caché", () => {
  const {manejador} = abrirSW(); let respondio = false;
  manejador({request: {method: "GET", url: "https://prueba.test/api/clave", mode: "cors"}, respondWith: () => { respondio = true; }, waitUntil() {}});
  assert.equal(respondio, false);
});

// ---------- la página ----------
test("página: la hora de los avisos y el panel de Cloudflare están, y al servidor se le deja una lista más larga", { skip: SIN_JSDOM }, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    assert.equal(app.w.document.getElementById("avHora").value, "09:00");
    assert.ok(app.w.document.getElementById("pushBox"));
    assert.equal(app.ev("minHora()"), 540);
    assert.ok(app.ev("eventosAviso(true).length") > app.ev("eventosAviso().length"));
    assert.deepEqual(app.errores, []);
  } finally { app.cerrar(); }
});

test("página: la hora elegida se guarda en este dispositivo y se usa para los avisos", { skip: SIN_JSDOM }, () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    const i = app.w.document.getElementById("avHora"); i.value = "18:30"; i.dispatchEvent(new app.w.Event("change"));
    assert.equal(JSON.parse(app.w.localStorage.getItem("mr_push")).hora, "18:30"); assert.equal(app.ev("minHora()"), 18 * 60 + 30);
    assert.match(app.w.document.getElementById("pushTxt").textContent, /Todavía no están activados/);
  } finally { app.cerrar(); }
});

test("página: sin permiso del navegador o sin clave, activar muestra un mensaje claro y no se cae", { skip: SIN_JSDOM }, async () => {
  const app = abrirApp({}, new Date("2026-11-19T10:00:00"));
  try {
    app.w.document.getElementById("pushOn").click(); await new Promise(r => setTimeout(r, 50));
    assert.match(app.w.document.getElementById("pushTxt").textContent, /no permite avisos|Escribí la clave/);
    assert.equal(app.w.document.getElementById("pushOn").disabled, false);
  } finally { app.cerrar(); }
});
