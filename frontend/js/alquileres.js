/*
 * SIGDAT - Registro y seguimiento de alquileres (RF-ALQ-04)
 * Validaciones de integridad de CP-ALQ-06 (RNF-CONF-03) y clasificacion
 * de estados corregida segun SC-001 / DEF-001 (CP-ALQ-11).
 */
(function (S) {
  'use strict';

  let pestana = 'Vigentes';
  let busqueda = '';

  S.registrar({
    id: 'alquileres',
    titulo: 'Alquileres',
    roles: ['Administrador', 'Encargado'],
    render: function (c, parametro) {
      if (parametro === 'nuevo') renderNuevo(c);
      else renderLista(c);
    }
  });

  /* ---------- Listado por pestanas ---------- */
  const PESTANAS = {
    'Vigentes': function (a) { return S.esVigente(a); },
    'Vencidos': function (a) { return S.estadoAlquiler(a) === 'Vencido'; },
    'Finalizados': function (a) { return a.estado === 'Finalizado'; },
    'Todos': function () { return true; }
  };

  function renderLista(c) {
    const d = S.db.cargar();
    c.innerHTML =
      '<div class="barra">' +
      '  <div class="pestanas">' + Object.keys(PESTANAS).map(function (p) {
        const n = d.alquileres.filter(PESTANAS[p]).length;
        return '<button class="pestana' + (p === pestana ? ' activa' : '') + '" data-p="' + p + '">' + p + ' <span>' + n + '</span></button>';
      }).join('') + '</div>' +
      '  <input id="alq-buscar" class="buscador" placeholder="Buscar por código o cliente" value="' + S.u.esc(busqueda) + '">' +
      '  <a class="btn btn-pri" href="#/alquileres/nuevo">Nuevo alquiler</a>' +
      '</div>' +
      '<p class="nota">Vigentes incluye los alquileres no finalizados cuya fecha pactada no ha vencido; los que vencen hoy o mañana se marcan como Por vencer. Los vencidos se muestran solo en su pestaña (SC-001).</p>' +
      '<section class="bloque"><div id="alq-tabla"></div></section>';

    c.querySelectorAll('.pestana').forEach(function (b) {
      b.addEventListener('click', function () { pestana = b.dataset.p; renderLista(c); });
    });
    document.getElementById('alq-buscar').addEventListener('input', function (e) {
      busqueda = e.target.value;
      pintarTabla();
    });
    pintarTabla();
  }

  function pintarTabla() {
    const d = S.db.cargar();
    const hoy = S.u.hoy();
    const f = busqueda.toLowerCase();
    const lista = d.alquileres.filter(PESTANAS[pestana]).filter(function (a) {
      const cli = S.u.cliente(a.clienteId);
      return a.id.toLowerCase().indexOf(f) !== -1 || (cli && cli.nombre.toLowerCase().indexOf(f) !== -1);
    }).sort(function (a, b) { return a.devolucion < b.devolucion ? -1 : 1; });

    const filas = lista.map(function (a) {
      const cli = S.u.cliente(a.clienteId) || { nombre: a.clienteId };
      const estado = S.estadoAlquiler(a);
      const dias = S.u.dias(hoy, a.devolucion);
      let detalle = '';
      if (estado === 'Vencido') detalle = Math.abs(dias) + ' día(s) de retraso';
      else if (estado !== 'Finalizado') detalle = dias === 0 ? 'Vence hoy' : 'Faltan ' + dias + ' día(s)';
      else detalle = a.faltantes && a.faltantes.length ? 'Con faltantes' : 'Completa';
      const accion = estado !== 'Finalizado' && S.tieneModulo('devolucion')
        ? '<a class="btn btn-sec btn-chico" href="#/devolucion/' + encodeURIComponent(a.id) + '">Registrar devolución</a>' : '';
      return '<tr><td>' + S.u.esc(a.id) + '</td><td>' + S.u.esc(cli.nombre) + '</td>' +
        '<td>' + S.u.esc(S.u.nombrePrendas(a.prendas)) + '</td>' +
        '<td>' + S.u.fmt(a.entrega) + '</td><td>' + S.u.fmt(a.devolucion) + '</td>' +
        '<td>' + S.u.insignia(estado) + '<br><small>' + detalle + '</small></td><td>' + accion + '</td></tr>';
    }).join('');

    document.getElementById('alq-tabla').innerHTML = lista.length
      ? '<div class="tabla-envoltura"><table><thead><tr><th>Código</th><th>Cliente</th><th>Prendas</th><th>Entrega</th><th>Devolución pactada</th><th>Estado</th><th></th></tr></thead><tbody>' + filas + '</tbody></table></div>'
      : '<p class="vacio">No hay alquileres en esta categoría.</p>';
  }

  /* ---------- Nuevo alquiler ---------- */
  function renderNuevo(c) {
    const d = S.db.cargar();
    const disponibles = d.prendas.filter(function (p) { return p.estado === 'Disponible'; });

    c.innerHTML =
      '<form id="form-alquiler" class="bloque formulario" novalidate>' +
      '<h2>1. Cliente</h2>' +
      '<label>Cliente<select id="a-cliente"><option value="">Seleccione un cliente</option>' +
      d.clientes.map(function (x) {
        return '<option value="' + x.id + '">' + S.u.esc(x.nombre) + ' — DNI ' + x.dni + '</option>';
      }).join('') + '</select><span class="error" data-para="a-cliente"></span></label>' +
      '<p id="a-aviso-identidad" class="alerta-caja oculto">La identidad de este cliente está pendiente de validación. Verifique su DNI físico antes de entregar las prendas.</p>' +
      '<h2>2. Prendas disponibles</h2>' +
      (disponibles.length
        ? '<div class="seleccion">' + disponibles.map(function (p) {
          return '<label class="check"><input type="checkbox" name="a-prenda" value="' + p.id + '"> ' +
            S.u.esc(p.nombre) + ' — talla ' + p.talla + ' <small>(' + p.accesorios.length + ' accesorios)</small></label>';
        }).join('') + '</div>'
        : '<p class="vacio">No hay prendas disponibles en este momento.</p>') +
      '<span class="error" data-para="a-prendas"></span>' +
      '<h2>3. Fechas</h2>' +
      '<div class="rejilla">' +
      '<label>Fecha de entrega<input id="a-entrega" type="date" value="' + S.u.hoy() + '"><span class="error" data-para="a-entrega"></span></label>' +
      '<label>Devolución pactada<input id="a-devolucion" type="date" value="' + S.hoyMas(2) + '"><span class="error" data-para="a-devolucion"></span></label>' +
      '</div>' +
      '<h2>4. Checklist de entrega</h2>' +
      '<div id="a-checklist"><p class="vacio">Seleccione al menos una prenda para ver sus accesorios.</p></div>' +
      '<span class="error" data-para="a-checklist"></span>' +
      '<div class="acciones"><button class="btn btn-pri" type="submit">Registrar alquiler</button>' +
      '<a class="btn btn-sec" href="#/alquileres">Cancelar</a></div>' +
      '</form>';

    document.getElementById('a-cliente').addEventListener('change', function (e) {
      const cli = S.u.cliente(e.target.value);
      document.getElementById('a-aviso-identidad').classList.toggle('oculto', !(cli && cli.identidad === 'Pendiente de validación'));
    });
    c.querySelectorAll('input[name="a-prenda"]').forEach(function (chk) {
      chk.addEventListener('change', pintarChecklist);
    });
    document.getElementById('form-alquiler').addEventListener('submit', guardar);
  }

  function seleccionadas() {
    return Array.prototype.map.call(document.querySelectorAll('input[name="a-prenda"]:checked'), function (x) { return x.value; });
  }

  function pintarChecklist() {
    const ids = seleccionadas();
    const zona = document.getElementById('a-checklist');
    if (!ids.length) {
      zona.innerHTML = '<p class="vacio">Seleccione al menos una prenda para ver sus accesorios.</p>';
      return;
    }
    zona.innerHTML = ids.map(function (id) {
      const p = S.u.prenda(id);
      return '<fieldset class="checklist"><legend>' + S.u.esc(p.nombre) + ' (' + p.talla + ')</legend>' +
        p.accesorios.map(function (acc) {
          return '<label class="check"><input type="checkbox" class="a-entregado"> ' + S.u.esc(acc) + ' entregado</label>';
        }).join('') + '</fieldset>';
    }).join('');
  }

  function guardar(ev) {
    ev.preventDefault();
    const d = S.db.cargar();
    const clienteId = document.getElementById('a-cliente').value;
    const ids = seleccionadas();
    const entrega = document.getElementById('a-entrega').value;
    const devolucion = document.getElementById('a-devolucion').value;
    const errores = {};

    if (!clienteId) errores['a-cliente'] = 'Seleccione el cliente.';
    if (!ids.length) errores['a-prendas'] = 'Seleccione al menos una prenda.';
    if (!entrega) errores['a-entrega'] = 'Ingrese la fecha de entrega.';
    if (!devolucion) errores['a-devolucion'] = 'Ingrese la fecha de devolución pactada.';
    if (entrega && devolucion && devolucion < entrega) errores['a-devolucion'] = 'La devolución no puede ser anterior a la entrega.';
    const ocupadas = ids.filter(function (id) { return S.u.prenda(id).estado !== 'Disponible'; });
    if (ocupadas.length) errores['a-prendas'] = 'Ya no están disponibles: ' + ocupadas.join(', ') + '.';
    const marcas = document.querySelectorAll('.a-entregado');
    const sinMarcar = Array.prototype.filter.call(marcas, function (m) { return !m.checked; }).length;
    if (ids.length && sinMarcar) errores['a-checklist'] = 'Confirme la entrega de todos los accesorios (faltan ' + sinMarcar + ').';

    document.querySelectorAll('#form-alquiler .error').forEach(function (e) {
      e.textContent = errores[e.dataset.para] || '';
    });
    if (Object.keys(errores).length) {
      S.aviso('Revise los datos del alquiler: no se guardó ningún registro.', 'error');
      return;
    }

    const alquiler = {
      id: S.u.siguienteId('ALQ-', d.alquileres, 4),
      clienteId: clienteId, prendas: ids, entrega: entrega, devolucion: devolucion,
      estado: 'Activo', faltantes: [], observacion: ''
    };
    d.alquileres.push(alquiler);
    ids.forEach(function (id) { S.u.prenda(id).estado = 'Alquilada'; });
    S.db.guardar();
    pestana = 'Vigentes';
    S.aviso('Alquiler ' + alquiler.id + ' registrado.');
    S.ir('#/alquileres');
  }
})(window.SIGDAT);
