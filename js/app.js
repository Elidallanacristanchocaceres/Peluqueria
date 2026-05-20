// js/app.js — Núcleo: sidebar, navegación, modal, inicialización.

const MENU = [
  { seccion: 'Principal' },
  { id:'dashboard',     label:'Dashboard',           icono:'fa-home' },
  { id:'agenda',        label:'Agenda',              icono:'fa-calendar-alt' },
  { seccion: 'Clientes' },
  { id:'clientes',      label:'Clientes',            icono:'fa-users' },
  { id:'citas',         label:'Citas',               icono:'fa-clock' },
  { id:'historial',     label:'Historial',           icono:'fa-history' },
  { id:'cumpleanos',    label:'Cumpleaños',          icono:'fa-birthday-cake' },
  { seccion: 'Servicios & Ventas' },
  { id:'servicios',     label:'Servicios',           icono:'fa-cut' },
  { id:'ventas',        label:'Ventas',              icono:'fa-shopping-cart' },
  { id:'inventario',    label:'Inventario',          icono:'fa-boxes' },
  { seccion: 'Finanzas' },
  { id:'caja',          label:'Caja Diaria',         icono:'fa-cash-register' },
  { id:'gastos',        label:'Gastos',              icono:'fa-receipt' },
  { id:'contabilidad',  label:'Contabilidad',        icono:'fa-chart-line' },
  { seccion: 'Gestión' },
  { id:'proveedores',   label:'Proveedores',         icono:'fa-truck' },
  { id:'recordatorios', label:'Recordatorios',       icono:'fa-bell' },
  { id:'mantenimiento', label:'Mantenimiento',       icono:'fa-tools' },
  { id:'reportes',      label:'Reportes',            icono:'fa-chart-bar' },
];

const PAGE_META = {
  dashboard:     { title: 'Dashboard',             btn: 'Resumen del día' },
  agenda:        { title: 'Agenda',                btn: 'Nueva Cita' },
  clientes:      { title: 'Clientes',              btn: 'Nuevo Cliente' },
  citas:         { title: 'Citas',                 btn: 'Nueva Cita' },
  historial:     { title: 'Historial de Clientes', btn: 'Buscar Cliente' },
  cumpleanos:    { title: 'Cumpleaños',            btn: 'Ver Todos' },
  servicios:     { title: 'Servicios',             btn: 'Nuevo Servicio' },
  ventas:        { title: 'Ventas',                btn: 'Nueva Venta' },
  inventario:    { title: 'Inventario',            btn: 'Agregar Producto' },
  caja:          { title: 'Caja Diaria',           btn: 'Nuevo Movimiento' },
  gastos:        { title: 'Gastos',                btn: 'Nuevo Gasto' },
  contabilidad:  { title: 'Contabilidad',          btn: 'Generar Informe' },
  proveedores:   { title: 'Proveedores',           btn: 'Nuevo Proveedor' },
  recordatorios: { title: 'Recordatorios',         btn: 'Nuevo Recordatorio' },
  mantenimiento: { title: 'Mantenimiento',         btn: 'Registrar Equipo' },
  reportes:      { title: 'Reportes',              btn: 'Exportar PDF' },
};

let paginaActual = '';

// ── Construir sidebar ────────────────────────────────────────────
function construirSidebar() {
  document.getElementById('nav-menu').innerHTML = MENU.map(item =>
    item.seccion
      ? `<div class="nav-section">${item.seccion}</div>`
      : `<div class="nav-item" id="nav-${item.id}" onclick="goTo('${item.id}')">
           <i class="fa ${item.icono}"></i><span>${item.label}</span>
         </div>`
  ).join('');
}

// ── Navegar a página ─────────────────────────────────────────────
function goTo(id) {
  if (paginaActual === id) return;
  paginaActual = id;

  // Sidebar: marcar activo
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('nav-' + id)?.classList.add('active');

  // Topbar
  const meta = PAGE_META[id] || { title: id, btn: 'Nuevo' };
  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('btn-label').textContent  = meta.btn;

  // Renderizar página: cada módulo expone render_X()
  const renderFn = window['render_' + id];
  if (typeof renderFn === 'function') {
    document.getElementById('page-container').innerHTML = renderFn();
    // Ejecutar lógica post-render si existe init_X()
    window['init_' + id]?.();
  } else {
    document.getElementById('page-container').innerHTML =
      `<p style="padding:40px;color:var(--texto2)">Módulo "${id}" no implementado.</p>`;
  }
}

// ── Modal ────────────────────────────────────────────────────────
function abrirModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('open');
}
function cerrarModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('modal-content').innerHTML = '';
}
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target.id === 'modal-overlay') cerrarModal();
});

// ── Botón topbar → accion_X() ────────────────────────────────────
document.getElementById('btn-accion').addEventListener('click', () => {
  window['accion_' + paginaActual]?.();
});

// ── Cargar datos demo si es primera vez ─────────────────────────
function cargarDemoSiEsNecesario() {
  if (DB.inicializado()) return;
  Object.entries(DATOS_DEMO).forEach(([tabla, rows]) => {
    rows.forEach(r => DB.guardar(tabla, r));
  });
  DB.marcarInicializado();
}

// ── Fecha en topbar ──────────────────────────────────────────────
document.getElementById('fecha-hoy').textContent = new Date().toLocaleDateString('es-CO', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// ── Arrancar ─────────────────────────────────────────────────────
cargarDemoSiEsNecesario();
construirSidebar();
goTo('dashboard');