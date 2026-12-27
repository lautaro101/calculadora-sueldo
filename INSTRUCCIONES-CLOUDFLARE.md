# Publicar Mi Recibo en Cloudflare y activar los avisos con la app cerrada

Todo se puede hacer desde el celu. Con esto la calculadora queda en una dirección tuya de Cloudflare y los avisos de cierre, cobro y feriados te llegan al celu o a la compu a la hora que elijas, sin abrir la app.

## 0. Antes de empezar: guardá tus datos
Tus recibos están guardados en el navegador de la dirección vieja (la de GitHub). La dirección nueva arranca vacía.
1. En la app vieja: abrí «Copia en archivo (Drive / OneDrive)» y tocá «Guardar / compartir». Dejá el archivo en tu Drive.
2. Cuando tengas la app nueva abierta (paso 4), en el mismo lugar tocá «Cargar archivo» y elegí ese archivo.

## 1. Subir los archivos a GitHub
Subí todo el contenido de este zip al repositorio de la calculadora, igual que hacés con las otras apps (los archivos van en la raíz, sin carpeta extra). La app vieja de GitHub Pages sigue andando mientras tanto.

## 2. Crear el Worker en Cloudflare
1. Entrá a Cloudflare, **Workers y Pages**, **Crear**, **Importar un repositorio** (Workers).
2. Elegí el repositorio de la calculadora, rama `main`.
3. En el nombre ponele **mi-recibo** (tiene que ser igual al de `wrangler.jsonc`).
4. Dejá el comando de deploy como está (`npx wrangler deploy`) y tocá **Desplegar**.

Cloudflare crea solo el almacenamiento de los avisos (se llama `AVISOS`). Si el deploy dice que falta, se crea a mano: **Almacenamiento y bases de datos**, **KV**, **Crear espacio de nombres** (ponele `mi-recibo-avisos`), y después en el Worker, **Configuración**, **Enlaces**, **Agregar**, **Espacio de nombres KV**, con el nombre de variable `AVISOS` exacto.

Para que Cloudflare tome un cambio, hacé un commit nuevo en GitHub. No uses «Retry build».

## 3. Ponerle la clave
La clave evita que otra persona use tu servidor de avisos.
1. En el Worker `mi-recibo`: **Configuración**, **Variables y secretos**, **Agregar**.
2. Tipo **Secreto**, nombre `CLAVE`, valor una clave larga que te acuerdes o guardes (por ejemplo 20 letras y números). Guardá y desplegá.

No hace falta crear ninguna otra clave: el servidor se arma la suya la primera vez.

## 4. Instalar y activar
1. En el Worker, copiá la dirección que termina en `.workers.dev` y abrila en Chrome del celu.
2. Menú ⋮, **Instalar aplicación**. Abrí la app desde el ícono nuevo y cargá tu copia (paso 0).
3. En «Cuándo cobrás» elegí la **Hora de los avisos**.
4. Tocá **Activar avisos en este celu** y aceptá el permiso.
5. Abrí **Avisos con la app cerrada (Cloudflare)**, escribí la clave del paso 3 y tocá **Activar**. Te llega un aviso de prueba.

Hacelo igual en la compu (y en cada dispositivo donde quieras avisos): cada uno se activa por separado.

## Cómo se comporta
- Cada 5 minutos el servidor revisa si te toca un aviso y si ya pasó la hora que elegiste. Puede llegar con hasta 5 minutos de demora.
- Los avisos son los de siempre: el día antes y el mismo día del cierre y del cobro, y 7, 3 y 1 día antes de cada feriado.
- Si cambiás la hora, se actualiza sola en el servidor.
- Cada vez que abrís la app se le deja al servidor la lista de próximas fechas (alcanza para casi un año sin abrirla).
- En Cloudflare se guardan las fechas y los textos de los avisos, incluido lo que sumás de neto en un feriado. No se guardan tus recibos.
- iPhone: la app tiene que estar agregada a la pantalla de inicio. Compu: el navegador (o la app instalada) tiene que estar abierto en segundo plano.
- Para sacar los avisos de un dispositivo: **Desactivar** en el mismo panel.
- Si cambiás el secreto `CLAVE`, escribí la nueva en cada dispositivo y tocá «Guardar y probar».
