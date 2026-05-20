// js/modulos/cumpleanos.js
// Solo lectura: lee clientes y calcula días hasta su cumpleaños.

function render_cumpleanos() {
  return `
    <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
      <div class="stat-card rosa">
        <div class="label">Esta Semana</div>
        <div class="value" id="cumple-semana">—</div></div>
      <div class="stat-card dorado">
        <div class="label">Este Mes</div>
        <div class="value" id="cumple-mes">—</div></div>
      <div class="stat-card verde">
        <div class="label">Próximo</div>
        <div class="value" id="cumple-proximo">—</div>
        <div class="sub"  id="cumple-proximo-nombre"></div></div>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-header"><h3>🎂 Esta Semana</h3></div>
        <div id="lista-semana">
          <div style="padding:20px;text-align:center;color:var(--texto2)">Sin cumpleaños esta semana</div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>📅 Próximos 30 Días</h3></div>
        <div id="lista-30dias"></div>
      </div>
    </div>`;
}

function init_cumpleanos() {
  const clientes = DB.listar('clientes').filter(c => c.nacimiento);
  const conDias  = clientes.map(c => ({
    ...c,
    diasFaltan: diasHasta(c.nacimiento.slice(5))
  })).sort((a, b) => a.diasFaltan - b.diasFaltan);

  const semana = conDias.filter(c => c.diasFaltan <= 7);
  const mes30  = conDias.filter(c => c.diasFaltan > 7 && c.diasFaltan <= 30);
  const proximo= conDias[0];

  document.getElementById('cumple-semana').textContent        = semana.length;
  document.getElementById('cumple-mes').textContent           = mes30.length + semana.length;
  document.getElementById('cumple-proximo').textContent       = proximo ? `${proximo.diasFaltan} días` : '—';
  document.getElementById('cumple-proximo-nombre').textContent= proximo?.nombre || '';

  const tarjeta = (c, i) => {
    const color = c.diasFaltan === 0 ? 'rosa' : c.diasFaltan <= 3 ? 'dorado' : 'azul';
    const label = c.diasFaltan === 0 ? '🎉 ¡Hoy!' : `${c.diasFaltan} días`;
    const año   = new Date().getFullYear() - new Date(c.nacimiento).getFullYear();
    return `
      <div class="birthday-row">
        <div class="birthday-avatar ${colorAvatar(i)}">${iniciales(c.nombre)}</div>
        <div style="flex:1">
          <div style="font-weight:600">${c.nombre}</div>
          <div style="font-size:12px;color:var(--texto2)">${formatFecha(c.nacimiento)} · ${año} años</div>
        </div>
        <span class="badge ${color}">${label}</span>
      </div>`;
  };

  document.getElementById('lista-semana').innerHTML = semana.length
    ? semana.map(tarjeta).join('')
    : `<div style="padding:20px;text-align:center;color:var(--texto2);font-size:13px">Sin cumpleaños esta semana</div>`;

  document.getElementById('lista-30dias').innerHTML = mes30.length
    ? mes30.map((c, i) => tarjeta(c, i + semana.length)).join('')
    : `<div style="padding:20px;text-align:center;color:var(--texto2);font-size:13px">Sin más cumpleaños en 30 días</div>`;
}