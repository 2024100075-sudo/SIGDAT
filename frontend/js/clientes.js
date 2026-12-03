/*
 * SIGDAT - Registro y consulta de clientes (RF-CLI-02)
 * Valida formato y vigencia del DNI. La consulta a RENIEC (ADR-003) aun no
 * esta integrada: la identidad queda "Pendiente de validación" salvo que el
 * encargado verifique el DNI fisico (CP-EXT-16).
 */
(function (S) {
  'use strict';

  let mostrarFormulario = false;

  S.registrar({
    id: 'clientes',
    titulo: 'Clientes',
    roles: ['Administrador', 'Encargado'],
    render: function (c) {
      c.innerHTML =
        '<div class="barra">' +
        '  <input id="cli-buscar" class="buscador" placeholder="Buscar por nombre o DNI">' +
        '  <button id="cli-nuevo" class="btn btn-pri">' + (mostrarFormulario ? 'Cerrar formulario' : 'Nuevo cliente') + '</button>' +
        '</div>' +
        (mostrarFormulario ? formulario() : '') +
        '<section class="bloque"><div id="cli-tabla"></div></section>';

      document.getElementById('cli-nuevo').addEventListener('click', function () {
        mostrarFormulario = !mostrarFormulario;
        S.render();
      });
      document.getElementById('cli-buscar').addEventListener('input', function (e) {
        pintarTabla(e.target.value);
      });
      if (mostrarFormulario) {
        document.getElementById('form-cliente').addEventListener('submit', guardar);
      }
      pintarTabla('');
    }
  });

  function formulario() {
    return '<form id="form-cliente" class="bloque formulario" novalidate>' +
      '<h2>Registrar cliente</h2>' +
      '<div class="rejilla">' +
      campo('c-nombre', 'Nombres y apellidos', 'text', '') +
      campo('c-dni', 'DNI (8 dígitos)', 'text', 'inputmode="numeric" maxlength="8"') +
      campo('c-vence', 'Fecha de caducidad del DNI', 'date', '') +
      campo('c-telefono', 'Celular (9 dígitos)', 'text', 'inputmode="numeric" maxlength="9"') +
      campo('c-direccion', 'Dirección (opcional)', 'text', '') +
      '</div>' +
      '<label class="check"><input type="checkbox" id="c-verificado"> Verifiqué el DNI físico del cliente</label>' +
      '<p class="nota">La validación con RENIEC todavía no está integrada (ADR-003). Sin verificación física, la identidad queda como pendiente.</p>' +
      '<button class="btn btn-pri" type="submit">Guardar cliente</button>' +
      '</form>';
  }

  function campo(id, etiqueta, tipo, extra) {
    return '<label>' + etiqueta + '<input id="' + id + '" type="' + tipo + '" ' + extra + '><span class="error" data-para="' + id + '"></span></label>';
  }

  function guardar(ev) {
    ev.preventDefault();
    const d = S.db.cargar();
    const v = function (id) { return document.getElementById(id).value.trim(); };
    const datos = {
      nombre: v('c-nombre'), dni: v('c-dni'), venceDni: v('c-vence'),
      telefono: v('c-telefono'), direccion: v('c-direccion')
    };
    const errores = {};

    if (datos.nombre.length < 5) errores['c-nombre'] = 'Ingrese nombres y apellidos completos.';
    if (!/^\d{8}$/.test(datos.dni)) errores['c-dni'] = 'El DNI debe tener exactamente 8 dígitos numéricos.';
    else if (d.clientes.some(function (x) { return x.dni === datos.dni; })) errores['c-dni'] = 'Ya existe un cliente con ese DNI.';
    if (!datos.venceDni) errores['c-vence'] = 'Ingrese la fecha de caducidad del DNI.';
    else if (datos.venceDni < S.u.hoy()) errores['c-vence'] = 'El DNI está vencido; no se puede registrar al cliente.';
    if (!/^9\d{8}$/.test(datos.telefono)) errores['c-telefono'] = 'Ingrese un celular de 9 dígitos que empiece con 9.';

    document.querySelectorAll('#form-cliente .error').forEach(function (e) {
      e.textContent = errores[e.dataset.para] || '';
    });
    if (Object.keys(errores).length) return;

    datos.id = S.u.siguienteId('CLI-', d.clientes, 3);
    datos.identidad = document.getElementById('c-verificado').checked ? 'Verificada manualmente' : 'Pendiente de validación';
    d.clientes.push(datos);
    S.db.guardar();
    mostrarFormulario = false;
    S.aviso('Cliente ' + datos.id + ' registrado correctamente.');
    S.render();
  }

  function pintarTabla(filtro) {
    const d = S.db.cargar();
    const f = filtro.toLowerCase();
    const lista = d.clientes.filter(function (x) {
      return x.nombre.toLowerCase().indexOf(f) !== -1 || x.dni.indexOf(f) !== -1;
    });
    const filas = lista.map(function (x) {
      const total = d.alquileres.filter(function (a) { return a.clienteId === x.id; }).length;
      return '<tr><td>' + S.u.esc(x.id) + '</td><td>' + S.u.esc(x.nombre) + '</td><td>' + S.u.esc(x.dni) + '</td>' +
        '<td>' + S.u.fmt(x.venceDni) + '</td><td>' + S.u.esc(x.telefono) + '</td>' +
        '<td>' + S.u.insignia(x.identidad) + '</td><td class="num">' + total + '</td></tr>';
    }).join('');
    document.getElementById('cli-tabla').innerHTML = lista.length
      ? '<div class="tabla-envoltura"><table><thead><tr><th>Código</th><th>Cliente</th><th>DNI</th><th>Caducidad DNI</th><th>Celular</th><th>Identidad</th><th>Alquileres</th></tr></thead><tbody>' + filas + '</tbody></table></div>'
      : '<p class="vacio">No se encontraron clientes.</p>';
  }
})(window.SIGDAT);
