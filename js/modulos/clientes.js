// js/modulos/clientes.js

// ── Vista HTML ───────────────────────────────────────────────────
function render_clientes() {
  return `
    <div class="search-bar">
      <input class="search-input" id="buscador-clientes"
             placeholder="Buscar por nombre, teléfono o correo...">
    </div>
    <div class="card">
      <div class="card-header">
        <h3>Clientes Registrados</h3>
        <span class="badge morado" id="contador-clientes"></span>
      </div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Cliente</th><th>Teléfono</th><th>Última visita</th>
              <th>Visitas</th><th>Cumpleaños</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tbody-clientes"></tbody>
        </table>
      </div>
    </div>`;
}

// ── Inicialización post-render ───────────────────────────────────
function init_clientes() {
  pintarClientes();
  document.getElementById('buscador-clientes')
    .addEventListener('input', e => pintarClientes(e.target.value));
}

// ── Pintar tabla ─────────────────────────────────────────────────
function pintarClientes(filtro = '') {
  const lista = filtro ? DB.buscar('clientes', filtro) : DB.listar('clientes');
  const tbody = document.getElementById('tbody-clientes');
  if (!tbody) return;

  document.getElementById('contador-clientes').textContent =
    `${lista.length} cliente${lista.length !== 1 ? 's' : ''}`;

  tbody.innerHTML = lista.length
    ? lista.map((c, i) => `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="birthday-avatar ${colorAvatar(i)}" style="width:34px;height:34px;font-size:12px">
                ${iniciales(c.nombre)}
              </div>
              <div>
                <b>${c.nombre}</b><br>
                <span style="font-size:11px;color:var(--texto2)">${c.email || ''}</span>
              </div>
            </div>
          </td>
          <td>${c.tel || '—'}</td>
          <td>${c.ultimaVisita ? formatFecha(c.ultimaVisita) : '—'}</td>
          <td>${c.visitas || 0}</td>
          <td>${c.nacimiento ? formatFecha(c.nacimiento.slice(5) === hoy().slice(5) ? c.nacimiento : c.nacimiento) : '—'}</td>
          <td>
            <div class="row-actions">
              <button class="icon-btn" title="Ver historial" onclick="goTo('historial')">
                <i class="fa fa-history"></i></button>
              <button class="icon-btn" title="Editar" onclick="editarCliente(${c.id})">
                <i class="fa fa-edit"></i></button>
              <button class="icon-btn danger" title="Eliminar" onclick="eliminarCliente(${c.id})">
                <i class="fa fa-trash"></i></button>
            </div>
          </td>
        </tr>`).join('')
    : filaVacia(6, 'Sin clientes registrados. Agrega el primero con el botón de arriba.');
}

// ── Acciones ─────────────────────────────────────────────────────
function accion_clientes() { modalCliente(); }

function modalCliente(id = null) {
  const c = id ? DB.obtener('clientes', id) : {};
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Cliente</h3>
    <div class="form-grid">
      <div class="form-group">
        <label>Nombre completo *</label>
        <input id="c-nombre" value="${c.nombre || ''}" placeholder="Nombre y apellido">
      </div>
      <div class="form-group">
        <label>Teléfono</label>
        <input id="c-tel" value="${c.tel || ''}" placeholder="300 000 0000">
      </div>
      <div class="form-group">
        <label>Correo electrónico</label>
        <input id="c-email" type="email" value="${c.email || ''}" placeholder="correo@ejemplo.com">
      </div>
      <div class="form-group">
        <label>Fecha de nacimiento</label>
        <input id="c-nac" type="date" value="${c.nacimiento || ''}">
      </div>
      <div class="form-group full-col">
        <label>Notas</label>
        <textarea id="c-notas" rows="2" placeholder="Alergias, preferencias, observaciones...">${c.notas || ''}</textarea>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarCliente(${id || 'null'})">
        <i class="fa fa-save"></i> Guardar
      </button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>`);
}

function guardarCliente(id) {
  const nombre = document.getElementById('c-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio.');
  DB.guardar('clientes', {
    id:         id || null,
    nombre,
    tel:        document.getElementById('c-tel').value.trim(),
    email:      document.getElementById('c-email').value.trim(),
    nacimiento: document.getElementById('c-nac').value,
    notas:      document.getElementById('c-notas').value.trim(),
  });
  cerrarModal();
  pintarClientes();
}

function editarCliente(id)   { modalCliente(id); }
function eliminarCliente(id) {
  if (!confirmarEliminar('¿Eliminar este cliente? Se perderá su historial.')) return;
  DB.eliminar('clientes', id);
  pintarClientes();
}