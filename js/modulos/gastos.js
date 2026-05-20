// js/gastos.js

function init_gastos() { renderTablaGastos(); }

function renderTablaGastos() {
  const gastos = DB.listar('gastos');
  const tbody  = document.getElementById('tabla-gastos');
  if (!tbody) return;
  tbody.innerHTML = gastos.map(g => `
    <tr>
      <td>${g.fecha}</td>
      <td><span class="badge morado">${g.categoria}</span></td>
      <td>${g.descripcion}</td>
      <td>${formatPrecio(g.monto)}</td>
      <td>${g.metodo}</td>
      <td><span class="badge ${g.factura?'verde':'rojo'}">${g.factura?'Sí':'No'}</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" onclick="editarGasto(${g.id})"><i class="fa fa-edit"></i></button>
          <button class="icon-btn danger" onclick="eliminarGasto(${g.id})"><i class="fa fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('') ||
    `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--texto2)">Sin gastos</td></tr>`;
}

function accion_gastos() { modalNuevoGasto(); }

function modalNuevoGasto(id = null) {
  const g = id ? DB.obtener('gastos', id) : {};
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Gasto</h3>
    <div class="form-grid">
      <div class="form-group">
        <label>Categoría</label>
        <select id="g-cat">
          ${['Arriendos','Servicios','Suministros','Alimentación','Nómina','Mantenimiento','Otros'].map(c =>
            `<option ${g.categoria===c?'selected':''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Fecha</label>
        <input id="g-fecha" type="date" value="${g.fecha||hoy()}">
      </div>
      <div class="form-group" style="grid-column:1/-1">
        <label>Descripción</label>
        <input id="g-desc" value="${g.descripcion||''}" placeholder="Detalle del gasto">
      </div>
      <div class="form-group">
        <label>Monto</label>
        <input id="g-monto" type="number" value="${g.monto||0}" min="0">
      </div>
      <div class="form-group">
        <label>Método de pago</label>
        <select id="g-metodo">
          ${['Efectivo','Nequi','Tarjeta','Transferencia'].map(m =>
            `<option ${g.metodo===m?'selected':''}>${m}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>¿Tiene factura?</label>
        <select id="g-factura">
          <option value="1" ${g.factura?'selected':''}>Sí</option>
          <option value="0" ${!g.factura?'selected':''}>No</option>
        </select>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarGasto(${id||'null'})">
        <i class="fa fa-save"></i> Guardar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>
  `);
}

function guardarGasto(id) {
  DB.guardar('gastos', {
    id:          id||null,
    categoria:   document.getElementById('g-cat').value,
    fecha:       document.getElementById('g-fecha').value,
    descripcion: document.getElementById('g-desc').value.trim(),
    monto:       +document.getElementById('g-monto').value,
    metodo:      document.getElementById('g-metodo').value,
    factura:     document.getElementById('g-factura').value === '1',
  });
  cerrarModal();
  renderTablaGastos();
}
function editarGasto(id)   { modalNuevoGasto(id); }
function eliminarGasto(id) {
  if (confirm('¿Eliminar este gasto?')) { DB.eliminar('gastos', id); renderTablaGastos(); }
}