/* ÚNICO lugar donde cambiás la versión de Mi Recibo.
   Para publicar algo nuevo: cambiá APP_VERSION (por ejemplo "2.3.1") y escribí en APP_NOVEDADES una línea de qué cambió.
   Subí este archivo junto con index.html y sw.js. Lo leen la página y el service worker, y el aviso de actualización muestra las novedades. */
self.APP_VERSION = "2.7.1";
self.APP_NOVEDADES = "Vacaciones: el promedio de horas extra y nocturnas sale solo del Historial.";
/* Lista de novedades, de la más nueva a la más vieja: [versión, qué cambió]. Al publicar algo nuevo, agregá arriba una línea con la nueva versión. */
self.APP_HISTORIAL = [
  ["2.7.1", "Vacaciones: el promedio de horas extra y nocturnas sale solo del Historial."],
  ["2.7.0", "Nueva pestaña Vacaciones: cuántos días te tocan y cuánta plata es, según la ley."],
  ["2.6.5", "Recorrido para quien entra por primera vez. «Por hora» suma el nocturno y avisa las horas que te faltan."],
  ["2.6.4", "El aviso de Recursos Humanos se ve más claro, con las posibles causas en lista."],
  ["2.6.3", "Arreglo: para borrar un cobro del Historial ahora tocás el botón dos veces."],
  ["2.6.2", "Arreglo: el resumen del año ya no queda con datos viejos cuando borrás todos los cobros."],
  ["2.6.1", "Historial: al editar un cobro cambiás las horas, el valor y los adicionales, y se recalcula solo."],
  ["2.6.0", "Historial: podés editar o borrar cobros, ver el resumen del año y por qué cambió cualquier cobro que elijas."],
  ["2.5.0", "Nuevo botón de Ayuda y aviso de Recursos Humanos más directo, con las posibles causas."],
  ["2.4.9", "Arreglo: ahora sí se puede cambiar la jornada semanal a 48 hs."],
  ["2.4.8", "Arreglo: «Actualizar feriados desde internet» ahora usa otra fuente (ArgentinaDatos)."],
  ["2.4.7", "Arreglo: el aviso de horas de menos ahora funciona aunque el concepto se llame «Hs Normales»."],
  ["2.4.6", "El aviso de horas de menos es solo para el perfil Repicky, y cada perfil guarda su jornada fija de 45 o 48 hs."],
  ["2.4.5", "Nuevo aviso de horas de menos: elegís tu jornada (45 hs, 48 hs o rotando) y, si las horas normales de la quincena quedan un día o más por debajo, te avisa."],
  ["2.4.4", "La app elige sola la quincena y el mes según la fecha: del 1 al 15 la 1ª, del 16 a fin de mes la 2ª. La podés cambiar a mano cuando quieras."],
  ["2.4.3", "El aviso de «Hablá con Recursos Humanos» ahora también sale en la pantalla principal, debajo del recibo, cuando el total remunerativo queda por debajo del básico o falta algo que venías cobrando."],
  ["2.4.2", "Nuevo aviso de «Hablá con Recursos Humanos». Aparece cuando el total remunerativo de un recibo queda por debajo del básico que te corresponde, cuando falta un concepto que venías cobrando (por ejemplo un premio) o cuando el neto es mucho más bajo que lo habitual. Lo ves al cargar un recibo y en el historial. Las horas extras y los premios no cuentan para comparar con el básico."],
  ["2.4.1", "Limpieza interna: se sacaron del proyecto archivos que quedaron de otra app y que Mi Recibo no usaba. No cambia nada de lo que ves ni de tus datos."],
  ["2.4.0", "Ahora podés elegir a qué hora te llegan los avisos de cierre, cobro y feriados. Además, los avisos pueden llegar al celu o a la compu aunque la app esté cerrada, a esa hora. Se activa en «Cuándo cobrás», en «Avisos con la app cerrada»; "],
  ["2.3.9", "Mi Recibo y Second Brain ahora se pueden instalar y usar a la vez desde el mismo sitio sin pisarse: cada una tiene su propia identidad, su copia sin conexión y sus datos. Si ya la tenías instalada, desinstalala y volvé a instalarla una vez para que quede separada de la otra."],
  ["2.3.8", "El aviso de feriado ahora dice cuánto sumás de neto si trabajás ese día. El recordatorio de copia de seguridad salta a los 15 días y solo si hay datos nuevos sin guardar. Se sumaron pruebas automáticas del cálculo y de los avisos."],
  ["2.3.7", "La pantalla de carga ya no espera al evento «load» y la app abre con la copia guardada si internet tarda más de 1,5 segundos. Abajo de todo se ve cuánto tardó la última apertura."],
  ["2.3.6", "Arranque más firme en el celu: si la señal es mala y la app tarda más de 4 segundos en conseguir lo último, abre con la copia guardada, y si algo se traba te avisa en la pantalla de carga."],
  ["2.3.5", "Los avisos de feriado ahora llegan 7, 3 y 1 día antes, con el recordatorio de que ese día se cobra al 100%."],
  ["2.3.4", "Aviso de feriados: en «Cuándo cobrás» sale un mensaje para aprovechar el próximo feriado (se cobra al 100%), y el celu te avisa el día antes y el mismo día."],
  ["2.3.3", "Ahora «Cuándo cobrás» muestra los próximos feriados con los días que faltan (los de la app, los de internet y los que cargaste vos)."],
  ["2.3.2", "Perfil Repicky corregido con los recibos de octubre: el adicional de título va solo en la 2da quincena y se sumaron las dos sumas no remunerativas de octubre 2026, también solo en la 2da. Los perfiles Repicky que ya tenías se arreglan solos."],
  ["2.3.1", "Ahora, después de actualizar, se muestra un cartel con las novedades de la versión (una sola vez)."],
  ["2.3.0", "Aviso de actualización con el botón «Actualizar», y antes de cada actualización se guarda una copia de tus datos por si algo sale mal."],
  ["2.2.0", "Perfil Repicky (convenio UOM) listo para usar: Hs feriado, Hs al 100% y Hs Adic Noc, con presentismo, premio y antigüedad armados como en el recibo."],
  ["2.1.0", "Paritarias: cargás un aumento y se aplica a los conceptos de tu perfil, con proyección de lo que vas a cobrar los próximos meses."],
  ["2.0.0", "La app pasa a llamarse Mi Recibo. Ahora podés tener un perfil por cada empresa o convenio, con sus propios conceptos y descuentos, y cambiar de uno a otro cuando quieras."],
  ["1.8.0", "Avisos de cierre de quincena y de día de cobro, para acordarte de cargar tus horas."],
  ["1.7.0", "Subís una foto o un PDF del recibo y la app carga los datos sola, tomando solo la parte del empleado."],
  ["1.6.0", "Copia de tus datos en Google Drive y OneDrive, y también en un archivo, para no perder nada si cambiás de celu."],
  ["1.5.0", "Se puede instalar como app en la PC, la notebook y Android, y funciona sin conexión."],
  ["1.4.0", "Gráfica de líneas para ver si cobrás más o menos que la quincena anterior."],
  ["1.3.0", "Historial: queda guardado lo que cobraste cada mes."],
  ["1.2.0", "Aguinaldo (SAC): se calcula con el mejor sueldo del semestre."],
  ["1.1.0", "Quincena y mes completo, con los descuentos que van solo en una quincena, como el seguro de vida."],
  ["1.0.0", "Primera versión: ponés el valor de la hora y tus horas y te dice cuánto te queda en mano, con los descuentos de ley."]
];
