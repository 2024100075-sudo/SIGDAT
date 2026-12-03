/*
 * SIGDAT - Reportes de gestion para el administrador (RF-REP-07)
 */
(function (S) {
  'use strict';

  S.registrar({
    id: 'reportes',
    titulo: 'Reportes',
    roles: ['Administrador'],
    render: function (c) {
      const d = S.db.cargar();
      const finalizados = d.alquileres.filter(function (a) { return a.estado === 'Finalizado'; });
      const activos = d.alquileres.filter(function (a) { return a.estado !== 'Finalizado'; });
      const vencidos = activos.filter(function (a) { return S.estadoAlquiler(a) === 'Vencido'; });
      const conFaltantes = finalizados.filter(function (a) { return a.faltantes && a.faltantes.length; });
      const aTiempo = finalizados.filter(function (a) { return a.devolucionReal && a.devolucionReal <= a.devolucion; });
      const pctTiempo = finalizados.length ? Math.round(aTiempo.length * 100 / finalizados.length) : 0;

      const estados = ['Disponible', 'Alquilada', 'Mantenimiento', 'Incompleta'].map(function (e) {
        return { etiqueta: e, valor: d.prendas.filter(function (p) { return p.estado === e; }).length };
      });

      const conteo = {};
      d.alquileres.forEach(function (a) {
        a.prendas.forEach(function (id) { conteo[id] = (conteo[id] || 0) + 1; });
      });
      const ranking = Object.keys(conteo).map(function (id) {
        const p = S.u.prenda(id);
        return { etiqueta: p ? p.nombre + ' (' + p.talla + ')' : id, valor: conteo[id] };
      }).sort(function (a, b) { return b.valor - a.valor; }).slice(0, 5);

      const pendientes = d.prendas.filter(function (p) { return p.estado === 'Incompleta'; });

      c.innerHTML =
        '<section class="tarjetas">' +
        tarjeta('Alquileres registrados', d.alquileres.length, activos.length + ' activos', 'info') +
        tarjeta('Vencidos sin devolver', vencidos.length, 'Requieren seguimiento', 'peligro') +
        tarjeta('Devoluciones a tiempo', pctTiempo + ' %', aTiempo.length + ' de ' + finalizados.length + ' finalizados', 'ok') +
        tarjeta('Devoluciones con faltantes', conFaltantes.length, 'Accesorios no devueltos', 'alerta') +
        '</section>' +
        '<div class="dos-columnas">' +
        '<section class="bloque"><h2>Prendas por estado</h2>' + barras(estados) + '</section>' +
        '<section class="bloque"><h2>Prendas más alquiladas</h2>' + barras(ranking) + '</section>' +
        '</div>' +
        '<section class="bloque"><h2>Accesorios pendientes de reposición</h2>' +
        (pendientes.length
          ? '<ul class="lista">' + pendientes.map(function (p) {
            return '<li><strong>' + S.u.esc(p.nombre) + ' (' + p.talla + ')</strong>: ' + S.u.esc(p.pendientes.join(', ')) + '</li>';
          }).join('') + '</ul>'
          : '<p class="vacio">No hay accesorios pendientes.</p>') +
        '</section>' +
        '<section class="bloque"><h2>Datos de prueba</h2>' +
        '<p class="nota">Restablece clientes, prendas, alquileres y usuarios a los datos sintéticos iniciales.</p>' +
        '<button id="rep-restablecer" class="btn btn-peligro">Restablecer datos de prueba</button></section>';

      document.getElementById('rep-restablecer').addEventListener('click', function () {
        if (window.confirm('¿Restablecer todos los datos de prueba? Se perderán los registros creados.')) {
          S.db.restablecer();
          S.aviso('Datos de prueba restablecidos.');
          S.render();
        }
      });
    }
  });

  function tarjeta(titulo, valor, detalle, tipo) {
    return '<div class="tarjeta tarjeta-' + tipo + '"><div class="tarjeta-top"><span>' + titulo + '</span><span class="tarjeta-icono">' + S.icono(({info:'reportes',peligro:'alerta',ok:'check',alerta:'reloj'})[tipo]) + '</span></div><strong>' + valor + '</strong><small>' + detalle + '</small></div>';
  }

  function barras(datos) {
    if (!datos.length) return '<p class="vacio">Sin datos.</p>';
    const max = Math.max.apply(null, datos.map(function (x) { return x.valor; })) || 1;
    return '<div class="barras">' + datos.map(function (x) {
      return '<div class="barra-fila"><span class="barra-etiqueta">' + S.u.esc(x.etiqueta) + '</span>' +
        '<span class="barra-pista"><span class="barra-valor" style="width:' + Math.round(x.valor * 100 / max) + '%"></span></span>' +
        '<span class="barra-numero">' + x.valor + '</span></div>';
    }).join('') + '</div>';
  }
})(window.SIGDAT);
