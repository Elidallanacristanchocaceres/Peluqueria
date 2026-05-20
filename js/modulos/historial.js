// js/modulos/historial.js
// Diferencia: busca un cliente y muestra SUS citas. Agrega guardarNota().

function render_historial() {
  return `
    <div class="search-bar">
      <input class="search-input" id="buscar-historial"
             placeholder="Escribe el nombre del cliente para ver su historial..."
             oninput="buscarClienteHistorial(this.value)">
    </div>
    <div id="resultados-busqueda" style="margin-bottom:16px"></div>
    <div id="panel-historial" style="display:none">
      <div class="two-col">
        <div class="card">
          <div class="card-header">
            <div id="info-cliente-header"></div>
            <span id="badge-cliente" class="badge rosa"></span>
          </div>
          <table>
            <thead><tr><th>Fecha</th><th>Servicio</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody id="tbody-historial-citas"></tbody>
          </table>
          <div style="padding:14px 20px;border-top:1px solid var(--borde);display:flex;justify-content:space-between;font-size:13px">
            <span>Total acumulado</span>
            <b style="color:var(--rosa)" id="total-acumulado">—</b>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Notas del Cliente</h3></div>
          <div id="lista-notas" style="padding:12px"></div>
          <div style="padding:12px;border-top:1px solid var(--borde)">
            <div class="form-group" style="margin-bottom:10px">
              <label>Nueva Nota</label>
              <textarea id="nueva-nota" rows="3"
                        placeholder="Alergias, preferencias, observaciones..."
                        style="width:100%"></textarea>
            </div>
            <button class="btn-primary" style="width:100%" onclick="guardarNota()">
              <i class="fa fa-save"></i> Guardar Nota</button>
          </div>
        </div>
      </div>
    </div>`;
}

let _clienteHistorialId = null;

function init_historial() {}

function buscarClienteHistorial(texto) {
  if (texto.length < 2) {
    document.getElementById('resultados-busqueda').innerHTML = '';
    document.getElementById('panel-historial').style.display = 'none';
    return;
  }
  const resultados = DB.buscar('clientes', texto);
  document.getElementById('resultados-busqueda').innerHTML = resultados.length
    ? `<div class="card"><div style="padding:8px">
        ${resultados.map(c => `
          <div style="padding:10px 14px;cursor:pointer;border-radius:6px;display:flex;align-items:center;gap:10px"
               onmouseover="this.style.background='var(--bg)'" onmouseout="this.style.background=''"
               onclick="verHistorialCliente(${c.id})">
            <div class="birthday-avatar rosa" style="width:32px;height:32px;font-size:12px;flex-shrink:0">
              ${iniciales(c.nombre)}</div>
            <div>
              <b>${c.nombre}</b>
              <span style="font-size:12px;color:var(--texto2);margin-left:8px">${c.tel || ''}</span>
            </div>
          </div>`).join('')}
      </div></div>`
    : `<p style="color:var(--texto2);font-size:13px;padding:8px">No se encontró ningún cliente.</p>`;
}

function verHistorialCliente(id) {
  _clienteHistorialId = id;
  const c       = DB.obtener('clientes', id);
  const citas   = DB.listar('citas').filter(ci => ci.cliente === c.nombre);
  const notas   = c.notas ? c.notas.split('||').filter(Boolean) : [];
  const total   = citas.reduce((s, ci) => s + (ci.valor || 0), 0);

  document.getElementById('resultados-busqueda').innerHTML = '';
  document.getElementById('buscar-historial').value = '';
  document.getElementById('panel-historial').style.display = 'block';

  document.getElementById('info-cliente-header').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <div class="birthday-avatar rosa">${iniciales(c.nombre)}</div>
      <div>
        <b>${c.nombre}</b><br>
        <span style="font-size:12px;color:var(--texto2)">${citas.length} visitas</span>
      </div>
    </div>`;

  document.getElementById('badge-cliente').textContent =
    citas.length >= 10 ? 'VIP' : citas.length >= 5 ? 'Frecuente' : 'Nueva';

  document.getElementById('tbody-historial-citas').innerHTML = citas.length
    ? citas.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(ci => `
        <tr>
          <td>${formatFecha(ci.fecha)}</td>
          <td>${ci.servicio}</td>
          <td>${formatPrecio(ci.valor)}</td>
          <td>${badgeEstado(ci.estado)}</td>
        </tr>`).join('')
    : filaVacia(4, 'Sin citas registradas para este cliente.');

  document.getElementById('total-acumulado').textContent = formatPrecio(total);

  document.getElementById('lista-notas').innerHTML = notas.length
    ? notas.map(n => `<div class="nota-card"><div class="nota-meta">📝 Nota</div>${n}</div>`).join('')
    : `<p style="color:var(--texto2);font-size:13px">Sin notas para este cliente.</p>`;
}

function guardarNota() {
  if (!_clienteHistorialId) return;
  const texto = document.getElementById('nueva-nota').value.trim();
  if (!texto) return alert('Escribe una nota antes de guardar.');
  const c      = DB.obtener('clientes', _clienteHistorialId);
  const notas  = c.notas ? c.notas + '||' + texto : texto;
  DB.guardar('clientes', { ...c, notas });
  document.getElementById('nueva-nota').value = '';
  verHistorialCliente(_clienteHistorialId);
}