// js/modulos/mantenimiento.js
// Diferencia: calcula estado automáticamente según fecha del próximo mantenimiento.

function render_mantenimiento() {
  return `
    <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
      <div class="stat-card rojo"    style="border-top-color:var(--rojo)">
        <div class="label">Vencidos</div><div class="value" id="mant-vencidos">—</div></div>
      <div class="stat-card naranja">
        <div class="label">Próximos 30 días</div><div class="value" id="mant-proximos">—</div></div>
      <div class="stat-card verde">
        <div class="label">Al Día</div><div class="value" id="mant-aldía">—</div></div>
    </div>
    <div class="card">
      <div class="card-header"><h3>Equipos y Mantenimiento</h3></div>
      <div class="tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Equipo</th><th>Último Mantenimiento</th><th>Próximo</th>
              <th>Estado</th><th>Responsable</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody id="tbody-mantenimiento"></tbody>
        </table>
      </div>
    </div>`;
}

function init_mantenimiento()  { pintarMantenimiento(); }
function accion_mantenimiento(){ modalMantenimiento(); }

function estadoMantenimiento(proximoStr) {
  if (!proximoStr) return { label: 'Sin fecha', clase: 'gris' };
  const hoyD    = new Date();
  const proximo = new Date(proximoStr);
  const dias    = Math.ceil((proximo - hoyD) / 86400000);
  if (dias < 0)       return { label: 'Vencido',       clase: 'rojo'    };
  if (dias <= 30)     return { label: `${dias} días`,  clase: 'naranja' };
  return               { label: 'Al día',              clase: 'verde'   };
}

function pintarMantenimiento() {
  const lista = DB.listar('mantenimiento');
  const estados = lista.map(e => estadoMantenimiento(e.proximo));

  document.getElementById('mant-vencidos').textContent = estados.filter(e => e.clase === 'rojo').length;
  document.getElementById('mant-proximos').textContent = estados.filter(e => e.clase === 'naranja').length;
  document.getElementById('mant-aldía').textContent    = estados.filter(e => e.clase === 'verde').length;

  document.getElementById('tbody-mantenimiento').innerHTML = lista.length
    ? lista.map((e, i) => {
        const est = estados[i];
        return `
          <tr>
            <td><b>${e.nombre}</b></td>
            <td>${e.ultimo ? formatFecha(e.ultimo) : '—'}</td>
            <td>${e.proximo ? formatFecha(e.proximo) : '—'}</td>
            <td><span class="badge ${est.clase}">${est.label}</span></td>
            <td>${e.responsable || '—'}</td>
            <td>
              <div class="row-actions">
                <button class="icon-btn" title="Registrar mantenimiento"
                        onclick="registrarMantenimientoHoy(${e.id})">
                  <i class="fa fa-wrench"></i></button>
                <button class="icon-btn" onclick="editarMantenimiento(${e.id})">
                  <i class="fa fa-edit"></i></button>
                <button class="icon-btn danger" onclick="eliminarMantenimiento(${e.id})">
                  <i class="fa fa-trash"></i></button>
              </div>
            </td>
          </tr>`;
      }).join('')
    : filaVacia(6, 'Sin equipos registrados.');
}

function modalMantenimiento(id = null) {
  const e = id ? DB.obtener('mantenimiento', id) : {};
  abrirModal(`
    <h3>${id ? 'Editar' : 'Nuevo'} Equipo</h3>
    <div class="form-grid">
      <div class="form-group full-col">
        <label>Nombre del equipo *</label>
        <input id="m-nombre" value="${e.nombre || ''}" placeholder="Ej: Secadora Profesional #1">
      </div>
      <div class="form-group">
        <label>Último mantenimiento</label>
        <input id="m-ultimo" type="date" value="${e.ultimo || ''}">
      </div>
      <div class="form-group">
        <label>Próximo mantenimiento</label>
        <input id="m-proximo" type="date" value="${e.proximo || ''}">
      </div>
      <div class="form-group full-col">
        <label>Responsable</label>
        <input id="m-resp" value="${e.responsable || ''}" placeholder="Técnico externo, Ruby...">
      </div>
      <div class="form-group full-col">
        <label>Notas</label>
        <textarea id="m-notas" rows="2">${e.notas || ''}</textarea>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn-primary" onclick="guardarMantenimiento(${id || 'null'})">
        <i class="fa fa-save"></i> Guardar</button>
      <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    </div>`);
}

function guardarMantenimiento(id) {
  const nombre = document.getElementById('m-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio.');
  DB.guardar('mantenimiento', {
    id:          id || null,
    nombre,
    ultimo:      document.getElementById('m-ultimo').value,
    proximo:     document.getElementById('m-proximo').value,
    responsable: document.getElementById('m-resp').value.trim(),
    notas:       document.getElementById('m-notas').value.trim(),
  });
  cerrarModal();
  pintarMantenimiento();
}

function registrarMantenimientoHoy(id) {
  const e    = DB.obtener('mantenimiento', id);
  const meses = prompt(`¿Cada cuántos meses se repite el mantenimiento de "${e.nombre}"?\n(Escribe un número, ej: 3)`, '3');
  if (meses === null || isNaN(+meses)) return;
  const proximo = new Date();
  proximo.setMonth(proximo.getMonth() + +meses);
  DB.guardar('mantenimiento', {
    ...e,
    ultimo:  hoy(),
    proximo: proximo.toISOString().split('T')[0],
  });
  pintarMantenimiento();
}
function editarMantenimiento(id)   { modalMantenimiento(id); }
function eliminarMantenimiento(id) {
  if (!confirmarEliminar('¿Eliminar este equipo?')) return;
  DB.eliminar('mantenimiento', id);
  pintarMantenimiento();
}