// js/modulos/proveedores.js

function render_proveedores() {
  return `
    <div class="card">
      <div class="card-header">
        <h3>Proveedores</h3>
        <span class="badge morado" id="cont-proveedores"></span>
      </div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Proveedor</th><th>Contacto</th><th>Teléfono</th>
              <th>Productos</th><th>Última Compra</th><th>Total Comprado</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tbody-proveedores"></tbody>
        </table>
      </div>
    </div>`;
}

function init_proveedores()  { pintarProveedores(); }
function accion_proveedores(){ modalProveedor(); }

function pintarProveedores() {
  const lista = DB.listar('proveedores');
  document.getElementById('cont-proveedores').textContent = `${lista.length} proveedor${lista.length !== 1 ? 'es' : ''}`;
  document.getElementById('tbody-proveedores').innerHTML = lista.length
    ? lista.map(p => `
        <tr>
          <td><b>${p.nombre}</b></td>
          <td>${p.contacto || '—'}</td>
          <td>${p.tel || '—'}</td>
          <td style="font-size:12px;color:var(--texto2)">${p.productos || '—'}</td>
          <td>${p.ultimaCompra ? formatFecha(p.ultimaCompra) : '—'}</td>
          <td>${formatPrecio(p.total)}</td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" onclick="editarProveedor(${p.id})">
                <i class="fa fa-edit"></i></button>
              <button class="icon-btn danger" onclick="eliminarProveedor(${p.id})">
                <i class="fa fa-trash"></i></button>
            </div>
          </td>
        </tr>`).join('')
    : filaVacia(7, 'Sin proveedores registrados.');
}

function modalProveedor(id = null) {
  const p = id ? DB.obtener('proveedores', id) : {};
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Proveedor</h3>
    <div class="form-grid">
      <div class="form-group full-col">
        <label>Nombre del proveedor *</label>
        <input id="pr-nombre" value="${p.nombre || ''}" placeholder="Ej: Distribuidora Beauty Pro">
      </div>
      <div class="form-group">
        <label>Persona de contacto</label>
        <input id="pr-contacto" value="${p.contacto || ''}">
      </div>
      <div class="form-group">
        <label>Teléfono</label>
        <input id="pr-tel" value="${p.tel || ''}">
      </div>
      <div class="form-group full-col">
        <label>Productos que suministra</label>
        <input id="pr-productos" value="${p.productos || ''}" placeholder="Tintes, Shampoos...">
      </div>
      <div class="form-group">
        <label>Última compra</label>
        <input id="pr-fecha" type="date" value="${p.ultimaCompra || ''}">
      </div>
      <div class="form-group">
        <label>Total comprado histórico</label>
        <input id="pr-total" type="number" value="${p.total || 0}" min="0">
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarProveedor(${id || 'null'})">
        <i class="fa fa-save"></i> Guardar</button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>`);
}

function guardarProveedor(id) {
  const nombre = document.getElementById('pr-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio.');
  DB.guardar('proveedores', {
    id:          id || null,
    nombre,
    contacto:    document.getElementById('pr-contacto').value.trim(),
    tel:         document.getElementById('pr-tel').value.trim(),
    productos:   document.getElementById('pr-productos').value.trim(),
    ultimaCompra:document.getElementById('pr-fecha').value,
    total:       +document.getElementById('pr-total').value,
  });
  cerrarModal();
  pintarProveedores();
}
function editarProveedor(id)   { modalProveedor(id); }
function eliminarProveedor(id) {
  if (!confirmarEliminar('¿Eliminar este proveedor?')) return;
  DB.eliminar('proveedores', id);
  pintarProveedores();
}