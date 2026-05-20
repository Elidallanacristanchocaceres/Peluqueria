// js/ventas.js

function init_ventas() { renderTablaVentas(); }

function renderTablaVentas() {
  const ventas = DB.listar('ventas');
  const tbody  = document.getElementById('tabla-ventas');
  if (!tbody) return;
  tbody.innerHTML = ventas.map(v => `
    <tr>
      <td>${v.fecha}</td>
      <td>${v.cliente}</td>
      <td>${v.detalle}</td>
      <td>${formatPrecio(v.subtotal)}</td>
      <td>${v.descuento ? formatPrecio(v.descuento) : '—'}</td>
      <td><b>${formatPrecio(v.total)}</b></td>
      <td><span class="badge ${metodoBadge(v.metodo)}">${v.metodo}</span></td>
    </tr>`).join('') ||
    `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--texto2)">Sin ventas</td></tr>`;
}

function accion_ventas() { modalNuevaVenta(); }

function modalNuevaVenta() {
  const clientes = DB.listar('clientes').map(c =>
    `<option>${c.nombre}</option>`).join('');
  abrirModal(`
    <h3>Nueva Venta</h3>
    <div class="form-grid">
      <div class="form-group">
        <label>Cliente</label>
        <select id="v-cliente">${clientes}</select>
      </div>
      <div class="form-group">
        <label>Fecha</label>
        <input id="v-fecha" type="date" value="${hoy()}">
      </div>
      <div class="form-group" style="grid-column:1/-1">
        <label>Detalle</label>
        <input id="v-detalle" placeholder="Ej: Tinte + Corte">
      </div>
      <div class="form-group">
        <label>Subtotal</label>
        <input id="v-sub" type="number" placeholder="0">
      </div>
      <div class="form-group">
        <label>Descuento</label>
        <input id="v-desc" type="number" placeholder="0">
      </div>
      <div class="form-group">
        <label>Método de pago</label>
        <select id="v-metodo">
          ${['Efectivo','Nequi','Daviplata','Tarjeta','Transferencia'].map(m =>
            `<option>${m}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarVenta()">
        <i class="fa fa-save"></i> Guardar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>
  `);
}

function guardarVenta() {
  const sub   = +document.getElementById('v-sub').value;
  const desc  = +document.getElementById('v-desc').value || 0;
  DB.guardar('ventas', {
    cliente:   document.getElementById('v-cliente').value,
    fecha:     document.getElementById('v-fecha').value,
    detalle:   document.getElementById('v-detalle').value,
    subtotal:  sub,
    descuento: desc,
    total:     sub - desc,
    metodo:    document.getElementById('v-metodo').value,
  });
  cerrarModal();
  renderTablaVentas();
}

function metodoBadge(m) {
  const map = { Efectivo:'verde', Nequi:'azul', Daviplata:'morado', Tarjeta:'dorado', Transferencia:'naranja' };
  return map[m] || 'gris';
}