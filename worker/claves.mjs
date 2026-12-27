// Opcional. El servidor crea su propia clave de avisos la primera vez que se usa, así que normalmente no hace falta correr esto.
// Si preferís poner la tuya: node worker/claves.mjs → pegá el resultado en un secreto llamado VAPID_JWK. No lo subas al repositorio.
const k = await crypto.subtle.generateKey({name: "ECDSA", namedCurve: "P-256"}, true, ["sign"]);
console.log(JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey)));
