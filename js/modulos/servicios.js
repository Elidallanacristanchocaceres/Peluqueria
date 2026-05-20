function render_servicios() {
  const servicios  = DB.listar('servicios');
  const categorias = [...new Set(servicios.map(s => s.categoria))];
  const precioMax  = servicios.length ? Math.max(...servicios.map(s => s.precio)) : 0;
  const durAvg     = servicios.length
    ? Math.round(servicios.reduce((s, x) => s + x.duracion, 0) / servicios.length)
    : 0;

  return `
    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat-card rosa">
        <div class="label">Total Servicios</div>
        <div class="value">${servicios.length}</div>
      </div>
      <div class="stat-card morado">
        <div class="label">Categorías</div>
        <div class="value">${categorias.length}</div>
      </div>
      <div class="stat-card dorado">
        <div class="label">Precio más alto</div>
        <div class="value">${formatPrecio(precioMax)}</div>
      </div>
      <div class="stat-card azul">
        <div class="label">Duración promedio</div>
        <div class="value">${durAvg} min</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Catálogo de Servicios</h3>
        <div style="display:flex;gap:8px;align-items:center">
          <select id="filtro-cat-serv"
            style="border:1.5px solid var(--borde);border-radius:6px;padding:6px 10px;
                   font-size:13px;font-family:'DM Sans',sans-serif"
            onchange="filtrarServicios()">
            <option value="">Todas las categorías</option>
            ${categorias.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Servicio</th>
              <th>Categoría</th>
              <th>Duración</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-servicios"></tbody>
        </table>
      </div>
    </div>`;
}

// ── Inicialización post-render ───────────────────────────────────
function init_servicios() {
  renderTablaServicios();
}

// ── Pintar tabla ─────────────────────────────────────────────────
function renderTablaServicios() {
  const cat      = document.getElementById('filtro-cat-serv')?.value || '';
  let servicios  = DB.listar('servicios');
  if (cat) servicios = servicios.filter(s => s.categoria === cat);

  const tbody = document.getElementById('tabla-servicios');
  if (!tbody) return;

  const catColor = {
    Cabello:'azul', Coloración:'rosa', Tratamiento:'verde',
    Uñas:'morado', Estilismo:'dorado', Facial:'naranja',
  };

  tbody.innerHTML = servicios.length
    ? servicios.map(s => `
        <tr>
          <td><b>${s.nombre}</b></td>
          <td><span class="badge ${catColor[s.categoria]||'gris'}">${s.categoria}</span></td>
          <td>
            <div style="display:flex;align-items:center;gap:6px">
              <i class="fa fa-clock" style="color:var(--texto2);font-size:11px"></i>
              ${s.duracion} min
            </div>
          </td>
          <td><b>${formatPrecio(s.precio)}</b></td>
          <td><span class="badge verde">Activo</span></td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" title="Editar" onclick="editarServicio(${s.id})">
                <i class="fa fa-edit"></i></button>
              <button class="icon-btn danger" title="Eliminar" onclick="eliminarServicio(${s.id})">
                <i class="fa fa-trash"></i></button>
            </div>
          </td>
        </tr>`)
      .join('')
    : filaVacia(6, 'Sin servicios registrados.');
}

function filtrarServicios() {
  renderTablaServicios();
}

// ── Botón acción ─────────────────────────────────────────────────
function accion_servicios() {
  modalNuevoServicio();
}

// ── Modal nuevo / editar servicio ────────────────────────────────
function modalNuevoServicio(id = null) {
  const s    = id ? DB.obtener('servicios', id) : {};
  const cats = ['Cabello','Coloración','Tratamiento','Uñas','Estilismo','Facial'];
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Servicio</h3>
    <div class="form-grid">
      <div class="form-group" style="grid-column:1/-1">
        <label>Nombre del servicio</label>
        <input id="s-nombre" value="${s.nombre||''}" placeholder="Ej: Keratina Express">
      </div>
      <div class="form-group">
        <label>Categoría</label>
        <select id="s-cat">
          ${cats.map(c => `<option ${s.categoria===c?'selected':''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Duración (minutos)</label>
        <input id="s-dur" type="number" value="${s.duracion||60}" min="15" step="15">
      </div>
      <div class="form-group">
        <label>Precio</label>
        <input id="s-precio" type="number" value="${s.precio||0}" min="0">
      </div>
      <div class="form-group" style="grid-column:1/-1">
        <label>Descripción (opcional)</label>
        <input id="s-desc" value="${s.descripcion||''}" placeholder="Descripción breve del servicio">
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarServicio(${id||'null'})">
        <i class="fa fa-save"></i> Guardar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>
  `);
}

function guardarServicio(id) {
  const nombre = document.getElementById('s-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio');
  DB.guardar('servicios', {
    id:          id || null,
    nombre,
    categoria:   document.getElementById('s-cat').value,
    duracion:    +document.getElementById('s-dur').value,
    precio:      +document.getElementById('s-precio').value,
    descripcion: document.getElementById('s-desc').value.trim(),
  });
  cerrarModal();
  renderTablaServicios();
}

function editarServicio(id) { modalNuevoServicio(id); }

function eliminarServicio(id) {
  if (confirm('¿Eliminar este servicio del catálogo?')) {
    DB.eliminar('servicios', id);
    renderTablaServicios();
  }
}