// js/modulos/reportes.js
// Diferencia: accion_reportes() exporta. pintar() agrega agregados, no CRUD.

function render_reportes() {
  return `
    <div class="quick-actions" style="margin-bottom:24px">
      <div class="qa-btn" onclick="pintarReporte('servicios')">
        <i class="fa fa-cut"></i><span>Servicios</span></div>
      <div class="qa-btn" onclick="pintarReporte('clientes')">
        <i class="fa fa-users"></i><span>Clientes</span></div>
      <div class="qa-btn" onclick="pintarReporte('ventas')">
        <i class="fa fa-shopping-cart"></i><span>Ventas</span></div>
      <div class="qa-btn" onclick="pintarReporte('gastos')">
        <i class="fa fa-receipt"></i><span>Gastos</span></div>
      <div class="qa-btn" onclick="pintarReporte('inventario')">
        <i class="fa fa-boxes"></i><span>Inventario</span></div>
    </div>
    <div id="contenido-reporte"></div>`;
}

function init_reportes()   { pintarReporte('servicios'); }
function accion_reportes() { exportarCSV(); }

function pintarReporte(tipo) {
  const el = document.getElementById('contenido-reporte');
  if (!el) return;

  if (tipo === 'servicios') {
    const ventas    = DB.listar('ventas');
    const conteo    = {};
    ventas.forEach(v => { conteo[v.detalle] = (conteo[v.detalle] || 0) + 1; });
    const servicios = DB.listar('servicios').map(s => ({
      ...s,
      veces: ventas.filter(v => v.detalle.includes(s.nombre)).length,
      ingresos: ventas.filter(v => v.detalle.includes(s.nombre)).reduce((sum, v) => sum + (v.total||0), 0),
    })).sort((a, b) => b.veces - a.veces);
    const max = Math.max(...servicios.map(s => s.veces), 1);

    el.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Servicios más Solicitados</h3></div>
        <table>
          <thead><tr><th>Servicio</th><th>Categoría</th><th>Precio</th><th>Popularidad</th></tr></thead>
          <tbody>
            ${servicios.map(s => `
              <tr>
                <td><b>${s.nombre}</b></td>
                <td><span class="badge rosa">${s.categoria}</span></td>
                <td>${formatPrecio(s.precio)}</td>
                <td style="min-width:140px">
                  <div class="progress-bar">
                    <div class="progress-fill" style="width:${Math.round((s.veces/max)*100)}%"></div>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  if (tipo === 'clientes') {
    const citas    = DB.listar('citas');
    const clientes = DB.listar('clientes').map(c => ({
      ...c,
      totalVisitas: citas.filter(ci => ci.cliente === c.nombre).length,
      totalGastado: citas.filter(ci => ci.cliente === c.nombre).reduce((s, ci) => s + (ci.valor||0), 0),
    })).sort((a, b) => b.totalGastado - a.totalGastado);

    el.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Top Clientes</h3></div>
        <table>
          <thead><tr><th>Cliente</th><th>Visitas</th><th>Total Gastado</th><th>Categoría</th></tr></thead>
          <tbody>
            ${clientes.map((c, i) => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="birthday-avatar ${colorAvatar(i)}"
                         style="width:30px;height:30px;font-size:11px">
                      ${iniciales(c.nombre)}</div>
                    <b>${c.nombre}</b>
                  </div>
                </td>
                <td>${c.totalVisitas}</td>
                <td style="color:var(--verde);font-weight:600">${formatPrecio(c.totalGastado)}</td>
                <td><span class="badge ${c.totalVisitas >= 10 ? 'rosa' : c.totalVisitas >= 5 ? 'dorado' : 'gris'}">
                  ${c.totalVisitas >= 10 ? 'VIP' : c.totalVisitas >= 5 ? 'Frecuente' : 'Nueva'}
                </span></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  if (tipo === 'ventas') {
    const ventas = DB.listar('ventas').sort((a, b) => b.fecha.localeCompare(a.fecha));
    el.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Historial de Ventas</h3>
          <span class="badge verde">Total: ${formatPrecio(ventas.reduce((s, v) => s + (v.total||0), 0))}</span>
        </div>
        <table>
          <thead><tr><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Método</th></tr></thead>
          <tbody>
            ${ventas.map(v => `
              <tr>
                <td>${formatFecha(v.fecha)}</td><td>${v.cliente}</td>
                <td>${v.detalle}</td>
                <td><b>${formatPrecio(v.total)}</b></td>
                <td>${badgeMetodo(v.metodo)}</td>
              </tr>`).join('') || filaVacia(5, 'Sin ventas registradas.')}
          </tbody>
        </table>
      </div>`;
  }

  if (tipo === 'gastos') {
    const gastos = DB.listar('gastos').sort((a, b) => b.fecha.localeCompare(a.fecha));
    el.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Historial de Gastos</h3>
          <span class="badge rojo">Total: ${formatPrecio(gastos.reduce((s, g) => s + (g.monto||0), 0))}</span>
        </div>
        <table>
          <thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Monto</th><th>Factura</th></tr></thead>
          <tbody>
            ${gastos.map(g => `
              <tr>
                <td>${formatFecha(g.fecha)}</td>
                <td><span class="badge morado">${g.categoria}</span></td>
                <td>${g.descripcion}</td>
                <td style="color:var(--rojo);font-weight:600">${formatPrecio(g.monto)}</td>
                <td><span class="badge ${g.factura ? 'verde' : 'rojo'}">${g.factura ? 'Sí' : 'No'}</span></td>
              </tr>`).join('') || filaVacia(5, 'Sin gastos registrados.')}
          </tbody>
        </table>
      </div>`;
  }

  if (tipo === 'inventario') {
    const items = DB.listar('inventario');
    el.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Estado del Inventario</h3>
          <span class="badge morado">Valor: ${formatPrecio(items.reduce((s, p) => s + (p.stock * p.precio), 0))}</span>
        </div>
        <table>
          <thead><tr><th>Producto</th><th>Stock</th><th>Stock Mín.</th><th>Costo Unit.</th><th>Precio Venta</th><th>Estado</th></tr></thead>
          <tbody>
            ${items.map(p => `
              <tr>
                <td><b>${p.nombre}</b></td>
                <td>${p.stock}</td><td>${p.stockMin}</td>
                <td>${formatPrecio(p.costo)}</td>
                <td>${formatPrecio(p.precio)}</td>
                <td><span class="badge ${p.stock === 0 ? 'rojo' : p.stock <= p.stockMin ? 'dorado' : 'verde'}">
                  ${p.stock === 0 ? 'Sin stock' : p.stock <= p.stockMin ? 'Stock bajo' : 'Normal'}
                </span></td>
              </tr>`).join('') || filaVacia(6, 'Sin productos.')}
          </tbody>
        </table>
      </div>`;
  }
}

function exportarCSV() {
  const tipo  = 'ventas';
  const datos = DB.listar(tipo);
  if (!datos.length) return alert('No hay datos para exportar.');
  const cols  = Object.keys(datos[0]);
  const csv   = [cols.join(','), ...datos.map(r => cols.map(c => `"${r[c] ?? ''}"`).join(','))].join('\n');
  const blob  = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url   = URL.createObjectURL(blob);
  const a     = document.createElement('a');
  a.href = url; a.download = `ruby-ventas-${hoy()}.csv`; a.click();
  URL.revokeObjectURL(url);
}