# Guikidd web

Proyecto de título: plataforma psicoeducativa para familias en Chile (tutores de niños de 6 a 12 años).
Pantallas del prototipo en Figma: Inicio, Biblioteca psicoeducativa, Directorio de actividades offline,
Detalle de actividad, Guardado, Mis descargas, Perfil, Control parental (ingreso con PIN), Panel parental.

Figma: https://www.figma.com/design/WKrimTdV35EG0G7pAH31Cn/guikidd-web

## Estado actual
Las 12 páginas del prototipo (más la redirección `detalle-actividad.html`) están hechas, en HTML, CSS y JS puros (sin frameworks), y todas comparten `styles.css`:

| Página | Archivo | Interacción |
|---|---|---|
| Ingreso simulado | `ingreso.html` | Personajes con ojos animados que siguen el cursor, nombre del tutor, contador de hijos o hijas (1 a 5) con nombre y edad, contraseña con mostrar u ocultar (no se guarda) |
| Inicio | `index.html` | Saludo con el nombre, selector de hijo o hija para las actividades recomendadas por edad, guardar |
| Biblioteca psicoeducativa | `biblioteca.html` | Filtro por categoría (en celular, en una hoja inferior), guardar |
| Directorio de actividades | `actividades.html` | Filtros por edad, lugar, duración y enfoque (en celular, en una hoja inferior); estado vacío |
| Actividad (plantilla) | `actividad.html?id=…` | Guía desde `datos.js`: favoritos, descarga, «Añadir a la app», materiales con alternativa casera, beneficios, checklist de pasos con avance, registro «¿Cómo les fue?» (opcional), recompensa con XP y código, «Actividad no encontrada» |
| Artículo (plantilla) | `articulo.html?id=…` | Contenido desde `datos.js`, guardar, «Sigue leyendo», «Artículo no encontrado» |
| Guardado | `guardado.html` | Pestañas, orden, quitar con «Deshacer» |
| Mis descargas | `descargas.html` | Filtros, selección múltiple, menú ⋮, modal «¡Descarga lista!» |
| Perfil | `perfil.html` | Editar el nombre y agregar, editar o quitar hijos o hijas; interruptores, 2FA, cerrar sesión, eliminar cuenta con PIN |
| Control parental | `control-parental.html` | PIN de 4 dígitos, intentos y bloqueo de 30 s |
| Búsqueda | `buscar.html?q=…` | «N resultados para ‘…’», tarjetas separadas en Artículos y Actividades (carrusel en celular); sin resultados, búsquedas sugeridas y botón al recomendador |
| Panel parental | `panel-parental.html` | Métricas y guardados recientes desde el estado, actividades realizadas con código y XP, misiones en la app, historial, exportar CSV |

- El ingreso es simulado: el perfil se guarda en `localStorage` (`guikidd-perfil`) y no hay cuentas reales. La contraseña solo se valida (mínimo 6 caracteres) y nunca se guarda. Sin perfil, todas las páginas redirigen a `ingreso.html`. «Cerrar sesión» borra todas las claves `guikidd-…` y vuelve al ingreso.
- El PIN de prueba es `1234`. El acceso al panel se guarda en `sessionStorage` (`guikidd-panel`) y dura mientras la pestaña siga abierta.
- Guardados, descargas y actividades completadas se comparten entre páginas y pestañas mediante `localStorage` (ver «Datos y estado»). Al empezar no hay nada guardado.
- Son de ejemplo: el historial del panel, las preferencias y la seguridad del perfil, y las descargas de PDF (simuladas).

### Pendiente
- **Backend:** validar el PIN y proteger el panel en el servidor (hoy el PIN se puede ver en el código del navegador). También hay que conectar cuentas reales, PDF reales, guardado de perfil y eliminación de cuenta; el estado de `localStorage` vive solo en ese navegador.
- **`detalle-actividad.html`** quedó solo como redirección a `actividad.html?id=act-tesoro` para enlaces antiguos. Se puede borrar cuando ya no haga falta.
- **Códigos:** se generan y validan en el navegador, así que sirven de registro, no de prueba verificable. Para canjearlos haría falta validarlos en un servidor.
- **Links a `#`:** «Cambiar PIN», «Ver historial», política de privacidad y footer.
- **Búsqueda:** compara por texto (substring), sin sinónimos ni tolerancia a errores de tipeo.
- **Pantallas sin diseño en Figma:** ingreso con verificación en dos pasos y recuperación de PIN.
- **Limpieza:** `index.html` todavía tiene dos hex sueltos en SVG (`#55544d` y `#2a66a8`); hay que cambiarlos por `currentColor`.
- **Revisión visual:** perfil, control parental y panel parental se verificaron solo con mediciones, sin capturas.

## Datos y estado
- **`datos.js`** es la única fuente de contenido: actividades, artículos y etiquetas (categorías, enfoques, lugares, accesos). Cada actividad y artículo tiene un `id` único (`act-…`, `art-…`). No cambies un `id` existente, porque se perderían los guardados de quienes ya lo tienen.
- **Artículos nuevos solo en `datos.js`:** se agregan al arreglo `articulos` con `id`, `titulo`, `descripcion`, `categoria`, `lectura`, `validadoPor`, `color`, `autor` (clave de `autores`) y `contenido`. El `contenido` es una lista de bloques: `parrafo`, `subtitulo`, `lista` (con `items`) y `cita` (con `autor` opcional). Nunca se crea un HTML por artículo: `articulo.html?id=…` es la plantilla única y muestra «Artículo no encontrado» si el `id` no existe.
- **Actividades nuevas solo en `datos.js`:** se agregan al arreglo `actividades` con `id`, `titulo`, `descripcion`, `edad` ([mín, máx]), `duracion`, `lugar`, `enfoque`, `acceso`, `color`, `xp` (opcional, 50 por defecto), `materiales` ([{ nombre, alternativa }]), `pasos` ([{ titulo, texto }]) y `beneficios` ([{ icono, titulo, texto }]). Nunca se crea un HTML por actividad: `actividad.html?id=…` es la plantilla única y muestra «Actividad no encontrada» si el `id` no existe.
- **Enlaces a contenido:** usa `Guikidd.enlace(item)`, que devuelve `articulo.html?id=…` para artículos y `actividad.html?id=…` para actividades. No escribas a mano la URL de un artículo.
- **`app.js`** maneja guardados, descargas y completadas con `localStorage` (clave `guikidd-estado`) y expone `window.Guikidd`. Úsalo siempre en vez de escribir el estado a mano: `estaGuardado`, `guardar`, `quitarGuardado`, `guardados()`, `descargar`, `quitarDescarga`, `descargas()`, `completar`, `alternarCompletada`, `completadas()`, `alCambiar(fn)` y `buscar(id)`.
- **Perfil:** léelo con `Guikidd.perfil()`, que devuelve `{ tutor, hijos: [{ nombre, edad }], actualizado }` o `null`. Cada hijo o hija tiene nombre y edad obligatorios (de 6 a 12), y hay de 1 a `Guikidd.maxHijos` (5). Los perfiles antiguos `{ nino, edad }` se convierten solos a la lista. Guárdalo con `Guikidd.guardarPerfil({ tutor, hijos })`, que nunca recibe la contraseña, y cierra la sesión con `Guikidd.cerrarSesion()`. Para mostrar nombres usa `data-perfil="tutor | hijos | inicial"` (`hijos` da «Tomás y Sofía»), que `app.js` rellena solo, igual que la inicial del botón Perfil; en JS, `Guikidd.util.nombresHijos(hijos)`. Nunca escribas nombres fijos en el HTML.
- **Hijo o hija elegido:** el selector del Inicio guarda la elección en `guikidd-hijo` con `Guikidd.elegirHijo(indice)`; léela con `Guikidd.hijoElegido()` (`{ indice, nombre, edad }` o `null`). Si cambia la lista en Perfil, la elección sigue al mismo nombre. Las recomendaciones del Inicio muestran primero las actividades cuyo rango de edad incluye la del hijo o hija y es más ajustado.
- **Ingreso:** toda su lógica (ojos de los personajes, contador, mostrar u ocultar contraseña, validación y guardado) vive en `app.js` (`prepararIngreso`); `ingreso.html` no tiene script propio. Con perfil, el ingreso redirige a `index.html`.
- **Filas de hijos o hijas:** el ingreso y Perfil usan `Guikidd.editorHijos(contenedor, { quitar, alCambiar })`, que arma las filas de nombre y edad y devuelve `agregar`, `quitar`, `ajustar`, `cargar`, `validar` y `cantidad`. Reutilízalo en vez de armar otro formulario de hijos.
- **Errores de formulario:** cada control apunta con `aria-describedby` a su `.campo__error`. Marca el error con `Guikidd.util.marcarError(control, mensaje)` (pone `aria-invalid`); se borra solo al escribir o elegir de nuevo.
- **Toda página nueva** carga `app.js`, y con eso queda protegida por el ingreso. La única excepción es `ingreso.html`.
- **Pasos de una actividad:** van en `datos.js` como `pasos: [{ titulo, texto }]`. El avance se guarda por actividad en `guikidd-estado.pasos` (índices marcados) con `Guikidd.pasosMarcados`, `alternarPaso` y `reiniciarPasos`.
- **Panel «¿Cómo les fue?»:** parte oculto (`hidden`). «Marcar actividad como realizada» solo aparece con todos los pasos marcados. Al abrir el panel, la página baja hasta él y el foco va a su título; los pasos quedan bloqueados hasta usar «Volver a los pasos». Que el panel está abierto se guarda por actividad en `guikidd-estado.registroAbierto` (`Guikidd.registroAbierto`, `abrirRegistro`, `cerrarRegistro`), y se borra al desmarcar un paso o al registrar la actividad.
- **Actividad realizada:** `Guikidd.registrarRealizada(id, registro)` crea el código, lo guarda en `guikidd-estado.codigos` como `{ codigo, actividad, xp, fecha, registro }`, marca la actividad como completada y reinicia su checklist. `registro` es `null` si se saltó «¿Cómo les fue?». Los XP salen de `xp` en `datos.js` y valen 50 si falta. El historial se lee con `Guikidd.codigos()`.
- **Formato del código:** `GK-AAAA-BBBBC`.
  - `AAAA`: las 4 primeras letras del `id` sin el prefijo `act-`, en mayúsculas, omitiendo O e I y rellenando con X si faltan. Por ejemplo, `act-tesoro` da `TESR`.
  - `BBBB`: 4 caracteres al azar (con `crypto.getRandomValues`) del alfabeto `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, que no tiene 0/O ni 1/I.
  - `C`: dígito de control. Se toman los 8 caracteres `AAAA` + `BBBB`; cada uno vale su posición en ese alfabeto (A = 0 … 9 = 31) y se multiplica por su posición en el código (1 a 8). La suma se divide por 8 y el resto elige un dígito de `23456789` (resto 0 → 2, resto 7 → 9), así que nunca es 0 ni 1.
  - `Guikidd.codigoValido(codigo)` revisa el formato y el dígito de control. La ponderación por posición detecta un carácter mal escrito y la mayoría de los intercambios entre dos caracteres.
- **Textos con nombres sin género:** «Hola de nuevo, [nombre]», «tu hijo o hija», «Recomendadas para [nombre del hijo o hija]», «Nombre de tu hijo o hija».
- **Orden de los scripts:** todas las páginas cargan `<script src="datos.js">` y luego `<script src="app.js">` al final del `<body>`, antes del script propio de la página.
- **Cards desde los datos:** las cards de actividades y artículos se generan desde `datos.js`, nunca escritas a mano en el HTML. Usa `Guikidd.plantillas.tarjetaActividad` y `tarjetaArticulo` (con los modos `directorio`, `biblioteca` y `guardado`) antes de crear otra plantilla.
- **Botones de estado declarativos:** usa `data-guardar="id"` o `data-completar="id"`, y `app.js` se encarga del clic, de `aria-pressed` y de sincronizarlos. Para que el texto cambie, agrega `data-si`, `data-no` y un hijo `[data-texto]`.
- **Botones de descarga y de la app:** genéralos siempre con `Guikidd.plantillas.botonDescarga(actividad, clases, textoInicial)` y `Guikidd.plantillas.botonApp(actividad)`. Usan `data-descargar="id"` y `data-app="id"`. No alternan: animan con `animarBoton` y quedan en su estado final («Ficha descargada» o «Añadida a la app», con `aria-disabled`). Si la actividad ya estaba guardada al abrir la página, el botón aparece directo así. Al terminar, la descarga va a Mis descargas y abre el modal «¡Descarga lista!» (uno solo para todo el sitio: `Guikidd.modalDescarga(actividad, origen)`). «Añadir a la app» guarda la actividad en las misiones enviadas a la app (`guikidd-estado.misiones`; se leen con `Guikidd.misiones()` y `Guikidd.enLaApp(id)`), que el Panel parental muestra en «Misiones en la app».
- **«Añadir a la app»** va en toda pantalla de actividad junto a «Guardar en favoritos» y «Descargar ficha PDF», con ícono de celular y fondo `--morado-oscuro`. No usa `--morado` porque con texto blanco tiene contraste 3,8:1. Las acciones de la actividad usan `.acciones--apilables`: bajo 860px ocupan todo el ancho y, si los botones no caben en una fila, `app.js` les agrega `.acciones--apiladas` y quedan uno bajo otro a ancho completo.
- **Reaccionar a cambios:** si una página muestra el estado, vuelve a pintar con `Guikidd.alCambiar`. Así se actualiza cuando cambia en la misma página y también en otra pestaña.
- **Estado vacío:** toda lista que dependa del estado (Guardado, Mis descargas, «Guardados recientes» del panel) debe mostrar un estado vacío con un mensaje y un enlace para seguir explorando cuando no haya nada.
- **Textos de datos:** se insertan con `Guikidd.util.escapar` al armar HTML.

## Sistema visual
- Base: estructura del estilo "MindMarket" (Refero), adaptada a la identidad de Guikidd.
- Tipografía: Nunito 800 para títulos, DM Sans para texto. No agregar otras familias.
- Colores: SIEMPRE desde las variables de `styles.css` (`--verde`, `--morado`, `--ambar`, `--crema`...). Nunca hex sueltos en el HTML.
- Fondo crema; cards blancas muy redondeadas (32–44px) y sin sombras.
- Botones tipo píldora con un puntito de color. Un solo acento de color por componente.
- El verde del logo (#1d9e75) es decorativo; botones y links usan `--verde-oscuro` por contraste.
- Ilustración: el motivo de las tres barras del logo (morado, verde, ámbar) y círculos suaves. Sin emojis.
- Microinteracciones: usan solo los colores de marca (`--morado`, `--verde`, `--ambar` y sus variantes), son breves (alrededor de 0,5 s) y respetan `prefers-reduced-motion`. Con movimiento reducido, el estado cambia sin animación, tanto en CSS como en JS.
  - La de guardar vive en `app.js` (`animarGuardado`) y en `styles.css` (sección «Microinteracción de guardar»). Se activa sola en todo botón con `data-guardar`, así que reutilízala en vez de crear otra.
  - La del trazo es reutilizable: `Guikidd.animarBoton(boton, { textoCargando, textoFinal, alTerminar })` en `app.js` y la sección «Microinteracción de botón con trazo» en `styles.css`. El botón fija su ancho y queda solo con el contorno; un SVG del tamaño real del botón (`rx` = alto/2) hace recorrer un trazo sobre una guía durante la acción simulada (1,5 s); el trazo se completa con un tic y el botón vuelve a su relleno con `textoFinal` y un tic. Recién entonces llama a `alTerminar`. El trazo y la guía salen del color del propio botón: su relleno o, si es transparente, su borde. Un `aria-live` anuncia `textoCargando` y `textoFinal`, ignora clics mientras anima y con movimiento reducido pasa directo al estado final. La usan «Descargar PDF» y «Añadir a la app»; úsala para todo botón con una acción que tarda.
  - La de celebración es `Guikidd.celebrar(elemento)`: rebote más un estallido grande (`.estallido--celebracion`). Se usa en la recompensa de actividad realizada.
  - Los personajes del ingreso (las tres barras del logo con ojos) miran el formulario y apartan la vista mientras se escribe la contraseña oculta; parpadean de vez en cuando. Sus pupilas siguen el cursor, o el campo enfocado con teclado o en celular, pero solo mientras miran y con la contraseña oculta: `app.js` le da a cada ojo `--dx` y `--dy`, y la regla `.mirar.seguir` los aplica. Con movimiento reducido no hay transiciones, parpadeo ni seguimiento del cursor.

## Reglas de trabajo
- Todas las páginas comparten `styles.css`; reutilizar sus clases antes de crear nuevas.
- Para ocultar algo usa el atributo `hidden`: `styles.css` tiene `[hidden] { display: none !important; }`, así que funciona aunque la clase defina su propio `display`.
- Responsive: debe funcionar a 375px de ancho, sin scroll horizontal.
- **Ventanas superpuestas nuevas:** usa `Guikidd.crearHoja({ titulo, etiquetaCerrar, adaptable, clase })`, que devuelve `{ elemento, cuerpo, pie, abrir(origen), cerrar }`. Es un `<dialog>` con `role="dialog"` y `aria-modal="true"`. Se cierra con la X, el fondo, Escape o deslizando hacia abajo; bloquea el scroll, atrapa el foco y al cerrar lo devuelve a `origen`, así que pasa siempre el botón que la abrió (Safari no enfoca los botones al hacer clic). En celular es una hoja inferior; con `adaptable: true`, en computador es un diálogo centrado. Respeta `prefers-reduced-motion`. Los modales de confirmación que ya existen (descarga lista, eliminar cuenta) son `<dialog class="modal">`.
- **Recomendador «¿Qué hacemos hoy?»:** `app.js` (`prepararRecomendador`) lo agrega a la barra de toda página con `.nav__acciones`, sin tocar el HTML. Desde 1060px es un botón píldora con texto. Entre 860 y 1059px queda solo el ícono, porque con texto la barra se parte en dos filas. Bajo 860px es un ícono de 44px junto al menú y además la primera opción del menú. La ventana usa `crearHoja` con `adaptable: true`: hace tres preguntas (para quién, dónde y cuánto tiempo) y muestra los resultados en la misma ventana. Los últimos criterios se guardan en `guikidd-recomendador`.
- **`Guikidd.recomendarActividades(criterios)`** es la única lógica de recomendación, pensada para reemplazarla después por una IA con la misma entrada y salida. Recibe `{ edad, lugar: 'casa' | 'aire-libre' | '', minutos }` y devuelve hasta 3 `{ actividad, exacta, motivo }`. Primero van las exactas (edad, lugar y sin pasarse del tiempo), después las cercanas (hasta 2 años de diferencia, otro lugar o hasta 15 min de más). Usa los campos `edad`, `lugar` y `duracion` de `datos.js`; no agregues campos duplicados.
- **Búsqueda:** `Guikidd.buscarTexto(texto)` busca en `datos.js` por título, resumen, categoría (o enfoque), edad y materiales, sin distinguir tildes ni mayúsculas. Se llama así porque `Guikidd.buscar(id)` ya trae un contenido por su `id`. Cada palabra debe aparecer en algún campo, primero van las coincidencias en el título y devuelve `[{ item, tipo, enTitulo, campo }]`. Usa `Guikidd.enlaceBusqueda(texto)` para enlazar a `buscar.html?q=…`.
- **Buscadores:** `app.js` (`prepararBuscador`) convierte solo todo `form[role="search"]` con un `input[type="search"]` en un combobox: `role="combobox"`, `aria-expanded`, `aria-activedescendant`, flechas, Enter y Escape. Desde la segunda letra muestra hasta 5 sugerencias agrupadas en Artículos y Actividades, con la coincidencia en negrita, y «Ver todos los resultados». Escape cierra primero la lista y luego borra el texto. Enter abre la sugerencia activa o va a `buscar.html`. La lupa de la barra abre una ventana (`crearHoja`) con el buscador; en celular está el del menú. Para un buscador nuevo basta con un `form.buscador` con `role="search"`.
- Filtros en celular: bajo 860px, `Guikidd.hojaFiltros(panel, { titulo, activos, contar, textoVer, limpiar })` oculta el panel de filtros y muestra un botón «Filtros · N» que abre una hoja inferior (`crearHoja`) con ese mismo panel adentro, más «Limpiar» y «Ver N …». Se cierra con la X, el fondo, Escape, deslizando hacia abajo o con «Ver N …»; bloquea el scroll, mantiene el foco adentro y lo devuelve al botón. Como es el mismo elemento, los filtros comparten estado con los de computador. La página llama a `actualizar()` cada vez que filtra. La usan el Directorio de actividades y la Biblioteca; reutilízala para cualquier lista con filtros.
- **Carruseles: un solo componente.** Todo carrusel del sitio usa `Guikidd.iniciarCarrusel(lista, etiqueta)` de `app.js` y el bloque «Carrusel de tarjetas» de `styles.css`, con el carrusel de la Biblioteca como modelo. No crees otra función, otras clases ni otros estilos de carrusel o de indicador. Lo usan Inicio, Biblioteca, Directorio de actividades y Guardado, y toda lista nueva de tarjetas también debe usarlo.
  - Bajo 860px convierte la lista en un carrusel horizontal con scroll-snap (tarjetas al 85%). Abajo muestra el indicador: un puntito por tarjeta (el activo más ancho y en `--verde`; si no caben, pasan a otra fila) y el contador «2 de 6» con `aria-live`. Tocar un puntito lleva a esa tarjeta.
  - Agrega `role="region"`, `aria-roledescription="carrusel"`, el `aria-label` y navegación con flechas, Inicio y Fin.
  - Cuenta solo las tarjetas sin `hidden` y se actualiza solo cuando la página vuelve a pintar o filtra la lista.
  - «Ver como lista» vuelve a la vista vertical; la preferencia se guarda en `guikidd-vista` para todos los carruseles. Sobre 860px la grilla no cambia.
- Navegación en celular: bajo 860px, `app.js` (`prepararMenu`) convierte la barra en logo, avatar de Perfil y botón de menú, con un panel que copia los links de `.nav__links` y suma un buscador. Las páginas nuevas solo necesitan el `<header class="nav">` estándar, con `.nav__links` y `.nav__acciones`. No dupliques el menú en el HTML.
- Accesible: botones y links reales, `aria-label` en botones de solo ícono, contraste de texto ≥ 4.5:1.
- Textos en español de Chile, tono cálido y cercano.
- Contenido faltante como marcador visible, por ejemplo `[Ilustración del artículo]`.
