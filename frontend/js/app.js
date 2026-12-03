/*
 * SIGDAT - Nucleo de la aplicacion (EC-010)
 * Sesion, control de acceso por rol (RF-AUT-01), navegacion entre modulos
 * y regla de estados de alquiler (SC-001 / DEF-001).
 */
window.SIGDAT = window.SIGDAT || {};

(function (S) {
  'use strict';

  const CLAVE_SESION = 'sigdat_sesion';
  const VERSION = 'v0.1.1 (candidata)';
  let sesionMemoria = null;

  // Iconos SVG locales, sin dependencias externas.
  const iconos = {
    panel:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    clientes:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M20 21v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="10" cy="7" r="4"/>',
    catalogo:'<path d="m8 3-5 3-2 5 5 2v8h12v-8l5-2-2-5-5-3a4 4 0 0 1-8 0Z"/>',
    alquileres:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4m8-4v4M4 10h16m-11 4h6m-6 3h4"/>',
    devolucion:'<path d="M9 10 4 5 9 0" transform="translate(0 3)"/><path d="M4 8h10a6 6 0 0 1 0 12h-2"/>',
    reportes:'<path d="M4 3v18h17M9 16v-4m5 4V7m5 9V4"/>',
    usuarios:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M19 4l2 2-2 2"/>',
    reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta:'<path d="m10.3 4.4-8 14A1.5 1.5 0 0 0 3.6 21h16.8a1.5 1.5 0 0 0 1.3-2.6l-8-14a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    salir:'<path d="M10 17l5-5-5-5m5 5H3m12-9h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    ojo:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    mas:'<path d="M12 5v14M5 12h14"/>',
    flecha:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    escudo:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>'
  };
  S.icono = function (id) { return '<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (iconos[id] || iconos.panel) + '</svg>'; };
  S.logo = '<span class="logo" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M20 3 37 20 20 37 3 20Z" stroke="currentColor" stroke-width="2.5"/><path d="m20 10 10 10-10 10-10-10Z" stroke="currentColor" stroke-width="2.5"/><path d="M20 3v7m17 10h-7M20 37v-7M3 20h7M20 16l4 4-4 4-4-4Z" fill="currentColor" stroke="currentColor" stroke-width="2"/></svg></span>';
  const descripciones = {
    panel:'Resumen de la operación y seguimiento de devoluciones.', clientes:'Registra clientes y controla la verificación de identidad.', catalogo:'Consulta prendas, tallas, accesorios y disponibilidad.', alquileres:'Gestiona entregas, fechas pactadas y alquileres activos.', devolucion:'Verifica los accesorios y actualiza el inventario.', reportes:'Consulta indicadores operativos y estado del inventario.', usuarios:'Administra las cuentas y los permisos de acceso.'
  };

  /* ---------- Registro de modulos ---------- */
  S.modulos = [];
  S.registrar = function (modulo) {
    S.modulos.push(modulo);
  };
  S.tieneModulo = function (id) {
    return S.modulos.some(function (m) { return m.id === id; });
  };

  /* ---------- Utilidades ---------- */
  S.u = {
    esc: function (texto) {
      return String(texto == null ? '' : texto).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    hoy: function () { return S.hoyMas(0); },
    fmt: function (iso) {
      if (!iso) return '—';
      const p = iso.split('-');
      return p[2] + '/' + p[1] + '/' + p[0];
    },
    dias: function (desde, hasta) {
      const a = new Date(desde + 'T00:00:00');
      const b = new Date(hasta + 'T00:00:00');
      return Math.round((b - a) / 86400000);
    },
    siguienteId: function (prefijo, lista, ancho) {
      let max = 0;
      lista.forEach(function (x) {
        const n = parseInt(String(x.id).replace(/\D/g, ''), 10);
        if (n > max) max = n;
      });
      return prefijo + String(max + 1).padStart(ancho, '0');
    },
    cliente: function (id) {
      return S.db.cargar().clientes.find(function (c) { return c.id === id; });
    },
    prenda: function (id) {
      return S.db.cargar().prendas.find(function (p) { return p.id === id; });
    },
    nombrePrendas: function (ids) {
      return ids.map(function (id) {
        const p = S.u.prenda(id);
        return p ? p.nombre + ' (' + p.talla + ')' : id;
      }).join(', ');
    },
    insignia: function (texto) {
      const tipos = {
        'Disponible': 'ok', 'Vigente': 'ok', 'Activo': 'ok', 'Verificada manualmente': 'ok',
        'Alquilada': 'info',
        'Por vencer': 'alerta', 'Mantenimiento': 'alerta', 'Pendiente de validación': 'alerta',
        'Vencido': 'peligro', 'Incompleta': 'peligro',
        'Finalizado': 'neutro', 'Inactivo': 'neutro'
      };
      return '<span class="insignia insignia-' + (tipos[texto] || 'neutro') + '">' + S.u.esc(texto) + '</span>';
    }
  };

  /*
   * Regla de estados acordada en SC-001 (correccion de DEF-001):
   * Vigente    = no finalizado y con fecha pactada posterior a manana.
   * Por vencer = no finalizado y vence hoy o manana (proximas 24 horas).
   * Vencido    = no finalizado y con fecha pactada anterior a hoy.
   * La pestana Vigentes muestra Vigente y Por vencer, nunca Vencido.
   */
  S.estadoAlquiler = function (a) {
    if (a.estado === 'Finalizado') return 'Finalizado';
    const hoy = S.u.hoy();
    if (a.devolucion < hoy) return 'Vencido';
    if (a.devolucion <= S.hoyMas(1)) return 'Por vencer';
    return 'Vigente';
  };
  S.esVigente = function (a) {
    const e = S.estadoAlquiler(a);
    return e === 'Vigente' || e === 'Por vencer';
  };

  /* ---------- Sesion ---------- */
  S.sesion = {
    obtener: function () {
      try {
        const t = sessionStorage.getItem(CLAVE_SESION);
        return t ? JSON.parse(t) : sesionMemoria;
      } catch (e) {
        return sesionMemoria;
      }
    },
    iniciar: function (u) {
      sesionMemoria = { id: u.id, nombre: u.nombre, rol: u.rol, usuario: u.usuario };
      try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesionMemoria)); } catch (e) { /* memoria */ }
    },
    cerrar: function () {
      sesionMemoria = null;
      try { sessionStorage.removeItem(CLAVE_SESION); } catch (e) { /* memoria */ }
    }
  };

  /* ---------- Avisos ---------- */
  S.aviso = function (mensaje, tipo) {
    const zona = document.getElementById('avisos');
    if (!zona) return;
    const div = document.createElement('div');
    div.className = 'aviso aviso-' + (tipo || 'ok');
    div.textContent = mensaje;
    zona.appendChild(div);
    setTimeout(function () { div.remove(); }, 4000);
  };

  S.ir = function (ruta) {
    if (location.hash === ruta) S.render();
    else location.hash = ruta;
  };

  /* ---------- Inicio de sesion ---------- */
  function renderLogin(raiz) {
    raiz.innerHTML =
      '<div class="login">' +
      '<section class="login-visual"><div class="marca">' + S.logo + '<div><strong>SIGDAT</strong><small>GESTIÓN DE ALQUILERES</small></div></div>' +
      '<div class="login-editorial"><span class="eyebrow">TARMA · JUNÍN · PERÚ</span><h1>Tradición que<br>se gestiona<br><em>mejor.</em></h1><p>Un espacio para organizar cada prenda, cada cliente y cada devolución.</p><div class="login-beneficios"><span>' + S.icono('catalogo') + ' Inventario organizado</span><span>' + S.icono('alquileres') + ' Alquileres bajo control</span><span>' + S.icono('check') + ' Entregas verificables</span></div></div>' +
      '<div class="login-pie">SIGDAT · Proyecto de Ingeniería de Software 2 · UCSS</div><div class="motivo" aria-hidden="true"></div></section>' +
      '<section class="login-lado"><form class="login-caja" id="form-login" novalidate>' +
      '<div class="marca marca-login">' + S.logo + '<div><strong>SIGDAT</strong><small>Espacio de trabajo</small></div></div>' +
      '<div><span class="eyebrow">ACCESO AL SISTEMA</span><h2>Bienvenido de nuevo</h2><p class="nota">Ingresa tus credenciales para continuar.</p></div>' +
      '<label>Usuario<input id="l-usuario" autocomplete="username" placeholder="Ingresa tu usuario"></label>' +
      '<label>Contraseña<span class="campo-clave"><input id="l-clave" type="password" autocomplete="current-password" placeholder="Ingresa tu contraseña"><button class="ver-clave" id="ver-clave" type="button" aria-label="Mostrar contraseña" aria-pressed="false">' + S.icono('ojo') + '</button></span></label>' +
      '<p class="error" id="l-error" role="alert"></p>' +
      '<button class="btn btn-pri btn-bloque" type="submit">Ingresar al sistema ' + S.icono('flecha') + '</button>' +
      '<details class="demo"><summary>Credenciales de demostración</summary><ul><li><code>admin</code> / <code>admin123</code> — Administrador</li><li><code>encargado</code> / <code>encargado123</code> — Encargado</li><li><code>inactivo</code> / <code>inactivo123</code> — Inactiva</li></ul></details>' +
      '<p class="demo-nota">' + S.icono('escudo') + ' Entorno de demostración. No ingresar datos reales.</p>' +
      '</form><footer>' + VERSION + ' · Sistema de uso interno</footer></section></div>';
    document.getElementById('ver-clave').addEventListener('click', function () {
      const campo = document.getElementById('l-clave');
      const visible = campo.type === 'password';
      campo.type = visible ? 'text' : 'password';
      this.setAttribute('aria-pressed', String(visible));
      this.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });

    document.getElementById('form-login').addEventListener('submit', function (ev) {
      ev.preventDefault();
      const usuario = document.getElementById('l-usuario').value.trim();
      const clave = document.getElementById('l-clave').value;
      const error = document.getElementById('l-error');
      if (!usuario || !clave) {
        error.textContent = 'Ingrese su usuario y contraseña.';
        return;
      }
      const u = S.db.cargar().usuarios.find(function (x) { return x.usuario === usuario; });
      if (!u || u.clave !== clave) {
        error.textContent = 'Usuario o contraseña incorrectos.';
        return;
      }
      if (!u.activo) {
        error.textContent = 'La cuenta está inactiva. Comuníquese con el administrador.';
        return;
      }
      S.sesion.iniciar(u);
      history.replaceState(null, '', '#/');
      S.render();
    });
  }

  /* ---------- Estructura principal y navegacion ---------- */
  function rutaActual() {
    const partes = location.hash.replace(/^#\/?/, '').split('/');
    return { modulo: partes[0] || '', parametro: partes[1] ? decodeURIComponent(partes[1]) : '' };
  }

  S.render = function () {
    const raiz = document.getElementById('app');
    const sesion = S.sesion.obtener();
    const usuario = sesion && S.db.cargar().usuarios.find(function (u) { return u.id === sesion.id && u.activo; });

    if (!usuario) {
      S.sesion.cerrar();
      raiz.onkeydown = null;
      document.title = 'Acceso · SIGDAT';
      renderLogin(raiz);
      return;
    }

    const visibles = S.modulos.filter(function (m) { return m.roles.indexOf(usuario.rol) !== -1; });
    const ruta = rutaActual();
    const actual = visibles.find(function (m) { return m.id === ruta.modulo; });

    if (!actual) {
      if (ruta.modulo && S.tieneModulo(ruta.modulo)) {
        S.aviso('Su rol no tiene permiso para acceder a ese módulo.', 'error');
      }
      if (visibles.length) location.hash = '#/' + visibles[0].id;
      return;
    }

    const iniciales = usuario.nombre.split(/\s+/).slice(0, 2).map(function (n) { return n.charAt(0); }).join('').toUpperCase();
    const titulo = actual.id === 'alquileres' && ruta.parametro === 'nuevo' ? 'Nuevo alquiler' : actual.titulo;
    const nav = function (m) { return '<a href="#/' + m.id + '"' + (m.id === actual.id ? ' class="activo" aria-current="page"' : '') + '>' + S.icono(m.id) + '<span>' + S.u.esc(m.titulo) + '</span></a>'; };
    raiz.innerHTML =
      '<div class="layout"><button id="fondo-menu" class="fondo-menu" aria-label="Cerrar menú" hidden></button>' +
      '<aside id="lateral" class="lateral"><div class="marca">' + S.logo + '<div><strong>SIGDAT</strong><small>GESTIÓN DE ALQUILERES</small></div></div>' +
      '<div class="espacio"><span class="espacio-icono">T</span><div><strong>Tienda Tarma</strong><small>Espacio de trabajo</small></div></div>' +
      '<nav aria-label="Navegación principal"><div class="nav-label">OPERACIONES</div>' + visibles.filter(function(m){return !['reportes','usuarios'].includes(m.id);}).map(nav).join('') +
      (visibles.some(function(m){return ['reportes','usuarios'].includes(m.id);}) ? '<div class="nav-label">ADMINISTRACIÓN</div>' + visibles.filter(function(m){return ['reportes','usuarios'].includes(m.id);}).map(nav).join('') : '') + '</nav>' +
      '<div class="lateral-pie"><div class="demo-lateral"><span class="punto-demo"></span><div><strong>Entorno de prueba</strong><small>Datos locales y sintéticos</small></div></div><div class="version">SIGDAT · ' + VERSION + '</div></div></aside>' +
      '<div class="principal"><header class="cabecera"><div class="cabecera-izq"><button id="abrir-menu" class="btn btn-sec boton-menu" aria-controls="lateral" aria-expanded="false" aria-label="Abrir menú">' + S.icono('menu') + '</button><span class="breadcrumb">Espacio de trabajo <span>/</span> <strong>' + S.u.esc(actual.titulo) + '</strong></span></div>' +
      '<div class="usuario"><div class="avatar">' + S.u.esc(iniciales) + '</div><div class="usuario-texto"><strong>' + S.u.esc(usuario.nombre) + '</strong><small>' + S.u.esc(usuario.rol) + '</small></div><button id="btn-salir" class="btn btn-sec btn-salir" title="Cerrar sesión" aria-label="Cerrar sesión">' + S.icono('salir') + '</button></div></header>' +
      '<main class="workspace"><div class="page-head"><div><span class="eyebrow">' + (['reportes','usuarios'].includes(actual.id) ? 'ADMINISTRACIÓN' : 'OPERACIONES') + '</span><h1>' + S.u.esc(titulo) + '</h1><p>' + S.u.esc(descripciones[actual.id] || '') + '</p></div><div class="fecha-hoy">' + S.icono('alquileres') + new Date().toLocaleDateString('es-PE', {day:'numeric',month:'long',year:'numeric'}) + '</div></div><div id="contenido" class="contenido"></div><footer class="workspace-pie">SIGDAT · Gestión de vestimenta típica de Tarma <span>Demostración · No usar datos personales reales</span></footer></main></div></div>';

    const menu = document.getElementById('abrir-menu');
    const fondo = document.getElementById('fondo-menu');
    const lateral = document.getElementById('lateral');
    function cambiarMenu(abierto) {
      lateral.classList.toggle('abierto', abierto);
      fondo.hidden = !abierto;
      menu.setAttribute('aria-expanded', String(abierto));
      if (abierto) lateral.querySelector('nav a').focus(); else menu.focus();
    }
    menu.addEventListener('click', function(){ cambiarMenu(!lateral.classList.contains('abierto')); });
    fondo.addEventListener('click', function(){ cambiarMenu(false); });
    raiz.onkeydown = function(e){if(e.key === 'Escape' && lateral.classList.contains('abierto')) cambiarMenu(false);};

    document.getElementById('btn-salir').addEventListener('click', function () {
      S.sesion.cerrar();
      history.replaceState(null, '', '#/');
      S.render();
    });

    const contenido = document.getElementById('contenido');
    actual.render(contenido, ruta.parametro, usuario);
    document.title = titulo + ' · SIGDAT';
    contenido.querySelectorAll('input[placeholder], select').forEach(function (el) { if (!el.closest('label') && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.placeholder || (el.options && el.options[0] && el.options[0].text) || 'Filtro'); });
  };

  window.addEventListener('hashchange', S.render);
  document.addEventListener('DOMContentLoaded', S.render);
})(window.SIGDAT);
