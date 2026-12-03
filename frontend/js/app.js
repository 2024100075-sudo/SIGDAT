/*
 * SIGDAT - Nucleo de la aplicacion (EC-010)
 * Sesion, control de acceso por rol (RF-AUT-01), navegacion entre modulos
 * y regla de estados de alquiler (SC-001 / DEF-001).
 */
window.SIGDAT = window.SIGDAT || {};

(function (S) {
  'use strict';

  const CLAVE_SESION = 'sigdat_sesion';
  const VERSION = 'v0.1.0';
  let sesionMemoria = null;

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
      '  <form class="login-caja" id="form-login" novalidate>' +
      '    <div class="marca marca-login"><span class="logo">S</span>' +
      '      <div><strong>SIGDAT</strong><small>Sistema de Gestión de Alquiler de Disfraces y Vestimenta Típica de Tarma</small></div></div>' +
      '    <p class="nota">Acceso reservado al personal autorizado.</p>' +
      '    <label>Usuario<input id="l-usuario" autocomplete="username"></label>' +
      '    <label>Contraseña<input id="l-clave" type="password" autocomplete="current-password"></label>' +
      '    <p class="error" id="l-error" role="alert"></p>' +
      '    <button class="btn btn-pri btn-bloque" type="submit">Ingresar</button>' +
      '    <details class="demo"><summary>Cuentas de prueba</summary><ul>' +
      '      <li><code>admin</code> / <code>admin123</code> — Administrador</li>' +
      '      <li><code>encargado</code> / <code>encargado123</code> — Encargado de tienda</li>' +
      '      <li><code>inactivo</code> / <code>inactivo123</code> — cuenta inactiva</li>' +
      '    </ul></details>' +
      '  </form>' +
      '</div>';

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

    raiz.innerHTML =
      '<div class="layout">' +
      '  <aside class="lateral">' +
      '    <div class="marca"><span class="logo">S</span><div><strong>SIGDAT</strong><small>Alquiler de disfraces · Tarma</small></div></div>' +
      '    <nav>' + visibles.map(function (m) {
        return '<a href="#/' + m.id + '" class="' + (m.id === actual.id ? 'activo' : '') + '">' + S.u.esc(m.titulo) + '</a>';
      }).join('') + '</nav>' +
      '    <div class="version">' + VERSION + '</div>' +
      '  </aside>' +
      '  <div class="principal">' +
      '    <header class="cabecera">' +
      '      <h1>' + S.u.esc(actual.titulo) + '</h1>' +
      '      <div class="usuario"><span>' + S.u.esc(usuario.nombre) + '</span><span class="rol">' + S.u.esc(usuario.rol) + '</span>' +
      '      <button id="btn-salir" class="btn btn-sec">Cerrar sesión</button></div>' +
      '    </header>' +
      '    <main id="contenido" class="contenido"></main>' +
      '  </div>' +
      '</div>';

    document.getElementById('btn-salir').addEventListener('click', function () {
      S.sesion.cerrar();
      history.replaceState(null, '', '#/');
      S.render();
    });

    actual.render(document.getElementById('contenido'), ruta.parametro, usuario);
  };

  window.addEventListener('hashchange', S.render);
  document.addEventListener('DOMContentLoaded', S.render);
})(window.SIGDAT);
