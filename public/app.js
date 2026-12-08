// CRM Jurisconsulto — panel v1.1 (lectura + agregar clientes)
// Si hay claves de Supabase en /api/config, lee y escribe las tablas reales.
// Si no, usa los datos de ejemplo de sample-data.js.

const COSTO_GEMINI = 0.25; // USD estimado por consulta
const TEMAS = [
  'estado de sitio', 'objeciones', 'veto', 'interpelación', 'antejuicio',
  'amparo', 'libertad de expresión', 'electoral', 'técnica legislativa',
  'modelo', 'otro',
];

let db = { clientes: [], consultas: [], actuaciones: [], pagos: [], referidos: [] };
let modoMuestra = true;

const $ = (id) => document.getElementById(id);
const fmtFecha = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('es-GT', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
const fmtFechaHora = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('es-GT', { day: '2-digit', month: '2-digit' }) + ' ' +
    d.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' });
};
const fmtUSD = (n) => 'USD ' + Number(n || 0).toFixed(2);
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Créditos que cuesta una consulta según la regla decidida:
// análisis (texto o PDF) = 1; documento (.docx) = 2.
function creditosDe(c) { return c.entrega === 'docx' ? 2 : 1; }

function clientePorId(id) { return db.clientes.find((c) => c.id === id); }
function nombreCliente(id) {
  const c = clientePorId(id);
  return c ? (c.nombre || c.telefono) : '—';
}
function telefonoCliente(id) {
  const c = clientePorId(id);
  return c ? c.telefono : '—';
}
function esGratis(consulta) {
  if (consulta.origen === 'beta') return true;
  const c = clientePorId(consulta.cliente_id);
  return c && (c.plan === 'gratis' || c.plan === 'beta');
}

// ---------- Carga de datos ----------
async function cargarDatos() {
  try {
    const res = await fetch('/api/config');
    const cfg = await res.json();
    if (cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) {
      const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const tablas = ['clientes', 'consultas', 'actuaciones', 'pagos', 'referidos'];
      for (const t of tablas) {
        let resQ;
        try {
          resQ = await sb.from(t).select('*').order('fecha', { ascending: false }).limit(500);
        } catch (e2) {
          resQ = { data: null, error: { message: 'sin fecha' } };
        }
        const { data, error } = resQ;
        if (error) {
          // Algunas tablas no tienen columna fecha; reintentar sin orden.
          const r2 = await sb.from(t).select('*').limit(500);
          if (r2.error) throw new Error('Tabla ' + t + ': ' + r2.error.message);
          db[t] = r2.data || [];
        } else {
          db[t] = data || [];
        }
      }
      modoMuestra = false;
      return;
    }
  } catch (e) {
    mostrarError('No se pudo conectar a Supabase (' + e.message + '). Se muestran datos de ejemplo.');
  }
  db = window.SAMPLE_DATA;
  modoMuestra = true;
}

function mostrarError(msg) {
  const el = $('tablero-error');
  if (el) el.innerHTML = '<div class="error">' + esc(msg) + '</div>';
}

// ---------- Navegación ----------
document.querySelectorAll('nav button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    $('view-' + btn.dataset.view).classList.add('active');
  });
});

// ---------- Tablero ----------
function renderTablero() {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const hace7 = new Date(hoy); hace7.setDate(hace7.getDate() - 6);
  const en30 = new Date(); en30.setDate(en30.getDate() + 30);

  const deHoy = db.consultas.filter((c) => new Date(c.fecha) >= hoy);
  const deSemana = db.consultas.filter((c) => new Date(c.fecha) >= hace7);
  const gratis = db.consultas.filter(esGratis).length;
  const pagadas = db.consultas.length - gratis;
  const gasto = db.consultas.reduce((s, c) => s + Number(c.costo_usd || COSTO_GEMINI), 0);
  const ingresos = db.pagos.filter((p) => p.estado === 'pagado')
    .reduce((s, p) => s + Number(p.precio_usd || 0), 0);

  const kpi = [
    { label: 'Consultas de hoy', value: deHoy.length, detail: 'desde las 00:00' },
    { label: 'Consultas esta semana', value: deSemana.length, detail: 'últimos 7 días' },
    { label: 'Gratis / Pagadas', value: gratis + ' / ' + pagadas, detail: 'de ' + db.consultas.length + ' consultas en total' },
    { label: 'Ingresos (pagado)', value: fmtUSD(ingresos), detail: 'suma de pagos en estado pagado' },
    { label: 'Gasto estimado en Gemini', value: fmtUSD(gasto), detail: COSTO_GEMINI + ' USD por consulta · ' + db.consultas.length + ' consultas' },
    { label: 'Margen estimado', value: fmtUSD(ingresos - gasto), detail: 'ingresos menos gasto en Gemini', warn: (ingresos - gasto) < 0 },
    { label: 'Clientes activos', value: db.clientes.filter((c) => c.estado === 'activo').length, detail: db.clientes.length + ' clientes en total' },
  ];
  $('kpi-cards').innerHTML = kpi.map((k) =>
    '<div class="card' + (k.warn ? ' warn' : '') + '"><div class="label">' + k.label +
    '</div><div class="value">' + k.value + '</div><div class="detail">' + k.detail + '</div></div>'
  ).join('');

  // Temas más preguntados
  const porTema = {};
  db.consultas.forEach((c) => { porTema[c.tema || 'otro'] = (porTema[c.tema || 'otro'] || 0) + 1; });
  const top = Object.entries(porTema).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = top.length ? top[0][1] : 1;
  $('temas-top').innerHTML = top.length
    ? top.map(([t, n]) =>
        '<div class="bar-row"><span class="name">' + esc(t) + '</span>' +
        '<span class="bar" style="width:' + Math.round((n / max) * 220) + 'px"></span>' +
        '<span class="count">' + n + '</span></div>').join('')
    : '<p class="empty">Aún no hay consultas registradas.</p>';

  // Clientes por acabarse sus consultas (3 o menos restantes, con plan de pago o gratis)
  const acabandose = db.clientes
    .filter((c) => c.estado === 'activo' && Number(c.consultas_restantes) <= 3)
    .sort((a, b) => a.consultas_restantes - b.consultas_restantes);
  $('por-acabarse').innerHTML = acabandose.length
    ? '<table><thead><tr><th>Cliente</th><th>Plan</th><th>Restantes</th><th>Usadas</th></tr></thead><tbody>' +
      acabandose.map((c) =>
        '<tr><td>' + esc(c.nombre || c.telefono) + ' (' + esc(c.telefono) + ')</td>' +
        '<td><span class="badge ' + c.plan + '">' + esc(c.plan) + '</span></td>' +
        '<td><strong>' + c.consultas_restantes + '</strong></td><td>' + c.consultas_usadas + '</td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty">Ningún cliente está por acabarse sus consultas.</p>';

  // Planes por vencer (próximos 30 días)
  const porVencer = db.pagos
    .filter((p) => p.estado === 'pagado' && p.vencimiento && new Date(p.vencimiento) <= en30 && new Date(p.vencimiento) >= hoy)
    .sort((a, b) => new Date(a.vencimiento) - new Date(b.vencimiento));
  $('por-vencer').innerHTML = porVencer.length
    ? '<table><thead><tr><th>Cliente</th><th>Plan</th><th>Vence</th></tr></thead><tbody>' +
      porVencer.map((p) =>
        '<tr><td>' + esc(nombreCliente(p.cliente_id)) + '</td><td>' + esc(p.plan) + '</td><td>' + fmtFecha(p.vencimiento) + '</td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty">Ningún plan vence en los próximos 30 días.</p>';
}

// ---------- Clientes ----------
function renderClientes() {
  const q = ($('buscar-cliente').value || '').toLowerCase();
  const plan = $('filtro-plan').value;
  const lista = db.clientes.filter((c) => {
    if (plan && c.plan !== plan) return false;
    if (q && !(c.telefono.toLowerCase().includes(q) || (c.nombre || '').toLowerCase().includes(q))) return false;
    return true;
  });
  $('tabla-clientes').innerHTML = lista.length
    ? lista.map((c) =>
        '<tr><td>' + esc(c.telefono) + '</td><td>' + esc(c.nombre || '—') + '</td>' +
        '<td><span class="badge ' + c.plan + '">' + esc(c.plan) + '</span></td>' +
        '<td>' + c.consultas_usadas + '</td><td><strong>' + c.consultas_restantes + '</strong></td>' +
        '<td>' + (c.estado === 'activo'
          ? '<span class="badge ok">activo</span>'
          : '<span class="badge muted">inactivo</span>') + '</td>' +
        '<td><button class="link" data-cliente="' + c.id + '">Ver ficha</button></td></tr>').join('')
    : '<tr><td colspan="7" class="empty">No hay clientes que coincidan con la búsqueda.</td></tr>';
  document.querySelectorAll('[data-cliente]').forEach((b) =>
    b.addEventListener('click', () => renderFicha(b.dataset.cliente)));
}

function renderFicha(clienteId) {
  const c = clientePorId(clienteId);
  if (!c) return;
  const consultas = db.consultas.filter((x) => x.cliente_id === c.id)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const pagos = db.pagos.filter((x) => x.cliente_id === c.id);
  const acts = db.actuaciones.filter((x) => x.cliente_id === c.id)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const refsHechas = db.referidos.filter((r) => r.referente_telefono === c.telefono);
  const refsRecibidas = db.referidos.filter((r) => r.referido_telefono === c.telefono);

  $('ficha-cliente').innerHTML =
    '<div class="panel detail-box"><h3>Ficha: ' + esc(c.nombre || c.telefono) + '</h3>' +
    '<dl>' +
    '<dt>Teléfono</dt><dd>' + esc(c.telefono) + '</dd>' +
    '<dt>Plan</dt><dd><span class="badge ' + c.plan + '">' + esc(c.plan) + '</span></dd>' +
    '<dt>Consultas usadas</dt><dd>' + c.consultas_usadas + '</dd>' +
    '<dt>Consultas restantes</dt><dd><strong>' + c.consultas_restantes + '</strong></dd>' +
    '<dt>Referido por</dt><dd>' + esc(c.referido_por || '—') + '</dd>' +
    '<dt>Primer contacto</dt><dd>' + fmtFecha(c.primer_contacto) + '</dd>' +
    '<dt>Estado</dt><dd>' + esc(c.estado) + '</dd>' +
    '<dt>Referidos que trajo</dt><dd>' + (refsHechas.length
      ? refsHechas.map((r) => esc(r.referido_telefono) + (r.credito_otorgado ? ' (+2 acreditadas)' : ' (pendiente de compra)')).join('<br>')
      : 'Ninguno') + '</dd>' +
    '<dt>Lo refirió</dt><dd>' + (refsRecibidas.length
      ? refsRecibidas.map((r) => esc(r.referente_telefono)).join(', ') : '—') + '</dd>' +
    '</dl>' +
    '<h3>Historial de consultas (' + consultas.length + ')</h3>' +
    (consultas.length
      ? '<table><thead><tr><th>Fecha</th><th>Pregunta</th><th>Tema</th><th>Entrega</th><th>Créditos</th></tr></thead><tbody>' +
        consultas.map((x) =>
          '<tr><td>' + fmtFechaHora(x.fecha) + '</td><td>' + esc(x.pregunta_resumen || '—') + '</td><td>' + esc(x.tema || '—') + '</td><td>' + esc(x.entrega || '—') + '</td><td>' + creditosDe(x) + '</td></tr>').join('') +
        '</tbody></table>'
      : '<p class="empty">Sin consultas registradas.</p>') +
    '<h3>Pagos (' + pagos.length + ')</h3>' +
    (pagos.length
      ? '<table><thead><tr><th>Fecha</th><th>Plan</th><th>Precio</th><th>Medio</th><th>Estado</th></tr></thead><tbody>' +
        pagos.map((p) =>
          '<tr><td>' + fmtFecha(p.fecha_compra) + '</td><td>' + esc(p.plan) + '</td><td>' + fmtUSD(p.precio_usd) + '</td><td>' + esc(p.medio_pago || '—') + '</td><td>' + esc(p.estado) + '</td></tr>').join('') +
        '</tbody></table>'
      : '<p class="empty">Sin pagos registrados.</p>') +
    '<h3>Actuaciones (' + acts.length + ')</h3>' +
    (acts.length
      ? '<table><thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th></tr></thead><tbody>' +
        acts.map((a) =>
          '<tr><td>' + fmtFechaHora(a.fecha) + '</td><td>' + esc(a.tipo) + '</td><td>' + esc(a.detalle || '—') + '</td></tr>').join('') +
        '</tbody></table>'
      : '<p class="empty">Sin actuaciones registradas.</p>') +
    '</div>';
  $('ficha-cliente').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- Agregar cliente ----------
// La escritura pasa por el servidor (/api/clientes), porque la clave anon
// del navegador solo puede leer (RLS). El servidor valida y guarda.
async function agregarCliente() {
  const msg = $('msg-cliente');
  const telefono = ($('nuevo-telefono').value || '').trim();
  const nombre = ($('nuevo-nombre').value || '').trim();
  const plan = $('nuevo-plan').value;
  const referidoPor = ($('nuevo-referido').value || '').trim();
  msg.className = '';
  msg.textContent = '';
  if (!telefono) {
    msg.className = 'msg-error';
    msg.textContent = 'Escribe el teléfono del cliente.';
    return;
  }
  const btn = $('btn-guardar-cliente');
  btn.disabled = true;
  try {
    const res = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telefono, nombre, plan, referido_por: referidoPor }),
    });
    const data = await res.json();
    if (!res.ok) {
      msg.className = 'msg-error';
      msg.textContent = data.error || 'No se pudo guardar el cliente.';
      btn.disabled = false;
      return;
    }
    msg.className = 'msg-ok';
    msg.textContent = 'Cliente guardado: ' + (data.nombre || data.telefono) +
      ' (' + data.plan + ', ' + data.consultas_restantes + ' consultas).';
    $('nuevo-telefono').value = '';
    $('nuevo-nombre').value = '';
    $('nuevo-referido').value = '';
    await cargarDatos();
    renderTablero();
    renderClientes();
    renderConsultas();
    renderPagos();
  } catch (e) {
    msg.className = 'msg-error';
    msg.textContent = 'No se pudo conectar con el servidor. Inténtalo de nuevo.';
  }
  btn.disabled = false;
}

// ---------- Consultas ----------
function renderConsultas() {
  const tema = $('filtro-tema').value;
  const entrega = $('filtro-entrega').value;
  const origen = $('filtro-origen').value;
  const desde = $('filtro-desde').value;
  const hasta = $('filtro-hasta').value;
  const q = ($('buscar-consulta').value || '').toLowerCase();
  const lista = db.consultas
    .filter((c) => {
      if (tema && c.tema !== tema) return false;
      if (entrega && c.entrega !== entrega) return false;
      if (origen && c.origen !== origen) return false;
      if (desde && new Date(c.fecha) < new Date(desde)) return false;
      if (hasta && new Date(c.fecha) > new Date(hasta + 'T23:59:59')) return false;
      if (q && !((c.pregunta_resumen || '').toLowerCase().includes(q) ||
        telefonoCliente(c.cliente_id).toLowerCase().includes(q) ||
        (nombreCliente(c.cliente_id) || '').toLowerCase().includes(q))) return false;
      return true;
    })
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  $('tabla-consultas').innerHTML = lista.length
    ? lista.map((c) =>
        '<tr><td>' + fmtFechaHora(c.fecha) + '</td>' +
        '<td>' + esc(nombreCliente(c.cliente_id)) + '<br><small>' + esc(telefonoCliente(c.cliente_id)) + '</small></td>' +
        '<td>' + esc(c.pregunta_resumen || '—') + '</td>' +
        '<td>' + esc(c.tema || '—') + '</td>' +
        '<td>' + esc(c.entrega || '—') + '</td>' +
        '<td>' + creditosDe(c) + '</td>' +
        '<td><span class="badge ' + (c.origen === 'beta' ? 'beta' : 'muted') + '">' + esc(c.origen) + '</span></td>' +
        '<td>' + (c.estado === 'contestada'
          ? '<span class="badge ok">contestada</span>'
          : '<span class="badge alert">pendiente</span>') + '</td></tr>').join('')
    : '<tr><td colspan="8" class="empty">No hay consultas que coincidan con los filtros.</td></tr>';
}

// ---------- Pagos ----------
function renderPagos() {
  const pagados = db.pagos.filter((p) => p.estado === 'pagado');
  const pendientes = db.pagos.filter((p) => p.estado === 'pendiente');
  const totalPagado = pagados.reduce((s, p) => s + Number(p.precio_usd || 0), 0);
  const totalPendiente = pendientes.reduce((s, p) => s + Number(p.precio_usd || 0), 0);
  $('pagos-cards').innerHTML = [
    { label: 'Ingresos cobrados', value: fmtUSD(totalPagado), detail: pagados.length + ' pagos en estado pagado' },
    { label: 'Pendientes de cobro', value: fmtUSD(totalPendiente), detail: pendientes.length + ' pagos pendientes' },
    { label: 'Packs vendidos', value: db.pagos.filter((p) => /pack/i.test(p.plan || '')).length, detail: 'planes tipo pack registrados' },
    { label: 'Planes vendidos', value: db.pagos.length, detail: 'pack + mensual + anual' },
  ].map((k) =>
    '<div class="card"><div class="label">' + k.label + '</div><div class="value">' + k.value + '</div><div class="detail">' + k.detail + '</div></div>'
  ).join('');

  const porPlan = {};
  db.pagos.forEach((p) => {
    const key = (p.plan || 'sin plan').toLowerCase();
    porPlan[key] = porPlan[key] || { n: 0, total: 0, pagado: 0 };
    porPlan[key].n += 1;
    porPlan[key].total += Number(p.precio_usd || 0);
    if (p.estado === 'pagado') porPlan[key].pagado += Number(p.precio_usd || 0);
  });
  $('totales-plan').innerHTML = Object.keys(porPlan).length
    ? '<table><thead><tr><th>Plan</th><th>Vendidos</th><th>Total</th><th>Cobrado</th></tr></thead><tbody>' +
      Object.entries(porPlan).map(([plan, v]) =>
        '<tr><td>' + esc(plan) + '</td><td>' + v.n + '</td><td>' + fmtUSD(v.total) + '</td><td>' + fmtUSD(v.pagado) + '</td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty">Aún no hay pagos registrados.</p>';

  const lista = [...db.pagos].sort((a, b) => new Date(b.fecha_compra || 0) - new Date(a.fecha_compra || 0));
  $('tabla-pagos').innerHTML = lista.length
    ? lista.map((p) =>
        '<tr><td>' + fmtFecha(p.fecha_compra) + '</td>' +
        '<td>' + esc(nombreCliente(p.cliente_id)) + '<br><small>' + esc(telefonoCliente(p.cliente_id)) + '</small></td>' +
        '<td>' + esc(p.plan) + '</td><td>' + fmtUSD(p.precio_usd) + '</td>' +
        '<td>' + (p.consultas_incluidas == null ? '—' : p.consultas_incluidas) + '</td>' +
        '<td>' + esc(p.medio_pago || '—') + '</td>' +
        '<td>' + (p.estado === 'pagado'
          ? '<span class="badge ok">pagado</span>'
          : '<span class="badge alert">pendiente</span>') + '</td></tr>').join('')
    : '<tr><td colspan="7" class="empty">No hay pagos registrados.</td></tr>';
}

// ---------- Inicio ----------
async function init() {
  // Poblar filtro de temas
  $('filtro-tema').innerHTML = '<option value="">Todos los temas</option>' +
    TEMAS.map((t) => '<option value="' + t + '">' + t + '</option>').join('');

  await cargarDatos();

  if (modoMuestra) {
    const b = $('banner');
    b.style.display = 'block';
    b.textContent = 'Modo de muestra: no hay claves de Supabase configuradas. Los datos que ves son de ejemplo. Configura SUPABASE_URL y SUPABASE_ANON_KEY para ver los datos reales.';
  }

  renderTablero();
  renderClientes();
  renderConsultas();
  renderPagos();

  ['buscar-cliente', 'filtro-plan'].forEach((id) =>
    $(id).addEventListener('input', renderClientes));

  // Formulario de nuevo cliente
  $('btn-agregar-cliente').addEventListener('click', () => {
    const f = $('form-cliente');
    f.style.display = f.style.display === 'none' ? 'block' : 'none';
    if (f.style.display === 'block') $('nuevo-telefono').focus();
  });
  $('btn-cancelar-cliente').addEventListener('click', () => {
    $('form-cliente').style.display = 'none';
    $('msg-cliente').textContent = '';
  });
  $('btn-guardar-cliente').addEventListener('click', agregarCliente);
  ['filtro-tema', 'filtro-entrega', 'filtro-origen', 'filtro-desde', 'filtro-hasta', 'buscar-consulta'].forEach((id) =>
    $(id).addEventListener('input', renderConsultas));
}

init();
