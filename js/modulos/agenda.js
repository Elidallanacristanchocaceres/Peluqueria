// js/modulos/agenda.js
// Diferencia clave: pintar() construye un grid de calendario, no una tabla.

function render_agenda() {
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px">
      <div style="display:flex;align-items:center;gap:12px">
        <button class="btn-secondary" style="padding:7px 14px"
                onclick="cambiarMesAgenda(-1)"><i class="fa fa-chevron-left"></i></button>
        <h3 id="titulo-mes" style="font-size:18px;font-weight:600;min-width:160px;text-align:center"></h3>
        <button class="btn-secondary" style="padding:7px 14px"
                onclick="cambiarMesAgenda(1)"><i class="fa fa-chevron-right"></i></button>
        <button class="btn-secondary btn-sm" onclick="irHoyAgenda()">Hoy</button>
      </div>
      <div style="display:flex;gap:14px;font-size:12px;color:var(--texto2)">
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--rosa);margin-right:5px"></span>Cita</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--verde);margin-right:5px"></span>Completada</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--dorado);margin-right:5px"></span>Cumpleaños</span>
      </div>
    </div>
    <div class="card" style="overflow:visible">
      <div style="padding:14px 16px">
        <div class="calendar-grid" id="cal-headers"></div>
        <div class="calendar-grid" id="cal-dias" style="margin-top:4px"></div>
      </div>
    </div>`;
}

let _mesAgenda  = new Date().getMonth();
let _anioAgenda = new Date().getFullYear();

function init_agenda()           { pintarAgenda(); }
function accion_agenda()         { modalCita(); }          // reutiliza citas.js
function cambiarMesAgenda(delta) { _mesAgenda += delta; if (_mesAgenda > 11) { _mesAgenda = 0; _anioAgenda++; } if (_mesAgenda < 0) { _mesAgenda = 11; _anioAgenda--; } pintarAgenda(); }
function irHoyAgenda()           { _mesAgenda = new Date().getMonth(); _anioAgenda = new Date().getFullYear(); pintarAgenda(); }

function pintarAgenda() {
  const DIAS    = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const MESES   = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const hoyDate = new Date();
  const citas   = DB.listar('citas');
  const clientes= DB.listar('clientes');

  document.getElementById('titulo-mes').textContent = `${MESES[_mesAgenda]} ${_anioAgenda}`;
  document.getElementById('cal-headers').innerHTML  =
    DIAS.map(d => `<div class="cal-header">${d}</div>`).join('');

  const primerDia  = new Date(_anioAgenda, _mesAgenda, 1);
  const ultimoDia  = new Date(_anioAgenda, _mesAgenda + 1, 0).getDate();
  // lunes=0 … domingo=6
  let inicioOffset = (primerDia.getDay() + 6) % 7;

  let html = '';

  // Días del mes anterior (relleno)
  const diasMesAnterior = new Date(_anioAgenda, _mesAgenda, 0).getDate();
  for (let i = inicioOffset - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month"><div class="day-num">${diasMesAnterior - i}</div></div>`;
  }

  // Días del mes actual
  for (let d = 1; d <= ultimoDia; d++) {
    const fechaStr = `${_anioAgenda}-${String(_mesAgenda + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const esHoy    = hoyDate.getDate() === d && hoyDate.getMonth() === _mesAgenda && hoyDate.getFullYear() === _anioAgenda;
    const citasDia = citas.filter(c => c.fecha === fechaStr);
    const cumpleDia= clientes.filter(c => c.nacimiento?.slice(5) === fechaStr.slice(5));

    const eventos = [
      ...citasDia.slice(0, 2).map(c => {
        const color = c.estado === 'Completada' ? 'verde' : '';
        return `<div class="cal-event ${color}">${c.hora} ${c.cliente.split(' ')[0]}</div>`;
      }),
      ...cumpleDia.map(c => `<div class="cal-event dorado">🎂 ${c.nombre.split(' ')[0]}</div>`),
      citasDia.length > 2 ? `<div class="cal-event" style="background:var(--texto2)">+${citasDia.length - 2} más</div>` : '',
    ].join('');

    html += `
      <div class="cal-day ${esHoy ? 'today' : ''}"
           onclick="goTo('citas')" title="${citasDia.length} cita(s)">
        <div class="day-num" ${esHoy ? 'style="color:var(--rosa)"' : ''}>${d}</div>
        ${eventos}
      </div>`;
  }

  // Relleno final hasta completar la cuadrícula
  const totalCeldas = Math.ceil((inicioOffset + ultimoDia) / 7) * 7;
  const restantes   = totalCeldas - inicioOffset - ultimoDia;
  for (let d = 1; d <= restantes; d++) {
    html += `<div class="cal-day other-month"><div class="day-num">${d}</div></div>`;
  }

  document.getElementById('cal-dias').innerHTML = html;
}