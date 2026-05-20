// js/modulos/contabilidad.js
// Solo lectura y cálculos. Sin CRUD propio.

function render_contabilidad() {
  return `
    <div class="stats-grid">
      <div class="stat-card verde">
        <div class="label">Ingresos del Mes</div>
        <div class="value" id="cont-ingresos">—</div>
        <div class="sub"  id="cont-ingresos-sub"></div></div>
      <div class="stat-card rojo" style="border-top-color:var(--rojo)">
        <div class="label">Gastos del Mes</div>
        <div class="value" id="cont-gastos">—</div></div>
      <div class="stat-card rosa">
        <div class="label">Utilidad Bruta</div>
        <div class="value" id="cont-utilidad">—</div></div>
      <div class="stat-card dorado">
        <div class="label">Margen Neto</div>
        <div class="value" id="cont-margen">—</div></div>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-header">
          <h3 id="cont-titulo-mes">Estado de Resultados</h3>
          <input type="month" id="cont-mes"
                 value="${hoy().slice(0,7)}"
                 style="border:1.5px solid var(--borde);border-radius:6px;padding:5px 10px;font-size:13px"
                 onchange="pintarContabilidad()">
        </div>
        <table>
          <thead><tr><th>Concepto</th><th>Monto</th></tr></thead>
          <tbody id="tbody-estado"></tbody>
        </table>
      </div>
      <div class="card">
        <div class="card-header"><h3>Comparativo Últimos 6 Meses</h3></div>
        <table>
          <thead><tr><th>Mes</th><th>Ingresos</th><th>Gastos</th><th>Utilidad</th></tr></thead>
          <tbody id="tbody-comparativo"></tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3>Gastos por Categoría</h3></div>
      <div id="gastos-categorias" style="padding:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px"></div>
    </div>`;
}

function init_contabilidad() { pintarContabilidad(); }

function pintarContabilidad() {
  const mes     = document.getElementById('cont-mes')?.value || hoy().slice(0, 7);
  const ventas  = DB.listar('ventas').filter(v => v.fecha?.startsWith(mes));
  const gastos  = DB.listar('gastos').filter(g => g.fecha?.startsWith(mes));

  const ingresos = ventas.reduce((s, v) => s + (v.total || 0), 0);
  const totalGas = gastos.reduce((s, g) => s + (g.monto  || 0), 0);
  const utilidad = ingresos - totalGas;
  const margen   = ingresos > 0 ? Math.round((utilidad / ingresos) * 100) : 0;

  const [anio, mesNum] = mes.split('-');
  const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('cont-titulo-mes').textContent = `Estado — ${MESES[+mesNum - 1]} ${anio}`;
  document.getElementById('cont-ingresos').textContent   = formatPrecio(ingresos);
  document.getElementById('cont-gastos').textContent     = formatPrecio(totalGas);
  document.getElementById('cont-utilidad').textContent   = formatPrecio(utilidad);
  document.getElementById('cont-margen').textContent     = `${margen}%`;

  // Estado de resultados
  const porCategoria = {};
  gastos.forEach(g => { porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + g.monto; });

  document.getElementById('tbody-estado').innerHTML = `
    <tr><td><b>Ingresos por servicios y ventas</b></td>
        <td style="color:var(--verde);font-weight:600">${formatPrecio(ingresos)}</td></tr>
    ${Object.entries(porCategoria).map(([cat, monto]) =>
      `<tr><td style="padding-left:28px;color:var(--texto2)">${cat}</td>
           <td style="color:var(--rojo)">−${formatPrecio(monto)}</td></tr>`
    ).join('')}
    <tr style="border-top:2px solid var(--borde)">
      <td><b style="color:var(--rosa)">Utilidad Neta</b></td>
      <td><b style="color:${utilidad >= 0 ? 'var(--verde)' : 'var(--rojo)'}">${formatPrecio(utilidad)}</b></td>
    </tr>`;

  // Comparativo 6 meses
  let htmlComp = '';
  for (let i = 5; i >= 0; i--) {
    const d   = new Date(+anio, +mesNum - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const ing = DB.listar('ventas').filter(v => v.fecha?.startsWith(key))
                   .reduce((s, v) => s + (v.total || 0), 0);
    const gas = DB.listar('gastos').filter(g => g.fecha?.startsWith(key))
                   .reduce((s, g) => s + (g.monto || 0), 0);
    const uti = ing - gas;
    const esActual = key === mes;
    htmlComp += `
      <tr ${esActual ? 'style="font-weight:600;background:var(--rosa-claro)"' : ''}>
        <td>${MESES[d.getMonth()].slice(0,3)} ${d.getFullYear()}</td>
        <td style="color:var(--verde)">${formatPrecio(ing)}</td>
        <td style="color:var(--rojo)">${formatPrecio(gas)}</td>
        <td style="color:${uti >= 0 ? 'var(--verde)' : 'var(--rojo)'}">${formatPrecio(uti)}</td>
      </tr>`;
  }
  document.getElementById('tbody-comparativo').innerHTML = htmlComp;

  // Gastos por categoría (barras visuales)
  const maxGasto = Math.max(...Object.values(porCategoria), 1);
  document.getElementById('gastos-categorias').innerHTML =
    Object.entries(porCategoria).map(([cat, monto]) => `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">
          <span>${cat}</span><b>${formatPrecio(monto)}</b>
        </div>
        <div class="progress-bar">
          <div class="progress-fill"
               style="width:${Math.round((monto/maxGasto)*100)}%;background:var(--naranja)"></div>
        </div>
      </div>`).join('') || '<span style="color:var(--texto2);font-size:13px">Sin gastos este mes</span>';
}