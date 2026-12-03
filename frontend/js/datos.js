/*
 * SIGDAT - Datos de prueba y almacenamiento local (EC-010)
 * Datos sinteticos basados en DP-01 a DP-05 del plan de pruebas.
 * No contiene datos reales de clientes (Ley N.º 29733).
 */
window.SIGDAT = window.SIGDAT || {};

(function (S) {
  'use strict';

  const CLAVE = 'sigdat_datos_v1';
  let memoria = null;

  function fechaISO(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dia;
  }

  function hoyMas(dias) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dias);
    return fechaISO(d);
  }

  function datosIniciales() {
    return {
      usuarios: [
        { id: 'U-01', usuario: 'admin', clave: 'admin123', nombre: 'Dueño del negocio', rol: 'Administrador', activo: true },
        { id: 'U-02', usuario: 'encargado', clave: 'encargado123', nombre: 'Encargado de tienda', rol: 'Encargado', activo: true },
        { id: 'U-03', usuario: 'inactivo', clave: 'inactivo123', nombre: 'Encargado (cuenta inactiva)', rol: 'Encargado', activo: false }
      ],
      clientes: [
        { id: 'CLI-001', nombre: 'María Quispe Rojas', dni: '40100001', venceDni: hoyMas(900), telefono: '964100001', direccion: 'Jr. Lima 120, Tarma', identidad: 'Verificada manualmente' },
        { id: 'CLI-002', nombre: 'José Huamán Cárdenas', dni: '40100002', venceDni: hoyMas(400), telefono: '964100002', direccion: 'Av. Pacheco 455, Tarma', identidad: 'Verificada manualmente' },
        { id: 'CLI-003', nombre: 'Rosa Inga Soto', dni: '40100003', venceDni: hoyMas(1200), telefono: '964100003', direccion: 'Jr. Callao 310, Tarma', identidad: 'Pendiente de validación' },
        { id: 'CLI-004', nombre: 'Luis Rivera Palomino', dni: '40100004', venceDni: hoyMas(700), telefono: '964100004', direccion: 'Jr. Arequipa 88, Tarma', identidad: 'Verificada manualmente' },
        { id: 'CLI-005', nombre: 'Ana Torres Meza', dni: '40100005', venceDni: hoyMas(1500), telefono: '964100005', direccion: 'Av. Manuel Odría 230, Tarma', identidad: 'Pendiente de validación' }
      ],
      prendas: [
        { id: 'PR-001', nombre: 'Traje de Pallas', danza: 'Las Pallas', talla: 'M', accesorios: ['Vestido', 'Tocado', 'Manta', 'Ojotas'], estado: 'Disponible', pendientes: [] },
        { id: 'PR-002', nombre: 'Traje de Tunantada (varón)', danza: 'Tunantada', talla: 'L', accesorios: ['Saco bordado', 'Pantalón', 'Máscara', 'Sombrero'], estado: 'Alquilada', pendientes: [] },
        { id: 'PR-003', nombre: 'Traje de Chonguinada', danza: 'Chonguinada', talla: 'M', accesorios: ['Casaca bordada', 'Pantalón', 'Máscara de malla', 'Sombrero'], estado: 'Alquilada', pendientes: [] },
        { id: 'PR-004', nombre: 'Traje de Huaylarsh (mujer)', danza: 'Huaylarsh', talla: 'S', accesorios: ['Pollera', 'Blusa', 'Manta', 'Sombrero'], estado: 'Disponible', pendientes: [] },
        { id: 'PR-005', nombre: 'Traje de Tunantada (mujer)', danza: 'Tunantada', talla: 'M', accesorios: ['Pollera', 'Blusa', 'Manta', 'Sombrero'], estado: 'Mantenimiento', pendientes: [] },
        { id: 'PR-006', nombre: 'Traje de Pallas', danza: 'Las Pallas', talla: 'S', accesorios: ['Vestido', 'Tocado', 'Manta', 'Ojotas'], estado: 'Alquilada', pendientes: [] },
        { id: 'PR-007', nombre: 'Traje de Negritos', danza: 'Los Negritos', talla: 'M', accesorios: ['Traje', 'Máscara', 'Campanilla', 'Pañuelo'], estado: 'Incompleta', pendientes: ['Campanilla'] },
        { id: 'PR-008', nombre: 'Traje de Huaylarsh (varón)', danza: 'Huaylarsh', talla: 'L', accesorios: ['Camisa', 'Pantalón', 'Chaleco', 'Sombrero'], estado: 'Alquilada', pendientes: [] }
      ],
      alquileres: [
        { id: 'ALQ-0077', clienteId: 'CLI-003', prendas: ['PR-007'], entrega: hoyMas(-12), devolucion: hoyMas(-9), estado: 'Finalizado', devolucionReal: hoyMas(-9), faltantes: [{ prendaId: 'PR-007', accesorio: 'Campanilla' }], observacion: 'El cliente indica que la campanilla se perdió durante la presentación.' },
        { id: 'ALQ-0078', clienteId: 'CLI-001', prendas: ['PR-004'], entrega: hoyMas(-8), devolucion: hoyMas(-6), estado: 'Finalizado', devolucionReal: hoyMas(-5), faltantes: [], observacion: '' },
        { id: 'ALQ-0079', clienteId: 'CLI-001', prendas: ['PR-002'], entrega: hoyMas(-1), devolucion: hoyMas(2), estado: 'Activo', faltantes: [], observacion: '' },
        { id: 'ALQ-0080', clienteId: 'CLI-002', prendas: ['PR-003'], entrega: hoyMas(-4), devolucion: hoyMas(-1), estado: 'Activo', faltantes: [], observacion: '' },
        { id: 'ALQ-0081', clienteId: 'CLI-003', prendas: ['PR-006'], entrega: hoyMas(-2), devolucion: hoyMas(0), estado: 'Activo', faltantes: [], observacion: '' },
        { id: 'ALQ-0082', clienteId: 'CLI-004', prendas: ['PR-001'], entrega: hoyMas(-6), devolucion: hoyMas(-3), estado: 'Finalizado', devolucionReal: hoyMas(-3), faltantes: [], observacion: '' },
        { id: 'ALQ-0083', clienteId: 'CLI-005', prendas: ['PR-008'], entrega: hoyMas(-5), devolucion: hoyMas(-2), estado: 'Activo', faltantes: [], observacion: '' }
      ]
    };
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(memoria));
    } catch (e) {
      /* Sin almacenamiento disponible: los datos se mantienen en memoria */
    }
  }

  function cargar() {
    if (memoria) return memoria;
    try {
      const texto = localStorage.getItem(CLAVE);
      if (texto) {
        memoria = JSON.parse(texto);
        return memoria;
      }
    } catch (e) {
      /* Se usan los datos iniciales */
    }
    memoria = datosIniciales();
    guardar();
    return memoria;
  }

  function restablecer() {
    memoria = datosIniciales();
    guardar();
  }

  S.fechaISO = fechaISO;
  S.hoyMas = hoyMas;
  S.db = { cargar: cargar, guardar: guardar, restablecer: restablecer };
})(window.SIGDAT);
