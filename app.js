/* ==========================================================
   Guikidd — estado compartido entre páginas
   Guardados, descargas y actividades completadas viven en
   localStorage (clave «guikidd-estado»), indexados por el id
   de cada contenido de datos.js. Requiere cargar datos.js antes.
   El perfil del ingreso simulado vive en «guikidd-perfil»; sin
   perfil, cada página redirige a ingreso.html.
   Elementos con data-perfil="tutor | hijos | inicial" se rellenan solos.

   Botones declarativos (no necesitan JS en la página):
     data-guardar="id"    alterna guardado
     data-descargar="id"  descarga con animación (no alterna)
     data-app="id"        añade a las misiones de la app con animación (no alterna)
     data-completar="id"  alterna completada
   Con data-si / data-no y un hijo [data-texto], el texto del
   botón cambia según el estado.
   ========================================================== */

(function () {
  var DATOS = window.GUIKIDD_DATOS;
  var CLAVE = 'guikidd-estado';
  var COLECCIONES = ['guardados', 'descargas', 'completadas', 'misiones'];
  var memoria = null; // respaldo si el navegador bloquea localStorage

  // Fase de lanzamiento: mientras sea true, todas las actividades se usan y descargan gratis.
  // El acceso real (gratis, pago o suscripción) se conserva en datos.js; con false vuelve a mostrarse.
  var FASE_LANZAMIENTO = true;

  // ---------- Contenido ----------
  var porId = {};
  DATOS.actividades.forEach(function (a) { a.tipo = 'actividad'; porId[a.id] = a; });
  DATOS.articulos.forEach(function (a) { a.tipo = 'articulo'; porId[a.id] = a; });

  function buscar(id) { return porId[id] || null; }

  // Página de cada contenido: plantillas articulo.html y actividad.html
  function enlace(item) {
    return (item.tipo === 'articulo' ? 'articulo.html' : 'actividad.html') + '?id=' + encodeURIComponent(item.id);
  }

  function autor(articulo) { return DATOS.autores[articulo.autor] || null; }

  // ---------- Lectura y escritura ----------
  // pasos: { idActividad: [índices marcados] }; codigos: [{ codigo, actividad, xp, fecha, registro }]
  // registroAbierto: { idActividad: true } mientras el panel «¿Cómo les fue?» está abierto
  // misiones: { idActividad: fecha } de las actividades enviadas a la app con «Añadir a la app»
  function vacio() { return { guardados: {}, descargas: {}, completadas: {}, misiones: {}, pasos: {}, codigos: [], registroAbierto: {} }; }

  function leer() {
    var estado = memoria || vacio();
    try {
      var texto = localStorage.getItem(CLAVE);
      if (texto) estado = JSON.parse(texto);
    } catch (err) {}
    COLECCIONES.forEach(function (c) { if (!estado[c]) estado[c] = {}; });
    if (!estado.pasos) estado.pasos = {};
    if (!estado.codigos) estado.codigos = [];
    if (!estado.registroAbierto) estado.registroAbierto = {};
    return estado;
  }

  function escribir(estado, detalle) {
    memoria = estado;
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (err) {}
    document.dispatchEvent(new CustomEvent('guikidd:cambio', { detail: detalle }));
  }

  // Marca o desmarca un id; fecha opcional para restaurar (por ejemplo, al deshacer)
  function poner(coleccion, id, activo, fecha) {
    var estado = leer();
    if (activo) estado[coleccion][id] = fecha || new Date().toISOString();
    else delete estado[coleccion][id];
    escribir(estado, { coleccion: coleccion, id: id, activo: activo });
  }

  function esta(coleccion, id) { return !!leer()[coleccion][id]; }

  function alternar(coleccion, id) {
    var activo = !esta(coleccion, id);
    poner(coleccion, id, activo);
    return activo;
  }

  // [{ id, fecha, item }] del más reciente al más antiguo; ignora ids que ya no existen
  function listar(coleccion) {
    var registro = leer()[coleccion];
    return Object.keys(registro)
      .map(function (id) { return { id: id, fecha: registro[id], item: buscar(id) }; })
      .filter(function (r) { return r.item; })
      .sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
  }

  // Avisa cambios hechos en esta pestaña y en otras pestañas abiertas
  function alCambiar(fn) {
    document.addEventListener('guikidd:cambio', function (e) { fn(e.detail || {}); });
  }
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) document.dispatchEvent(new CustomEvent('guikidd:cambio', { detail: { externo: true } }));
  });

  // ---------- Avance de pasos ----------
  // Índices (desde 0) de los pasos marcados de una actividad, en orden
  function pasosMarcados(id) { return (leer().pasos[id] || []).slice().sort(function (a, b) { return a - b; }); }

  function alternarPaso(id, indice) {
    var estado = leer();
    var marcados = estado.pasos[id] || [];
    var posicion = marcados.indexOf(indice);
    if (posicion === -1) marcados.push(indice); else marcados.splice(posicion, 1);
    if (marcados.length) estado.pasos[id] = marcados; else delete estado.pasos[id];
    // Desmarcar un paso deja la actividad incompleta: el panel de registro se cierra
    if (posicion !== -1) delete estado.registroAbierto[id];
    escribir(estado, { coleccion: 'pasos', id: id });
    return posicion === -1;
  }

  function reiniciarPasos(id) {
    var estado = leer();
    delete estado.pasos[id];
    delete estado.registroAbierto[id];
    escribir(estado, { coleccion: 'pasos', id: id });
  }

  // Panel «¿Cómo les fue?» abierto por actividad: sobrevive a una recarga
  function registroAbierto(id) { return !!leer().registroAbierto[id]; }

  function ponerRegistroAbierto(id, abierto) {
    var estado = leer();
    if (abierto) estado.registroAbierto[id] = true; else delete estado.registroAbierto[id];
    escribir(estado, { coleccion: 'registroAbierto', id: id, activo: abierto });
  }

  // ---------- Códigos de recompensa ----------
  // Formato: GK-AAAA-BBBBC
  //   AAAA: 4 primeras letras del id sin «act-», en mayúsculas, sin O ni I (se rellena con X)
  //   BBBB: 4 caracteres al azar de ALFABETO
  //   C: dígito de control (ver digitoControl)
  // ALFABETO no tiene caracteres confusos: ni 0/O ni 1/I.
  var ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var DIGITOS_CONTROL = '23456789';
  var XP_POR_DEFECTO = 50;

  function xp(actividad) { return actividad.xp || XP_POR_DEFECTO; }

  function letrasActividad(actividad) {
    var letras = actividad.id.replace(/^act-/, '').toUpperCase().replace(/[^A-Z]|[OI]/g, '');
    return (letras + 'XXXX').slice(0, 4);
  }

  function alAzar(cantidad) {
    var valores = new Uint32Array(cantidad);
    window.crypto.getRandomValues(valores);
    return Array.prototype.map.call(valores, function (v) { return ALFABETO[v % ALFABETO.length]; }).join('');
  }

  // Suma ponderada de los 8 caracteres (4 letras + 4 al azar): valor en ALFABETO × posición (1 a 8).
  // El resto de dividir por 8 elige el dígito en DIGITOS_CONTROL (2 a 9).
  function digitoControl(ocho) {
    var suma = 0;
    for (var i = 0; i < ocho.length; i++) suma += ALFABETO.indexOf(ocho[i]) * (i + 1);
    return DIGITOS_CONTROL[suma % DIGITOS_CONTROL.length];
  }

  function generarCodigo(actividad) {
    var letras = letrasActividad(actividad), azar = alAzar(4);
    return 'GK-' + letras + '-' + azar + digitoControl(letras + azar);
  }

  function codigoValido(codigo) {
    var partes = /^GK-([A-Z]{4})-([A-Z2-9]{4})([2-9])$/.exec(String(codigo).trim().toUpperCase());
    return !!partes && digitoControl(partes[1] + partes[2]) === partes[3];
  }

  // Cierra la actividad: crea el código, la marca como completada y reinicia la checklist
  function registrarRealizada(id, registro) {
    var actividad = buscar(id);
    var entrada = { codigo: generarCodigo(actividad), actividad: id, xp: xp(actividad), fecha: new Date().toISOString(), registro: registro || null };
    var estado = leer();
    estado.codigos.push(entrada);
    estado.completadas[id] = entrada.fecha;
    delete estado.pasos[id];
    delete estado.registroAbierto[id];
    escribir(estado, { coleccion: 'codigos', id: id });
    return entrada;
  }

  // [{ codigo, actividad, xp, fecha, registro, item }] del más reciente al más antiguo
  function codigos() {
    return leer().codigos
      .map(function (c) { return Object.assign({ item: buscar(c.actividad) }, c); })
      .filter(function (c) { return c.item; })
      .sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
  }

  // ---------- Perfil, invitado e ingreso simulado ----------
  // El perfil vive en «guikidd-perfil»: { tutor, hijos: [{ nombre, edad }], metodo, actualizado },
  // con metodo 'correo' (formulario), 'google' o 'app'. El modo invitado vive aparte, en
  // «guikidd-sesion»: { invitado: true, metodo: 'invitado' }. obtenerSesion() devuelve uno u otro.
  // La contraseña del ingreso nunca se guarda. Sin sesión, toda página (menos ingreso.html y
  // las legales: privacidad, terminos, etica y contacto) redirige al ingreso.
  var CLAVE_PERFIL = 'guikidd-perfil';
  var CLAVE_SESION = 'guikidd-sesion';
  var METODOS = ['correo', 'google', 'app'];
  var invitadoMemoria = null;
  var CLAVE_HIJO = 'guikidd-hijo';
  var PAGINA_INGRESO = 'ingreso.html';
  var MAX_HIJOS = 5;
  var perfilMemoria = null;
  var hijoMemoria = 0;

  function almacenamientoDisponible() {
    try {
      localStorage.setItem('guikidd-prueba', '1');
      localStorage.removeItem('guikidd-prueba');
      return true;
    } catch (err) { return false; }
  }

  function edadValida(edad) {
    edad = Number(edad);
    return edad >= 6 && edad <= 12 ? edad : null;
  }

  // Deja solo hijos con nombre y edad válidos (máximo MAX_HIJOS)
  function limpiarHijos(hijos) {
    return (hijos || [])
      .map(function (h) { return { nombre: String(h.nombre || '').trim(), edad: edadValida(h.edad) }; })
      .filter(function (h) { return h.nombre && h.edad; })
      .slice(0, MAX_HIJOS);
  }

  function perfil() {
    var p = perfilMemoria;
    try {
      var texto = localStorage.getItem(CLAVE_PERFIL);
      if (texto) p = JSON.parse(texto);
    } catch (err) {}
    if (!p) return null;
    // Perfiles antiguos traían un solo niño o niña en { nino, edad }
    if (!Array.isArray(p.hijos)) {
      p.hijos = limpiarHijos(p.nino ? [{ nombre: p.nino, edad: p.edad }] : []);
      delete p.nino;
      delete p.edad;
    }
    return p;
  }

  // Pide el nombre del tutor y al menos un hijo o hija con nombre y edad de 6 a 12.
  // metodo: 'correo', 'google' o 'app'; si falta, se mantiene el del perfil (o 'correo').
  // Si venía como invitado, la sesión de invitado se borra; guardados y descargas se mantienen.
  function guardarPerfil(datos) {
    var anterior = perfil() || {};
    var nuevo = {
      tutor: String(datos.tutor || '').trim(),
      hijos: limpiarHijos(datos.hijos),
      metodo: METODOS.indexOf(datos.metodo) !== -1 ? datos.metodo : (anterior.metodo || 'correo'),
      actualizado: new Date().toISOString()
    };
    if (!nuevo.tutor) throw new Error('El nombre del tutor es obligatorio');
    if (!nuevo.hijos.length) throw new Error('Falta al menos un hijo o hija con nombre y edad');
    // El hijo o hija elegido en el Inicio se mantiene aunque cambie de posición
    var elegido = hijoElegido();
    var nombres = nuevo.hijos.map(function (h) { return h.nombre; });
    perfilMemoria = nuevo;
    invitadoMemoria = null;
    try {
      localStorage.setItem(CLAVE_PERFIL, JSON.stringify(nuevo));
      localStorage.removeItem(CLAVE_SESION);
    } catch (err) {}
    elegirHijo(elegido ? Math.max(0, nombres.indexOf(elegido.nombre)) : 0);
    pintarPerfil();
    return nuevo;
  }

  // Sesión actual: el perfil (con invitado: false), el modo invitado
  // ({ invitado: true, metodo: 'invitado' }) o null si no hay sesión
  function obtenerSesion() {
    var p = perfil();
    if (p) return Object.assign({ invitado: false }, p);
    var invitado = invitadoMemoria;
    try {
      var texto = localStorage.getItem(CLAVE_SESION);
      if (texto) invitado = JSON.parse(texto);
    } catch (err) {}
    return invitado && invitado.invitado ? { invitado: true, metodo: 'invitado' } : null;
  }

  function esInvitado() {
    var sesion = obtenerSesion();
    return !!(sesion && sesion.invitado);
  }

  // Entra sin cuenta: puede ver, guardar y descargar; lo demás pide cuenta (requiereCuenta)
  function entrarComoInvitado() {
    invitadoMemoria = { invitado: true, metodo: 'invitado' };
    try { localStorage.setItem(CLAVE_SESION, JSON.stringify(invitadoMemoria)); } catch (err) {}
    location.replace('index.html');
  }

  // Hijo o hija elegido en el selector del Inicio: { indice, nombre, edad } o null
  function hijoElegido() {
    var p = perfil();
    if (!p || !p.hijos.length) return null;
    var indice = hijoMemoria;
    try {
      var guardado = localStorage.getItem(CLAVE_HIJO);
      if (guardado !== null) indice = Number(guardado);
    } catch (err) {}
    if (!(indice >= 0 && indice < p.hijos.length)) indice = 0;
    return { indice: indice, nombre: p.hijos[indice].nombre, edad: p.hijos[indice].edad };
  }

  function elegirHijo(indice) {
    hijoMemoria = indice;
    try { localStorage.setItem(CLAVE_HIJO, String(indice)); } catch (err) {}
  }

  // «Tomás», «Tomás y Sofía», «Tomás, Sofía y Ana»
  function nombresHijos(hijos) {
    var nombres = (hijos || []).map(function (h) { return h.nombre; });
    if (nombres.length < 2) return nombres.join('');
    return nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1];
  }

  // Borra todo lo de Guikidd en este navegador (también el modo invitado) y vuelve al ingreso
  function cerrarSesion() {
    try {
      Object.keys(localStorage)
        .filter(function (clave) { return clave.indexOf('guikidd-') === 0; })
        .forEach(function (clave) { localStorage.removeItem(clave); });
      sessionStorage.removeItem('guikidd-panel');
    } catch (err) {}
    memoria = null;
    perfilMemoria = null;
    invitadoMemoria = null;
    hijoMemoria = 0;
    location.replace(PAGINA_INGRESO);
  }

  function inicial(nombre) { return (nombre || '?').trim().charAt(0).toUpperCase(); }

  // Rellena [data-perfil="tutor | hijos | inicial"] y el avatar del botón Perfil.
  // Como invitado, el nombre es «Invitado» (el avatar lo pone prepararNavInvitado).
  function pintarPerfil() {
    var p = perfil();
    if (!p && !esInvitado()) return;
    var valores = p
      ? { tutor: p.tutor, hijos: nombresHijos(p.hijos), inicial: inicial(p.tutor) }
      : { tutor: 'Invitado', hijos: '', inicial: '' };
    document.querySelectorAll('.perfil__avatar').forEach(function (el) { el.textContent = valores.inicial; });
    document.querySelectorAll('[data-perfil]').forEach(function (el) {
      if (valores[el.dataset.perfil] !== undefined) el.textContent = valores[el.dataset.perfil];
    });
  }

  var enIngreso = /(^|\/)ingreso\.html$/.test(location.pathname);
  // Las páginas legales y de contacto se leen sin sesión (se enlazan desde el footer del ingreso)
  var enPaginaPublica = /(^|\/)(privacidad|terminos|etica|contacto)(\.html)?$/.test(location.pathname);
  var redirigiendo = !enIngreso && !enPaginaPublica && !obtenerSesion() && almacenamientoDisponible();
  if (redirigiendo) location.replace(PAGINA_INGRESO);
  // Con cuenta no hay nada que ingresar; como invitado sí puede entrar para crear su cuenta
  else if (enIngreso && perfil()) location.replace('index.html');
  else pintarPerfil();

  // ---------- Píldora de la barra ----------
  // Una píldora (.nav-indicador) detrás de los links marca la pestaña activa (la que trae
  // aria-current en el HTML) con el color de su sección (data-seccion, variables --seccion-…).
  // Cada pestaña es otra página: al hacer clic en un link de la barra se guarda en
  // sessionStorage (CLAVE_PESTANA) el índice de la pestaña de origen, y al cargar la nueva
  // página la píldora aparece ahí sin transición y en el frame siguiente se desliza a la actual.
  // Sin origen, con movimiento reducido o sin pestaña activa (buscar, perfil, control parental)
  // aparece directo u oculta. Se recalcula en resize y cuando cargan las fuentes.
  var CLAVE_PESTANA = 'guikidd-pestana';
  var SECCIONES = { 'index.html': 'inicio', 'biblioteca.html': 'biblioteca', 'actividades.html': 'actividades', 'guardado.html': 'guardado' };

  function prepararPestanas() {
    var lista = document.querySelector('.nav__links');
    if (!lista) return;
    var links = Array.prototype.slice.call(lista.querySelectorAll('a'));
    var actual = -1;
    links.forEach(function (a, i) {
      var seccion = SECCIONES[a.getAttribute('href')];
      if (seccion) a.dataset.seccion = seccion;
      if (actual === -1 && a.hasAttribute('aria-current')) actual = i;
    });

    var indicador = document.createElement('span');
    indicador.className = 'nav-indicador';
    indicador.setAttribute('aria-hidden', 'true');
    lista.insertBefore(indicador, lista.firstChild);
    lista.classList.add('nav__links--pildora');

    var origen = null;
    try {
      var guardado = sessionStorage.getItem(CLAVE_PESTANA);
      sessionStorage.removeItem(CLAVE_PESTANA);
      if (guardado !== null && /^\d+$/.test(guardado) && Number(guardado) < links.length) origen = Number(guardado);
    } catch (err) {}

    lista.addEventListener('click', function (e) {
      if (!e.target.closest('a') || actual === -1) return;
      try { sessionStorage.setItem(CLAVE_PESTANA, String(actual)); } catch (err) {}
    });

    function marcar(indice) {
      links.forEach(function (a, i) { a.classList.toggle('nav__link--pildora', i === indice); });
    }
    function ubicar(indice) {
      indicador.hidden = indice === -1;
      if (indice === -1) return;
      var a = links[indice];
      indicador.style.left = a.offsetLeft + 'px';
      indicador.style.top = a.offsetTop + 'px';
      indicador.style.width = a.offsetWidth + 'px';
      indicador.style.height = a.offsetHeight + 'px';
      indicador.style.backgroundColor = getComputedStyle(a).getPropertyValue('--seccion').trim();
    }
    // Ubica sin transición (al cargar y en resize)
    function quieto(indice) {
      indicador.classList.add('nav-indicador--quieto');
      marcar(indice);
      ubicar(indice);
      void indicador.offsetWidth;
      indicador.classList.remove('nav-indicador--quieto');
    }

    // (sinMovimiento se define más abajo en este archivo: aquí se consulta directo)
    var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (origen !== null && actual !== -1 && origen !== actual && !reducido) {
      quieto(origen);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { marcar(actual); ubicar(actual); });
      });
    } else {
      quieto(actual);
    }

    window.addEventListener('resize', function () { quieto(actual); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ubicar(actual); });
  }
  prepararPestanas();

  // ---------- Menú de navegación en celular ----------
  // Bajo 860px la barra deja solo el logo, el avatar de Perfil y un botón de menú.
  // El panel se arma aquí copiando los links de .nav__links, así ninguna página
  // necesita marcado extra. Es un menú desplegable simple (no role="menu").
  // Menú: tres líneas <span> que se transforman en X (styles.css, «Menú hamburguesa»)
  var ICONO_MENU = '<span class="hamburguesa" aria-hidden="true"><span></span><span></span><span></span></span>';
  // Lupa con ojo: el lente es un ojo blanco con pupila, como los personajes del ingreso.
  // La pupila mira el campo en hover y recorre los lados al buscar (styles.css, «Lupa con ojo»).
  var ICONO_BUSCAR = '<svg class="lupa-ojo" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<path d="M20 20l-4.5-4.5"></path><circle class="lupa-ojo__lente" cx="10.5" cy="10.5" r="7"></circle>' +
    '<circle class="lupa-ojo__pupila" cx="10.5" cy="10.5" r="2.8"></circle></svg>';

  function prepararMenu() {
    var nav = document.querySelector('.nav');
    var links = nav && nav.querySelector('.nav__links');
    var acciones = nav && nav.querySelector('.nav__acciones');
    if (!links || !acciones) return;

    var buscar = acciones.querySelector('.boton-icono');
    if (buscar) {
      buscar.classList.add('nav__buscar');
      buscar.innerHTML = ICONO_BUSCAR;
    }

    // El texto «Perfil» queda en un span para ocultarlo solo visualmente en celular
    var perfilLink = acciones.querySelector('.perfil');
    if (perfilLink) {
      Array.prototype.slice.call(perfilLink.childNodes).forEach(function (nodo) {
        if (nodo.nodeType !== 3 || !nodo.textContent.trim()) return;
        var texto = document.createElement('span');
        texto.className = 'perfil__texto';
        texto.textContent = nodo.textContent.trim();
        nodo.replaceWith(texto);
      });
    }

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton-icono nav__menu';
    boton.setAttribute('aria-label', 'Abrir menú');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', 'menu-principal');
    boton.innerHTML = ICONO_MENU;
    acciones.appendChild(boton);

    var panel = document.createElement('div');
    panel.className = 'nav__panel';
    panel.id = 'menu-principal';
    panel.hidden = true;
    var lista = document.createElement('nav');
    lista.className = 'nav__panel-links';
    lista.setAttribute('aria-label', 'Principal');
    links.querySelectorAll('a').forEach(function (a) {
      var copia = a.cloneNode(true);
      copia.className = 'nav__panel-link';
      lista.appendChild(copia);
    });
    panel.appendChild(lista);
    panel.insertAdjacentHTML('beforeend',
      '<form class="buscador nav__panel-buscador" role="search">' +
        '<label for="menu-buscar" class="sr-only">Buscar artículos o actividades</label>' + ICONO_BUSCAR +
        '<input id="menu-buscar" name="q" type="search" placeholder="Buscar…">' +
        '<button type="submit" class="boton boton--primario">Buscar <span class="boton__punto" aria-hidden="true"></span></button>' +
      '</form>');
    nav.appendChild(panel);

    function abrir() {
      // Cada opción entra con un pequeño desfase (--i × 0,04 s)
      var opciones = [];
      Array.prototype.forEach.call(panel.children, function (hijo) {
        if (hijo === lista) opciones.push.apply(opciones, lista.children);
        else if (!hijo.classList.contains('sugerencias')) opciones.push(hijo);
      });
      opciones.forEach(function (opcion, i) { opcion.style.setProperty('--i', i); });
      panel.hidden = false;
      boton.setAttribute('aria-expanded', 'true');
      boton.setAttribute('aria-label', 'Cerrar menú');
    }
    function cerrar(devolverFoco) {
      if (panel.hidden) return;
      panel.hidden = true;
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir menú');
      if (devolverFoco) boton.focus();
    }

    boton.addEventListener('click', function () {
      if (panel.hidden) abrir(); else cerrar(true);
    });
    lista.addEventListener('click', function (e) {
      if (e.target.closest('a')) cerrar(true);
    });
    // Tocar fuera: el foco vuelve al botón solo si estaba dentro del menú
    document.addEventListener('pointerdown', function (e) {
      if (panel.hidden || nav.contains(e.target)) return;
      cerrar(nav.contains(document.activeElement));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) cerrar(true);
    });
    // Al pasar a escritorio el panel se oculta por CSS: también se cierra el estado
    window.matchMedia('(min-width: 860px)').addEventListener('change', function (e) {
      if (e.matches) cerrar(false);
    });
  }

  prepararMenu();

  // ---------- Botones declarativos ----------
  var BOTONES = { guardar: 'guardados', descargar: 'descargas', completar: 'completadas', app: 'misiones' };

  function marcar(boton, activo) {
    boton.setAttribute('aria-pressed', String(activo));
    var texto = boton.querySelector('[data-texto]');
    if (texto && boton.dataset.si) texto.textContent = activo ? boton.dataset.si : boton.dataset.no;
  }

  function pintarBotones(raiz) {
    Object.keys(BOTONES).forEach(function (accion) {
      (raiz || document).querySelectorAll('[data-' + accion + ']').forEach(function (boton) {
        if (ACCIONES_ANIMADAS[accion]) pintarBotonAnimado(boton, accion);
        else marcar(boton, esta(BOTONES[accion], boton.dataset[accion]));
      });
    });
  }

  // Descargar y Añadir a la app no alternan: animan y dejan el botón en su estado final
  document.addEventListener('click', function (e) {
    var boton = e.target.closest('[data-guardar], [data-descargar], [data-completar], [data-app]');
    if (!boton) return;
    var animada = Object.keys(ACCIONES_ANIMADAS).filter(function (a) { return boton.dataset[a]; })[0];
    if (animada) { accionAnimada(boton, animada); return; }
    Object.keys(BOTONES).forEach(function (accion) {
      if (!boton.dataset[accion]) return;
      var activo = alternar(BOTONES[accion], boton.dataset[accion]);
      if (accion === 'guardar') animarGuardado(boton, activo);
    });
  });

  // ---------- Microinteracción de botón con trazo (animarBoton) ----------
  // animarBoton(boton, { textoCargando, textoFinal, tarea, textoError, alTerminar }) sirve para
  // cualquier botón píldora: 1) fija el ancho, deja solo el contorno y desvanece el contenido;
  // 2) un trazo recorre el contorno en bucle mientras corre la tarea (y al menos 1,5 s); 3) el
  // trazo se completa y se dibuja un tic; 4) vuelve el relleno original con textoFinal y un tic,
  // ajustando el ancho. Recién entonces llama a alTerminar(boton, resultadoDeLaTarea).
  // tarea (opcional) es una función que devuelve una promesa: si falla, el botón vuelve a su
  // estado normal y muestra textoError al final de su fila. El trazo usa el color del propio botón (su
  // relleno o, si no tiene, su borde). Un aria-live anuncia textoCargando, textoFinal o
  // textoError. Con prefers-reduced-motion no hay animación. Ignora clics mientras anima.
  var DURACION_TRAZO = 1500;   // ms: mínimo de una vuelta del trazo
  var CIERRE_TRAZO = 550;      // ms: trazo completo y tic (0,3 s) más una pausa
  var AJUSTE_ANCHO = 350;      // ms: transición del ancho en styles.css
  var ICONO_TIC_BOTON = '<svg class="boton-animado__icono" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>';
  var ICONO_CELULAR = '<svg class="boton-animado__icono" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"></rect><path d="M11 18h2"></path></svg>';
  var anuncio = null;

  function anunciar(texto) {
    if (!anuncio) {
      anuncio = document.createElement('p');
      anuncio.className = 'sr-only';
      anuncio.setAttribute('aria-live', 'polite');
      document.body.appendChild(anuncio);
    }
    anuncio.textContent = texto;
  }

  // Color del trazo: el relleno del botón o, si es transparente, su borde
  function colorDelBoton(boton) {
    var estilo = getComputedStyle(boton);
    var fondo = estilo.backgroundColor;
    var transparente = !fondo || fondo === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(fondo);
    return transparente ? estilo.borderTopColor : fondo;
  }

  function animarBoton(boton, opciones) {
    if (boton.dataset.estado) return; // animando o ya en su estado final: sin dobles clics
    opciones = opciones || {};
    quitarErrorBoton(boton);
    var contenidoInicial = boton.innerHTML;
    var color = colorDelBoton(boton);
    boton.dataset.estado = 'animando';
    boton.setAttribute('aria-busy', 'true');
    if (opciones.textoCargando) anunciar(opciones.textoCargando);
    // La tarea real corre en paralelo con el trazo
    var tarea = Promise.resolve().then(opciones.tarea || function () {});
    function fallar(error) { fallarBoton(boton, opciones, contenidoInicial, error); }

    if (sinMovimiento.matches) {
      tarea.then(function (resultado) { terminarBoton(boton, opciones, boton.offsetWidth, resultado); }, fallar);
      return;
    }
    var ancho = boton.offsetWidth, alto = boton.offsetHeight;
    var grosor = 2.5, mitad = grosor / 2, cx = ancho / 2, cy = alto / 2;
    boton.style.width = ancho + 'px';
    boton.classList.add('boton-animado--cargando');

    // El trazo usa el tamaño real del botón; rx = alto / 2 mantiene la píldora
    var rect = ' x="' + mitad + '" y="' + mitad + '" width="' + (ancho - grosor) + '" height="' + (alto - grosor) + '" rx="' + ((alto - grosor) / 2) + '"';
    boton.insertAdjacentHTML('beforeend',
      '<svg class="boton-animado__trazo" aria-hidden="true" width="' + ancho + '" height="' + alto + '" viewBox="0 0 ' + ancho + ' ' + alto + '">' +
        '<rect class="boton-animado__guia"' + rect + '></rect>' +
        '<rect class="boton-animado__linea" pathLength="100"' + rect + '></rect>' +
        '<path class="boton-animado__tic" pathLength="100" d="M' + (cx - 8) + ' ' + cy + 'l5.5 5.5 10.5-11"></path>' +
      '</svg>');
    var trazo = boton.lastElementChild;
    trazo.style.setProperty('--trazo', color);
    trazo.style.left = -boton.clientLeft + 'px';
    trazo.style.top = -boton.clientTop + 'px';

    var vuelta = new Promise(function (listo) { setTimeout(listo, DURACION_TRAZO); });
    Promise.all([tarea, vuelta]).then(function (resultados) {
      boton.classList.add('boton-animado--completo');
      setTimeout(function () { terminarBoton(boton, opciones, ancho, resultados[0]); }, CIERRE_TRAZO);
    }, fallar);
  }

  // Si la tarea falla: el botón vuelve a como estaba y aparece el aviso al final de su fila
  function fallarBoton(boton, opciones, contenidoInicial, error) {
    if (window.console) console.error(error);
    delete boton.dataset.estado;
    boton.removeAttribute('aria-busy');
    boton.classList.remove('boton-animado--cargando', 'boton-animado--completo');
    boton.style.width = '';
    boton.innerHTML = contenidoInicial;
    var texto = opciones.textoError || 'No se pudo completar, intenta de nuevo';
    var aviso = document.createElement('p');
    aviso.className = 'boton-animado__error';
    aviso.textContent = texto;
    // Al final de la fila del botón, para no separar los otros botones o links de esa fila
    boton.parentElement.appendChild(aviso);
    anunciar(texto);
  }

  function quitarErrorBoton(boton) {
    var aviso = boton.parentElement.querySelector(':scope > .boton-animado__error');
    if (aviso) aviso.remove();
  }

  function terminarBoton(boton, opciones, antes, resultado) {
    boton.dataset.estado = 'final';
    boton.removeAttribute('aria-busy');
    boton.setAttribute('aria-disabled', 'true');
    boton.classList.remove('boton-animado--cargando', 'boton-animado--completo');
    boton.innerHTML = '<span data-texto>' + escapar(opciones.textoFinal || '') + '</span> ' + ICONO_TIC_BOTON;
    var espera = 0;

    if (!sinMovimiento.matches) {
      // Del ancho fijo al ancho natural del nuevo texto
      boton.style.width = '';
      var despues = boton.offsetWidth;
      boton.style.width = antes + 'px';
      void boton.offsetWidth;
      boton.classList.add('boton-animado--ajustando');
      boton.style.width = despues + 'px';
      espera = AJUSTE_ANCHO;
      setTimeout(function () {
        boton.style.width = '';
        boton.classList.remove('boton-animado--ajustando');
      }, AJUSTE_ANCHO);
    } else {
      boton.style.width = '';
    }

    if (opciones.textoFinal) anunciar(opciones.textoFinal);
    setTimeout(function () { if (opciones.alTerminar) opciones.alTerminar(boton, resultado); }, espera);
  }

  // ---------- Botones de descarga y de la app ----------
  // Dos acciones usan animarBoton sobre un botón declarativo:
  //   data-descargar="id": genera la ficha en PDF (generarFicha) mientras anima; al terminar el tic
  //     la descarga como guikidd-[id].pdf, la guarda en Mis descargas (guikidd-estado.descargas)
  //     y abre «¡Descarga lista!». Si falla, el botón vuelve y avisa «No se pudo descargar…».
  //   data-app="id": guarda en las misiones enviadas a la app (guikidd-estado.misiones).
  // Si la actividad ya estaba guardada al abrir la página, el botón aparece directo en su estado final.
  // Genéralos con plantillas.botonDescarga(actividad, clases, texto) y plantillas.botonApp(actividad).
  var ACCIONES_ANIMADAS = {
    descargar: {
      coleccion: 'descargas', textoCargando: 'Descargando…', textoFinal: 'Ficha descargada',
      textoError: 'No se pudo descargar, intenta de nuevo',
      icono: '<span class="boton__punto" aria-hidden="true"></span>',
      tarea: function (act) { return generarFicha(act); },
      alTerminar: function (boton, act, pdf) {
        pdf.save(nombreFicha(act));
        modalDescarga(act, boton);
      }
    },
    app: {
      coleccion: 'misiones', textoCargando: 'Añadiendo a la app…', textoFinal: 'Añadida a la app',
      icono: ICONO_CELULAR
    }
  };

  function contenidoAnimado(accion, textoInicial, final) {
    var config = ACCIONES_ANIMADAS[accion];
    return final
      ? '<span data-texto>' + config.textoFinal + '</span> ' + ICONO_TIC_BOTON
      : (accion === 'app' ? config.icono + ' ' : '') + '<span data-texto>' + escapar(textoInicial) + '</span>' + (accion === 'app' ? '' : ' ' + config.icono);
  }

  function botonAnimado(accion, act, clases, textoInicial) {
    var final = esta(ACCIONES_ANIMADAS[accion].coleccion, act.id);
    return '<button type="button" class="boton ' + clases + ' boton-animado" data-' + accion + '="' + act.id + '" data-no="' + escapar(textoInicial) + '"' +
      (final ? ' data-estado="final" aria-disabled="true"' : '') + '>' + contenidoAnimado(accion, textoInicial, final) + '</button>';
  }

  function botonDescarga(act, clases, textoInicial) { return botonAnimado('descargar', act, clases, textoInicial); }
  function botonApp(act) { return botonAnimado('app', act, 'boton--app', 'Añadir a la app'); }

  // Sincroniza el botón con el estado (por ejemplo, si se quitó en otra pestaña)
  function pintarBotonAnimado(boton, accion) {
    if (boton.dataset.estado === 'animando') return;
    var final = esta(ACCIONES_ANIMADAS[accion].coleccion, boton.dataset[accion]);
    if (final === (boton.dataset.estado === 'final')) return;
    boton.innerHTML = contenidoAnimado(accion, boton.dataset.no, final);
    if (final) { boton.dataset.estado = 'final'; boton.setAttribute('aria-disabled', 'true'); }
    else { delete boton.dataset.estado; boton.removeAttribute('aria-disabled'); }
  }

  function accionAnimada(boton, accion) {
    var config = ACCIONES_ANIMADAS[accion];
    var act = buscar(boton.dataset[accion]);
    if (!act) return;
    if (accion === 'app' && !boton.dataset.estado && !requiereCuenta('app', boton)) return;
    animarBoton(boton, {
      textoCargando: config.textoCargando,
      textoFinal: config.textoFinal,
      textoError: config.textoError,
      tarea: config.tarea ? function () { return config.tarea(act); } : null,
      alTerminar: function (b, resultado) {
        if (config.alTerminar) config.alTerminar(boton, act, resultado);
        poner(config.coleccion, act.id, true); // los otros botones se sincronizan solos
      }
    });
  }

  // Modal «¡Descarga lista!», compartido por todas las páginas. El foco vuelve a `origen`.
  var focoModalDescarga = null;

  function modalDescarga(act, origen) {
    var modal = document.getElementById('modal-descarga');
    if (!modal) {
      var enDescargas = /(^|\/)descargas\.html$/.test(location.pathname);
      modal = document.createElement('dialog');
      modal.className = 'modal';
      modal.id = 'modal-descarga';
      modal.setAttribute('aria-labelledby', 'modal-descarga-titulo');
      modal.innerHTML =
        '<button type="button" class="boton-icono gesto-cerrar modal__cerrar" data-cerrar-modal aria-label="Cerrar">' + ICONO_CERRAR.replace(/20/g, '16') + '</button>' +
        '<span class="modal__icono" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg></span>' +
        '<h2 class="modal__titulo" id="modal-descarga-titulo">¡Descarga lista!</h2>' +
        '<p class="modal__texto">La actividad «<span data-modal="actividad"></span>» ya está disponible sin conexión en tu dispositivo.</p>' +
        '<div class="archivo">' +
          '<span class="archivo__icono" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"></path><path d="M14 3v5h5"></path></svg></span>' +
          '<span class="archivo__datos"><span class="archivo__nombre" data-modal="archivo"></span><span class="archivo__detalle" data-modal="detalle"></span></span>' +
        '</div>' +
        '<div class="modal__acciones">' +
          (enDescargas
            ? '<button type="button" class="boton boton--primario boton--bloque" data-cerrar-modal>Ver en mis descargas <span class="boton__punto" aria-hidden="true"></span></button>'
            : '<a href="descargas.html" class="boton boton--primario boton--bloque">Ver en mis descargas <span class="boton__punto" aria-hidden="true"></span></a>') +
          '<a href="actividades.html" class="boton boton--contorno boton--bloque">Seguir explorando <span class="boton__punto" aria-hidden="true"></span></a>' +
        '</div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', function (e) { if (e.target.closest('[data-cerrar-modal]')) modal.close(); });
      modal.addEventListener('close', function () {
        if (focoModalDescarga && document.body.contains(focoModalDescarga)) focoModalDescarga.focus();
      });
    }
    var archivo = act.titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    modal.querySelector('[data-modal="actividad"]').textContent = act.titulo;
    modal.querySelector('[data-modal="archivo"]').textContent = archivo + '.pdf';
    modal.querySelector('[data-modal="detalle"]').textContent = textoAcceso(act) + ' · ' + edad(act) + ' · ' + act.duracion + ' min';
    focoModalDescarga = origen || null;
    if (!modal.open) modal.showModal();
  }

  // ---------- Microinteracción de guardar ----------
  // Al guardar: rebote del ícono (o del puntito en botones con texto), anillo ámbar
  // y 8 puntitos de marca hacia afuera. Al quitar: un pequeño encogimiento.
  // Con prefers-reduced-motion solo cambia el estado.
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var PUNTITOS = 8;

  function animarGuardado(boton, guardado) {
    if (sinMovimiento.matches) return;
    var objetivo = boton.querySelector('svg, .boton__punto') || boton;

    // Quitar y volver a poner la clase reinicia la animación en clics seguidos
    objetivo.classList.remove('guardar-rebote', 'guardar-encoger');
    void objetivo.getBoundingClientRect();
    objetivo.classList.add(guardado ? 'guardar-rebote' : 'guardar-encoger');
    objetivo.addEventListener('animationend', function fin() {
      objetivo.classList.remove('guardar-rebote', 'guardar-encoger');
      objetivo.removeEventListener('animationend', fin);
    });
    if (!guardado) return;

    // El estallido se centra sobre el ícono, dentro del botón
    var caja = boton.getBoundingClientRect();
    var centro = objetivo.getBoundingClientRect();
    var estallido = document.createElement('span');
    estallido.className = 'estallido';
    estallido.setAttribute('aria-hidden', 'true');
    estallido.style.left = (centro.left - caja.left - boton.clientLeft + centro.width / 2) + 'px';
    estallido.style.top = (centro.top - caja.top - boton.clientTop + centro.height / 2) + 'px';
    var html = '<span class="estallido__anillo"></span>';
    for (var i = 0; i < PUNTITOS; i++) {
      html += '<span class="estallido__punto" style="--angulo: ' + (i * 360 / PUNTITOS) + 'deg"></span>';
    }
    estallido.innerHTML = html;
    boton.appendChild(estallido);
    setTimeout(function () { estallido.remove(); }, 700);
  }

  // ---------- Microinteracción de celebración ----------
  // Estallido grande (anillo + 16 puntitos de marca) centrado sobre `objetivo`,
  // que además hace el rebote. El contenedor del objetivo debe tener position: relative.
  function celebrar(objetivo) {
    if (sinMovimiento.matches || !objetivo) return;
    var contenedor = objetivo.offsetParent || objetivo.parentNode;
    objetivo.classList.remove('guardar-rebote');
    void objetivo.getBoundingClientRect();
    objetivo.classList.add('guardar-rebote');

    var caja = contenedor.getBoundingClientRect(), centro = objetivo.getBoundingClientRect();
    var estallido = document.createElement('span');
    estallido.className = 'estallido estallido--celebracion';
    estallido.setAttribute('aria-hidden', 'true');
    estallido.style.left = (centro.left - caja.left - contenedor.clientLeft + centro.width / 2) + 'px';
    estallido.style.top = (centro.top - caja.top - contenedor.clientTop + centro.height / 2) + 'px';
    var html = '<span class="estallido__anillo"></span>';
    for (var i = 0; i < 16; i++) html += '<span class="estallido__punto" style="--angulo: ' + (i * 22.5) + 'deg"></span>';
    estallido.innerHTML = html;
    contenedor.appendChild(estallido);
    setTimeout(function () { estallido.remove(); objetivo.classList.remove('guardar-rebote'); }, 900);
  }

  alCambiar(function () { pintarBotones(); });
  document.addEventListener('DOMContentLoaded', function () { pintarBotones(); });

  // ---------- Carrusel de tarjetas (celular) ----------
  // Único componente de carrusel del sitio: toda lista de tarjetas usa iniciarCarrusel.
  // La tarjeta a la vista lleva la clase «activa» (se ve completa; las de los lados, más chicas).
  // Bajo 860px, `lista` pasa a ser un carrusel horizontal con scroll-snap, un indicador
  // (un puntito por tarjeta y «2 de 6») y un botón «Ver como lista». Sobre 860px la grilla no cambia.
  // Cuenta solo las tarjetas visibles (sin hidden) y se actualiza sola cuando la página
  // vuelve a pintar la lista o la filtra. La vista elegida se recuerda en «guikidd-vista».
  var CLAVE_VISTA = 'guikidd-vista';
  var carruseles = [];
  var vistaMemoria = 'carrusel';

  function vistaLista() {
    try { return (localStorage.getItem(CLAVE_VISTA) || vistaMemoria) === 'lista'; } catch (err) { return vistaMemoria === 'lista'; }
  }

  function iniciarCarrusel(lista, etiqueta) {
    var celular = window.matchMedia('(max-width: 859px)');
    var tarjetas = [], activa = 0;
    var proporciones = new Map();

    var barra = document.createElement('div');
    barra.className = 'carrusel__barra';
    barra.innerHTML = '<button type="button" class="boton-texto carrusel__vista" aria-controls="' + (lista.id || '') + '"></button>';
    lista.parentNode.insertBefore(barra, lista);
    var botonVista = barra.querySelector('button');

    var indicador = document.createElement('div');
    indicador.className = 'carrusel__indicador';
    indicador.innerHTML = '<div class="carrusel__puntos"></div><p class="carrusel__contador" aria-live="polite"></p>';
    lista.parentNode.insertBefore(indicador, lista.nextSibling);
    var puntos = indicador.querySelector('.carrusel__puntos');
    var contador = indicador.querySelector('.carrusel__contador');

    lista.classList.add('carrusel');

    // role, aria y tabindex solo mientras de verdad es un carrusel
    function aplicarModo() {
      var esCarrusel = celular.matches && !vistaLista();
      lista.classList.toggle('carrusel--lista', vistaLista());
      botonVista.textContent = vistaLista() ? 'Ver como carrusel' : 'Ver como lista';
      if (esCarrusel) {
        lista.setAttribute('role', 'region');
        lista.setAttribute('aria-roledescription', 'carrusel');
        lista.setAttribute('aria-label', etiqueta);
        lista.tabIndex = 0;
      } else {
        lista.removeAttribute('role');
        lista.removeAttribute('aria-roledescription');
        lista.removeAttribute('tabindex');
      }
    }

    function pintarIndicador() {
      var total = tarjetas.length;
      barra.hidden = indicador.hidden = total === 0;
      contador.textContent = total ? (activa + 1) + ' de ' + total : '';
      puntos.querySelectorAll('.carrusel__punto').forEach(function (punto, i) {
        punto.setAttribute('aria-current', String(i === activa));
      });
      // La misma detección marca la tarjeta activa (los estilos solo la usan en celular)
      tarjetas.forEach(function (t, i) { t.classList.toggle('activa', i === activa); });
    }

    // La tarjeta activa es la más visible dentro del carrusel
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { proporciones.set(e.target, e.intersectionRatio); });
      var mejor = 0, maximo = -1;
      tarjetas.forEach(function (t, i) {
        var p = proporciones.get(t) || 0;
        if (p > maximo + 0.01) { maximo = p; mejor = i; }
      });
      if (mejor !== activa) { activa = mejor; pintarIndicador(); }
    }, { root: lista, threshold: [0, 0.25, 0.5, 0.75, 1] });

    // Rearma puntos y observación cuando cambian las tarjetas visibles
    function actualizar() {
      var nuevas = Array.prototype.filter.call(lista.children, function (el) { return !el.hidden; });
      var iguales = nuevas.length === tarjetas.length && nuevas.every(function (t, i) { return t === tarjetas[i]; });
      if (iguales) return;
      observador.disconnect();
      proporciones.clear();
      tarjetas.forEach(function (t) { t.classList.remove('activa'); });
      tarjetas = nuevas;
      tarjetas.forEach(function (t) { observador.observe(t); });
      activa = 0;
      lista.scrollLeft = 0;
      puntos.innerHTML = tarjetas.map(function (t, i) {
        return '<button type="button" class="carrusel__punto" data-indice="' + i + '" aria-label="Ir a la tarjeta ' + (i + 1) + ' de ' + tarjetas.length + '"></button>';
      }).join('');
      pintarIndicador();
    }

    function irA(indice) {
      var tarjeta = tarjetas[Math.max(0, Math.min(tarjetas.length - 1, indice))];
      if (!tarjeta) return;
      lista.scrollTo({ left: tarjeta.offsetLeft - tarjetas[0].offsetLeft, behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
    }

    puntos.addEventListener('click', function (e) {
      var punto = e.target.closest('.carrusel__punto');
      if (punto) irA(Number(punto.dataset.indice));
    });

    // Con el foco en el carrusel: flechas, Inicio y Fin
    lista.addEventListener('keydown', function (e) {
      if (e.target !== lista || lista.classList.contains('carrusel--lista') || !celular.matches) return;
      var destino = { ArrowRight: activa + 1, ArrowLeft: activa - 1, Home: 0, End: tarjetas.length - 1 }[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      irA(destino);
    });

    botonVista.addEventListener('click', function () {
      vistaMemoria = vistaLista() ? 'carrusel' : 'lista';
      try { localStorage.setItem(CLAVE_VISTA, vistaMemoria); } catch (err) {}
      carruseles.forEach(function (c) { c.aplicarModo(); });
      botonVista.focus();
    });

    // Las páginas vuelven a pintar con innerHTML o filtran con hidden: basta con observar eso
    new MutationObserver(actualizar).observe(lista, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    celular.addEventListener('change', aplicarModo);

    var instancia = { actualizar: actualizar, aplicarModo: aplicarModo, irA: irA };
    carruseles.push(instancia);
    aplicarModo();
    actualizar();
    return instancia;
  }

  // ---------- Ventana: hoja inferior o diálogo centrado ----------
  // crearHoja arma un <dialog> con cabecera (asa, título y X), cuerpo y pie.
  // Se cierra con la X, el fondo, Escape o deslizando hacia abajo; bloquea el scroll,
  // atrapa el foco y al cerrar lo devuelve a quien la abrió. En celular es una hoja
  // inferior; con { adaptable: true } en computador es un diálogo centrado.
  // Devuelve { elemento, cuerpo, pie, abrir, cerrar }. abrir(origen) recibe el botón al que vuelve
  // el foco (Safari no enfoca los botones al hacer clic); cerrar(false) cierra sin animar ni mover el foco.
  var ICONO_CERRAR = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var CIERRE_HOJA = 250; // ms, igual que la animación de cierre en styles.css
  var hojasCreadas = 0;

  function crearHoja(opciones) {
    var n = ++hojasCreadas;
    var celular = window.matchMedia('(max-width: 859px)');
    var hoja = document.createElement('dialog');
    hoja.className = 'hoja' + (opciones.adaptable ? ' hoja--adaptable' : '') + (opciones.clase ? ' ' + opciones.clase : '');
    hoja.setAttribute('role', 'dialog');
    hoja.setAttribute('aria-modal', 'true');
    hoja.setAttribute('aria-labelledby', 'hoja-titulo-' + n);
    hoja.innerHTML =
      '<div class="hoja__cabecera">' +
        '<span class="hoja__asa" aria-hidden="true"></span>' +
        '<h2 class="hoja__titulo" id="hoja-titulo-' + n + '">' + escapar(opciones.titulo) + '</h2>' +
        '<button type="button" class="boton-icono gesto-cerrar hoja__cerrar" aria-label="' + escapar(opciones.etiquetaCerrar || 'Cerrar') + '">' + ICONO_CERRAR + '</button>' +
      '</div>' +
      '<div class="hoja__cuerpo"></div>' +
      '<div class="hoja__pie" hidden></div>';
    document.body.appendChild(hoja);
    var cabecera = hoja.querySelector('.hoja__cabecera');
    var abridor = null;

    function abrir(origen) {
      abridor = origen && origen.nodeType === 1 ? origen : document.activeElement;
      hoja.classList.remove('hoja--cerrando');
      hoja.style.transform = '';
      hoja.showModal();
      document.documentElement.classList.add('hoja-abierta');
      hoja.querySelector('.hoja__cerrar').focus();
    }

    function cerrar(devolverFoco) {
      if (!hoja.open || hoja.classList.contains('hoja--cerrando')) return;
      function terminar() {
        hoja.classList.remove('hoja--cerrando');
        hoja.style.transform = '';
        hoja.close();
        document.documentElement.classList.remove('hoja-abierta');
        if (devolverFoco !== false && abridor && abridor.offsetParent !== null) abridor.focus();
      }
      if (devolverFoco === false || sinMovimiento.matches) { terminar(); return; }
      hoja.classList.add('hoja--cerrando');
      setTimeout(terminar, CIERRE_HOJA);
    }

    hoja.querySelector('.hoja__cerrar').addEventListener('click', cerrar);
    // Escape dispara «cancel»: se cierra con la misma animación
    hoja.addEventListener('cancel', function (e) { e.preventDefault(); cerrar(); });
    // Un clic directo sobre el diálogo (no sobre su contenido) es un clic en el fondo
    hoja.addEventListener('click', function (e) { if (e.target === hoja) cerrar(); });

    // El foco da la vuelta dentro de la ventana
    hoja.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var enfocables = Array.prototype.filter.call(
        hoja.querySelectorAll('button, select, input, a[href], [tabindex]:not([tabindex="-1"])'),
        function (el) { return !el.disabled && el.offsetParent !== null; });
      var primero = enfocables[0], ultimo = enfocables[enfocables.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    });

    // Deslizar hacia abajo desde la cabecera (solo como hoja inferior): más de 80px cierra
    var inicioY = null, arrastre = 0;
    cabecera.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || (opciones.adaptable && !celular.matches)) return;
      inicioY = e.clientY;
      arrastre = 0;
      cabecera.setPointerCapture(e.pointerId);
      hoja.classList.add('hoja--arrastrando');
    });
    cabecera.addEventListener('pointermove', function (e) {
      if (inicioY === null) return;
      arrastre = Math.max(0, e.clientY - inicioY);
      hoja.style.transform = 'translateY(' + arrastre + 'px)';
    });
    function soltar() {
      if (inicioY === null) return;
      inicioY = null;
      hoja.classList.remove('hoja--arrastrando');
      if (arrastre > 80) cerrar();
      else hoja.style.transform = '';
    }
    cabecera.addEventListener('pointerup', soltar);
    cabecera.addEventListener('pointercancel', soltar);

    return { elemento: hoja, cuerpo: hoja.querySelector('.hoja__cuerpo'), pie: hoja.querySelector('.hoja__pie'), abrir: abrir, cerrar: cerrar };
  }

  // ---------- Hoja inferior de filtros (celular) ----------
  // Bajo 860px, `panel` (los filtros de la página) se oculta y en su lugar aparece
  // un botón «Filtros» que abre una hoja inferior (crearHoja) con ese mismo panel adentro.
  // Como es el mismo elemento, los filtros tienen un solo estado en celular y computador.
  // opciones: { titulo, activos() → cantidad de filtros activos, contar() → resultados,
  //             textoVer(n) → texto del botón primario, limpiar() }
  // Devuelve { actualizar, abrir, cerrar }: llama a actualizar() cada vez que filtres.
  var ICONO_FILTRO = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"></path></svg>';

  function hojaFiltros(panel, opciones) {
    var celular = window.matchMedia('(max-width: 859px)');
    var marca = document.createComment('filtros'); // donde vuelve el panel en computador
    panel.parentNode.insertBefore(marca, panel);

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton boton--contorno boton-filtros';
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.innerHTML = ICONO_FILTRO + '<span data-texto>Filtros</span>';
    panel.parentNode.insertBefore(boton, marca);

    var hoja = crearHoja({ titulo: opciones.titulo || 'Filtros', etiquetaCerrar: 'Cerrar filtros' });
    hoja.pie.hidden = false;
    hoja.pie.innerHTML =
      '<button type="button" class="boton boton--contorno hoja__limpiar">Limpiar <span class="boton__punto" aria-hidden="true"></span></button>' +
      '<button type="button" class="boton boton--primario hoja__ver"><span data-texto></span> <span class="boton__punto" aria-hidden="true"></span></button>';

    function actualizar() {
      var activos = opciones.activos();
      boton.querySelector('[data-texto]').textContent = activos ? 'Filtros · ' + activos : 'Filtros';
      boton.setAttribute('aria-label', activos ? 'Filtros, ' + activos + (activos === 1 ? ' activo' : ' activos') : 'Filtros');
      hoja.pie.querySelector('.hoja__ver [data-texto]').textContent = opciones.textoVer(opciones.contar());
    }

    function abrir() { actualizar(); hoja.abrir(boton); }

    // En celular el panel vive dentro de la hoja; en computador vuelve a su lugar
    function ubicar() {
      if (celular.matches) {
        hoja.cuerpo.appendChild(panel);
      } else {
        hoja.cerrar(false);
        marca.parentNode.insertBefore(panel, marca);
      }
    }

    boton.addEventListener('click', abrir);
    hoja.pie.querySelector('.hoja__ver').addEventListener('click', hoja.cerrar);
    hoja.pie.querySelector('.hoja__limpiar').addEventListener('click', function () { opciones.limpiar(); actualizar(); });

    celular.addEventListener('change', ubicar);
    ubicar();
    actualizar();
    return { actualizar: actualizar, abrir: abrir, cerrar: hoja.cerrar };
  }

  // ---------- Recomendador «¿Qué hacemos hoy?» ----------
  // recomendarActividades(criterios) es la única lógica de recomendación: la ventana solo
  // le pasa los criterios y pinta lo que devuelve. Para usar una IA, basta con reemplazar
  // esta función manteniendo la misma entrada y salida.
  //   criterios: { edad: 6–12 o null, lugar: 'casa' | 'aire-libre' | '', minutos: 15 | 30 | 45 | 60 }
  //   devuelve hasta 3: [{ actividad, exacta, motivo }]
  // Primero las exactas (edad, lugar y sin pasarse del tiempo), las que mejor aprovechan
  // el tiempo arriba; después las cercanas (hasta 2 años de diferencia, otro lugar o
  // hasta 15 min de más). Si ninguna calza, devuelve [].
  var MAX_RECOMENDADAS = 3;

  function recomendarActividades(criterios) {
    var edadPedida = Number(criterios.edad) || null;
    var lugar = criterios.lugar || '';
    var minutos = Number(criterios.minutos) || 60;

    return DATOS.actividades
      .map(function (a) {
        var distanciaEdad = !edadPedida ? 0 : Math.max(0, a.edad[0] - edadPedida, edadPedida - a.edad[1]);
        var lugarOk = !lugar || a.lugar === lugar;
        var exceso = Math.max(0, a.duracion - minutos);
        var exacta = distanciaEdad === 0 && lugarOk && exceso === 0;
        var puntaje = exacta
          ? (minutos - a.duracion) / minutos + (a.edad[1] - a.edad[0]) / 100
          : 10 + distanciaEdad * 3 + (lugarOk ? 0 : 2) + exceso / 5;
        return { actividad: a, exacta: exacta, cercana: distanciaEdad <= 2 && exceso <= 15, puntaje: puntaje };
      })
      .filter(function (r) { return r.exacta || r.cercana; })
      .sort(function (x, y) { return x.puntaje - y.puntaje; })
      .slice(0, MAX_RECOMENDADAS)
      .map(function (r) {
        return { actividad: r.actividad, exacta: r.exacta, motivo: motivoRecomendacion(r.actividad, edadPedida, minutos) };
      });
  }

  // «Para 9 años · Se hace en el living · 30 de tus 45 min»
  function motivoRecomendacion(a, edadPedida, minutos) {
    var partes = [];
    if (edadPedida) {
      partes.push(edadPedida >= a.edad[0] && edadPedida <= a.edad[1]
        ? 'Para ' + edadPedida + ' años'
        : 'Pensada para ' + edad(a));
    }
    partes.push(a.lugar === 'casa' ? 'Se hace en el living' : 'Se hace al aire libre');
    partes.push(a.duracion <= minutos
      ? a.duracion + ' de tus ' + minutos + ' min'
      : 'Toma ' + a.duracion + ' min, ' + (a.duracion - minutos) + ' más de los que tienen');
    return partes.join(' · ');
  }

  var CLAVE_RECOMENDADOR = 'guikidd-recomendador';
  var LUGARES_RECOMENDADOR = [
    { valor: 'casa', texto: 'Living o interior' },
    { valor: 'aire-libre', texto: 'Patio o exterior' },
    { valor: '', texto: 'Cualquiera' }
  ];
  var MINUTOS_RECOMENDADOR = [15, 30, 45, 60];
  var ICONO_DESTELLO = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M11 3l1.9 5.6L18.5 10.5l-5.6 1.9L11 18l-1.9-5.6L3.5 10.5l5.6-1.9z"></path><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path></svg>';
  var recomendadorMemoria = null;
  var abrirRecomendador = null; // la expone Guikidd.abrirRecomendador(origen)

  function criteriosGuardados() {
    try {
      var texto = localStorage.getItem(CLAVE_RECOMENDADOR);
      if (texto) return JSON.parse(texto);
    } catch (err) {}
    return recomendadorMemoria;
  }

  function guardarCriterios(criterios) {
    recomendadorMemoria = criterios;
    try { localStorage.setItem(CLAVE_RECOMENDADOR, JSON.stringify(criterios)); } catch (err) {}
  }

  // Botón en la barra (en celular, solo ícono junto al menú y primera opción del menú)
  // y ventana con las tres preguntas; los resultados se muestran en la misma ventana.
  function prepararRecomendador() {
    var nav = document.querySelector('.nav');
    var acciones = nav && nav.querySelector('.nav__acciones');
    if (!acciones) return;

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton gesto-destello nav__recomendar';
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.setAttribute('aria-label', '¿Qué hacemos hoy?');
    boton.innerHTML = ICONO_DESTELLO + '<span class="nav__recomendar-texto">¿Qué hacemos hoy?</span>';
    acciones.insertBefore(boton, acciones.querySelector('.perfil'));

    var menuPanel = document.getElementById('menu-principal');
    if (menuPanel) {
      var opcionMenu = document.createElement('button');
      opcionMenu.type = 'button';
      opcionMenu.className = 'nav__panel-link nav__panel-recomendar';
      opcionMenu.setAttribute('aria-haspopup', 'dialog');
      opcionMenu.innerHTML = ICONO_DESTELLO + '¿Qué hacemos hoy?';
      menuPanel.insertBefore(opcionMenu, menuPanel.firstChild);
      // Cierra el menú (el foco queda en su botón) y abre la ventana
      opcionMenu.addEventListener('click', function () {
        var botonMenu = nav.querySelector('.nav__menu');
        botonMenu.click();
        abrir(botonMenu);
      });
    }

    var ventana = crearHoja({ titulo: '¿Qué hacemos hoy?', etiquetaCerrar: 'Cerrar recomendador', adaptable: true, clase: 'recomendador' });
    var cuerpo = ventana.cuerpo, pie = ventana.pie;
    pie.hidden = false;

    function radios(nombre, opciones, elegido) {
      return '<div class="opciones">' + opciones.map(function (o) {
        return '<label class="opcion"><input type="radio" name="' + nombre + '" value="' + escapar(o.valor) + '"' +
          (o.datos || '') + (String(o.valor) === String(elegido) ? ' checked' : '') + '><span>' + escapar(o.texto) + '</span></label>';
      }).join('') + '</div>';
    }

    function pintarPreguntas() {
      var guardados = criteriosGuardados() || {};
      var hijos = (perfil() || {}).hijos || [];
      var elegido = hijoElegido();
      var para;
      if (hijos.length) {
        // El valor es la posición del hijo o hija; si cambió la lista, se busca por nombre
        var indice = hijos.map(function (h) { return h.nombre; }).indexOf(guardados.nombre);
        if (indice === -1) indice = elegido ? elegido.indice : 0;
        para = radios('para', hijos.map(function (h, i) {
          return { valor: i, texto: h.nombre + ' · ' + h.edad + ' años' };
        }), indice);
      } else {
        var edades = [];
        for (var e = 6; e <= 12; e++) edades.push({ valor: e, texto: e + ' años' });
        para = radios('para', edades, guardados.edad || 8);
      }

      cuerpo.innerHTML =
        '<form class="recomendador__form" id="recomendador-form" novalidate>' +
          '<p class="recomendador__intro">Responde tres preguntas y te sugerimos actividades sin pantallas para hoy.</p>' +
          '<fieldset class="reaccion"><legend class="campo__etiqueta">¿Para quién?</legend>' + para + '</fieldset>' +
          '<fieldset class="reaccion"><legend class="campo__etiqueta">¿Dónde?</legend>' +
            radios('lugar', LUGARES_RECOMENDADOR, guardados.lugar !== undefined ? guardados.lugar : '') + '</fieldset>' +
          '<fieldset class="reaccion"><legend class="campo__etiqueta">¿Cuánto tiempo tienen?</legend>' +
            radios('minutos', MINUTOS_RECOMENDADOR.map(function (m) { return { valor: m, texto: m + ' min' }; }), guardados.minutos || 30) + '</fieldset>' +
        '</form>';
      pie.hidden = false;
      pie.classList.add('hoja__pie--columna');
      pie.innerHTML = '<button type="submit" form="recomendador-form" class="boton boton--primario hoja__ver">Recomendar <span class="boton__punto" aria-hidden="true"></span></button>' +
        '<p class="separador-o" aria-hidden="true"><span>o</span></p>' +
        '<button type="button" class="ia-boton" data-ia>' +
          '<span class="ia-boton__icono" aria-hidden="true">' + ICONO_DESTELLO + '</span>' +
          '<span class="ia-boton__texto"><span class="ia-boton__titulo">Crear una actividad a tu medida</span>' +
          '<span class="ia-boton__bajada">Con inteligencia artificial, según los intereses de tu familia</span></span>' +
          '<span class="chip chip--morado">Próximamente</span>' +
        '</button>';
      cuerpo.querySelector('form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        recomendar(ev.target, hijos);
      });
      cuerpo.scrollTop = 0;
    }

    function recomendar(form, hijos) {
      var valorPara = form.querySelector('[name="para"]:checked').value;
      var hijo = hijos.length ? hijos[Number(valorPara)] : null;
      var criterios = {
        nombre: hijo ? hijo.nombre : '',
        edad: hijo ? hijo.edad : Number(valorPara),
        lugar: form.querySelector('[name="lugar"]:checked').value,
        minutos: Number(form.querySelector('[name="minutos"]:checked').value)
      };
      guardarCriterios(criterios);
      pintarResultados(criterios, recomendarActividades(criterios));
    }

    function pintarResultados(criterios, resultados) {
      var lugar = LUGARES_RECOMENDADOR.filter(function (l) { return l.valor === criterios.lugar; })[0];
      var resumen = [criterios.nombre ? 'Para ' + criterios.nombre + ' (' + criterios.edad + ' años)' : 'Para ' + criterios.edad + ' años',
        lugar.valor ? lugar.texto : 'Cualquier lugar', criterios.minutos + ' min'].join(' · ');
      var hayExactas = resultados.some(function (r) { return r.exacta; });

      cuerpo.innerHTML =
        '<h3 class="recomendador__titulo" tabindex="-1">' + (resultados.length ? (hayExactas ? 'Les recomendamos' : 'No hay una exacta, pero estas se acercan') : 'No encontramos actividades') + '</h3>' +
        '<p class="recomendador__intro">' + escapar(resumen) + '</p>' +
        (resultados.length
          ? '<ol class="recomendaciones">' + resultados.map(function (r) {
              return '<li class="recomendacion tarjeta-viva">' +
                (r.exacta ? '' : '<span class="chip chip--ambar">Opción cercana</span>') +
                '<a class="recomendacion__titulo" href="' + enlace(r.actividad) + '">' + escapar(r.actividad.titulo) + FLECHA_TARJETA + '</a>' +
                '<p class="recomendacion__motivo">' + escapar(r.motivo) + '</p>' +
              '</li>';
            }).join('') + '</ol>'
          : '<div class="sin-resultados recomendador__vacio">' +
              '<p class="sin-resultados__texto">Ninguna actividad calza con estas respuestas. Prueba con más tiempo o con otro lugar, o revisa todo el directorio.</p>' +
              '<a href="actividades.html" class="boton boton--contorno">Ir al directorio <span class="boton__punto" aria-hidden="true"></span></a>' +
            '</div>');
      pie.classList.remove('hoja__pie--columna');
      pie.innerHTML = '<button type="button" class="boton boton--contorno hoja__ver" data-cambiar>Cambiar respuestas <span class="boton__punto" aria-hidden="true"></span></button>';
      cuerpo.scrollTop = 0;
      cuerpo.querySelector('.recomendador__titulo').focus();
    }

    // «Crear una actividad a tu medida» (próximamente): se muestra en la misma ventana, sin
    // borrar el formulario, así «Volver» lo deja tal como estaba y devuelve el foco al botón morado
    function mostrarProximamente() {
      var form = cuerpo.querySelector('.recomendador__form');
      if (!form) return;
      form.hidden = true;
      pie.hidden = true;
      var vista = document.createElement('div');
      vista.className = 'proximamente';
      vista.innerHTML =
        '<div class="proximamente__personajes" aria-hidden="true">' +
          '<span class="barra proximamente__barra proximamente__barra--morado">' + OJOS.medialunas() + '</span>' +
          '<span class="barra proximamente__barra proximamente__barra--verde">' + OJOS.inclinados() + '</span>' +
          '<span class="barra proximamente__barra proximamente__barra--ambar">' + OJOS.felices() + '</span>' +
        '</div>' +
        '<span class="chip chip--morado">Próximamente</span>' +
        '<h3 class="recomendador__titulo" tabindex="-1">Actividades creadas a tu medida</h3>' +
        '<p class="recomendador__intro">Estamos preparando una herramienta que, con ayuda de inteligencia artificial, propondrá actividades sin pantallas según la edad, los intereses y los materiales de tu familia.</p>' +
        '<button type="button" class="boton boton--contorno" data-volver>' +
          '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>' +
          'Volver</button>';
      cuerpo.appendChild(vista);
      cuerpo.scrollTop = 0;
      vista.querySelector('.recomendador__titulo').focus();
      vista.querySelector('[data-volver]').addEventListener('click', function () {
        vista.remove();
        form.hidden = false;
        pie.hidden = false;
        pie.querySelector('[data-ia]').focus();
      });
    }

    pie.addEventListener('click', function (e) {
      if (e.target.closest('[data-ia]')) { mostrarProximamente(); return; }
      if (!e.target.closest('[data-cambiar]')) return;
      pintarPreguntas();
      var marcado = cuerpo.querySelector('input:checked');
      if (marcado) marcado.focus();
    });

    function abrir(origen) {
      pintarPreguntas();
      ventana.abrir(origen);
    }
    boton.addEventListener('click', function () { abrir(boton); });
    abrirRecomendador = abrir;
  }
  prepararRecomendador();

  // ---------- Búsqueda en datos.js (sin servidor) ----------
  // buscarTexto(texto) busca en artículos y actividades por título, resumen (descripcion),
  // categoría (o enfoque), edad (un número de 6 a 12 cae en el rango de la actividad) y
  // materiales, sin distinguir tildes ni mayúsculas. Cada palabra debe aparecer en algún
  // campo; primero quedan las coincidencias en el título.
  //   devuelve [{ item, tipo: 'articulo' | 'actividad', enTitulo, campo }] ordenado
  // (Se llama buscarTexto porque buscar(id) ya trae un contenido por su id.)
  var PALABRAS_VACIAS = ['a', 'al', 'con', 'de', 'del', 'el', 'en', 'la', 'las', 'los', 'para', 'por', 'un', 'una', 'y', 'ano', 'anos'];
  var PAGINA_BUSQUEDA = 'buscar.html';

  // Sin tildes y en minúscula, carácter por carácter: conserva las posiciones del texto original
  function normalizar(texto) {
    return Array.from(String(texto || '')).map(function (c) {
      var n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      return n.length === 1 ? n : c.toLowerCase().charAt(0);
    }).join('');
  }

  function palabrasDe(texto) {
    var todas = normalizar(texto).split(/[^a-z0-9ñ]+/).filter(Boolean);
    var utiles = todas.filter(function (p) { return PALABRAS_VACIAS.indexOf(p) === -1; });
    return utiles.length ? utiles : todas;
  }

  function camposDe(item) {
    var esActividad = item.tipo === 'actividad';
    var campos = [
      { nombre: 'titulo', peso: 3, texto: normalizar(item.titulo) },
      { nombre: 'resumen', peso: 2, texto: normalizar(item.descripcion) },
      { nombre: 'categoria', peso: 1, texto: normalizar(esActividad ? DATOS.enfoques[item.enfoque] : categoriasDe(item).join(' · ')) }
    ];
    if (esActividad) {
      campos.push({ nombre: 'materiales', peso: 1, texto: normalizar(item.materiales.map(function (m) { return m.nombre; }).join(' · ')) });
    }
    return campos;
  }

  function buscarTexto(texto) {
    var palabras = palabrasDe(texto);
    if (!palabras.length) return [];
    var frase = normalizar(texto).trim();

    return DATOS.articulos.concat(DATOS.actividades)
      .map(function (item) {
        var campos = camposDe(item);
        var puntaje = 0, campoPrincipal = null;
        var todas = palabras.every(function (p) {
          var mejor = null;
          campos.forEach(function (c) {
            if (c.texto.indexOf(p) !== -1 && (!mejor || c.peso > mejor.peso)) mejor = c;
          });
          // Un número de 6 a 12 también coincide con el rango de edad de la actividad
          var numero = Number(p);
          if (!mejor && item.tipo === 'actividad' && numero >= 6 && numero <= 12 && numero >= item.edad[0] && numero <= item.edad[1]) {
            mejor = { nombre: 'edad', peso: 1 };
          }
          if (!mejor) return false;
          puntaje += mejor.peso;
          if (!campoPrincipal || mejor.peso > campoPrincipal.peso) campoPrincipal = mejor;
          return true;
        });
        if (!todas) return null;
        var enTitulo = campos[0].texto.indexOf(frase) !== -1;
        if (enTitulo) puntaje += 10;
        return { item: item, tipo: item.tipo, enTitulo: enTitulo, campo: campoPrincipal.nombre, puntaje: puntaje };
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.puntaje - a.puntaje || a.item.titulo.localeCompare(b.item.titulo, 'es'); })
      .map(function (r) { return { item: r.item, tipo: r.tipo, enTitulo: r.enTitulo, campo: r.campo }; });
  }

  // Escapa `texto` y pone en <strong> cada palabra de la consulta que aparezca
  function resaltar(texto, consulta) {
    texto = String(texto || '');
    var normal = normalizar(texto), marcas = [];
    palabrasDe(consulta).forEach(function (p) {
      var desde = normal.indexOf(p);
      while (desde !== -1) {
        marcas.push([desde, desde + p.length]);
        desde = normal.indexOf(p, desde + p.length);
      }
    });
    if (!marcas.length) return escapar(texto);
    marcas.sort(function (a, b) { return a[0] - b[0]; });
    var unidas = [marcas[0]];
    marcas.slice(1).forEach(function (m) {
      var ultima = unidas[unidas.length - 1];
      if (m[0] <= ultima[1]) ultima[1] = Math.max(ultima[1], m[1]); else unidas.push(m);
    });
    var html = '', cursor = 0, letras = Array.from(texto);
    unidas.forEach(function (m) {
      html += escapar(letras.slice(cursor, m[0]).join('')) + '<strong>' + escapar(letras.slice(m[0], m[1]).join('')) + '</strong>';
      cursor = m[1];
    });
    return html + escapar(letras.slice(cursor).join(''));
  }

  function enlaceBusqueda(texto) { return PAGINA_BUSQUEDA + '?q=' + encodeURIComponent(String(texto || '').trim()); }

  // ---------- Buscador con sugerencias (patrón combobox) ----------
  // Se activa solo en todo form[role="search"] con un input[type="search"]: la barra
  // (lupa), el menú del celular, el Inicio y buscar.html. Desde la segunda letra muestra
  // hasta 5 sugerencias agrupadas y «Ver todos los resultados». Flechas para moverse,
  // Enter para abrir la sugerencia activa (o la página de resultados) y Escape para
  // cerrar la lista (otra vez Escape borra el texto). Con { estatica: true } la lista va
  // bajo el formulario en vez de flotar (dentro de ventanas y del menú).
  var MAX_SUGERENCIAS = 5;
  var ESPERA_BUSCAR = 1300; // ms que la lupa mira a los lados antes de ir a buscar.html
  var buscadoresCreados = 0;

  function prepararBuscador(form, opciones) {
    var input = form.querySelector('input[type="search"]');
    if (!input || form.dataset.buscador) return;
    form.dataset.buscador = 'listo';
    opciones = opciones || {};
    var n = ++buscadoresCreados;
    var lista = document.createElement('div');
    lista.className = 'sugerencias' + (opciones.estatica ? ' sugerencias--estatica' : '');
    lista.id = 'sugerencias-' + n;
    lista.setAttribute('role', 'listbox');
    lista.setAttribute('aria-label', 'Sugerencias de búsqueda');
    lista.hidden = true;
    if (opciones.estatica) form.parentNode.insertBefore(lista, form.nextSibling);
    else form.appendChild(lista);

    // La lupa decorativa de la barra pasa a ser la lupa con ojo
    var lupa = form.querySelector(':scope > svg');
    if (lupa && !lupa.classList.contains('lupa-ojo')) lupa.outerHTML = ICONO_BUSCAR;
    // «Buscando…» o «Escribe qué quieres buscar», bajo la barra
    var estado = document.createElement('p');
    estado.className = 'buscador__estado';
    estado.setAttribute('aria-live', 'polite');
    var despuesDe = opciones.estatica ? lista : form;
    despuesDe.parentNode.insertBefore(estado, despuesDe.nextSibling);

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', lista.id);
    input.setAttribute('autocomplete', 'off');
    var opcionesLista = [], activa = -1;

    function cerrar() {
      lista.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      activa = -1;
    }

    function meta(r, texto) {
      var i = r.item, base = r.tipo === 'actividad' ? edad(i) + ' · ' + i.duracion + ' min' : categoriasDe(i).join(' · ');
      if (r.campo === 'materiales') {
        var palabras = palabrasDe(texto);
        var material = i.materiales.filter(function (m) {
          var t = normalizar(m.nombre);
          return palabras.some(function (p) { return t.indexOf(p) !== -1; });
        })[0];
        if (material) return base + ' · Usa ' + resaltar(material.nombre.toLowerCase(), texto);
      }
      return resaltar(base, texto);
    }

    function pintar() {
      var texto = input.value;
      if (normalizar(texto).trim().length < 2) { cerrar(); return; }
      var resultados = buscarTexto(texto).slice(0, MAX_SUGERENCIAS);
      var i = 0, html = '';
      [['articulo', 'Artículos'], ['actividad', 'Actividades']].forEach(function (grupo) {
        var delGrupo = resultados.filter(function (r) { return r.tipo === grupo[0]; });
        if (!delGrupo.length) return;
        var idGrupo = lista.id + '-' + grupo[0];
        html += '<div role="group" aria-labelledby="' + idGrupo + '"><p class="sugerencias__grupo" id="' + idGrupo + '" role="presentation">' + grupo[1] + '</p>' +
          delGrupo.map(function (r) {
            return '<div class="sugerencia" role="option" id="' + lista.id + '-' + (i++) + '" aria-selected="false" data-href="' + enlace(r.item) + '">' +
              '<span class="sugerencia__titulo">' + resaltar(r.item.titulo, texto) + '</span>' +
              '<span class="sugerencia__meta">' + meta(r, texto) + '</span></div>';
          }).join('') + '</div>';
      });
      if (!resultados.length) html += '<p class="sugerencias__vacio" role="presentation">No hay coincidencias con «' + escapar(texto.trim()) + '».</p>';
      html += '<div class="sugerencia sugerencia--todos" role="option" id="' + lista.id + '-' + i + '" aria-selected="false" data-href="' + escapar(enlaceBusqueda(texto)) + '">Ver todos los resultados</div>';
      lista.innerHTML = html;
      opcionesLista = Array.prototype.slice.call(lista.querySelectorAll('[role="option"]'));
      activa = -1;
      input.removeAttribute('aria-activedescendant');
      lista.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function marcar(indice) {
      activa = indice;
      opcionesLista.forEach(function (o, j) { o.setAttribute('aria-selected', String(j === indice)); });
      if (indice >= 0) {
        input.setAttribute('aria-activedescendant', opcionesLista[indice].id);
        opcionesLista[indice].scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    input.addEventListener('input', pintar);
    input.addEventListener('focus', function () { if (lista.hidden) pintar(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lista.hidden) pintar();
        if (!opcionesLista.length || lista.hidden) return;
        var total = opcionesLista.length;
        marcar(e.key === 'ArrowDown' ? (activa + 1) % total : (activa <= 0 ? total - 1 : activa - 1));
      } else if (e.key === 'Escape') {
        // Primero cierra la lista; si ya estaba cerrada, borra el texto. No cierra la ventana que la contiene.
        if (!lista.hidden) { e.preventDefault(); e.stopPropagation(); cerrar(); }
        else if (input.value) { e.preventDefault(); e.stopPropagation(); input.value = ''; }
      }
    });

    function limpiarEstado() {
      estado.textContent = '';
      estado.classList.remove('buscador__estado--error');
    }
    form.addEventListener('animationend', function (e) {
      if (e.animationName === 'buscador-sacudir') form.classList.remove('buscador--sacudir');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.classList.contains('buscador--buscando')) return;
      if (!lista.hidden && activa >= 0) { location.href = opcionesLista[activa].dataset.href; return; }
      // Vacío: se sacude, avisa y no navega
      if (!input.value.trim()) {
        estado.textContent = 'Escribe qué quieres buscar';
        estado.classList.add('buscador__estado--error');
        form.classList.remove('buscador--sacudir');
        void form.offsetWidth; // reinicia la sacudida si se repite
        if (!sinMovimiento.matches) form.classList.add('buscador--sacudir');
        input.focus();
        return;
      }
      // Con texto: la lupa mira a los lados, «Buscando…» y luego buscar.html?q=
      cerrar();
      limpiarEstado();
      estado.textContent = 'Buscando…';
      form.classList.add('buscador--buscando');
      var destino = enlaceBusqueda(input.value);
      setTimeout(function () { location.href = destino; }, sinMovimiento.matches ? 400 : ESPERA_BUSCAR);
    });
    input.addEventListener('input', function () {
      if (estado.classList.contains('buscador__estado--error')) limpiarEstado();
    });
    // Al volver con «Atrás», la barra no queda buscando
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      form.classList.remove('buscador--buscando');
      limpiarEstado();
    });

    // El foco se queda en el campo al hacer clic en la lista
    lista.addEventListener('mousedown', function (e) { e.preventDefault(); });
    lista.addEventListener('click', function (e) {
      var opcion = e.target.closest('[role="option"]');
      if (opcion) location.href = opcion.dataset.href;
    });
    input.addEventListener('blur', cerrar);
  }

  // Lupa de la barra (computador): abre una ventana con el buscador
  function prepararBusqueda() {
    var lupa = document.querySelector('.nav__buscar');
    if (lupa) {
      var ventana = crearHoja({ titulo: 'Buscar', etiquetaCerrar: 'Cerrar búsqueda', adaptable: true, clase: 'busqueda-ventana' });
      ventana.cuerpo.innerHTML =
        '<form class="buscador" role="search">' +
          '<label for="ventana-buscar" class="sr-only">Buscar artículos o actividades</label>' + ICONO_BUSCAR +
          '<input id="ventana-buscar" name="q" type="search" placeholder="Emociones, sueño, juego…">' +
          '<button type="submit" class="boton boton--primario">Buscar <span class="boton__punto" aria-hidden="true"></span></button>' +
        '</form>';
      prepararBuscador(ventana.cuerpo.querySelector('form'), { estatica: true });
      lupa.setAttribute('aria-haspopup', 'dialog');
      lupa.addEventListener('click', function () {
        ventana.abrir(lupa);
        ventana.cuerpo.querySelector('input').focus();
      });
    }
    document.querySelectorAll('form[role="search"]').forEach(function (form) {
      prepararBuscador(form, { estatica: !!form.closest('.nav__panel') });
    });
  }
  prepararBusqueda();

  // ---------- Modo invitado: funciones que piden cuenta ----------
  // requiereCuenta(accion, origen, alCerrar) devuelve true si hay cuenta. Como invitado abre
  // la ventana «Para usar esto necesitas una cuenta…» (crearHoja) y devuelve false; alCerrar
  // corre si la cierra sin crear cuenta. Piden cuenta: el Panel parental (con PIN), los códigos
  // de XP, «Añadir a la app» y el Perfil. Los links a esas páginas se interceptan solos, y si
  // un invitado abre una de ellas, la página se tapa y al cerrar vuelve al Inicio.
  var PAGINAS_CON_CUENTA = { 'perfil.html': 'perfil', 'control-parental.html': 'panel', 'panel-parental.html': 'panel' };
  var ICONO_INVITADO = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path></svg>';
  var ventanaCuenta = null, alCerrarCuenta = null;

  function requiereCuenta(accion, origen, alCerrar) {
    if (!esInvitado()) return true;
    if (!ventanaCuenta) {
      ventanaCuenta = crearHoja({ titulo: 'Necesitas una cuenta', etiquetaCerrar: 'Cerrar aviso', adaptable: true, clase: 'ventana-cuenta' });
      ventanaCuenta.cuerpo.innerHTML = '<p class="ventana-cuenta__texto">Para usar esto necesitas una cuenta. Tus guardados se mantendrán.</p>';
      ventanaCuenta.pie.hidden = false;
      ventanaCuenta.pie.innerHTML =
        '<a href="' + PAGINA_INGRESO + '" class="boton boton--primario hoja__ver" data-crear-cuenta>Crear cuenta <span class="boton__punto" aria-hidden="true"></span></a>' +
        '<button type="button" class="boton boton--contorno" data-ahora-no>Ahora no <span class="boton__punto" aria-hidden="true"></span></button>';
      ventanaCuenta.pie.querySelector('[data-ahora-no]').addEventListener('click', ventanaCuenta.cerrar);
      ventanaCuenta.pie.querySelector('[data-crear-cuenta]').addEventListener('click', function () { alCerrarCuenta = null; });
      ventanaCuenta.elemento.addEventListener('close', function () {
        var despues = alCerrarCuenta;
        alCerrarCuenta = null;
        if (despues) despues();
      });
    }
    alCerrarCuenta = alCerrar || null;
    ventanaCuenta.elemento.dataset.accion = accion || '';
    ventanaCuenta.abrir(origen);
    return false;
  }

  // Barra de invitado: «Invitado» en vez de Perfil y un botón «Crear cuenta»
  // (bajo 860px va como primera opción del menú)
  function prepararNavInvitado() {
    if (!esInvitado()) return;
    document.documentElement.classList.add('modo-invitado');
    var acciones = document.querySelector('.nav__acciones');
    if (!acciones) return;
    var perfilLink = acciones.querySelector('.perfil');
    if (perfilLink) {
      var texto = perfilLink.querySelector('.perfil__texto');
      if (texto) texto.textContent = 'Invitado';
      var avatar = perfilLink.querySelector('.perfil__avatar');
      if (avatar) avatar.innerHTML = ICONO_INVITADO;
      perfilLink.setAttribute('aria-label', 'Invitado');
    }
    var crear = document.createElement('a');
    crear.href = PAGINA_INGRESO;
    crear.className = 'boton boton--primario boton--chico nav__crear-cuenta';
    crear.innerHTML = 'Crear cuenta <span class="boton__punto" aria-hidden="true"></span>';
    acciones.insertBefore(crear, perfilLink ? perfilLink.nextSibling : null);
    var panelLinks = document.querySelector('#menu-principal .nav__panel-links');
    if (panelLinks) {
      var opcion = document.createElement('a');
      opcion.href = PAGINA_INGRESO;
      opcion.className = 'nav__panel-link nav__panel-crear';
      opcion.textContent = 'Crear cuenta';
      panelLinks.insertBefore(opcion, panelLinks.firstChild);
    }
  }
  prepararNavInvitado();

  // Links a páginas que piden cuenta
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link || !esInvitado()) return;
    var accion = PAGINAS_CON_CUENTA[link.getAttribute('href').split(/[?#]/)[0]];
    if (!accion) return;
    e.preventDefault();
    requiereCuenta(accion, link);
  });

  // Si un invitado abre directo una página que pide cuenta, se tapa y al cerrar vuelve al Inicio
  (function () {
    var pagina = location.pathname.split('/').pop();
    var accion = PAGINAS_CON_CUENTA[pagina];
    if (!accion || !esInvitado()) return;
    document.documentElement.classList.add('pagina-con-cuenta');
    requiereCuenta(accion, null, function () { location.replace('index.html'); });
  })();

  // ---------- Acciones apilables (celular) ----------
  // Bajo 860px, si los botones de un .acciones--apilables no caben en una fila, se apilan a
  // ancho completo (.acciones--apiladas). Se revisa al cambiar el tamaño o los botones.
  function prepararAccionesApilables() {
    var celular = window.matchMedia('(max-width: 859px)');
    document.querySelectorAll('.acciones--apilables').forEach(function (contenedor) {
      // Se mide sin la clase y se vuelve a poner en el mismo paso, así el tamaño solo
      // cambia cuando cambia el resultado y el ResizeObserver no entra en bucle
      function revisar() {
        contenedor.classList.remove('acciones--apiladas');
        if (!celular.matches) return;
        var tops = Array.prototype.map.call(contenedor.querySelectorAll(':scope > .boton'), function (b) { return b.offsetTop; });
        var noCaben = tops.some(function (t) { return t !== tops[0]; });
        contenedor.classList.toggle('acciones--apiladas', noCaben);
      }
      new ResizeObserver(revisar).observe(contenedor);
      new MutationObserver(revisar).observe(contenedor, { childList: true });
      celular.addEventListener('change', revisar);
      revisar();
    });
  }
  prepararAccionesApilables();

  // ---------- Ficha de actividad en PDF (sin servidor) ----------
  // generarFicha(actividad) arma la plantilla .ficha con los datos de datos.js y la convierte
  // en PDF tamaño carta vertical con html2pdf.js (se carga desde cdnjs solo la primera vez).
  // Devuelve una promesa con el documento jsPDF; quien la usa lo guarda con pdf.save(nombreFicha(act)).
  // Todo cabe en una hoja; si no, el contenido sigue en la siguiente sin cortar un paso,
  // un material ni el bloque de materiales y beneficios.
  var HTML2PDF_URL = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.14.0/html2pdf.bundle.min.js';
  var HTML2PDF_SRI = 'sha384-EaWTV/aVUkLz3tfwg3+5ycX7Q/d9ET9ruOKUgUuFIRUCfzHO1eo2J62a844iWPmY';
  var DIRECCION_WEB = 'guikidd-web.vercel.app';
  var OPCIONES_FICHA = {
    margin: [12, 14, 12, 14], // mm: arriba, derecha, abajo, izquierda
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { scale: 2, useCORS: true }, // el fondo blanco se toma de --blanco al generar
    jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' },
    pagebreak: { mode: ['css'], avoid: ['.ficha__arriba', '.ficha__encabezado', '.ficha__visual', '.ficha__paso', '.ficha__columnas', '.ficha__pie'] }
  };
  var cargaHtml2pdf = null;

  function cargarHtml2pdf() {
    if (window.html2pdf) return Promise.resolve(window.html2pdf);
    if (!cargaHtml2pdf) {
      cargaHtml2pdf = new Promise(function (listo, fallo) {
        var script = document.createElement('script');
        script.src = HTML2PDF_URL;
        script.integrity = HTML2PDF_SRI;
        script.crossOrigin = 'anonymous';
        script.referrerPolicy = 'no-referrer';
        script.onload = function () { window.html2pdf ? listo(window.html2pdf) : fallo(new Error('html2pdf.js no quedó disponible')); };
        script.onerror = function () { cargaHtml2pdf = null; fallo(new Error('No se pudo cargar html2pdf.js')); };
        document.head.appendChild(script);
      });
    }
    return cargaHtml2pdf;
  }

  function nombreFicha(act) { return 'guikidd-' + act.id + '.pdf'; }

  // ---------- Video de la actividad (YouTube, campo video de datos.js) ----------
  // Guikidd.video(contenedor, actividad) pone la miniatura con un botón «Reproducir video» y,
  // al hacer clic, la cambia por el reproductor de youtube-nocookie (con subtítulos en
  // español). Devuelve false si la actividad no tiene un ID de video válido: la página
  // oculta el espacio.
  var ID_VIDEO = /^[A-Za-z0-9_-]{11}$/;
  var ICONO_PLAY = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"></path></svg>';

  function video(contenedor, act) {
    var id = act && act.video;
    if (!id || !ID_VIDEO.test(id)) { contenedor.innerHTML = ''; return false; }
    contenedor.innerHTML =
      '<div class="video">' +
        '<button type="button" class="video__portada" aria-label="Reproducir video">' +
          '<img class="video__miniatura" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy">' +
          '<span class="video__play">' + ICONO_PLAY + '</span>' +
        '</button>' +
      '</div>';
    var marco = contenedor.querySelector('.video');
    marco.querySelector('.video__portada').addEventListener('click', function () {
      var reproductor = document.createElement('iframe');
      reproductor.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&cc_load_policy=1&hl=es&cc_lang_pref=es';
      reproductor.title = 'Video: ' + act.titulo;
      reproductor.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      reproductor.allowFullscreen = true;
      reproductor.setAttribute('loading', 'lazy');
      reproductor.className = 'video__reproductor';
      marco.innerHTML = '';
      marco.appendChild(reproductor);
      reproductor.focus(); // el foco no se pierde al quitar el botón
    });
    return true;
  }

  // Espacio visual bajo el encabezado (donde la página tiene el video): la imagen de la actividad
  // si tiene una. Para agregar un código QR más adelante, este es el lugar: devolver aquí
  // '<figure class="ficha__visual ficha__visual--qr">…</figure>' (los estilos ya lo contemplan).
  // Sin imagen ni QR no devuelve nada, así que no queda un hueco.
  function visualFicha(act) {
    if (!act.imagen) return '';
    // Como fondo con background-size: cover, porque html2canvas no respeta object-fit
    return '<figure class="ficha__visual"><div class="ficha__imagen" role="img" aria-label="' + escapar(act.alt || '') + '"' +
      ' style="background-image: url(\'' + escapar(act.imagen) + '\')"></div></figure>';
  }

  function plantillaFicha(act) {
    // El encabezado y la imagen van lado a lado: así la imagen no agrega alto y la ficha cabe en una hoja
    return '<div class="ficha__arriba">' +
      '<header class="ficha__encabezado">'+
        '<div class="ficha__marca">' +
          '<span class="logo__barras" aria-hidden="true"><span></span><span></span><span></span></span>' +
          '<span class="ficha__logo">Guikidd<span class="logo__punto">.</span></span>' +
          '<span class="ficha__insignia">' + ICONOS.escudo + ' Avalado por psicólogos</span>' +
        '</div>' +
        '<p class="ficha__antetitulo">Ficha de actividad sin pantallas</p>' +
        '<h1 class="ficha__titulo">' + escapar(act.titulo) + '</h1>' +
        '<ul class="ficha__datos">' +
          '<li><strong>Edad:</strong> ' + edad(act) + '</li>' +
          '<li><strong>Duración:</strong> ' + act.duracion + ' min</li>' +
          '<li><strong>Ubicación:</strong> ' + escapar(DATOS.lugares[act.lugar] || '') + '</li>' +
        '</ul>' +
      '</header>' +
      visualFicha(act) +
      '</div>' +
      '<section class="ficha__seccion">' +
        '<h2 class="ficha__subtitulo">Paso a paso</h2>' +
        '<ol class="ficha__pasos">' + (act.pasos || []).map(function (p, i) {
          return '<li class="ficha__paso"><span class="ficha__casilla" aria-hidden="true"></span>' +
            '<span class="ficha__numero">' + (i + 1) + '</span>' +
            '<div><strong>' + escapar(p.titulo) + '</strong><p>' + escapar(p.texto) + '</p></div></li>';
        }).join('') + '</ol>' +
      '</section>' +
      '<div class="ficha__columnas">' +
        '<section class="ficha__seccion">' +
          '<h2 class="ficha__subtitulo">Materiales</h2>' +
          '<ul class="ficha__materiales">' + (act.materiales || []).map(function (m) {
            return '<li class="ficha__material"><span class="ficha__casilla" aria-hidden="true"></span>' +
              '<div><strong>' + escapar(m.nombre) + '</strong>' +
              (m.alternativa ? '<p>Alternativa casera: ' + escapar(m.alternativa) + '</p>' : '') + '</div></li>';
          }).join('') + '</ul>' +
        '</section>' +
        '<section class="ficha__seccion">' +
          '<h2 class="ficha__subtitulo">Beneficios</h2>' +
          '<ul class="ficha__beneficios">' + (act.beneficios || []).map(function (b) {
            return '<li class="ficha__beneficio"><strong>' + escapar(b.titulo) + '</strong><p>' + escapar(b.texto) + '</p></li>';
          }).join('') + '</ul>' +
        '</section>' +
      '</div>' +
      '<footer class="ficha__pie">Más actividades sin pantallas en <strong>' + DIRECCION_WEB + '</strong></footer>';
  }

  function generarFicha(act) {
    return cargarHtml2pdf().then(function (html2pdf) {
      var ficha = document.createElement('article');
      ficha.className = 'ficha';
      ficha.innerHTML = plantillaFicha(act);
      var opciones = JSON.parse(JSON.stringify(OPCIONES_FICHA));
      opciones.html2canvas.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--blanco').trim();
      return html2pdf().set(opciones).from(ficha).toPdf().get('pdf');
    });
  }

  // ---------- Ojos de las barras (componentes reutilizables) ----------
  // Tres estilos de ojos en SVG inline para las barras del logo: medialunas (morado), inclinados
  // (verde) y felices, cerrados (ámbar). Se ponen solos en todo elemento con data-ojos="medialunas |
  // inclinados | felices", o se arman con Guikidd.ojos.medialunas() y los demás. Los blancos usan
  // --blanco y las pupilas --tinta. Cada pupila trae en data-mirar su desplazamiento máximo
  // (en unidades del viewBox); Guikidd.ojos.mirar(svg, progreso) la mueve de 0 a 1.
  // Los clipPath llevan ids únicos, así que puede haber varios ojos en la misma página.
  var ojosCreados = 0;

  function ojosMedialunas() {
    var n = ++ojosCreados, a = 'ojos-' + n + '-a', b = 'ojos-' + n + '-b';
    var izq = 'M100 167V141A71 71 0 0 1 242 141V167Z', der = 'M262 167V141A71 71 0 0 1 404 141V167Z';
    return '<svg class="ojos ojos--medialunas" viewBox="96 66 312 104" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + a + '"><path d="' + izq + '"></path></clipPath><clipPath id="' + b + '"><path d="' + der + '"></path></clipPath></defs>' +
      '<path class="ojos__blanco" d="' + izq + '"></path><path class="ojos__blanco" d="' + der + '"></path>' +
      '<g clip-path="url(#' + a + ')"><circle class="ojos__pupila" cx="210" cy="148" r="31" data-mirar="-14 16"></circle></g>' +
      '<g clip-path="url(#' + b + ')"><circle class="ojos__pupila" cx="372" cy="148" r="31" data-mirar="-14 16"></circle></g>' +
    '</svg>';
  }

  function ojosInclinados() {
    var n = ++ojosCreados, id = function (s) { return 'ojos-' + n + '-' + s; };
    var cortes = ['530,60 710,60 710,187.4 530,151.4', '710,60 890,60 890,149.1 710,187.7'];
    var blancos = [{ cx: 623, cy: 145 }, { cx: 797, cy: 145 }];
    var pupilas = [{ cx: 628, cy: 149, mirar: '-6 14' }, { cx: 792, cy: 149, mirar: '6 14' }];
    var defs = '', cuerpo = '';
    [0, 1].forEach(function (i) {
      defs += '<clipPath id="' + id('corte' + i) + '"><polygon points="' + cortes[i] + '"></polygon></clipPath>' +
        '<clipPath id="' + id('ojo' + i) + '"><circle cx="' + blancos[i].cx + '" cy="' + blancos[i].cy + '" r="72"></circle></clipPath>';
      // El blanco se corta abajo por la diagonal; la pupila, por el blanco y por la misma diagonal
      cuerpo += '<g clip-path="url(#' + id('corte' + i) + ')">' +
        '<circle class="ojos__blanco" cx="' + blancos[i].cx + '" cy="' + blancos[i].cy + '" r="72"></circle>' +
        '<g clip-path="url(#' + id('ojo' + i) + ')"><circle class="ojos__pupila" cx="' + pupilas[i].cx + '" cy="' + pupilas[i].cy + '" r="52" data-mirar="' + pupilas[i].mirar + '"></circle></g>' +
      '</g>';
    });
    return '<svg class="ojos ojos--inclinados" viewBox="540 66 340 126" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + cuerpo + '</svg>';
  }

  function ojosFelices() {
    return '<svg class="ojos ojos--felices" viewBox="1005 100 390 64" aria-hidden="true" focusable="false">' +
      '<path class="ojos__arco" d="M1018 150Q1097 76 1176 150"></path><path class="ojos__arco" d="M1222 150Q1301 76 1380 150"></path>' +
    '</svg>';
  }

  var OJOS = { medialunas: ojosMedialunas, inclinados: ojosInclinados, felices: ojosFelices };

  // progreso de 0 (mirando al frente) a 1 (desplazamiento máximo de data-mirar)
  function mirarOjos(svg, progreso) {
    svg.querySelectorAll('[data-mirar]').forEach(function (pupila) {
      var d = pupila.getAttribute('data-mirar').split(' ').map(Number);
      pupila.setAttribute('transform', 'translate(' + (d[0] * progreso).toFixed(2) + ' ' + (d[1] * progreso).toFixed(2) + ')');
    });
  }

  document.querySelectorAll('[data-ojos]').forEach(function (el) {
    var crear = OJOS[el.getAttribute('data-ojos')];
    if (crear) el.insertAdjacentHTML('beforeend', crear());
  });

  // ---------- Parallax al hacer scroll ----------
  // parallax([{ elemento, velocidad }], { alMover(scroll) }) baja cada elemento velocidad × scroll
  // con la propiedad translate (así se suma a cualquier transform o animación que ya tenga),
  // en un requestAnimationFrame y con listener pasivo. En celular (bajo 860px) se mueve a la mitad.
  // Con prefers-reduced-motion no hace nada y todo queda en su lugar.
  function parallax(capas, opciones) {
    opciones = opciones || {};
    var celular = window.matchMedia('(max-width: 859px)');
    var pendiente = false;
    function pintar() {
      pendiente = false;
      var scroll = sinMovimiento.matches ? 0 : Math.max(0, window.scrollY);
      var factor = celular.matches ? 0.5 : 1;
      capas.forEach(function (c) { c.elemento.style.translate = '0 ' + (scroll * c.velocidad * factor).toFixed(1) + 'px'; });
      if (opciones.alMover) opciones.alMover(scroll);
    }
    function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir, { passive: true });
    sinMovimiento.addEventListener('change', pedir);
    pintar();
  }

  // ---------- Aparición de tarjetas al entrar en pantalla ----------
  // revelarAlEntrar(tarjetas): cada vez que una tarjeta entra en pantalla, aparece en 0,5 s
  // (opacidad de 0,25 a 1) con un pequeño desfase entre las que entran juntas (de izquierda a
  // derecha). Al bajar sube desde 24px abajo; al subir baja desde 24px arriba. Cuando sale por
  // completo de la pantalla vuelve, sin transición, a su estado previo, y se anima de nuevo al
  // volver. Usa la propiedad translate y una animación sin relleno final, así no pisa el hover
  // ni la tarjeta activa del carrusel. En un carrusel de celular se observa el carrusel entero
  // (las tarjetas que están a los lados no cuentan como fuera de pantalla). Con
  // prefers-reduced-motion o sin JavaScript, las tarjetas se ven directo en su estado final.
  var DESFASE_REVELAR = 90; // ms entre tarjetas que entran juntas
  var ENTRADA_REVELAR = 0.15; // parte visible para considerar que la tarjeta entró

  function revelarAlEntrar(tarjetas) {
    if (sinMovimiento.matches || !('IntersectionObserver' in window)) return;
    var celular = window.matchMedia('(max-width: 859px)');
    tarjetas = Array.prototype.slice.call(tarjetas);
    if (!tarjetas.length) return;

    // Dirección del último scroll: decide si la tarjeta entra subiendo o bajando
    var ultimoScroll = window.scrollY, direccion = 'abajo';
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y !== ultimoScroll) direccion = y > ultimoScroll ? 'abajo' : 'arriba';
      ultimoScroll = y;
    }, { passive: true });

    function carruselActivo(tarjeta) {
      return celular.matches ? tarjeta.parentElement.closest('.carrusel:not(.carrusel--lista)') : null;
    }

    function mostrar(grupo) {
      grupo.sort(function (a, b) { return a.getBoundingClientRect().left - b.getBoundingClientRect().left; })
        .forEach(function (t, i) {
          t.style.setProperty('--retraso', (i * DESFASE_REVELAR) + 'ms');
          t.style.setProperty('--desde', direccion === 'abajo' ? '24px' : '-24px');
          t.classList.add('revelada');
        });
    }

    function esconder(t) {
      t.classList.remove('revelada');
    }

    var observador = new IntersectionObserver(function (entradas) {
      var entran = [];
      entradas.forEach(function (e) {
        var objetivo = e.target;
        // La unidad es la tarjeta o, en un carrusel de celular, todas sus tarjetas juntas
        var grupo;
        if (objetivo.classList.contains('revelar')) {
          if (carruselActivo(objetivo)) return; // lo decide el carrusel
          grupo = [objetivo];
        } else {
          if (!celular.matches || objetivo.classList.contains('carrusel--lista')) return;
          grupo = tarjetas.filter(function (t) { return t.parentElement === objetivo; });
        }
        if (e.isIntersecting && e.intersectionRatio >= ENTRADA_REVELAR) {
          grupo.forEach(function (t) { if (!t.classList.contains('revelada') && entran.indexOf(t) === -1) entran.push(t); });
        } else if (!e.isIntersecting) {
          grupo.forEach(esconder);
        }
      });
      if (entran.length) mostrar(entran);
    }, { threshold: [0, ENTRADA_REVELAR] });

    tarjetas.forEach(function (t) { t.classList.add('revelar'); observador.observe(t); });
    tarjetas.map(function (t) { return t.parentElement; })
      .filter(function (lista, i, todas) { return lista.classList.contains('carrusel') && todas.indexOf(lista) === i; })
      .forEach(function (lista) { observador.observe(lista); });
  }

  // ---------- Errores de formulario ----------
  // El mensaje va en el .campo__error que el control nombra en aria-describedby.
  // Al escribir o elegir de nuevo, el error se borra solo.
  function marcarError(control, mensaje) {
    var error = document.getElementById(control.getAttribute('aria-describedby'));
    if (mensaje) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    if (error) error.textContent = mensaje || '';
  }
  ['input', 'change'].forEach(function (tipo) {
    document.addEventListener(tipo, function (e) {
      if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') marcarError(e.target, '');
    });
  });

  // ---------- Editor de hijos e hijas (ingreso y perfil) ----------
  // Una fila por hijo o hija con nombre y edad, ambos obligatorios, de 1 a MAX_HIJOS.
  // Con { quitar: true } cada fila trae su botón «Quitar»; alCambiar(cantidad)
  // avisa cada vez que se agrega o se quita una fila.
  var ICONO_FLECHA = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';
  var filasCreadas = 0;

  function editorHijos(contenedor, opciones) {
    opciones = opciones || {};
    var avisar = opciones.alCambiar || function () {};
    var edades = '';
    for (var e = 6; e <= 12; e++) edades += '<option value="' + e + '">' + e + ' años</option>';

    function filas() { return Array.prototype.slice.call(contenedor.querySelectorAll('.hijo-fila')); }

    // Con varias filas, cada etiqueta lleva su número («Nombre de tu hijo o hija 2»)
    function numerar() {
      var lista = filas(), varios = lista.length > 1;
      lista.forEach(function (fila, i) {
        var numero = varios ? ' ' + (i + 1) : '';
        fila.querySelector('[data-etiqueta="nombre"]').textContent = 'Nombre de tu hijo o hija' + numero;
        fila.querySelector('[data-etiqueta="edad"]').textContent = ' de tu hijo o hija' + numero;
        var quitar = fila.querySelector('.hijo-fila__quitar');
        if (quitar) {
          quitar.hidden = !varios;
          quitar.querySelector('[data-etiqueta="quitar"]').textContent = ' a tu hijo o hija' + numero;
        }
      });
      avisar(lista.length);
    }

    function agregar(hijo) {
      if (filas().length >= MAX_HIJOS) return null;
      var n = ++filasCreadas;
      contenedor.insertAdjacentHTML('beforeend',
        '<div class="hijo-fila">' +
          '<div class="campo">' +
            '<label for="hijo-nombre-' + n + '" class="campo__etiqueta"><span data-etiqueta="nombre"></span> <span class="campo__requerido">(obligatorio)</span></label>' +
            '<div class="campo__control"><input id="hijo-nombre-' + n + '" type="text" autocomplete="off" maxlength="40" aria-describedby="hijo-nombre-' + n + '-error"></div>' +
            '<p class="campo__error" id="hijo-nombre-' + n + '-error" aria-live="polite"></p>' +
          '</div>' +
          '<div class="campo">' +
            '<label for="hijo-edad-' + n + '" class="campo__etiqueta">Edad<span class="sr-only" data-etiqueta="edad"></span></label>' +
            '<div class="campo__control"><select id="hijo-edad-' + n + '" aria-describedby="hijo-edad-' + n + '-error"><option value="">Elegir</option>' + edades + '</select>' + ICONO_FLECHA + '</div>' +
            '<p class="campo__error" id="hijo-edad-' + n + '-error" aria-live="polite"></p>' +
          '</div>' +
          (opciones.quitar ? '<button type="button" class="boton-texto hijo-fila__quitar">Quitar<span class="sr-only" data-etiqueta="quitar"></span></button>' : '') +
        '</div>');
      var fila = contenedor.lastElementChild;
      if (hijo) {
        fila.querySelector('input').value = hijo.nombre || '';
        fila.querySelector('select').value = hijo.edad || '';
      }
      numerar();
      return fila;
    }

    // Quita una fila (nunca la última) y lleva el foco a la fila que queda en su lugar
    function quitar(fila) {
      var lista = filas();
      if (lista.length <= 1) return;
      var siguiente = lista[lista.indexOf(fila) + 1] || lista[lista.indexOf(fila) - 1];
      fila.remove();
      numerar();
      siguiente.querySelector('input').focus();
    }

    function ajustar(cantidad) {
      cantidad = Math.max(1, Math.min(MAX_HIJOS, cantidad));
      while (filas().length < cantidad) agregar();
      while (filas().length > cantidad) { contenedor.lastElementChild.remove(); numerar(); }
    }

    function cargar(hijos) {
      contenedor.innerHTML = '';
      (hijos || []).forEach(agregar);
      if (!filas().length) agregar();
    }

    // Marca los errores y devuelve { hijos, invalido, faltaNombre, faltaEdad }
    // (invalido: primer control con error o null)
    function validar() {
      var hijos = [], invalido = null, faltaNombre = false, faltaEdad = false;
      filas().forEach(function (fila) {
        var nombre = fila.querySelector('input'), edad = fila.querySelector('select');
        if (!nombre.value.trim()) { marcarError(nombre, 'Escribe su nombre.'); invalido = invalido || nombre; faltaNombre = true; }
        if (!edad.value) { marcarError(edad, 'Elige su edad.'); invalido = invalido || edad; faltaEdad = true; }
        hijos.push({ nombre: nombre.value.trim(), edad: Number(edad.value) });
      });
      return { hijos: hijos, invalido: invalido, faltaNombre: faltaNombre, faltaEdad: faltaEdad };
    }

    contenedor.addEventListener('click', function (e) {
      var boton = e.target.closest('.hijo-fila__quitar');
      if (boton) quitar(boton.closest('.hijo-fila'));
    });

    return { agregar: agregar, quitar: quitar, ajustar: ajustar, cargar: cargar, validar: validar,
      cantidad: function () { return filas().length; } };
  }

  // ---------- Ingreso: personajes, contador de hijos y contraseña ----------
  // Los personajes miran el formulario y siguen el cursor (o el campo enfocado); si la
  // contraseña está oculta y la escriben, miran hacia otro lado. Con la contraseña
  // visible, las pupilas siguen el texto.
  // La contraseña solo se valida (mínimo 6 caracteres): nunca se guarda.
  // ---------- Botón «Entrar» con estados (ingreso) ----------
  // Lo usan el formulario del ingreso y la ventana de Google. Estados:
  // - carga: tres barritas con los colores del logo, aria-busy y sin doble clic (ESPERA_CARGA_ENTRAR, simulada)
  // - éxito: fondo --verde, check y «¡Hola, [tutor]!»; los personajes saltan con ojos felices
  //   y tras ESPERA_EXITO_ENTRAR se va al Inicio. Google y la app terminan aquí, en el botón principal.
  // - error: el botón se sacude, los personajes bajan la mirada (DURACION_MIRADA_ABAJO), el aviso
  //   bajo el botón dice qué falta y el foco va al primer campo con error.
  // Con movimiento reducido no hay saltos ni sacudidas: solo cambian el texto y el color.
  var ESPERA_CARGA_ENTRAR = 1200;
  var ESPERA_EXITO_ENTRAR = 1500;
  var DURACION_MIRADA_ABAJO = 1200;
  var ICONO_FLECHA_ENTRAR = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"></path></svg>';
  var ICONO_CHECK_ENTRAR = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>';
  var personajesIngreso = null; // { feliz, abajo }: lo define prepararIngreso
  var entradaPrincipal = null;  // botonEntrar del formulario del ingreso

  // Devuelve { ocupado, cargar, exito, error, limpiarAviso }. `aviso` es el <p aria-live> bajo el botón.
  function botonEntrar(boton, aviso) {
    var texto = boton.textContent.trim();
    var ocupado = false;
    boton.classList.add('boton-entrar', 'boton--flecha');
    boton.innerHTML =
      '<span class="boton-entrar__texto">' + escapar(texto) + ' <span class="boton__punto" aria-hidden="true">' + ICONO_FLECHA_ENTRAR + '</span></span>' +
      '<span class="boton-entrar__carga" aria-hidden="true"><span></span><span></span><span></span></span>' +
      '<span class="boton-entrar__exito">' + ICONO_CHECK_ENTRAR + '<span data-saludo></span></span>';
    var etiqueta = boton.querySelector('.boton-entrar__texto');
    var saludo = boton.querySelector('[data-saludo]');

    // Mientras carga o tras entrar, se ignoran los clics (también el Enter de los campos)
    boton.addEventListener('click', function (e) {
      if (ocupado) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    boton.addEventListener('animationend', function (e) {
      if (e.animationName === 'boton-sacudir') boton.classList.remove('boton-entrar--sacudir');
    });

    function fijar(estado) {
      ocupado = true;
      boton.dataset.estado = estado;
      boton.setAttribute('aria-disabled', 'true');
    }
    return {
      ocupado: function () { return ocupado; },
      limpiarAviso: function () { if (aviso) aviso.textContent = ''; },
      cargar: function () {
        if (aviso) aviso.textContent = '';
        fijar('cargando');
        boton.setAttribute('aria-busy', 'true');
        etiqueta.setAttribute('aria-hidden', 'true');
        boton.setAttribute('aria-label', 'Entrando');
        anunciar('Entrando…');
      },
      exito: function (nombre) {
        fijar('exito');
        boton.removeAttribute('aria-busy');
        boton.removeAttribute('aria-label');
        etiqueta.setAttribute('aria-hidden', 'true');
        saludo.textContent = '¡Hola, ' + nombre + '!';
        anunciar('¡Hola, ' + nombre + '! Entrando al inicio.');
      },
      error: function (mensajes, primero) {
        if (aviso) aviso.textContent = mensajes.join(' ');
        boton.classList.remove('boton-entrar--sacudir');
        void boton.offsetWidth; // reinicia la sacudida si se repite
        if (!sinMovimiento.matches) boton.classList.add('boton-entrar--sacudir');
        if (personajesIngreso) personajesIngreso.abajo();
        if (primero) primero.focus();
      }
    };
  }

  // Qué falta en las filas de hijos o hijas, para el aviso bajo el botón
  function faltantesHijos(resultado) {
    var mensajes = [];
    var cual = resultado.hijos.length > 1 ? 'de cada hijo o hija' : 'de tu hijo o hija';
    if (!resultado.hijos.length) mensajes.push('Agrega al menos un hijo o hija.');
    if (resultado.faltaNombre) mensajes.push('Escribe el nombre ' + cual + '.');
    if (resultado.faltaEdad) mensajes.push('Elige la edad ' + cual + '.');
    return mensajes;
  }

  // Éxito de cualquier forma de entrar: guarda el perfil, el botón principal saluda,
  // los personajes saltan felices y se va al Inicio
  function terminarEntrada(datos) {
    guardarPerfil(datos);
    var nombre = perfil().tutor;
    if (entradaPrincipal) entradaPrincipal.exito(nombre);
    if (personajesIngreso) personajesIngreso.feliz();
    setTimeout(function () { location.replace('index.html'); }, ESPERA_EXITO_ENTRAR);
  }

  function prepararIngreso() {
    var form = document.getElementById('form-ingreso');
    if (!form || !enIngreso || perfil()) return;
    var svg = document.getElementById('personajes');
    var tutor = document.getElementById('ingreso-tutor');
    var clave = document.getElementById('ingreso-clave');
    var verClave = document.getElementById('ver-clave');
    var salida = document.getElementById('cantidad-hijos');
    var menos = document.getElementById('menos-hijos');
    var mas = document.getElementById('mas-hijos');

    var miradaFija = false, temporizadorAbajo = null;

    function actualizarMirada() {
      if (miradaFija) return;
      var visible = clave.type === 'text';
      var escribiendo = document.activeElement === clave || clave.value.length > 0;
      var ocultar = !visible && escribiendo;
      svg.classList.toggle('ocultar', ocultar);
      svg.classList.toggle('mirar', !ocultar);
      var px = visible ? 8 + Math.min(clave.value.length, 16) * 0.6 : 12;
      svg.style.setProperty('--px', px.toFixed(1) + 'px');
    }
    ['input', 'focus', 'blur'].forEach(function (tipo) { clave.addEventListener(tipo, actualizarMirada); });

    verClave.addEventListener('click', function () {
      var mostrar = clave.type === 'password';
      clave.type = mostrar ? 'text' : 'password';
      verClave.setAttribute('aria-pressed', String(mostrar));
      verClave.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
      clave.focus();
      actualizarMirada();
    });

    // Seguir el cursor: solo en modo «mirar» y con la contraseña oculta; cada ojo recibe --dx y --dy
    var ojos = svg.querySelectorAll('.ojo');
    var objetivo = null, pendiente = false;
    var ALCANCE = 14; // cuánto se mueve la pupila, en unidades del dibujo

    function puedeSeguir() { return !miradaFija && svg.classList.contains('mirar') && clave.type !== 'text' && objetivo && !sinMovimiento.matches; }

    function moverPupilas() {
      pendiente = false;
      if (!puedeSeguir()) { svg.classList.remove('seguir'); return; }
      svg.classList.add('seguir');
      ojos.forEach(function (ojo) {
        var r = ojo.getBoundingClientRect();
        var dx = objetivo.x - (r.left + r.width / 2);
        var dy = objetivo.y - (r.top + r.height / 2);
        var d = Math.hypot(dx, dy) || 1;
        var k = Math.min(1, d / 160) * ALCANCE / d; // cerca del ojo se mueve menos
        var px = dx * k, py = dy * k;
        // El personaje ámbar tiene el párpado a medio cerrar: su pupila no sube
        if (ojo.classList.contains('a1') || ojo.classList.contains('a2')) py = Math.max(py, 8);
        ojo.style.setProperty('--dx', px.toFixed(1) + 'px');
        ojo.style.setProperty('--dy', py.toFixed(1) + 'px');
      });
    }
    function pedirMovimiento() { if (!pendiente) { pendiente = true; requestAnimationFrame(moverPupilas); } }

    window.addEventListener('pointermove', function (e) { objetivo = { x: e.clientX, y: e.clientY }; pedirMovimiento(); });
    document.addEventListener('pointerleave', function () { objetivo = null; pedirMovimiento(); });
    window.addEventListener('blur', function () { objetivo = null; pedirMovimiento(); });
    // Con teclado o en celular: miran el campo que se está llenando
    document.addEventListener('focusin', function (e) {
      if (e.target === clave || !e.target.matches('input, select')) return;
      var r = e.target.getBoundingClientRect();
      objetivo = { x: r.left + 40, y: r.top + r.height / 2 };
      pedirMovimiento();
    });
    window.addEventListener('scroll', pedirMovimiento, { passive: true });
    clave.addEventListener('focus', pedirMovimiento);
    clave.addEventListener('blur', pedirMovimiento);
    verClave.addEventListener('click', pedirMovimiento);

    // Parpadeo ocasional, solo con movimiento permitido
    setInterval(function () {
      if (sinMovimiento.matches || miradaFija || svg.classList.contains('ocultar')) return;
      svg.classList.add('parpadeo');
      setTimeout(function () { svg.classList.remove('parpadeo'); }, 140);
    }, 3800);

    // Mirada fija (error o éxito): miran al frente, sin seguir el cursor ni parpadear
    function fijarMirada() {
      miradaFija = true;
      svg.classList.remove('ocultar', 'seguir', 'parpadeo');
      svg.classList.add('mirar');
    }
    personajesIngreso = {
      abajo: function () {
        fijarMirada();
        svg.classList.add('abajo');
        clearTimeout(temporizadorAbajo);
        temporizadorAbajo = setTimeout(function () {
          svg.classList.remove('abajo');
          miradaFija = false;
          actualizarMirada();
          pedirMovimiento();
        }, DURACION_MIRADA_ABAJO);
      },
      feliz: function () {
        clearTimeout(temporizadorAbajo);
        fijarMirada();
        svg.classList.remove('abajo');
        // El salto se define en px de pantalla: se pasa a unidades del dibujo
        var ancho = svg.getBoundingClientRect().width || 760;
        svg.style.setProperty('--escala-dibujo', (760 / ancho).toFixed(3));
        svg.classList.add('feliz');
      }
    };

    var editor = contadorHijos(document.getElementById('hijos'), menos, mas, salida);
    var aviso = document.getElementById('ingreso-aviso');
    var entrada = entradaPrincipal = botonEntrar(document.getElementById('boton-entrar'), aviso);
    form.addEventListener('input', entrada.limpiarAviso);
    form.addEventListener('change', entrada.limpiarAviso);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (entrada.ocupado()) return;
      var primero = null, mensajes = [];
      if (!tutor.value.trim()) {
        marcarError(tutor, 'Escribe tu nombre para continuar.');
        primero = tutor;
        mensajes.push('Escribe tu nombre.');
      }
      var resultado = editor.validar();
      primero = primero || resultado.invalido;
      mensajes = mensajes.concat(faltantesHijos(resultado));
      if (clave.value.length < 6) {
        marcarError(clave, 'La contraseña debe tener al menos 6 caracteres.');
        primero = primero || clave;
        mensajes.push(clave.value ? 'La contraseña debe tener al menos 6 caracteres.' : 'Escribe una contraseña.');
      }
      if (primero) { entrada.error(mensajes, primero); return; }

      var datos = { tutor: tutor.value, hijos: resultado.hijos, metodo: 'correo' };
      entrada.cargar();
      setTimeout(function () { terminarEntrada(datos); }, ESPERA_CARGA_ENTRAR);
    });
  }
  prepararIngreso();

  // Contador de hijos o hijas (− número +) unido a un editorHijos. Lo usan el formulario
  // del ingreso y la ventana de Google. Devuelve el editor.
  // El número cambia deslizándose (al sumar sale hacia arriba y el nuevo entra desde abajo;
  // al restar, al revés) y en los límites (1 y MAX_HIJOS) da un rebote lateral sin cambiar.
  // `salida` es el <output aria-live="polite">: solo el número nuevo queda para el lector.
  function contadorHijos(contenedor, menos, mas, salida) {
    var anterior = null;
    salida.classList.add('contador__numero');
    function pintarNumero(cantidad) {
      var desde = anterior;
      anterior = cantidad;
      if (desde === null || desde === cantidad || sinMovimiento.matches) { salida.textContent = cantidad; return; }
      var direccion = cantidad > desde ? 'sube' : 'baja';
      salida.innerHTML = '<span class="contador__cifra contador__cifra--sale-' + direccion + '" aria-hidden="true">' + desde + '</span>' +
        '<span class="contador__cifra contador__cifra--entra-' + direccion + '">' + cantidad + '</span>';
    }
    function rebotar() {
      salida.classList.remove('contador__numero--limite');
      void salida.offsetWidth; // reinicia el rebote si se repite
      if (!sinMovimiento.matches) salida.classList.add('contador__numero--limite');
    }
    salida.addEventListener('animationend', function (e) {
      if (e.animationName === 'contador-rebote') salida.classList.remove('contador__numero--limite');
      // Al terminar de deslizar queda solo el número nuevo
      else if (e.animationName.indexOf('contador-entra') === 0) salida.textContent = anterior;
    });
    var editor = editorHijos(contenedor, {
      alCambiar: function (cantidad) {
        pintarNumero(cantidad);
        menos.setAttribute('aria-disabled', String(cantidad <= 1));
        mas.setAttribute('aria-disabled', String(cantidad >= MAX_HIJOS));
      }
    });
    editor.ajustar(1);
    mas.addEventListener('click', function () {
      if (editor.cantidad() >= MAX_HIJOS) { rebotar(); return; }
      editor.ajustar(editor.cantidad() + 1);
    });
    menos.addEventListener('click', function () {
      if (editor.cantidad() <= 1) { rebotar(); return; }
      editor.ajustar(editor.cantidad() - 1);
    });
    return editor;
  }

  // ---------- Otras formas de entrar (ingreso) ----------
  // Google (simulado), la app (código QR de ejemplo) e invitado. Las dos primeras abren
  // ventanas propias de Guikidd (crearHoja): nunca una que imite a Google ni piden correo o
  // contraseña. Guardan el perfil igual que el formulario, con metodo 'google' o 'app'.
  var VIGENCIA_CODIGO = 120; // segundos que dura el código para la app
  var ESPERA_ENTRAR_APP = 900; // ms que se muestra «¡Listo!» antes del éxito en el botón principal
  // Perfil de ejemplo con el que entra «Simular escaneo (demo)»
  var PERFIL_EJEMPLO_APP = { tutor: 'Camila', hijos: [{ nombre: 'Tomás', edad: 8 }], metodo: 'app' };
  var ICONO_CHECK = '<svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>';

  function prepararOtrasEntradas() {
    var botonGoogle = document.getElementById('entrar-google');
    var botonApp = document.getElementById('entrar-app');
    var botonInvitado = document.getElementById('entrar-invitado');
    if (!botonGoogle || !enIngreso) return;

    // --- Google (simulado): solo nombre del tutor y sus hijos o hijas ---
    var google = crearHoja({ titulo: 'Continuar con Google', etiquetaCerrar: 'Cerrar', adaptable: true, clase: 'ventana-google' });
    google.cuerpo.innerHTML =
      '<p class="aviso-demo"><strong>Modo demo:</strong> en la versión final aquí se abrirá la ventana de Google.</p>' +
      '<form class="ingreso__form" id="form-google" novalidate>' +
        '<div class="campo">' +
          '<label for="google-tutor" class="campo__etiqueta">Tu nombre <span class="campo__requerido">(obligatorio)</span></label>' +
          '<div class="campo__control"><input id="google-tutor" type="text" autocomplete="given-name" maxlength="40" aria-describedby="google-tutor-error"></div>' +
          '<p class="campo__error" id="google-tutor-error" aria-live="polite"></p>' +
        '</div>' +
        '<div class="contador">' +
          '<span class="contador__texto" id="google-cantidad-texto">Cantidad de hijos o hijas</span>' +
          '<div class="contador__botones" role="group" aria-labelledby="google-cantidad-texto">' +
            '<button type="button" class="contador__boton" id="google-menos" aria-label="Quitar un hijo o hija">−</button>' +
            '<output id="google-cantidad" aria-live="polite">1</output>' +
            '<button type="button" class="contador__boton" id="google-mas" aria-label="Agregar un hijo o hija">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="hijos" id="google-hijos"></div>' +
      '</form>';
    google.pie.hidden = false;
    google.pie.innerHTML = '<button type="submit" form="form-google" class="boton boton--primario hoja__ver">Entrar</button>' +
      '<p class="entrar__aviso" id="google-aviso" aria-live="polite"></p>';
    var entradaGoogle = botonEntrar(google.pie.querySelector('button'), document.getElementById('google-aviso'));
    var formGoogle = document.getElementById('form-google');
    formGoogle.addEventListener('input', entradaGoogle.limpiarAviso);
    formGoogle.addEventListener('change', entradaGoogle.limpiarAviso);
    var editorGoogle = contadorHijos(document.getElementById('google-hijos'),
      document.getElementById('google-menos'), document.getElementById('google-mas'), document.getElementById('google-cantidad'));

    botonGoogle.addEventListener('click', function () {
      google.abrir(botonGoogle);
      document.getElementById('google-tutor').focus();
    });
    formGoogle.addEventListener('submit', function (e) {
      e.preventDefault();
      if (entradaGoogle.ocupado()) return;
      var tutor = document.getElementById('google-tutor');
      var primero = null, mensajes = [];
      if (!tutor.value.trim()) {
        marcarError(tutor, 'Escribe tu nombre para continuar.');
        primero = tutor;
        mensajes.push('Escribe tu nombre.');
      }
      var resultado = editorGoogle.validar();
      primero = primero || resultado.invalido;
      mensajes = mensajes.concat(faltantesHijos(resultado));
      if (primero) { entradaGoogle.error(mensajes, primero); return; }
      // Carga en el botón de la ventana; al terminar se cierra y el éxito va en el botón principal
      var datos = { tutor: tutor.value, hijos: resultado.hijos, metodo: 'google' };
      entradaGoogle.cargar();
      setTimeout(function () {
        google.cerrar(false);
        if (entradaPrincipal) document.getElementById('boton-entrar').focus({ preventScroll: true });
        terminarEntrada(datos);
      }, ESPERA_CARGA_ENTRAR);
    });

    // --- La app: código QR de ejemplo y código de 6 dígitos que vence en 2 minutos ---
    var app = crearHoja({ titulo: 'Iniciar sesión con la app', etiquetaCerrar: 'Cerrar', adaptable: true, clase: 'ventana-app' });
    var reloj = null, vence = 0;

    function codigoAlAzar() {
      var numeros = new Uint32Array(1);
      crypto.getRandomValues(numeros);
      var codigo = String(numeros[0] % 1000000);
      while (codigo.length < 6) codigo = '0' + codigo;
      return codigo;
    }

    // QR de ejemplo (no escaneable): 25×25 módulos con los tres cuadros de posición y el
    // resto al azar a partir del código
    function qrDeEjemplo(codigo) {
      var n = 25, semilla = Number(codigo) + 7, celdas = '';
      function azar() { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla / 2147483648; }
      function enCuadro(x, y) {
        return [[0, 0], [n - 7, 0], [0, n - 7]].some(function (c) { return x >= c[0] - 1 && x <= c[0] + 7 && y >= c[1] - 1 && y <= c[1] + 7; });
      }
      for (var y = 0; y < n; y++) {
        for (var x = 0; x < n; x++) {
          if (!enCuadro(x, y) && azar() < 0.48) celdas += 'M' + x + ' ' + y + 'h1v1h-1z';
        }
      }
      var cuadros = [[0, 0], [n - 7, 0], [0, n - 7]].map(function (c) {
        return 'M' + c[0] + ' ' + c[1] + 'h7v7h-7zM' + (c[0] + 1) + ' ' + (c[1] + 1) + 'v5h5v-5z' +
          'M' + (c[0] + 2) + ' ' + (c[1] + 2) + 'h3v3h-3z';
      }).join('');
      return '<svg viewBox="-2 -2 29 29" width="100%" height="100%" role="img" aria-label="Código QR de ejemplo">' +
        '<rect class="vincular__fondo" x="-2" y="-2" width="29" height="29" rx="2"></rect>' +
        '<path class="vincular__modulos" fill-rule="evenodd" d="' + cuadros + celdas + '"></path></svg>';
    }

    function detenerReloj() { clearInterval(reloj); reloj = null; }

    function pintarVence() {
      var quedan = Math.max(0, Math.round((vence - Date.now()) / 1000));
      var texto = app.cuerpo.querySelector('[data-vence]');
      if (texto) texto.textContent = Math.floor(quedan / 60) + ':' + String(quedan % 60).padStart(2, '0');
      if (quedan === 0) {
        detenerReloj();
        app.cuerpo.querySelector('.vincular').classList.add('vincular--vencido');
        app.cuerpo.querySelector('[data-esperando]').hidden = true;
        app.cuerpo.querySelector('[data-simular]').hidden = true;
        app.cuerpo.querySelector('[data-vencido]').hidden = false;
        anunciar('El código venció. Puedes generar otro.');
      }
    }

    function nuevoCodigo() {
      var codigo = codigoAlAzar();
      var legible = codigo.slice(0, 3) + ' ' + codigo.slice(3);
      app.cuerpo.innerHTML =
        '<div class="vincular">' +
          '<div class="vincular__qr">' + qrDeEjemplo(codigo) + '</div>' +
          '<p class="vincular__codigo" aria-label="Código: ' + codigo.split('').join(' ') + '">' + legible + '</p>' +
          '<p class="vincular__texto">Abre la app Guikidd, ve a Perfil &gt; Vincular web y escanea el código.</p>' +
          '<p class="vincular__estado" data-esperando role="status"><span class="vincular__puntos" aria-hidden="true"><span></span><span></span><span></span></span> Esperando confirmación…</p>' +
          '<p class="vincular__vence">El código vence en <span data-vence>2:00</span></p>' +
          '<div class="vincular__vencido" data-vencido hidden>' +
            '<p>El código venció.</p>' +
            '<button type="button" class="boton boton--primario" data-generar>Generar otro código <span class="boton__punto" aria-hidden="true"></span></button>' +
          '</div>' +
          '<div class="vincular__listo" data-listo hidden role="status">' + ICONO_CHECK + '<p>¡Listo! Sesión iniciada desde la app</p></div>' +
          '<button type="button" class="boton-texto vincular__simular" data-simular>Simular escaneo (demo)</button>' +
        '</div>';
      vence = Date.now() + VIGENCIA_CODIGO * 1000;
      detenerReloj();
      reloj = setInterval(pintarVence, 1000);
      pintarVence();
    }

    app.cuerpo.addEventListener('click', function (e) {
      if (e.target.closest('[data-generar]')) {
        nuevoCodigo();
        app.cuerpo.querySelector('[data-simular]').focus();
      } else if (e.target.closest('[data-simular]')) {
        detenerReloj();
        var vincular = app.cuerpo.querySelector('.vincular');
        vincular.classList.add('vincular--listo');
        ['[data-esperando]', '[data-simular]', '[data-vencido]'].forEach(function (s) { app.cuerpo.querySelector(s).hidden = true; });
        app.cuerpo.querySelector('[data-listo]').hidden = false;
        // Tras «¡Listo!» se cierra la ventana y el éxito va en el botón principal
        setTimeout(function () {
          app.cerrar(false);
          if (entradaPrincipal) document.getElementById('boton-entrar').focus({ preventScroll: true });
          terminarEntrada(PERFIL_EJEMPLO_APP);
        }, ESPERA_ENTRAR_APP);
      }
    });
    app.elemento.addEventListener('close', detenerReloj);
    botonApp.addEventListener('click', function () {
      nuevoCodigo();
      app.abrir(botonApp);
    });

    // --- Invitado ---
    botonInvitado.addEventListener('click', entrarComoInvitado);
  }
  prepararOtrasEntradas();

  // ---------- Utilidades de presentación ----------
  // Flecha de los links «Ver guía», «Leer artículo» y del recomendador: se mueve con el hover de .tarjeta-viva
  var FLECHA_TARJETA = '<span class="tarjeta-viva__flecha" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>';
  // Un artículo puede tener varias categorías (campo categorias de datos.js)
  function categoriasDe(articulo) {
    return (articulo.categorias || []).map(function (c) { return DATOS.categorias[c]; }).filter(Boolean);
  }
  function chipsCategorias(articulo, clase) {
    return categoriasDe(articulo).map(function (nombre) { return '<span class="chip ' + clase + '">' + escapar(nombre) + '</span>'; }).join('');
  }
  // Avatar, nombre y rol del autor; con siglas largas (PUCV) el avatar usa letra más chica
  function bloqueAutor(autorDatos) {
    if (!autorDatos) return '<span></span>';
    return '<div class="autor"><span class="autor__avatar' + (autorDatos.iniciales.length > 2 ? ' autor__avatar--siglas' : '') + '" aria-hidden="true">' + escapar(autorDatos.iniciales) + '</span>' +
      '<span class="autor__datos"><span class="autor__nombre">' + escapar(autorDatos.nombre) + '</span>' +
      (autorDatos.rol ? '<span class="autor__rol">' + escapar(autorDatos.rol) + '</span>' : '') + '</span></div>';
  }

  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

  function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function edad(actividad) { return actividad.edad[0] + '–' + actividad.edad[1] + ' años'; }

  // ¿El rango de edad de la actividad cruza el rango pedido («6-8»)?
  function cruzaEdad(actividad, rango) {
    var partes = rango.split('-').map(Number);
    return actividad.edad[0] <= partes[1] && actividad.edad[1] >= partes[0];
  }

  function fechaCorta(iso) {
    var fecha = new Date(iso);
    if (fecha.toDateString() === new Date().toDateString()) return 'hoy';
    return 'el ' + fecha.getDate() + ' ' + MESES[fecha.getMonth()];
  }

  var COLOR_ACCESO = { gratis: 'verde', suscripcion: 'morado', pago: 'ambar' };
  // ¿Es de pago o suscripción pero se usa gratis por la fase de lanzamiento?
  function gratisPorAhora(actividad) { return FASE_LANZAMIENTO && actividad.acceso !== 'gratis'; }

  // Texto plano del acceso (modal de descarga)
  function textoAcceso(actividad) { return gratisPorAhora(actividad) ? 'Gratis por ahora' : DATOS.accesos[actividad.acceso]; }

  // Gratis: «Gratis». De pago en lanzamiento: «Gratis por ahora» y, tachado, su acceso real.
  function chipAcceso(actividad) {
    if (!gratisPorAhora(actividad)) {
      return '<span class="chip chip--' + COLOR_ACCESO[actividad.acceso] + '">' + DATOS.accesos[actividad.acceso] + '</span>';
    }
    return '<span class="acceso-lanzamiento"><span class="chip chip--verde">Gratis por ahora</span>' +
      '<s class="acceso-lanzamiento__antes"><span class="sr-only">Después: </span>' + DATOS.accesos[actividad.acceso] + '</s></span>';
  }

  var ICONOS = {
    marcador: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"></path></svg>',
    escudo: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"></path><path d="M9 12l2 2 4-4"></path></svg>',
    reloj: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
    personas: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"></circle><path d="M3 20a6 6 0 0112 0"></path><circle cx="17" cy="9" r="2.5"></circle><path d="M16 14a5 5 0 015 5"></path></svg>',
    check: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>'
  };

  // ---------- Plantillas de cards ----------
  function botonGuardar(item) {
    return '<button type="button" class="guardar" data-guardar="' + item.id + '" aria-pressed="' + esta('guardados', item.id) +
      '" aria-label="Guardar ' + escapar(item.titulo) + '">' + ICONOS.marcador + '</button>';
  }

  function botonQuitar(item) {
    return '<button type="button" class="guardar guardar--quitar" data-quitar="' + item.id +
      '" aria-label="Quitar de guardados: ' + escapar(item.titulo) + '">' + ICONOS.marcador + '</button>';
  }

  // Foto de un artículo (campo imagen de datos.js), en 2:1 con object-fit: cover.
  // diferida: loading="lazy" (tarjetas); sin ella, carga normal (portada de articulo.html)
  function fotoArticulo(item, diferida) {
    return '<img class="foto-articulo" src="' + escapar(item.imagen) + '" alt="' + escapar(item.alt || '') + '" width="1200" height="600"' +
      (diferida ? ' loading="lazy" decoding="async"' : '') + '>';
  }

  // Con imagen, la tarjeta la muestra; sin ella, queda el marcador ilustrado
  function imagen(item, marcador, extra) {
    if (item.imagen) return '<div class="articulo__imagen articulo__imagen--foto">' + fotoArticulo(item, true) + (extra || '') + '</div>';
    return '<div class="articulo__imagen articulo__imagen--' + item.color + '">' +
      '<span class="articulo__circulo" aria-hidden="true"></span>' +
      '<span class="articulo__barra" aria-hidden="true"></span>' +
      '<span class="articulo__marcador">' + marcador + '</span>' + (extra || '') + '</div>';
  }

  function titulo(item, href, nivel) {
    var h = 'h' + (nivel || 2);
    return '<' + h + ' class="articulo__titulo"><a href="' + href + '">' + escapar(item.titulo) + '</a></' + h + '>';
  }

  function chipCompletada() { return '<span class="chip chip--verde">' + ICONOS.check + ' Completada</span>'; }

  // modo: 'biblioteca' (guardar arriba) o 'guardado' (quitar sobre la imagen); nivel: del título (h2 por defecto)
  function tarjetaArticulo(a, modo, nivel) {
    var cuerpo;
    if (modo === 'guardado') {
      cuerpo = '<div class="chips"><span class="chip chip--verde">Artículo</span>' + chipsCategorias(a, 'chip--neutro') + '</div>' +
        titulo(a, enlace(a), nivel) +
        '<p class="articulo__desc">' + escapar(a.descripcion) + '</p>' +
        '<div class="articulo__pie articulo__pie--fila"><span class="meta"><span>' + ICONOS.reloj + a.lectura + ' min de lectura</span></span>' +
        '<a href="' + enlace(a) + '" class="link-subrayado">Leer artículo' + FLECHA_TARJETA + '</a></div>';
    } else {
      cuerpo = '<div class="actividad__top"><div class="chips">' + chipsCategorias(a, 'chip--verde') + '</div>' + botonGuardar(a) + '</div>' +
        titulo(a, enlace(a), nivel) +
        '<p class="articulo__desc">' + escapar(a.descripcion) + '</p>' +
        (a.validadoPor ? '<div class="articulo__pie"><span class="chip chip--azul">' + ICONOS.escudo + ' Validado por ' + escapar(a.validadoPor) + '</span></div>' : '');
    }
    // data-categorias: claves separadas por espacio, para filtrar en la Biblioteca
    return '<article class="articulo tarjeta-viva" data-id="' + a.id + '" data-tipo="articulo" data-categorias="' + (a.categorias || []).join(' ') + '">' +
      imagen(a, '[Ilustración del artículo]', modo === 'guardado' ? botonQuitar(a) : '') +
      '<div class="articulo__cuerpo">' + cuerpo + '</div></article>';
  }

  // modo: 'directorio' (guardar y descargar) o 'guardado' (quitar sobre la imagen); nivel: del título (h2 por defecto)
  function tarjetaActividad(act, modo, nivel) {
    var completada = esta('completadas', act.id);
    var cuerpo;
    if (modo === 'guardado') {
      cuerpo = '<div class="chips"><span class="chip chip--morado">Actividad</span>' + chipAcceso(act) + '<span class="chip chip--neutro">' + edad(act) + '</span>' +
        (completada ? chipCompletada() : '<span class="chip chip--neutro">' + DATOS.lugares[act.lugar] + '</span>') + '</div>' +
        titulo(act, enlace(act), nivel) +
        '<p class="articulo__desc">' + escapar(act.descripcion) + '</p>' +
        '<div class="articulo__pie articulo__pie--fila"><span class="meta"><span>' + ICONOS.reloj + act.duracion + ' min</span></span>' +
        '<a href="' + enlace(act) + '" class="link-subrayado">Ver guía' + FLECHA_TARJETA + '</a></div>';
    } else {
      cuerpo = '<p class="meta"><span>' + ICONOS.personas + edad(act) + '</span><span>' + ICONOS.reloj + act.duracion + ' min</span></p>' +
        titulo(act, enlace(act), nivel) +
        (completada ? '<div class="chips">' + chipCompletada() + '</div>' : '') +
        '<ul class="chips" aria-label="Materiales">' + act.materiales.slice(0, 3).map(function (m) {
          return '<li class="chip chip--neutro">' + escapar(m.nombre) + '</li>';
        }).join('') +
        (act.materiales.length > 3 ? '<li class="chip chip--neutro">+' + (act.materiales.length - 3) + ' más</li>' : '') + '</ul>' +
        '<div class="articulo__pie articulo__pie--fila">' +
        botonDescarga(act, 'boton--contorno boton--chico', 'Descargar PDF') +
        '<a href="' + enlace(act) + '" class="link-subrayado">Ver guía' + FLECHA_TARJETA + '</a></div>';
    }
    return '<article class="articulo tarjeta-viva" data-id="' + act.id + '" data-tipo="actividad">' +
      imagen(act, '[Foto de la actividad]', modo === 'guardado' ? botonQuitar(act) : chipAcceso(act) + botonGuardar(act)) +
      '<div class="articulo__cuerpo">' + cuerpo + '</div></article>';
  }

  // ---------- API pública ----------
  window.Guikidd = {
    datos: DATOS,
    buscar: buscar,
    enlace: enlace,

    perfil: perfil,
    guardarPerfil: guardarPerfil,
    obtenerSesion: obtenerSesion,
    esInvitado: esInvitado,
    entrarComoInvitado: entrarComoInvitado,
    requiereCuenta: requiereCuenta,
    maxHijos: MAX_HIJOS,
    hijoElegido: hijoElegido,
    elegirHijo: elegirHijo,
    editorHijos: editorHijos,
    hojaFiltros: hojaFiltros,
    crearHoja: crearHoja,
    recomendarActividades: recomendarActividades,
    abrirRecomendador: function (origen) { if (abrirRecomendador) abrirRecomendador(origen); },
    buscarTexto: buscarTexto,
    enlaceBusqueda: enlaceBusqueda,
    iniciarCarrusel: iniciarCarrusel,
    cerrarSesion: cerrarSesion,
    redirigiendo: redirigiendo,
    autor: autor,
    actividades: function () { return DATOS.actividades; },
    articulos: function () { return DATOS.articulos; },

    estaGuardado: function (id) { return esta('guardados', id); },
    guardar: function (id, fecha) { poner('guardados', id, true, fecha); },
    quitarGuardado: function (id) { poner('guardados', id, false); },
    alternarGuardado: function (id) { return alternar('guardados', id); },
    guardados: function () { return listar('guardados'); },

    estaDescargada: function (id) { return esta('descargas', id); },
    descargar: function (id, fecha) { poner('descargas', id, true, fecha); },
    quitarDescarga: function (id) { poner('descargas', id, false); },
    descargas: function () { return listar('descargas'); },

    estaCompletada: function (id) { return esta('completadas', id); },
    completar: function (id, fecha) { poner('completadas', id, true, fecha); },
    quitarCompletada: function (id) { poner('completadas', id, false); },
    alternarCompletada: function (id) { return alternar('completadas', id); },
    completadas: function () { return listar('completadas'); },

    enLaApp: function (id) { return esta('misiones', id); },
    misiones: function () { return listar('misiones'); },
    animarBoton: animarBoton,
    generarFicha: generarFicha,
    video: video,
    ojos: { medialunas: ojosMedialunas, inclinados: ojosInclinados, felices: ojosFelices, mirar: mirarOjos },
    parallax: parallax,
    revelarAlEntrar: revelarAlEntrar,

    pasosMarcados: pasosMarcados,
    alternarPaso: alternarPaso,
    reiniciarPasos: reiniciarPasos,
    registroAbierto: registroAbierto,
    abrirRegistro: function (id) { ponerRegistroAbierto(id, true); },
    cerrarRegistro: function (id) { ponerRegistroAbierto(id, false); },

    xp: xp,
    generarCodigo: generarCodigo,
    codigoValido: codigoValido,
    registrarRealizada: registrarRealizada,
    codigos: codigos,
    celebrar: celebrar,

    alCambiar: alCambiar,
    pintarBotones: pintarBotones,
    util: { escapar: escapar, fotoArticulo: fotoArticulo, categoriasDe: categoriasDe, chipsCategorias: chipsCategorias, bloqueAutor: bloqueAutor, marcarError: marcarError, nombresHijos: nombresHijos, edad: edad, cruzaEdad: cruzaEdad, fechaCorta: fechaCorta, chipAcceso: chipAcceso, textoAcceso: textoAcceso, iconos: ICONOS },
    faseLanzamiento: FASE_LANZAMIENTO,
    gratisPorAhora: gratisPorAhora,
    modalDescarga: modalDescarga,
    plantillas: { tarjetaArticulo: tarjetaArticulo, tarjetaActividad: tarjetaActividad, botonDescarga: botonDescarga, botonApp: botonApp }
  };
})();
