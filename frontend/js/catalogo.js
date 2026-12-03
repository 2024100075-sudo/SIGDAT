/*
 * SIGDAT - Catalogo de prendas y accesorios (RF-CAT-03)
 * El administrador registra prendas y cambia su estado; el encargado consulta.
 */
(function (S) {
  'use strict';

  const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
  let filtros = { texto: '', estado: '', talla: '' };
  let mostrarFormulario = false;

  S.registrar({
    id: 'catalogo',
    titulo: 'Catálogo de prendas',
    roles: ['Administrador', 'Encargado'],
    render: function (c, parametro, usuario) {
      const esAdmin = usuario.rol === 'Administrador';
      c.innerHTML =
        '<div class="barra">' +
        '  <input id="cat-buscar" class="buscador" placeholder="Buscar por prenda o danza" value="' + S.u.esc(filtros.texto) + '">' +
        '  <select id="cat-estado">' + opciones(['', 'Disponible', 'Alquilada', 'Mantenimiento', 'Incompleta'], filtros.estado, 'Todos los estados') + '</select>' +
        '  <select id="cat-talla">' + opciones([''].concat(TALLAS), filtros.talla, 'Todas las tallas') + '</select>' +
        (esAdmin ? '<button id="cat-nuevo" class="btn btn-pri">' + (mostrarFormulario ? 'Cerrar formulario' : 'Nueva prenda') + '</button>' : '') +
        '</div>' +
        (esAdmin && mostrarFormulario ? formulario() : '') +
        '<section id="cat-lista" class="catalogo"></section>';

      ['cat-buscar', 'cat-estado', 'cat-talla'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () {
          filtros = {
            texto: document.getElementById('cat-buscar').value,
            estado: document.getElementById('cat-estado').value,
            talla: document.getElementById('cat-talla').value
          };
          pintar(esAdmin);
        });
      });
      if (esAdmin) {
        document.getElementById('cat-nuevo').addEventListener('click', function () {
          mostrarFormulario = !mostrarFormulario;
          S.render();
        });
        if (mostrarFormulario) document.getElementById('form-prenda').addEventListener('submit', guardar);
      }
      pintar(esAdmin);
    }
  });

  function opciones(valores, actual, textoVacio) {
    return valores.map(function (v) {
      return '<option value="' + v + '"' + (v === actual ? ' selected' : '') + '>' + (v || textoVacio) + '</option>';
    }).join('');
  }

  function formulario() {
    return '<form id="form-prenda" class="bloque formulario" novalidate>' +
      '<h2>Registrar prenda</h2>' +
      '<div class="rejilla">' +
      '<label>Nombre de la prenda<input id="p-nombre"><span class="error" data-para="p-nombre"></span></label>' +
      '<label>Danza<input id="p-danza"><span class="error" data-para="p-danza"></span></label>' +
      '<label>Talla<select id="p-talla">' + opciones(TALLAS, 'M', '') + '</select></label>' +
      '</div>' +
      '<label>Accesorios (separados por comas)<input id="p-accesorios" placeholder="Vestido, Tocado, Manta, Ojotas"><span class="error" data-para="p-accesorios"></span></label>' +
      '<button class="btn btn-pri" type="submit">Guardar prenda</button>' +
      '</form>';
  }

  function guardar(ev) {
    ev.preventDefault();
    const d = S.db.cargar();
    const nombre = document.getElementById('p-nombre').value.trim();
    const danza = document.getElementById('p-danza').value.trim();
    const talla = document.getElementById('p-talla').value;
    const accesorios = document.getElementById('p-accesorios').value.split(',')
      .map(function (a) { return a.trim(); })
      .filter(function (a) { return a; });
    const errores = {};
    if (nombre.length < 3) errores['p-nombre'] = 'Ingrese el nombre de la prenda.';
    if (danza.length < 3) errores['p-danza'] = 'Ingrese la danza.';
    if (!accesorios.length) errores['p-accesorios'] = 'Registre al menos un accesorio.';
    document.querySelectorAll('#form-prenda .error').forEach(function (e) {
      e.textContent = errores[e.dataset.para] || '';
    });
    if (Object.keys(errores).length) return;

    const prenda = {
      id: S.u.siguienteId('PR-', d.prendas, 3),
      nombre: nombre, danza: danza, talla: talla,
      accesorios: accesorios, estado: 'Disponible', pendientes: []
    };
    d.prendas.push(prenda);
    S.db.guardar();
    mostrarFormulario = false;
    S.aviso('Prenda ' + prenda.id + ' registrada.');
    S.render();
  }

  function pintar(esAdmin) {
    const d = S.db.cargar();
    const t = filtros.texto.toLowerCase();
    const lista = d.prendas.filter(function (p) {
      return (p.nombre.toLowerCase().indexOf(t) !== -1 || p.danza.toLowerCase().indexOf(t) !== -1) &&
        (!filtros.estado || p.estado === filtros.estado) &&
        (!filtros.talla || p.talla === filtros.talla);
    });
    const zona = document.getElementById('cat-lista');
    if (!lista.length) {
      zona.innerHTML = '<p class="vacio">No hay prendas que coincidan con el filtro.</p>';
      return;
    }
    zona.innerHTML = lista.map(function (p) {
      let acciones = '';
      if (esAdmin && p.estado === 'Disponible') acciones = '<button class="btn btn-sec btn-chico" data-accion="mantenimiento" data-id="' + p.id + '">Enviar a mantenimiento</button>';
      if (esAdmin && p.estado === 'Mantenimiento') acciones = '<button class="btn btn-sec btn-chico" data-accion="disponible" data-id="' + p.id + '">Marcar disponible</button>';
      if (esAdmin && p.estado === 'Incompleta') acciones = '<button class="btn btn-sec btn-chico" data-accion="repuesto" data-id="' + p.id + '">Accesorios repuestos</button>';
      return '<article class="prenda">' +
        '<div class="prenda-visual">' + S.icono('catalogo') + '<span>VESTIMENTA TÍPICA</span></div>' + '<div class="prenda-cab"><span class="codigo">' + p.id + '</span>' + S.u.insignia(p.estado) + '</div>' +
        '<h3>' + S.u.esc(p.nombre) + '</h3>' +
        '<p class="detalle">Danza: ' + S.u.esc(p.danza) + ' · Talla ' + S.u.esc(p.talla) + ' · ' + p.accesorios.length + ' accesorios</p>' +
        '<ul class="chips">' + p.accesorios.map(function (a) {
          const falta = p.pendientes.indexOf(a) !== -1;
          return '<li class="' + (falta ? 'chip-falta' : '') + '">' + S.u.esc(a) + (falta ? ' (pendiente)' : '') + '</li>';
        }).join('') + '</ul>' +
        acciones +
        '</article>';
    }).join('');

    zona.querySelectorAll('button[data-accion]').forEach(function (b) {
      b.addEventListener('click', function () {
        const p = S.u.prenda(b.dataset.id);
        if (b.dataset.accion === 'mantenimiento') p.estado = 'Mantenimiento';
        if (b.dataset.accion === 'disponible') p.estado = 'Disponible';
        if (b.dataset.accion === 'repuesto') { p.estado = 'Disponible'; p.pendientes = []; }
        S.db.guardar();
        S.aviso('Estado de ' + p.id + ' actualizado a ' + p.estado + '.');
        pintar(esAdmin);
      });
    });
  }
})(window.SIGDAT);
