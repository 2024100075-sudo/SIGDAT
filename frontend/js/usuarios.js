/*
 * SIGDAT - Gestion de usuarios (RF-USR-08)
 * Solo el administrador crea, activa o desactiva cuentas (CP-USR-18).
 */
(function (S) {
  'use strict';

  S.registrar({
    id: 'usuarios',
    titulo: 'Usuarios',
    roles: ['Administrador'],
    render: function (c, parametro, actual) {
      const d = S.db.cargar();
      c.innerHTML =
        '<section class="bloque"><div class="tabla-envoltura"><table><thead><tr><th>Código</th><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Estado</th><th></th></tr></thead><tbody>' +
        d.usuarios.map(function (u) {
          const propio = u.id === actual.id;
          return '<tr><td>' + u.id + '</td><td>' + S.u.esc(u.usuario) + '</td><td>' + S.u.esc(u.nombre) + '</td><td>' + u.rol + '</td>' +
            '<td>' + S.u.insignia(u.activo ? 'Activo' : 'Inactivo') + '</td>' +
            '<td>' + (propio ? '<small>Sesión actual</small>' :
              '<button class="btn btn-sec btn-chico" data-id="' + u.id + '">' + (u.activo ? 'Desactivar' : 'Activar') + '</button>') + '</td></tr>';
        }).join('') +
        '</tbody></table></div></section>' +
        '<form id="form-usuario" class="bloque formulario" novalidate><h2>Nuevo usuario</h2><div class="rejilla">' +
        '<label>Nombre<input id="u-nombre"><span class="error" data-para="u-nombre"></span></label>' +
        '<label>Usuario<input id="u-usuario" autocomplete="off"><span class="error" data-para="u-usuario"></span></label>' +
        '<label>Contraseña<input id="u-clave" type="password" autocomplete="new-password"><span class="error" data-para="u-clave"></span></label>' +
        '<label>Rol<select id="u-rol"><option>Encargado</option><option>Administrador</option></select></label>' +
        '</div><button class="btn btn-pri" type="submit">Crear usuario</button></form>';

      c.querySelectorAll('button[data-id]').forEach(function (b) {
        b.addEventListener('click', function () {
          const u = d.usuarios.find(function (x) { return x.id === b.dataset.id; });
          u.activo = !u.activo;
          S.db.guardar();
          S.aviso('Cuenta ' + u.usuario + (u.activo ? ' activada.' : ' desactivada.'));
          S.render();
        });
      });

      document.getElementById('form-usuario').addEventListener('submit', function (ev) {
        ev.preventDefault();
        const nombre = document.getElementById('u-nombre').value.trim();
        const usuario = document.getElementById('u-usuario').value.trim().toLowerCase();
        const clave = document.getElementById('u-clave').value;
        const errores = {};
        if (nombre.length < 3) errores['u-nombre'] = 'Ingrese el nombre.';
        if (!/^[a-z0-9._-]{3,20}$/.test(usuario)) errores['u-usuario'] = 'De 3 a 20 caracteres: letras, números, punto o guion.';
        else if (d.usuarios.some(function (x) { return x.usuario === usuario; })) errores['u-usuario'] = 'Ese usuario ya existe.';
        if (clave.length < 6) errores['u-clave'] = 'La contraseña debe tener al menos 6 caracteres.';
        c.querySelectorAll('#form-usuario .error').forEach(function (e) { e.textContent = errores[e.dataset.para] || ''; });
        if (Object.keys(errores).length) return;

        const nuevo = {
          id: S.u.siguienteId('U-', d.usuarios, 2), usuario: usuario, clave: clave,
          nombre: nombre, rol: document.getElementById('u-rol').value, activo: true
        };
        d.usuarios.push(nuevo);
        S.db.guardar();
        S.aviso('Usuario ' + nuevo.usuario + ' creado.');
        S.render();
      });
    }
  });
})(window.SIGDAT);
