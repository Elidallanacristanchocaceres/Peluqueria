function render_inventario() {
  const productos = DB.listar('inventario');
  const sinStock  = productos.filter(p => p.stock === 0).length;
  const stockBajo = productos.filter(p => p.stock > 0 && p.stock <= p.stockMin).length;
  const normal    = productos.filter(p => p.stock > p.stockMin).length;
  const valorTotal = productos.reduce((s, p) => s + p.stock * p.costo, 0);

  const categorias = [...new Set(productos.map(p => p.categoria))];

  return `
    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat-card rosa">
        <div class="label">Total Productos</div>
        <div class="value" id="inv-total">${productos.length}</div>
      </div>
      <div class="stat-card rojo">
        <div class="label">Sin Stock</div>
        <div class="value" id="inv-sin">${sinStock}</div>
      </div>
      <div class="stat-card dorado">
        <div class="label">Stock Bajo</div>
        <div class="value" id="inv-bajo">${stockBajo}</div>
      </div>
      <div class="stat-card verde">
        <div class="label">Valor Inventario</div>
        <div class="value" id="inv-valor">${formatPrecio(valorTotal)}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Productos en Inventario</h3>
        <div style="display:flex;gap:8px;align-items:center">
          <select id="filtro-cat-inv"
            style="border:1.5px solid var(--borde);border-radius:6px;padding:6px 10px;
                   font-size:13px;font-family:'DM Sans',sans-serif"
            onchange="filtrarInventario()">
            <option value="">Todas las categorías</option>
            ${categorias.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Mín.</th>
              <th>Costo</th>
              <th>Precio Venta</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-inventario"></tbody>
        </table>
      </div>
    </div>`;
}

// ── Inicialización post-render ───────────────────────────────────
function init_inventario() {
  renderTablaInventario();
}

// ── Pintar tabla ─────────────────────────────────────────────────
function renderTablaInventario(categoria) {
  let productos = DB.listar('inventario');
  const cat = categoria !== undefined
    ? categoria
    : (document.getElementById('filtro-cat-inv')?.value || '');
  if (cat) productos = productos.filter(p => p.categoria === cat);

  const tbody = document.getElementById('tabla-inventario');
  if (!tbody) return;

  tbody.innerHTML = productos.length
    ? productos.map(p => {
        const sinStock = p.stock === 0;
        const bajo     = !sinStock && p.stock <= p.stockMin;
        const estado   = sinStock ? 'rojo' : bajo ? 'dorado' : 'verde';
        const label    = sinStock ? 'Sin stock' : bajo ? 'Stock bajo' : 'Normal';
        return `
        <tr>
          <td><b>${p.nombre}</b></td>
          <td><span class="badge morado">${p.categoria}</span></td>
          <td style="font-weight:600;color:var(--${sinStock?'rojo':bajo?'naranja':'verde'})">${p.stock}</td>
          <td style="color:var(--texto2)">${p.stockMin}</td>
          <td>${formatPrecio(p.costo)}</td>
          <td><b>${formatPrecio(p.precio)}</b></td>
          <td><span class="badge ${estado}">${label}</span></td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" title="Editar" onclick="editarProducto(${p.id})">
                <i class="fa fa-edit"></i></button>
              <button class="icon-btn" title="Ajustar stock" onclick="ajustarStock(${p.id})">
                <i class="fa fa-plus-minus"></i></button>
              <button class="icon-btn danger" title="Eliminar" onclick="eliminarProducto(${p.id})">
                <i class="fa fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
      }).join('')
    : filaVacia(8, 'Sin productos en inventario.');

  // Actualizar stats
  const todos    = DB.listar('inventario');
  const el = id => document.getElementById(id);
  if (el('inv-total')) el('inv-total').textContent = todos.length;
  if (el('inv-sin'))   el('inv-sin').textContent   = todos.filter(p => p.stock === 0).length;
  if (el('inv-bajo'))  el('inv-bajo').textContent  = todos.filter(p => p.stock > 0 && p.stock <= p.stockMin).length;
  if (el('inv-valor')) el('inv-valor').textContent = formatPrecio(todos.reduce((s, p) => s + p.stock * p.costo, 0));
}

function filtrarInventario() {
  renderTablaInventario();
}

// ── Botón acción ─────────────────────────────────────────────────
function accion_inventario() {
  modalNuevoProducto();
}

// ── Modal nuevo / editar producto ────────────────────────────────
function modalNuevoProducto(id = null) {
  const p = id ? DB.obtener('inventario', id) : {};
  const cats = ['Tintes','Shampoos','Tratamientos','Uñas','Accesorios','Otros'];
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Producto</h3>
    <div class="form-grid">
      <div class="form-group" style="grid-column:1/-1">
        <label>Nombre del producto</label>
        <input id="p-nombre" value="${p.nombre||''}" placeholder="Ej: Tinte Rubio Ceniza N°10">
      </div>
      <div class="form-group">
        <label>Categoría</label>
        <select id="p-cat">
          ${cats.map(c => `<option ${p.categoria===c?'selected':''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Stock actual</label>
        <input id="p-stock" type="number" value="${p.stock||0}" min="0">
      </div>
      <div class="form-group">
        <label>Stock mínimo</label>
        <input id="p-min" type="number" value="${p.stockMin||5}" min="0">
      </div>
      <div class="form-group">
        <label>Precio costo</label>
        <input id="p-costo" type="number" value="${p.costo||0}" min="0">
      </div>
      <div class="form-group">
        <label>Precio venta</label>
        <input id="p-precio" type="number" value="${p.precio||0}" min="0">
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarProducto(${id||'null'})">
        <i class="fa fa-save"></i> Guardar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>
  `);
}

function guardarProducto(id) {
  const nombre = document.getElementById('p-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio');
  DB.guardar('inventario', {
    id:       id || null,
    nombre,
    categoria: document.getElementById('p-cat').value,
    stock:     +document.getElementById('p-stock').value,
    stockMin:  +document.getElementById('p-min').value,
    costo:     +document.getElementById('p-costo').value,
    precio:    +document.getElementById('p-precio').value,
  });
  cerrarModal();
  renderTablaInventario();
}

function ajustarStock(id) {
  const p = DB.obtener('inventario', id);
  if (!p) return;
  abrirModal(`
    <h3>Ajustar Stock</h3>
    <p style="color:var(--texto2);margin-bottom:16px">${p.nombre}</p>
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="form-group">
        <label>Stock actual: <b>${p.stock}</b> — Nuevo stock</label>
        <input id="nuevo-stock" type="number" value="${p.stock}" min="0" autofocus>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="confirmarAjuste(${id})">
        <i class="fa fa-check"></i> Confirmar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>
  `);
}

function confirmarAjuste(id) {
  const val = +document.getElementById('nuevo-stock').value;
  if (isNaN(val) || val < 0) return alert('Valor inválido');
  const p = DB.obtener('inventario', id);
  DB.guardar('inventario', { ...p, stock: val });
  cerrarModal();
  renderTablaInventario();
}

function editarProducto(id)   { modalNuevoProducto(id); }

function eliminarProducto(id) {
  if (confirm('¿Eliminar este producto del inventario?')) {
    DB.eliminar('inventario', id);
    renderTablaInventario();
  }
}