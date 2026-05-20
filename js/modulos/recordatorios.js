// js/modulos/recordatorios.js
// Diferencia: agrega marcarHecho() además del CRUD estándar.

function render_recordatorios() {
  return `
    <div class="two-col">
      <div>
        <div class="card">
          <div class="card-header">
            <h3>Recordatorios Activos</h3>
            <span class="badge rojo" id="cont-pendientes"></span>
          </div>
          <table>
            <thead>
              <tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody id="tbody-recordatorios"></tbody>
          </table>
        </div>
      </div>
      <div class="card" style="height:fit-content">
        <div class="card-header"><h3>Nuevo Recordatorio</h3></div>
        <div style="padding:16px">
          <div class="form-group" style="margin-bottom:12px">
            <label>Descripción *</label>
            <input id="rec-desc" placeholder="Ej: Llamar a proveedor...">
          </div>
          <div class="form-group" style="margin-bottom:12px">
            <label>Fecha *</label>
            <input id="rec-fecha" type="date" value="${hoy()}">
          </div>
          <div class="form-group" style="margin-bottom:12px">
            <label>Tipo</label>
            <select id="rec-tipo">
              ${['General','Cumpleaños','Pago','Compra','Mantenimiento','Cita'].map(t =>
                `<option>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label>Notas adicionales</label>
            <textarea id="rec-notas" rows="3"></textarea>
          </div>
          <button class="btn-primary" style="width:100%" onclick="guardarRecordatorio(null)">
            <i class="fa fa-bell"></i> Guardar Recordatorio</button>
        </div>
      </div>
    </div>`;
}

function init_recordatorios()  { pintarRecordatorios(); }
function accion_recordatorios(){ document.getElementById('rec-desc')?.focus(); }

function pintarRecordatorios() {
  const lista      = DB.listar('recordatorios').sort((a, b) => a.fecha.localeCompare(b.fecha));
  const pendientes = lista.filter(r => r.estado !== 'Hecho');
  const contEl     = document.getElementById('cont-pendientes');
  if (contEl) {
    contEl.textContent = `${pendientes.length} pendiente${pendientes.length !== 1 ? 's' : ''}`;
    contEl.className   = `badge ${pendientes.length > 0 ? 'rojo' : 'verde'}`;
  }

  const colores = { General:'gris', Cumpleaños:'rosa', Pago:'dorado', Compra:'morado', Mantenimiento:'naranja', Cita:'azul' };
  document.getElementById('tbody-recordatorios').innerHTML = lista.length
    ? lista.map(r => `
        <tr style="${r.estado === 'Hecho' ? 'opacity:0.5;text-decoration:line-through' : ''}">
          <td>${formatFecha(r.fecha)}</td>
          <td><span class="badge ${colores[r.tipo] || 'gris'}">${r.tipo}</span></td>
          <td>${r.descripcion}${r.notas ? `<br><span style="font-size:11px;color:var(--texto2)">${r.notas}</span>` : ''}</td>
          <td><span class="badge ${r.estado === 'Hecho' ? 'verde' : 'azul'}">${r.estado || 'Pendiente'}</span></td>
          <td>
            <div class="row-actions">
              ${r.estado !== 'Hecho'
                ? `<button class="icon-btn" title="Marcar como hecho" onclick="marcarHecho(${r.id})">
                     <i class="fa fa-check"></i></button>`
                : ''}
              <button class="icon-btn danger" onclick="eliminarRecordatorio(${r.id})">
                <i class="fa fa-trash"></i></button>
            </div>
          </td>
        </tr>`).join('')
    : filaVacia(5, 'Sin recordatorios. ¡Agrega uno a la derecha!');
}

function guardarRecordatorio(id) {
  const desc = document.getElementById('rec-desc').value.trim();
  if (!desc) return alert('La descripción es obligatoria.');
  DB.guardar('recordatorios', {
    id:          id || null,
    descripcion: desc,
    fecha:       document.getElementById('rec-fecha').value,
    tipo:        document.getElementById('rec-tipo').value,
    notas:       document.getElementById('rec-notas').value.trim(),
    estado:      'Pendiente',
  });
  document.getElementById('rec-desc').value   = '';
  document.getElementById('rec-notas').value  = '';
  document.getElementById('rec-fecha').value  = hoy();
  pintarRecordatorios();
}

function marcarHecho(id) {
  const r = DB.obtener('recordatorios', id);
  DB.guardar('recordatorios', { ...r, estado: 'Hecho' });
  pintarRecordatorios();
}
function eliminarRecordatorio(id) {
  if (!confirmarEliminar('¿Eliminar este recordatorio?')) return;
  DB.eliminar('recordatorios', id);
  pintarRecordatorios();
}