# calculadora-sueldo

## Pruebas

Las pruebas comprueban el cálculo contra los recibos reales de octubre 2026, los avisos (cierre, cobro y feriados), el service worker, el arranque y que la versión y las novedades estén parejas.

```
npm install --no-save jsdom
npm test
```

También corren solas en GitHub cada vez que subís cambios (pestaña Actions). Si alguna falla, no subas esa versión.
Para sumar un recibo nuevo como prueba, agregá sus montos en `tests/recibos-repicky.test.js`.

## Cloudflare y avisos con la app cerrada
La app se puede publicar como Worker de Cloudflare (`wrangler.jsonc`, `worker/`). El Worker entrega la app y, además, manda los avisos con la app cerrada (Web Push, sin librerías): cada 5 minutos revisa en KV (`AVISOS`) a quién le toca un aviso y si ya pasó la hora elegida. La clave de los avisos (VAPID) la crea el Worker la primera vez y la guarda en KV; el único secreto que hay que poner es `CLAVE`. La hora se elige en «Cuándo cobrás» (`mr_push` en cada dispositivo); también la respeta el service worker cuando la app no usa el servidor. `worker/avisos.mjs` es una copia de `avisosPendientes` de `sw.js` y `tests/push.test.js` controla que den lo mismo. Pasos para publicarla: `INSTRUCCIONES-CLOUDFLARE.md`.

## Aviso de Recursos Humanos
`alertasConRRHH` (también se muestra en la pantalla principal, debajo del recibo) suma a las alertas del historial y del recibo cargado el mensaje «Hablá con Recursos Humanos» cuando el total remunerativo queda por debajo del básico (`basicoMonto`: lo que corresponde de básico en ese recibo, sin extras ni premios; en «Mi recibo» es el primer concepto remunerativo del perfil), cuando falta un concepto que venías cobrando o cuando el neto es mucho más bajo que lo habitual. El básico se guarda con cada cobro (`det.bm`); los cobros guardados antes de la 2.4.2 solo avisan por lo que falta o por el neto. Pruebas en `tests/rrhh.test.js`.
