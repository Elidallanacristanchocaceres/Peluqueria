// js/modulos/dashboard.js

function render_dashboard() {
  return `
    <div class="stats-grid">
      <div class="stat-card rosa">
        <div class="label">Citas Hoy</div>
        <div class="value" id="stat-citas">—</div>
        <div class="sub" id="stat-citas-sub"></div>
      </div>
      <div class="stat-card verde">
        <div class="label">Ingresos Hoy</div>
        <div class="value" id="stat-ingresos">—</div>
        <div class="sub">Ventas del día</div>
      </div>
      <div class="stat-card dorado">
        <div class="label">Clientes Total</div>
        <div class="value" id="stat-clientes">—</div>
        <div class="sub">Registrados</div>
      </div>
      <div class="stat-card morado">
        <div class="label">Cumpleaños</div>
        <div class="value" id="stat-cumple">—</div>
        <div class="sub">Próximos 7 días</div>
      </div>
      <div class="stat-card azul">
        <div class="label">Stock Bajo</div>
        <div class="value" id="stat-stock">—</div>
        <div class="sub">Productos</div>
      </div>
      <div class="stat-card naranja">
        <div class="label">Gastos Mes</div>
        <div class="value" id="stat-gastos">—</div>
        <div class="sub">Este mes</div>
      </div>
    </div>

    <div class="quick-actions">
      <div class="qa-btn" onclick="goTo('citas')">
        <i class="fa fa-plus-circle"></i><span>Nueva Cita</span></div>
      <div class="qa-btn" onclick="goTo('ventas')">
        <i class="fa fa-shopping-cart"></i><span>Nueva Venta</span></div>
      <div class="qa-btn" onclick="goTo('clientes')">
        <i class="fa fa-user-plus"></i><span>Nuevo Cliente</span></div>
      <div class="qa-btn" onclick="goTo('caja')">
        <i class="fa fa-cash-register"></i><span>Ver Caja</span></div>
      <div class="qa-btn" onclick="goTo('gastos')">
        <i class="fa fa-minus-circle"></i><span>Nuevo Gasto</span></div>
      <div class="qa-btn" onclick="goTo('inventario')">
        <i class="fa fa-boxes"></i><span>Inventario</span></div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-header">
          <h3>📅 Citas de Hoy</h3>
          <span class="badge rosa" id="badge-citas-hoy"></span>
        </div>
        <table>
          <thead>
            <tr><th>Hora</th><th>Cliente</th><th>Servicio</th><th>Estado</th></tr>
          </thead>
          <tbody id="tbody-citas-hoy"></tbody>
        </table>
      </div>
      <div class="card">
        <div class="card-header"><h3>🎂 Próximos Cumpleaños</h3></div>
        <div id="lista-cumpleanos"></div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-header">
          <h3>📦 Stock Bajo</h3>
          <button class="btn-secondary btn-sm" onclick="goTo('inventario')">Ver todo</button>
        </div>
        <table>
          <thead><tr><th>Producto</th><th>Stock</th><th>Mínimo</th></tr></thead>
          <tbody id="tbody-stock-bajo"></tbody>
        </table>
      </div>
      <div class="card">
        <div class="card-header"><h3>💰 Resumen del Mes</h3></div>
        <div id="resumen-mes" style="padding:16px"></div>
      </div>
    </div>`;
}

function init_dashboard() {
  const fechaHoy = hoy();
  const mesActual = fechaHoy.slice(0, 7); // YYYY-MM

  const citas      = DB.listar('citas');
  const ventas     = DB.listar('ventas');
  const clientes   = DB.listar('clientes');
  const inventario = DB.listar('inventario');
  const gastos     = DB.listar('gastos');

  const citasHoy    = citas.filter(c => c.fecha === fechaHoy);
  const ventasHoy   = ventas.filter(v => v.fecha === fechaHoy);
  const ventasMes   = ventas.filter(v => v.fecha?.startsWith(mesActual));
  const gastosMes   = gastos.filter(g => g.fecha?.startsWith(mesActual));
  const stockBajo   = inventario.filter(p => p.stock <= p.stockMin);
  const pendientes  = citasHoy.filter(c => c.estado === 'Pendiente');

  // Cumpleaños próximos 7 días
  const cumpleProximos = clientes.filter(c => {
    const dias = c.nacimiento ? diasHasta(c.nacimiento.slice(5)) : null;
    return dias !== null && dias <= 7;
  }).sort((a, b) => diasHasta(a.nacimiento.slice(5)) - diasHasta(b.nacimiento.slice(5)));

  // Stats
  document.getElementById('stat-citas').textContent     = citasHoy.length;
  document.getElementById('stat-citas-sub').textContent = `${pendientes.length} pendientes`;
  document.getElementById('stat-ingresos').textContent  = formatPrecio(ventasHoy.reduce((s, v) => s + (v.total||0), 0));
  document.getElementById('stat-clientes').textContent  = clientes.length;
  document.getElementById('stat-cumple').textContent    = cumpleProximos.length;
  document.getElementById('stat-stock').textContent     = stockBajo.length;
  document.getElementById('stat-gastos').textContent    = formatPrecio(gastosMes.reduce((s, g) => s + (g.monto||0), 0));

  // Citas de hoy
  const badgeCitas = document.getElementById('badge-citas-hoy');
  badgeCitas.className = `badge ${pendientes.length > 0 ? 'rosa' : 'verde'}`;
  badgeCitas.textContent = `${pendientes.length} pendientes`;

  document.getElementById('tbody-citas-hoy').innerHTML = citasHoy.length
    ? citasHoy.map(c => `
        <tr>
          <td>${c.hora}</td>
          <td>${c.cliente}</td>
          <td>${c.servicio}</td>
          <td>${badgeEstado(c.estado)}</td>
        </tr>`).join('')
    : filaVacia(4, 'Sin citas para hoy');

  // Cumpleaños
  document.getElementById('lista-cumpleanos').innerHTML = cumpleProximos.length
    ? cumpleProximos.map((c, i) => {
        const dias = diasHasta(c.nacimiento.slice(5));
        const color = dias === 0 ? 'rosa' : dias <= 3 ? 'dorado' : 'azul';
        return `
          <div class="birthday-row">
            <div class="birthday-avatar ${colorAvatar(i)}">${iniciales(c.nombre)}</div>
            <div style="flex:1">
              <div style="font-weight:600">${c.nombre}</div>
              <div style="font-size:12px;color:var(--texto2)">${formatFecha(c.nacimiento)}</div>
            </div>
            <span class="badge ${color}">${dias === 0 ? '¡Hoy!' : `${dias} días`}</span>
          </div>`;
      }).join('')
    : `<div style="padding:20px;text-align:center;color:var(--texto2);font-size:13px">
         Sin cumpleaños en los próximos 7 días</div>`;

  // Stock bajo
  document.getElementById('tbody-stock-bajo').innerHTML = stockBajo.length
    ? stockBajo.slice(0, 5).map(p => `
        <tr>
          <td>${p.nombre}</td>
          <td><span class="badge ${p.stock === 0 ? 'rojo' : 'dorado'}">${p.stock}</span></td>
          <td>${p.stockMin}</td>
        </tr>`).join('')
    : filaVacia(3, '✓ Todo el stock está bien');

  // Resumen del mes
  const ingresosMes = ventasMes.reduce((s, v) => s + (v.total||0), 0);
  const totalGastos = gastosMes.reduce((s, g) => s + (g.monto||0), 0);
  const utilidad    = ingresosMes - totalGastos;
  const pct         = ingresosMes > 0 ? Math.round((utilidad / ingresosMes) * 100) : 0;
  document.getElementById('resumen-mes').innerHTML = `
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13.5px">
      <span>Ingresos</span><b style="color:var(--verde)">${formatPrecio(ingresosMes)}</b>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13.5px">
      <span>Gastos</span><b style="color:var(--rojo)">${formatPrecio(totalGastos)}</b>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:14px;font-size:13.5px">
      <span>Utilidad</span><b style="color:var(--rosa)">${formatPrecio(utilidad)}</b>
    </div>
    <div class="progress-bar">
      <div class="progress-fill" style="width:${Math.max(0, Math.min(100, pct))}%;background:${pct >= 0 ? 'var(--verde)' : 'var(--rojo)'}"></div>
    </div>
    <div style="font-size:11px;color:var(--texto2);margin-top:5px">${pct}% de margen neto</div>`;
}