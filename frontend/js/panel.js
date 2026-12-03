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

      const estados = ['Disponible', 'Alquilada', 'Mantenimiento', 'Incompleta'];
      const colores = ['#39856f','#7564a8','#c18a39','#b64b5b'];
      let avance = 0;
      const tot = d.prendas.length;
      const distribucion = estados.map(function(e,i){
        const n = d.prendas.filter(function(p){return p.estado === e;}).length;
        const inicio = avance; avance += tot ? 100*n/tot : 0;
        return { e:e,n:n,c:colores[i],inicio:inicio,fin:avance };
      });
      const grad = tot ? 'conic-gradient(' + distribucion.map(function(x){return x.c+' '+x.inicio+'% '+x.fin+'%';}).join(',') + ')' : '#e9e5e8';
      c.innerHTML =
        '<section class="hero-panel"><div><span class="hero-kicker">' + S.icono('panel') + ' TU NEGOCIO EN UN VISTAZO</span><h2>Todo bajo control.</h2><p>Organiza tus alquileres y mantén cada traje listo para su próxima historia.</p></div><div class="hero-acciones"><a class="btn btn-pri" href="#/alquileres/nuevo">' + S.icono('mas') + ' Nuevo alquiler</a><a class="btn btn-sec" href="#/devolucion">' + S.icono('devolucion') + ' Registrar devolución</a></div></section>' +
        '<section class="tarjetas">' +
        tarjeta('Alquileres vigentes', vigentes.length, 'Incluye hoy y mañana', 'ok','alquileres') +
        tarjeta('Por vencer', porVencer.length, 'Vencen hoy o mañana', 'alerta','reloj') +
        tarjeta('Vencidos', vencidos.length, 'Requieren seguimiento', 'peligro','alerta') +
        tarjeta('Prendas disponibles', disponibles.length, 'De ' + d.prendas.length + ' registradas', 'info','catalogo') +
        '</section>' +
        '<div class="panel-grid"><section class="bloque"><div class="section-head"><div><h2>Alertas de devolución</h2><p class="nota">Prioriza los alquileres vencidos y próximos.</p></div><span class="contador">' + alertas.length + ' pendientes</span></div>' +
        (alertas.length ? tablaAlertas(alertas) : '<p class="vacio">No hay alquileres vencidos ni por vencer.</p>') +
        '<div class="section-foot"><a href="#/alquileres">Ver todos los alquileres ' + S.icono('flecha') + '</a></div></section>' +
        '<section class="bloque inventario-panel"><div class="section-head"><div><h2>Estado del inventario</h2><p class="nota">Distribución actual de prendas</p></div>' + S.icono('catalogo') + '</div><div class="donut" style="--grafico:'+grad+'" aria-hidden="true"><div><strong>'+tot+'</strong><span>Prendas</span></div></div><div class="leyenda">'+distribucion.map(function(x){return '<div><span class="leyenda-punto" style="background:'+x.c+'"></span><span>'+x.e+'</span><strong>'+x.n+'</strong></div>';}).join('')+'</div><div class="section-foot"><a href="#/catalogo">Explorar catálogo ' + S.icono('flecha') + '</a></div></section></div>' +
        '<section class="bloque accesos-panel"><div class="section-head"><div><h2>Accesos rápidos</h2><p class="nota">Continúa con las tareas del día.</p></div></div><div class="accesos-grid">' + [['clientes','Clientes','Registrar y consultar'],['catalogo','Catálogo','Ver prendas y accesorios'],['alquileres','Alquileres','Gestionar operaciones']].map(function(x){return '<a href="#/'+x[0]+'" class="acceso"><span class="acceso-icono">'+S.icono(x[0])+'</span><div><strong>'+x[1]+'</strong><small>'+x[2]+'</small></div>'+S.icono('flecha')+'</a>';}).join('')+'</div></section>';

    }
  });

  function tarjeta(titulo, valor, detalle, tipo, icono) {
    return '<div class="tarjeta tarjeta-' + tipo + '"><div class="tarjeta-top"><span>' + titulo + '</span><span class="tarjeta-icono">' + S.icono(icono) + '</span></div><strong>' + valor + '</strong><small>' + detalle + '</small></div>';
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
        '<td data-label="Código">' + S.u.esc(a.id) + '</td>' +
        '<td data-label="Cliente / celular"><strong>' + S.u.esc(cli.nombre) + '</strong><br><small>' + S.u.esc(cli.telefono) + '</small></td>' +
        '<td data-label="Prendas">' + S.u.esc(S.u.nombrePrendas(a.prendas)) + '</td>' +
        '<td data-label="Devolución pactada">' + S.u.fmt(a.devolucion) + '</td>' +
        '<td data-label="Estado">' + S.u.insignia(estado) + '<br><small>' + detalle + '</small></td>' + '<td data-label="Acción"><a class="btn btn-sec btn-chico" href="#/devolucion/' + encodeURIComponent(a.id) + '" aria-label="Registrar devolución ' + S.u.esc(a.id) + '">' + S.icono('flecha') + '</a></td>' +
        '</tr>';
    }).join('');
    return '<div class="tabla-envoltura alertas-tabla"><table><thead><tr><th>Código</th><th>Cliente / celular</th><th>Prendas</th><th>Devolución pactada</th><th>Estado</th><th>Acción</th></tr></thead><tbody>' + filas + '</tbody></table></div>';
  }
})(window.SIGDAT);
