// js/modulos/citas.js

function render_citas() {
  return `
    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat-card azul">
        <div class="label">Total Hoy</div><div class="value" id="st-total">—</div></div>
      <div class="stat-card verde">
        <div class="label">Completadas</div><div class="value" id="st-comp">—</div></div>
      <div class="stat-card dorado">
        <div class="label">En Proceso</div><div class="value" id="st-proc">—</div></div>
      <div class="stat-card rosa">
        <div class="label">Pendientes</div><div class="value" id="st-pend">—</div></div>
    </div>
    <div class="card">
      <div class="card-header">
        <h3>Citas</h3>
        <input type="date" id="filtro-fecha" value="${hoy()}"
               style="border:1.5px solid var(--borde);border-radius:6px;padding:6px 10px;font-size:13px;font-family:'DM Sans',sans-serif"
               onchange="pintarCitas()">
      </div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha · Hora</th><th>Cliente</th><th>Servicio</th>
              <th>Duración</th><th>Valor</th><th>Estado</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tbody-citas"></tbody>
        </table>
      </div>
    </div>`;
}

function init_citas() { pintarCitas(); }

function pintarCitas() {
  const fecha  = document.getElementById('filtro-fecha')?.value || hoy();
  const todas  = DB.listar('citas');
  const lista  = todas.filter(c => c.fecha === fecha);

  // Stats
  const contar = estado => lista.filter(c => c.estado === estado).length;
  document.getElementById('st-total').textContent = lista.length;
  document.getElementById('st-comp').textContent  = contar('Completada');
  document.getElementById('st-proc').textContent  = contar('En proceso');
  document.getElementById('st-pend').textContent  = contar('Pendiente');

  const tbody = document.getElementById('tbody-citas');
  if (!tbody) return;
  tbody.innerHTML = lista.length
    ? lista
        .sort((a, b) => a.hora.localeCompare(b.hora))
        .map(c => `
          <tr>
            <td>${c.fecha} · ${c.hora}</td>
            <td>${c.cliente}</td>
            <td>${c.servicio}</td>
            <td>${c.duracion ? c.duracion + ' min' : '—'}</td>
            <td>${formatPrecio(c.valor)}</td>
            <td>${badgeEstado(c.estado)}</td>
            <td>
              <div class="row-actions">
                <button class="icon-btn" title="Cambiar estado"
                        onclick="cambiarEstadoCita(${c.id})">
                  <i class="fa fa-sync-alt"></i></button>
                <button class="icon-btn" title="Editar"
                        onclick="editarCita(${c.id})">
                  <i class="fa fa-edit"></i></button>
                <button class="icon-btn danger" title="Eliminar"
                        onclick="eliminarCita(${c.id})">
                  <i class="fa fa-trash"></i></button>
              </div>
            </td>
          </tr>`)
        .join('')
    : filaVacia(7, 'Sin citas para esta fecha.');
}



function accion_citas() { modalCita(); }

function modalCita(id = null) {
  const c         = id ? DB.obtener('citas', id) : {};
  const clientes  = DB.listar('clientes');
  const servicios = DB.listar('servicios');

  const optsCliente  = clientes.map(cl =>
    `<option value="${cl.nombre}" ${c.cliente  === cl.nombre  ? 'selected' : ''}>${cl.nombre}</option>`
  ).join('');
  const optsServicio = servicios.map(s =>
    `<option value="${s.nombre}"  ${c.servicio === s.nombre   ? 'selected' : ''}
             data-duracion="${s.duracion}" data-precio="${s.precio}">${s.nombre}</option>`
  ).join('');
  const estados = ['Pendiente','En proceso','Completada','Cancelada'];

  abrirModal(`
    <h3>${id ? 'Editar' : 'Nueva'} Cita</h3>
    <div class="form-grid">
      <div class="form-group">
        <label>Cliente *</label>
        <select id="ci-cliente">${optsCliente}</select>
      </div>
      <div class="form-group">
        <label>Servicio *</label>
        <select id="ci-servicio" onchange="autocompletarCita()">${optsServicio}</select>
      </div>
      <div class="form-group">
        <label>Fecha *</label>
        <input id="ci-fecha" type="date" value="${c.fecha || hoy()}">
      </div>
      <div class="form-group">
        <label>Hora *</label>
        <input id="ci-hora" type="time" value="${c.hora || '09:00'}">
      </div>
      <div class="form-group">
        <label>Duración (min)</label>
        <input id="ci-dur" type="number" value="${c.duracion || ''}" placeholder="Auto">
      </div>
      <div class="form-group">
        <label>Valor</label>
        <input id="ci-valor" type="number" value="${c.valor || ''}" placeholder="Auto">
      </div>
      <div class="form-group">
        <label>Estado</label>
        <select id="ci-estado">
          ${estados.map(e =>
            `<option ${(c.estado || 'Pendiente') === e ? 'selected' : ''}>${e}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group full-col">
        <label>Notas</label>
        <textarea id="ci-notas" rows="2"
                  placeholder="Indicaciones especiales...">${c.notas || ''}</textarea>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarCita(${id || 'null'})">
        <i class="fa fa-save"></i> Guardar</button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>`);
}

// Rellena duración y precio automáticamente al elegir servicio
function autocompletarCita() {
  const sel = document.getElementById('ci-servicio');
  const opt = sel.options[sel.selectedIndex];
  const dur = opt.dataset.duracion;
  const pre = opt.dataset.precio;
  if (dur) document.getElementById('ci-dur').value   = dur;
  if (pre) document.getElementById('ci-valor').value = pre;
}

function guardarCita(id) {
  const datos = {
    id:       id || null,
    cliente:  document.getElementById('ci-cliente').value,
    servicio: document.getElementById('ci-servicio').value,
    fecha:    document.getElementById('ci-fecha').value,
    hora:     document.getElementById('ci-hora').value,
    duracion: +document.getElementById('ci-dur').value   || null,
    valor:    +document.getElementById('ci-valor').value || null,
    estado:   document.getElementById('ci-estado').value,
    notas:    document.getElementById('ci-notas').value.trim(),
  };
  if (!datos.cliente || !datos.fecha) return alert('Cliente y fecha son obligatorios.');
  DB.guardar('citas', datos);
  cerrarModal();
  pintarCitas();
}

function editarCita(id)    { modalCita(id); }
function eliminarCita(id)  {
  if (!confirmarEliminar('¿Eliminar esta cita?')) return;
  DB.eliminar('citas', id);
  pintarCitas();
}
function cambiarEstadoCita(id) {
  const c      = DB.obtener('citas', id);
  const ciclo  = ['Pendiente', 'En proceso', 'Completada', 'Cancelada'];
  const actual = ciclo.indexOf(c.estado);
  DB.guardar('citas', { ...c, estado: ciclo[(actual + 1) % ciclo.length] });
  pintarCitas();
}