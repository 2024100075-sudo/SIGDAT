/*
 * SIGDAT - Devolucion con checklist de accesorios (RF-DEV-05)
 * Cubre CP-DEV-08 y CP-DEV-09: el faltante exige observacion y la prenda
 * queda Incompleta, con el accesorio pendiente identificado (SC-004).
 */
(function (S) {
  'use strict';

  S.registrar({
    id: 'devolucion',
    titulo: 'Registrar devolución',
    roles: ['Administrador', 'Encargado'],
    render: function (c, parametro) {
      const d = S.db.cargar();
      const activos = d.alquileres.filter(function (a) { return a.estado !== 'Finalizado'; })
        .sort(function (a, b) { return a.devolucion < b.devolucion ? -1 : 1; });

      c.innerHTML =
        '<section class="bloque formulario">' +
        '<label>Alquiler a devolver<select id="dev-alquiler"><option value="">Seleccione un alquiler</option>' +
        activos.map(function (a) {
          const cli = S.u.cliente(a.clienteId) || { nombre: a.clienteId };
          return '<option value="' + a.id + '"' + (a.id === parametro ? ' selected' : '') + '>' +
            a.id + ' — ' + S.u.esc(cli.nombre) + ' — ' + S.estadoAlquiler(a) + '</option>';
        }).join('') + '</select></label>' +
        (activos.length ? '' : '<p class="vacio">No hay alquileres pendientes de devolución.</p>') +
        '</section>' +
        '<div id="dev-detalle"></div>';

      document.getElementById('dev-alquiler').addEventListener('change', function (e) {
        S.ir('#/devolucion/' + encodeURIComponent(e.target.value));
      });
      const elegido = activos.find(function (a) { return a.id === parametro; });
      if (elegido) pintarDetalle(elegido);
    }
  });

  function pintarDetalle(a) {
    const cli = S.u.cliente(a.clienteId) || { nombre: a.clienteId, telefono: '' };
    const estado = S.estadoAlquiler(a);
    const zona = document.getElementById('dev-detalle');

    zona.innerHTML =
      '<form id="form-devolucion" class="bloque formulario" novalidate>' +
      '<div class="resumen">' +
      '<div><span>Cliente</span><strong>' + S.u.esc(cli.nombre) + '</strong></div>' +
      '<div><span>Entrega</span><strong>' + S.u.fmt(a.entrega) + '</strong></div>' +
      '<div><span>Devolución pactada</span><strong>' + S.u.fmt(a.devolucion) + '</strong></div>' +
      '<div><span>Estado</span>' + S.u.insignia(estado) + '</div>' +
      '</div>' +
      '<div class="acciones"><h2>Checklist de devolución</h2><button type="button" id="dev-todo" class="btn btn-sec btn-chico">Marcar todo como recibido</button></div>' +
      a.prendas.map(function (id) {
        const p = S.u.prenda(id);
        return '<fieldset class="checklist"><legend>' + S.u.esc(p.nombre) + ' (' + p.talla + ')</legend>' +
          p.accesorios.map(function (acc) {
            return '<label class="check"><input type="checkbox" class="dev-recibido" data-prenda="' + p.id + '" data-acc="' + S.u.esc(acc) + '"> ' + S.u.esc(acc) + ' recibido</label>';
          }).join('') + '</fieldset>';
      }).join('') +
      '<p id="dev-faltantes" class="alerta-caja"></p>' +
      '<label>Observación<textarea id="dev-obs" rows="3" placeholder="Obligatoria si falta algún accesorio"></textarea><span class="error" data-para="dev-obs"></span></label>' +
      '<div class="acciones"><button class="btn btn-pri" type="submit">Confirmar devolución</button>' +
      '<a class="btn btn-sec" href="#/alquileres">Cancelar</a></div>' +
      '</form>';

    zona.querySelectorAll('.dev-recibido').forEach(function (chk) {
      chk.addEventListener('change', actualizarFaltantes);
    });
    document.getElementById('dev-todo').addEventListener('click', function () {
      zona.querySelectorAll('.dev-recibido').forEach(function (chk) { chk.checked = true; });
      actualizarFaltantes();
    });
    document.getElementById('form-devolucion').addEventListener('submit', function (ev) {
      ev.preventDefault();
      confirmar(a);
    });
    actualizarFaltantes();
  }

  function faltantes() {
    return Array.prototype.filter.call(document.querySelectorAll('.dev-recibido'), function (c) { return !c.checked; })
      .map(function (c) { return { prendaId: c.dataset.prenda, accesorio: c.dataset.acc }; });
  }

  function actualizarFaltantes() {
    const lista = faltantes();
    const caja = document.getElementById('dev-faltantes');
    caja.classList.toggle('oculto', !lista.length);
    caja.textContent = lista.length
      ? 'Faltan ' + lista.length + ' accesorio(s): ' + lista.map(function (f) { return f.accesorio + ' (' + f.prendaId + ')'; }).join(', ') + '. Registre una observación.'
      : '';
  }

  function confirmar(a) {
    const lista = faltantes();
    const obs = document.getElementById('dev-obs').value.trim();
    const error = document.querySelector('[data-para="dev-obs"]');
    if (lista.length && obs.length < 5) {
      error.textContent = 'Registre una observación sobre los accesorios faltantes.';
      return;
    }
    error.textContent = '';

    a.estado = 'Finalizado';
    a.devolucionReal = S.u.hoy();
    a.faltantes = lista;
    a.observacion = obs;
    a.prendas.forEach(function (id) {
      const p = S.u.prenda(id);
      const pendientes = lista.filter(function (f) { return f.prendaId === id; }).map(function (f) { return f.accesorio; });
      p.estado = pendientes.length ? 'Incompleta' : 'Disponible';
      p.pendientes = pendientes;
    });
    S.db.guardar();
    S.aviso(lista.length
      ? 'Devolución de ' + a.id + ' registrada con ' + lista.length + ' accesorio(s) pendiente(s).'
      : 'Devolución de ' + a.id + ' registrada completa.');
    S.ir('#/alquileres');
  }
})(window.SIGDAT);
