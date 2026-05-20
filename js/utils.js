// js/utils.js — Funciones de utilidad compartidas por TODOS los módulos.
// Antes estaban duplicadas en ventas.js, citas.js, gastos.js, etc.

// ── Formato de precio en pesos colombianos ───────────────────────
function formatPrecio(valor) {
  if (!valor && valor !== 0) return '—';
  return '$' + Number(valor).toLocaleString('es-CO');
}

// ── Fecha de hoy en formato YYYY-MM-DD ───────────────────────────
function hoy() {
  return new Date().toISOString().split('T')[0];
}

// ── Iniciales de un nombre ───────────────────────────────────────
function iniciales(nombre) {
  return (nombre || '').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

// ── Formatear fecha legible ──────────────────────────────────────
function formatFecha(fecha) {
  if (!fecha) return '—';
  const [y, m, d] = fecha.split('-');
  const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return `${+d} ${meses[+m - 1]} ${y}`;
}

// ── Días hasta una fecha (ej: cumpleaños) ───────────────────────
function diasHasta(fechaMMDD) {
  if (!fechaMMDD) return null;
  const hoyD = new Date();
  const [m, d] = fechaMMDD.split('-').map(Number);
  let proximo = new Date(hoyD.getFullYear(), m - 1, d);
  if (proximo < hoyD) proximo.setFullYear(hoyD.getFullYear() + 1);
  return Math.ceil((proximo - hoyD) / 86400000);
}

// ── Badge de estado para citas ───────────────────────────────────
function badgeEstado(estado) {
  const map = {
    'Completada': 'verde',
    'En proceso': 'dorado',
    'Pendiente':  'azul',
    'Cancelada':  'rojo',
    'Programada': 'gris',
  };
  return `<span class="badge ${map[estado] || 'gris'}">${estado}</span>`;
}

// ── Badge de método de pago ──────────────────────────────────────
function badgeMetodo(metodo) {
  const map = {
    'Efectivo':     'verde',
    'Nequi':        'azul',
    'Daviplata':    'morado',
    'Tarjeta':      'dorado',
    'Transferencia':'naranja',
  };
  return `<span class="badge ${map[metodo] || 'gris'}">${metodo}</span>`;
}

// ── Fila vacía para tablas ───────────────────────────────────────
function filaVacia(cols, mensaje = 'Sin registros') {
  return `<tr><td colspan="${cols}" class="td-vacio">${mensaje}</td></tr>`;
}

// ── Confirmar antes de eliminar ──────────────────────────────────
function confirmarEliminar(mensaje = '¿Eliminar este registro?') {
  return confirm(mensaje);
}

// ── Color de avatar rotatorio según índice ───────────────────────
const COLORES_AVATAR = ['rosa', 'verde', 'azul', 'morado', 'dorado', 'naranja'];
function colorAvatar(indice) {
  return COLORES_AVATAR[indice % COLORES_AVATAR.length];
}