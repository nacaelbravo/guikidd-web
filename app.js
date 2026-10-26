/* ==========================================================
   Guikidd — estado compartido entre páginas
   Guardados, descargas y actividades completadas viven en
   localStorage (clave «guikidd-estado»), indexados por el id
   de cada contenido de datos.js. Requiere cargar datos.js antes.
   El perfil del ingreso simulado vive en «guikidd-perfil»; sin
   perfil, cada página redirige a ingreso.html.
   Elementos con data-perfil="tutor | nino | inicial" se rellenan solos.

   Botones declarativos (no necesitan JS en la página):
     data-guardar="id"    alterna guardado
     data-descargar="id"  alterna descarga
     data-completar="id"  alterna completada
   Con data-si / data-no y un hijo [data-texto], el texto del
   botón cambia según el estado.
   ========================================================== */

(function () {
  var DATOS = window.GUIKIDD_DATOS;
  var CLAVE = 'guikidd-estado';
  var COLECCIONES = ['guardados', 'descargas', 'completadas'];
  var memoria = null; // respaldo si el navegador bloquea localStorage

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
  function vacio() { return { guardados: {}, descargas: {}, completadas: {}, pasos: {}, codigos: [] }; }

  function leer() {
    var estado = memoria || vacio();
    try {
      var texto = localStorage.getItem(CLAVE);
      if (texto) estado = JSON.parse(texto);
    } catch (err) {}
    COLECCIONES.forEach(function (c) { if (!estado[c]) estado[c] = {}; });
    if (!estado.pasos) estado.pasos = {};
    if (!estado.codigos) estado.codigos = [];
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
    escribir(estado, { coleccion: 'pasos', id: id });
    return posicion === -1;
  }

  function reiniciarPasos(id) {
    var estado = leer();
    delete estado.pasos[id];
    escribir(estado, { coleccion: 'pasos', id: id });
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

  // ---------- Perfil e ingreso simulado ----------
  // El perfil vive en «guikidd-perfil»: { tutor, nino, edad, actualizado }.
  // Sin perfil, toda página (menos ingreso.html) redirige al ingreso.
  var CLAVE_PERFIL = 'guikidd-perfil';
  var PAGINA_INGRESO = 'ingreso.html';
  var perfilMemoria = null;

  function almacenamientoDisponible() {
    try {
      localStorage.setItem('guikidd-prueba', '1');
      localStorage.removeItem('guikidd-prueba');
      return true;
    } catch (err) { return false; }
  }

  function perfil() {
    try {
      var texto = localStorage.getItem(CLAVE_PERFIL);
      if (texto) return JSON.parse(texto);
    } catch (err) {}
    return perfilMemoria;
  }

  // nino y edad son opcionales; la edad solo se acepta entre 6 y 12
  function guardarPerfil(datos) {
    var edad = Number(datos.edad);
    var nuevo = {
      tutor: String(datos.tutor || '').trim(),
      nino: String(datos.nino || '').trim(),
      edad: edad >= 6 && edad <= 12 ? edad : null,
      actualizado: new Date().toISOString()
    };
    if (!nuevo.tutor) throw new Error('El nombre del tutor es obligatorio');
    perfilMemoria = nuevo;
    try { localStorage.setItem(CLAVE_PERFIL, JSON.stringify(nuevo)); } catch (err) {}
    pintarPerfil();
    return nuevo;
  }

  // Borra todo lo de Guikidd en este navegador y vuelve al ingreso
  function cerrarSesion() {
    try {
      Object.keys(localStorage)
        .filter(function (clave) { return clave.indexOf('guikidd-') === 0; })
        .forEach(function (clave) { localStorage.removeItem(clave); });
      sessionStorage.removeItem('guikidd-panel');
    } catch (err) {}
    memoria = null;
    perfilMemoria = null;
    location.replace(PAGINA_INGRESO);
  }

  function inicial(nombre) { return (nombre || '?').trim().charAt(0).toUpperCase(); }

  // Rellena [data-perfil="tutor | nino | inicial"] y el avatar del botón Perfil
  function pintarPerfil() {
    var p = perfil();
    if (!p) return;
    var valores = { tutor: p.tutor, nino: p.nino, inicial: inicial(p.tutor) };
    document.querySelectorAll('.perfil__avatar').forEach(function (el) { el.textContent = valores.inicial; });
    document.querySelectorAll('[data-perfil]').forEach(function (el) {
      if (valores[el.dataset.perfil] !== undefined) el.textContent = valores[el.dataset.perfil];
    });
  }

  var enIngreso = /(^|\/)ingreso\.html$/.test(location.pathname);
  var redirigiendo = !enIngreso && !perfil() && almacenamientoDisponible();
  if (redirigiendo) location.replace(PAGINA_INGRESO);
  else pintarPerfil();

  // ---------- Menú de navegación en celular ----------
  // Bajo 860px la barra deja solo el logo, el avatar de Perfil y un botón de menú.
  // El panel se arma aquí copiando los links de .nav__links, así ninguna página
  // necesita marcado extra. Es un menú desplegable simple (no role="menu").
  var ICONO_MENU = '<svg class="nav__menu-abrir" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>' +
    '<svg class="nav__menu-cerrar" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var ICONO_BUSCAR = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>';

  function prepararMenu() {
    var nav = document.querySelector('.nav');
    var links = nav && nav.querySelector('.nav__links');
    var acciones = nav && nav.querySelector('.nav__acciones');
    if (!links || !acciones) return;

    var buscar = acciones.querySelector('.boton-icono');
    if (buscar) buscar.classList.add('nav__buscar');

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
      panel.hidden = false;
      boton.setAttribute('aria-expanded', 'true');
    }
    function cerrar(devolverFoco) {
      if (panel.hidden) return;
      panel.hidden = true;
      boton.setAttribute('aria-expanded', 'false');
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
    // El buscador todavía no tiene resultados: evita recargar la página
    panel.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
  }

  prepararMenu();

  // ---------- Botones declarativos ----------
  var BOTONES = { guardar: 'guardados', descargar: 'descargas', completar: 'completadas' };

  function marcar(boton, activo) {
    boton.setAttribute('aria-pressed', String(activo));
    var texto = boton.querySelector('[data-texto]');
    if (texto && boton.dataset.si) texto.textContent = activo ? boton.dataset.si : boton.dataset.no;
  }

  function pintarBotones(raiz) {
    Object.keys(BOTONES).forEach(function (accion) {
      (raiz || document).querySelectorAll('[data-' + accion + ']').forEach(function (boton) {
        marcar(boton, esta(BOTONES[accion], boton.dataset[accion]));
      });
    });
  }

  document.addEventListener('click', function (e) {
    var boton = e.target.closest('[data-guardar], [data-descargar], [data-completar]');
    if (!boton) return;
    Object.keys(BOTONES).forEach(function (accion) {
      if (!boton.dataset[accion]) return;
      var activo = alternar(BOTONES[accion], boton.dataset[accion]);
      if (accion === 'guardar') animarGuardado(boton, activo);
    });
  });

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

  // ---------- Utilidades de presentación ----------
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
  function chipAcceso(actividad) {
    return '<span class="chip chip--' + COLOR_ACCESO[actividad.acceso] + '">' + DATOS.accesos[actividad.acceso] + '</span>';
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

  function imagen(item, marcador, extra) {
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
      cuerpo = '<div class="chips"><span class="chip chip--verde">Artículo</span><span class="chip chip--neutro">' + DATOS.categorias[a.categoria] + '</span></div>' +
        titulo(a, enlace(a), nivel) +
        '<p class="articulo__desc">' + escapar(a.descripcion) + '</p>' +
        '<div class="articulo__pie articulo__pie--fila"><span class="meta"><span>' + ICONOS.reloj + a.lectura + ' min de lectura</span></span>' +
        '<a href="' + enlace(a) + '" class="link-subrayado">Leer artículo</a></div>';
    } else {
      cuerpo = '<div class="actividad__top"><span class="chip chip--verde">' + DATOS.categorias[a.categoria] + '</span>' + botonGuardar(a) + '</div>' +
        titulo(a, enlace(a), nivel) +
        '<p class="articulo__desc">' + escapar(a.descripcion) + '</p>' +
        '<div class="articulo__pie"><span class="chip chip--azul">' + ICONOS.escudo + ' Validado por ' + a.validadoPor + '</span></div>';
    }
    return '<article class="articulo" data-id="' + a.id + '" data-tipo="articulo" data-categoria="' + a.categoria + '">' +
      imagen(a, '[Ilustración del artículo]', modo === 'guardado' ? botonQuitar(a) : '') +
      '<div class="articulo__cuerpo">' + cuerpo + '</div></article>';
  }

  // modo: 'directorio' (guardar y descargar) o 'guardado' (quitar sobre la imagen)
  function tarjetaActividad(act, modo) {
    var completada = esta('completadas', act.id);
    var cuerpo;
    if (modo === 'guardado') {
      cuerpo = '<div class="chips"><span class="chip chip--morado">Actividad</span><span class="chip chip--neutro">' + edad(act) + '</span>' +
        (completada ? chipCompletada() : '<span class="chip chip--neutro">' + DATOS.lugares[act.lugar] + '</span>') + '</div>' +
        titulo(act, enlace(act)) +
        '<p class="articulo__desc">' + escapar(act.descripcion) + '</p>' +
        '<div class="articulo__pie articulo__pie--fila"><span class="meta"><span>' + ICONOS.reloj + act.duracion + ' min</span></span>' +
        '<a href="' + enlace(act) + '" class="link-subrayado">Ver guía</a></div>';
    } else {
      cuerpo = '<p class="meta"><span>' + ICONOS.personas + edad(act) + '</span><span>' + ICONOS.reloj + act.duracion + ' min</span></p>' +
        titulo(act, enlace(act)) +
        (completada ? '<div class="chips">' + chipCompletada() + '</div>' : '') +
        '<ul class="chips" aria-label="Materiales">' + act.materiales.slice(0, 3).map(function (m) {
          return '<li class="chip chip--neutro">' + escapar(m.nombre) + '</li>';
        }).join('') +
        (act.materiales.length > 3 ? '<li class="chip chip--neutro">+' + (act.materiales.length - 3) + ' más</li>' : '') + '</ul>' +
        '<div class="articulo__pie articulo__pie--fila">' +
        '<button type="button" class="boton boton--contorno boton--chico" data-descargar="' + act.id + '" aria-pressed="' + esta('descargas', act.id) +
        '" data-si="Descargada" data-no="Descargar PDF"><span data-texto>' + (esta('descargas', act.id) ? 'Descargada' : 'Descargar PDF') +
        '</span> <span class="boton__punto" aria-hidden="true"></span></button>' +
        '<a href="' + enlace(act) + '" class="link-subrayado">Ver guía</a></div>';
    }
    return '<article class="articulo" data-id="' + act.id + '" data-tipo="actividad">' +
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

    pasosMarcados: pasosMarcados,
    alternarPaso: alternarPaso,
    reiniciarPasos: reiniciarPasos,

    xp: xp,
    generarCodigo: generarCodigo,
    codigoValido: codigoValido,
    registrarRealizada: registrarRealizada,
    codigos: codigos,
    celebrar: celebrar,

    alCambiar: alCambiar,
    pintarBotones: pintarBotones,
    util: { escapar: escapar, edad: edad, cruzaEdad: cruzaEdad, fechaCorta: fechaCorta, chipAcceso: chipAcceso, iconos: ICONOS },
    plantillas: { tarjetaArticulo: tarjetaArticulo, tarjetaActividad: tarjetaActividad }
  };
})();
