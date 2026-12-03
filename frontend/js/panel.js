/*
 * SIGDAT - Panel de control y alertas de devolucion (RF-ALE-06)
 */
(function (S) {
  'use strict';

  S.registrar({
    id: 'panel',
    titulo: 'Panel de control',
    roles: ['Administrador', 'Encargado'],
    render: function (c) {
      const d = S.db.cargar();
      const activos = d.alquileres.filter(function (a) { return a.estado !== 'Finalizado'; });
      const vigentes = activos.filter(S.esVigente);
      const porVencer = activos.filter(function (a) { return S.estadoAlquiler(a) === 'Por vencer'; });
      const vencidos = activos.filter(function (a) { return S.estadoAlquiler(a) === 'Vencido'; });
      const disponibles = d.prendas.filter(function (p) { return p.estado === 'Disponible'; });

      const alertas = vencidos.concat(porVencer).sort(function (a, b) {
        return a.devolucion < b.devolucion ? -1 : 1;
      });

      const accesos = [];
      if (S.tieneModulo('alquileres')) accesos.push('<a class="btn btn-pri" href="#/alquileres/nuevo">Nuevo alquiler</a>');
      if (S.tieneModulo('devolucion')) accesos.push('<a class="btn btn-sec" href="#/devolucion">Registrar devolución</a>');

      c.innerHTML =
        '<section class="tarjetas">' +
        tarjeta('Alquileres vigentes', vigentes.length, 'Incluye los que vencen en 24 horas', 'ok') +
        tarjeta('Por vencer (24 h)', porVencer.length, 'Vencen hoy o mañana', 'alerta') +
        tarjeta('Vencidos', vencidos.length, 'Fecha pactada superada', 'peligro') +
        tarjeta('Prendas disponibles', disponibles.length, 'De ' + d.prendas.length + ' registradas', 'info') +
        '</section>' +
        (accesos.length ? '<div class="acciones">' + accesos.join('') + '</div>' : '') +
        '<section class="bloque">' +
        '  <h2>Alertas de devolución</h2>' +
        (alertas.length ? tablaAlertas(alertas) : '<p class="vacio">No hay alquileres vencidos ni por vencer.</p>') +
        '</section>';
    }
  });

  function tarjeta(titulo, valor, detalle, tipo) {
    return '<div class="tarjeta tarjeta-' + tipo + '"><span>' + titulo + '</span><strong>' + valor + '</strong><small>' + detalle + '</small></div>';
  }

  function tablaAlertas(lista) {
    const hoy = S.u.hoy();
    const filas = lista.map(function (a) {
      const cli = S.u.cliente(a.clienteId) || { nombre: a.clienteId, telefono: '' };
      const estado = S.estadoAlquiler(a);
      const dias = S.u.dias(hoy, a.devolucion);
      const detalle = estado === 'Vencido'
        ? Math.abs(dias) + ' día(s) de retraso'
        : (dias === 0 ? 'Vence hoy' : 'Vence mañana');
      return '<tr>' +
        '<td>' + S.u.esc(a.id) + '</td>' +
        '<td>' + S.u.esc(cli.nombre) + '</td>' +
        '<td>' + S.u.esc(cli.telefono) + '</td>' +
        '<td>' + S.u.esc(S.u.nombrePrendas(a.prendas)) + '</td>' +
        '<td>' + S.u.fmt(a.devolucion) + '</td>' +
        '<td>' + S.u.insignia(estado) + ' <small>' + detalle + '</small></td>' +
        '</tr>';
    }).join('');
    return '<div class="tabla-envoltura"><table><thead><tr><th>Código</th><th>Cliente</th><th>Teléfono</th><th>Prendas</th><th>Devolución pactada</th><th>Estado</th></tr></thead><tbody>' + filas + '</tbody></table></div>';
  }
})(window.SIGDAT);
