// js/modulos/caja.js
// Diferencia: no tiene su propia tabla en DB.
// Lee ventas + gastos del día y los combina en una vista de movimientos.

function render_caja() {
  return `
    <div class="two-col">
      <div>
        <div class="stats-grid" style="grid-template-columns:1fr 1fr">
          <div class="stat-card verde">
            <div class="label">Ingresos</div>
            <div class="value" id="caja-ingresos">—</div></div>
          <div class="stat-card rojo" style="border-top-color:var(--rojo)">
            <div class="label">Egresos</div>
            <div class="value" id="caja-egresos">—</div></div>
          <div class="stat-card rosa">
            <div class="label">Caja Neta</div>
            <div class="value" id="caja-neta">—</div></div>
          <div class="stat-card dorado">
            <div class="label">Transacciones</div>
            <div class="value" id="caja-trans">—</div></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Por Método de Pago</h3></div>
          <table>
            <thead><tr><th>Método</th><th>Transacciones</th><th>Total</th></tr></thead>
            <tbody id="tbody-metodos"></tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <h3>Movimientos del Día</h3>
          <input type="date" id="caja-fecha" value="${hoy()}"
                 style="border:1.5px solid var(--borde);border-radius:6px;padding:5px 10px;font-size:13px"
                 onchange="pintarCaja()">
        </div>
        <table>
          <thead><tr><th>Tipo</th><th>Concepto</th><th>Valor</th></tr></thead>
          <tbody id="tbody-movimientos"></tbody>
        </table>
      </div>
    </div>`;
}

function init_caja()  { pintarCaja(); }
function accion_caja(){ modalCita(); } // atajo rápido a nueva venta

function pintarCaja() {
  const fecha   = document.getElementById('caja-fecha')?.value || hoy();
  const ventas  = DB.listar('ventas').filter(v => v.fecha === fecha);
  const gastos  = DB.listar('gastos').filter(g => g.fecha === fecha);

  const totalIngresos = ventas.reduce((s, v) => s + (v.total  || 0), 0);
  const totalEgresos  = gastos.reduce((s, g) => s + (g.monto  || 0), 0);

  document.getElementById('caja-ingresos').textContent = formatPrecio(totalIngresos);
  document.getElementById('caja-egresos').textContent  = formatPrecio(totalEgresos);
  document.getElementById('caja-neta').textContent     = formatPrecio(totalIngresos - totalEgresos);
  document.getElementById('caja-trans').textContent    = ventas.length + gastos.length;

  // Desglose por método
  const metodos = {};
  ventas.forEach(v => {
    if (!metodos[v.metodo]) metodos[v.metodo] = { count: 0, total: 0 };
    metodos[v.metodo].count++;
    metodos[v.metodo].total += v.total || 0;
  });
  const iconos = { Efectivo:'💵', Nequi:'📱', Daviplata:'📱', Tarjeta:'💳', Transferencia:'🏦' };
  document.getElementById('tbody-metodos').innerHTML = Object.keys(metodos).length
    ? Object.entries(metodos).map(([m, d]) =>
        `<tr><td>${iconos[m] || '💰'} ${m}</td><td>${d.count}</td><td>${formatPrecio(d.total)}</td></tr>`
      ).join('')
    : filaVacia(3, 'Sin ingresos para esta fecha');

  // Movimientos combinados
  const movimientos = [
    ...ventas.map(v => ({ tipo:'ingreso', concepto:`Venta — ${v.cliente}: ${v.detalle}`, valor: v.total })),
    ...gastos.map(g => ({ tipo:'egreso',  concepto:`Gasto — ${g.categoria}: ${g.descripcion}`, valor: g.monto })),
  ];
  document.getElementById('tbody-movimientos').innerHTML = movimientos.length
    ? movimientos.map(m => `
        <tr>
          <td><span class="badge ${m.tipo === 'ingreso' ? 'verde' : 'rojo'}">
            ${m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}</span></td>
          <td style="font-size:13px">${m.concepto}</td>
          <td style="font-weight:600;color:var(--${m.tipo === 'ingreso' ? 'verde' : 'rojo'})">
            ${m.tipo === 'ingreso' ? '+' : '-'}${formatPrecio(m.valor)}</td>
        </tr>`).join('')
    : filaVacia(3, 'Sin movimientos para esta fecha');
}