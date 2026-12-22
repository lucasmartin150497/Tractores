{
// ---------- utilidades ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fechaLocal = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hoy = () => fechaLocal(new Date());
const parseF = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fmtDia = s => {
  if (s === hoy()) return 'Hoy';
  const ay = new Date(); ay.setDate(ay.getDate() - 1);
  if (s === fechaLocal(ay)) return 'Ayer';
  return parseF(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
};
const num = n => (Math.round(n * 10) / 10).toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 1 });
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const CENTROS = ['La Suerte', 'La Matilde', 'Las Coloraditas'];
// Centros: los tres fijos más los que Lucas agrega al cargar un tractor (por ejemplo «Maquinaria»).
const centroDe = t => (typeof t.centro === 'string' && t.centro.trim()) ? t.centro.trim() : 'Sin centro';
const listaCentros = () => [...CENTROS, ...[...new Set(tractores.map(centroDe))].filter(c => !CENTROS.includes(c) && c !== 'Sin centro').sort((a, b) => a.localeCompare(b))];
let centroSel = leer('ht-centro', 'Todos');
const ordenCentro = c => { const i = listaCentros().indexOf(c); return i < 0 ? 99 : i; };
const visibles = () => tractores.filter(t => centroSel === 'Todos' || centroDe(t) === centroSel)
  .sort((a, b) => ordenCentro(centroDe(a)) - ordenCentro(centroDe(b)) || a.nombre.localeCompare(b.nombre));
// Tractores para importar de una vez (los carga Lucas tocando «Importar»; no se duplican).
const IMPORTAR = [
  { id: 'imp-lc-pala', nombre: 'John Deere LC pala', modelo: 'John Deere', centro: 'Las Coloraditas', horoInicial: 4899, intervalo: 350, ultimoService: 4486 },
  { id: 'imp-lc-mixer', nombre: 'John Deere LC mixer', modelo: 'John Deere', centro: 'Las Coloraditas', horoInicial: 6876, intervalo: 350, ultimoService: 6544 },
  // La Suerte (datos pasados por Lucas desde la app anterior)
  { id: 'imp-ls-jd5403', nombre: 'Jhon deere 5403', modelo: 'John Deere 5403', centro: 'La Suerte', area: 'Guachera', horoInicial: 10804, intervalo: 300, ultimoService: 10366 },
  { id: 'imp-ls-pala-boctat', nombre: 'Pala boctat', modelo: 'Pala', centro: 'La Suerte', area: 'Guachera', horoInicial: 304, intervalo: 350, ultimoService: 173 },
  { id: 'imp-ls-jd6110', nombre: 'john deere 6110', modelo: 'John Deere 6110', centro: 'La Suerte', area: 'Preparto', horoInicial: 11212, intervalo: 300, ultimoService: 10912 },
  { id: 'imp-ls-jd6125-mixer', nombre: 'John deere 6125 mixer T1', modelo: 'John Deere 6125', centro: 'La Suerte', area: 'Preparto', horoInicial: 11162, intervalo: 350, ultimoService: 10880 },
  { id: 'imp-ls-case-ls130', nombre: 'casse LS 130', modelo: 'Case', centro: 'La Suerte', area: 'Tambo 2y3', horoInicial: 15868, intervalo: 300, ultimoService: 15598 },
  { id: 'imp-ls-jd6105e-t3', nombre: 'john deere 6105E galpon T3', modelo: 'John Deere 6105E', centro: 'La Suerte', area: 'Tambo 2y3', horoInicial: 1368, intervalo: 350, ultimoService: 1284 },
  { id: 'imp-ls-pala-t2y3', nombre: 'Pala t2y3', modelo: 'Pala', centro: 'La Suerte', area: 'Tambo 2y3', horoInicial: 2290, intervalo: 350, ultimoService: 1790 },
  { id: 'imp-ls-jd6105-casco', nombre: 'John deere 6105 Casco', modelo: 'John Deere 6105', centro: 'La Suerte', area: 'Casco', horoInicial: 679, intervalo: 300, ultimoService: 440 },
  // La Matilde
  { id: 'imp-lm-case-lm130', nombre: 'casse LM 130', modelo: 'Case', centro: 'La Matilde', horoInicial: 11859, intervalo: 300, ultimoService: 11500 },
  { id: 'imp-lm-jd6125', nombre: 'Jhon dheere 6125', modelo: 'John Deere 6125', centro: 'La Matilde', horoInicial: 12030, intervalo: 300, ultimoService: 11699 },
  // Cuentahoras roto: arranca en 0 el día que se importa y la app estima las horas por día.
  { id: 'imp-lm-pala-michigan', nombre: 'PALA MICHIGAN LM', modelo: 'Michigan · cuentahoras roto', centro: 'La Matilde', horoInicial: 0, intervalo: 300, ultimoService: 0 }
];
const lugarDe = t => centroDe(t) + (t.area ? ' · ' + t.area : '');
const PROM_DEFECTO = 6; // horas por día cuando no hay datos del tractor
const diasEntre = (a, b) => Math.round((parseF(b) - parseF(a)) / 864e5);
const fmtCorta = s => parseF(s).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
// Lee números escritos a la argentina: «11.200», «11200», «11200,5» o «11200.5».
const numero = v => {
  let s = String(v ?? '').trim().replace(/\s/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s);
};
const TAREAS = ['Siembra', 'Pulverización', 'Fertilización', 'Cosecha', 'Rastra / labranza', 'Rolo', 'Desmalezado', 'Transporte / acoplado', 'Mixer / hacienda', 'Mantenimiento', 'Otra'];

let tractores = [], registros = [], lecturas = [], paradas = [], vista = leer('ht-vista', 'horo'), filtro = null, store = null, puedeEditar = true;
// Quién está usando la app: 'ver' (sin cuenta), 'horas' (cuenta con correo: ve y actualiza horómetros) o 'admin' (Lucas, con Google).
let rol = 'admin', puedeHoras = true;
// Cualquiera puede actualizar horómetros y cargar services; sin cuenta, pone su nombre (lo ve solo Lucas).
function ponerRol(r) { rol = r; puedeEditar = r === 'admin'; puedeHoras = true; }
const sinCuenta = () => rol === 'ver';
// Pide el nombre a quien carga sin cuenta (queda recordado en su celular).
function prepararQuien(sel) {
  const box = $(sel).closest('.quien'); box.hidden = !sinCuenta();
  $(sel).required = sinCuenta(); if (sinCuenta()) $(sel).value = leer('ht-quien', '') || '';
}
function tomarQuien(sel, err) {
  if (!sinCuenta()) return true;
  const n = $(sel).value.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (n.length < 2) { $(err).textContent = 'Poné tu nombre.'; return false; }
  guardar('ht-quien', n); return true;
}
// Anota quién hizo un cambio y cuándo. Solo Lucas puede leer este registro.
function registrarCambio(accion, tractorId, detalle, ref) {
  const u = store?.usuario?.();
  const c = { id: nuevoId(), ts: Date.now(), accion, tractorId: tractorId || '', detalle: String(detalle || '').slice(0, 200), ref: ref || '' };
  if (u && !u.isAnonymous) { c.uid = u.uid; c.nombre = String(u.displayName || u.email || '').slice(0, 60); c.email = String(u.email || '').slice(0, 100); }
  else c.nombre = store?.modo === 'nube' ? String(leer('ht-quien', '') || 'Sin nombre').slice(0, 60) + ' (sin cuenta)' : 'Lucas';
  store.poner('cambios', c);
}

// ---------- datos de ejemplo (solo modo prueba) ----------
function ejemplo() {
  const t = [
    { id: 'ej1', nombre: 'Tractor grande', modelo: 'John Deere 6145J', horoInicial: 4790, intervalo: 250, ultimoService: 4600, ejemplo: true },
    { id: 'ej2', nombre: 'Massey rojo', modelo: 'Massey Ferguson 7415', horoInicial: 3170, intervalo: 250, ultimoService: 2980, ejemplo: true },
    { id: 'ej3', nombre: 'Tractor chico', modelo: 'New Holland TD5.90', horoInicial: 1235, intervalo: 300, ultimoService: 1200, ejemplo: true }
  ];
  const plan = [
    ['ej1', 0, 6.5, 'Carlos', 'Siembra', 'Lote 4'], ['ej2', 0, 4, 'Mariano', 'Pulverización', 'Lote 7'],
    ['ej1', 1, 8, 'Carlos', 'Siembra', 'Lote 4'], ['ej3', 1, 3, 'Julián', 'Mixer / hacienda', 'Feedlot'],
    ['ej2', 2, 7.5, 'Mariano', 'Pulverización', 'Lote 2'], ['ej1', 3, 9, 'Carlos', 'Siembra', 'Lote 3'],
    ['ej3', 3, 2.5, 'Julián', 'Mixer / hacienda', 'Feedlot'], ['ej2', 5, 6, 'Diego', 'Fertilización', 'Lote 9'],
    ['ej1', 6, 7, 'Diego', 'Rastra / labranza', 'Lote 1']
  ];
  const horo = { ej1: 4790, ej2: 3170, ej3: 1235 };
  const r = [];
  for (const [tid, dias, h, op, tarea, lote] of plan.slice().reverse()) {
    const d = new Date(); d.setDate(d.getDate() - dias);
    r.push({ id: nuevoId(), tipo: 'uso', tractorId: tid, fecha: fechaLocal(d), inicio: horo[tid], fin: horo[tid] + h, operador: op, tarea, lote, nota: '', ts: Date.now() - dias * 864e5, ejemplo: true });
    horo[tid] += h;
  }
  return { tractores: t, registros: r };
}

// ---------- almacenamiento: modo prueba (en este celular) ----------
function storeLocal() {
  const K = 'horas-tractores-v1';
  const data = leer(K, null) || ejemplo();
  data.lecturas ||= [];
  data.paradas ||= [];
  data.services ||= [];
  data.cambios ||= [];
  let aviso = () => {};
  const save = () => { guardar(K, data); aviso({ ...data, privOk: true }); };
  return {
    modo: 'local',
    privado() {},
    escuchar(f) { aviso = f; f({ ...data, privOk: true }); },
    async leer(col, id) { return (data[col] || []).find(x => x.id === id) || null; },
    async poner(col, obj) {
      data[col] = data[col] || [];
      const i = data[col].findIndex(x => x.id === obj.id);
      if (i >= 0) data[col][i] = obj; else data[col].push(obj);
      save();
    },
    async borrar(col, id) { data[col] = (data[col] || []).filter(x => x.id !== id); save(); },
    ponerSeguro(col, obj) { return this.poner(col, obj); },
    async todo(col) { return JSON.parse(JSON.stringify(data[col] || [])); },
    async borrarEjemplos() {
      data.tractores = data.tractores.filter(x => !x.ejemplo);
      data.registros = data.registros.filter(x => !x.ejemplo);
      data.lecturas = data.lecturas.filter(x => !x.ejemplo);
      data.paradas = data.paradas.filter(x => !x.ejemplo);
      save();
    }
  };
}

// ---------- almacenamiento: Firebase (compartido) ----------
const cargarScript = src => new Promise((ok, mal) => {
  const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
});
async function storeFirebase(cfg) {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  await cargarScript(base + 'firebase-app-compat.js');
  await Promise.all([cargarScript(base + 'firebase-auth-compat.js'), cargarScript(base + 'firebase-firestore-compat.js')]);
  firebase.initializeApp(cfg);
  const fs = firebase.firestore();
  // Guarda una copia en el celular: se puede cargar sin señal y se sube cuando vuelve.
  try { await fs.enablePersistence({ synchronizeTabs: true }); } catch {}
  const auth = firebase.auth();
  try { await auth.getRedirectResult(); } catch (e) { toast('No se pudo entrar: ' + e.message); }
  // Cualquiera con el link puede ver. Para cargar y editar hay que entrar con la cuenta de Google autorizada.
  auth.onAuthStateChanged(u => {
    const google = !!u && !u.isAnonymous && u.providerData.some(p => p.providerId === 'google.com');
    ponerRol(!u || u.isAnonymous ? 'ver' : google ? 'admin' : 'horas');
    actualizarModo();
  });
  const estado = { tractores: [], registros: [], lecturas: [], paradas: [], services: [], cambios: [] };
  let aviso = null, privado = null, quiere = false;
  return {
    modo: 'nube',
    // Los services y sus fotos son privados: solo se leen con la cuenta de Lucas abierta.
    privado(on) {
      quiere = on;
      if (on && !privado && aviso) {
        const a = fs.collection('services').onSnapshot(s => { estado.services = s.docs.map(d => ({ ...d.data(), id: d.id })); estado.privOk = true; aviso(estado); },
          () => { estado.services = []; estado.privOk = false; aviso(estado); });
        // Registro de cambios (quién y cuándo): lo lee solo Lucas.
        const b = fs.collection('cambios').onSnapshot(s => { estado.cambios = s.docs.map(d => ({ ...d.data(), id: d.id })); aviso(estado); },
          () => { estado.cambios = []; aviso(estado); });
        privado = () => { a(); b(); };
      } else if (!on && privado) { privado(); privado = null; estado.services = []; estado.cambios = []; estado.privOk = false; aviso && aviso(estado); }
    },
    async entrar() {
      const prov = new firebase.auth.GoogleAuthProvider();
      try { await auth.signInWithPopup(prov); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) await auth.signInWithRedirect(prov);
        else if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) toast('No se pudo entrar: ' + e.message);
      }
    },
    salir() { return auth.signOut(); },
    entrarCorreo(mail, clave) { return auth.signInWithEmailAndPassword(mail, clave); },
    async crearCuenta(nombre, mail, clave) { const c = await auth.createUserWithEmailAndPassword(mail, clave); await c.user.updateProfile({ displayName: nombre }); },
    recuperar(mail) { return auth.sendPasswordResetEmail(mail); },
    usuario() { return auth.currentUser; },
    escuchar(f) {
      aviso = f;
      if (quiere) this.privado(true);
      for (const col of ['tractores', 'registros', 'lecturas', 'paradas']) {
        fs.collection(col).onSnapshot(s => {
          estado[col] = s.docs.map(d => ({ ...d.data(), id: d.id }));
          f(estado);
        }, e => mostrarAviso('No se pudo leer la base de datos: ' + e.message));
      }
    },
    // Sin "await" para no trabar la app cuando no hay señal: Firebase la sube después.
    poner(col, obj) { const { id, ...resto } = obj; fs.collection(col).doc(id).set(resto).catch(e => toast(e.code === 'permission-denied' ? 'Esta cuenta no tiene permiso para cargar datos.' : 'No se guardó: ' + e.message)); return Promise.resolve(); },
    // Espera la confirmación del servidor (para mudar datos sin perder nada).
    ponerSeguro(col, obj) { const { id, ...resto } = obj; return fs.collection(col).doc(id).set(resto); },
    async todo(col) { const q = await fs.collection(col).get(); return q.docs.map(d => ({ ...d.data(), id: d.id })); },
    borrar(col, id) { fs.collection(col).doc(id).delete().catch(e => toast(e.code === 'permission-denied' ? 'Esta cuenta no tiene permiso para borrar.' : 'No se borró: ' + e.message)); return Promise.resolve(); },
    async borrarEjemplos() {},
    async leer(col, id) { const d = await fs.collection(col).doc(id).get(); return d.exists ? { ...d.data(), id: d.id } : null; }
  };
}

// ---------- quién puede editar ----------
function actualizarModo() {
  if (pendienteService && puedeEditar) { pendienteService = false; setTimeout(() => abrirService(), 300); }
  const nube = store?.modo === 'nube';
  document.body.classList.toggle('solo-ver', !puedeEditar);
  document.body.classList.toggle('operador', !puedeEditar);
  store?.privado?.(puedeEditar);
  const b = $('#btn-entrar');
  b.hidden = !nube;
  b.textContent = rol !== 'ver' ? 'Salir' : 'Entrar';
  if (store) dibujar();
}

// ---------- cálculos ----------
// El último service es el más reciente por fecha (no el número más alto): así un dato mal cargado
// se corrige con el service nuevo. El dato de la ficha cuenta desde el día que se cargó o editó.
function ultimoServ(t, rs) {
  let m = { v: +t.ultimoService || 0, f: t.ultimoServiceFecha || (t.creado ? fechaLocal(new Date(t.creado)) : ''), ts: t.ultimoServiceTs || t.creado || 0 };
  for (const r of rs) {
    if (r.tipo !== 'service' || isNaN(+r.fin)) continue;
    const f = String(r.fecha || ''), ts = r.ts || 0;
    if (f > m.f || (f === m.f && ts >= m.ts)) m = { v: +r.fin, f, ts };
  }
  return m.v;
}
function calc(t) {
  const rs = registros.filter(r => r.tractorId === t.id);
  const actual = Math.max(+t.horoInicial || 0, ...rs.map(r => +r.fin || 0));
  const ultS = ultimoServ(t, rs);
  const int = Math.max(1, +t.intervalo || 250);
  const usadas = actual - ultS;
  const faltan = int - usadas;
  const desde = new Date(); desde.setDate(desde.getDate() - 29);
  const lim = fechaLocal(desde);
  const h30 = rs.filter(r => r.tipo !== 'service' && r.fecha >= lim).reduce((a, r) => a + (r.fin - r.inicio), 0);
  const estado = faltan < 0 ? 'vencido' : faltan <= int * 0.15 ? 'pronto' : 'ok';
  return { actual, ultS, int, usadas, faltan, h30, estado, pct: Math.min(100, Math.max(0, usadas / int * 100)) };
}
const nombreT = id => tractores.find(t => t.id === id)?.nombre || (String(id).startsWith('sin:') ? String(id).slice(4) : 'Tractor borrado');

// ---------- horómetros: lecturas, promedio y estimación ----------
// Todos los datos conocidos del horómetro de un tractor, ordenados por fecha.
function puntos(t) {
  const ps = [];
  const otros = lecturas.some(l => l.tractorId === t.id) || registros.some(r => r.tractorId === t.id);
  // El horómetro con el que se dio de alta cuenta como primera lectura (si no sabemos la fecha y hay otros datos, se omite).
  if (t.creado || !otros) ps.push({ fecha: fechaLocal(new Date(t.creado || Date.now())), horas: +t.horoInicial || 0, origen: 'alta' });
  for (const l of lecturas.filter(l => l.tractorId === t.id)) ps.push({ fecha: l.fecha, horas: +l.horas, origen: l.deService ? 'service' : 'lectura', id: l.id, ts: l.ts });
  for (const r of registros.filter(r => r.tractorId === t.id)) ps.push({ fecha: r.fecha, horas: +r.fin, origen: r.tipo });
  return ps.filter(p => p.fecha && !isNaN(p.horas)).sort((a, b) => (a.fecha > b.fecha ? 1 : a.fecha < b.fecha ? -1 : a.horas - b.horas));
}
// ---------- paradas (STOP) ----------
const MOTIVOS = ['Rotura', 'En taller / service', 'Falta de repuesto', 'Sin operador', 'Sin trabajo', 'Clima / lluvia', 'Otro'];
const paradaActiva = t => paradas.find(x => x.tractorId === t.id && !x.hasta);
const sumarDia = (s, n) => { const d = parseF(s); d.setDate(d.getDate() + n); return fechaLocal(d); };
// Días entre a (excluido) y b (incluido) en los que el tractor NO estuvo parado.
function diasActivos(t, a, b) {
  const ps = paradas.filter(x => x.tractorId === t.id);
  let n = 0;
  for (let d = sumarDia(a, 1); d <= b; d = sumarDia(d, 1)) {
    if (!ps.some(x => x.desde <= d && (!x.hasta || d < x.hasta))) n++;
  }
  return n;
}

function estimar(t) {
  const ps = puntos(t);
  // Un dato por día. Una lectura real del horómetro manda sobre el resto de ese día (aunque sea menor);
  // entre varias lecturas del mismo día, la última que se cargó. Sin lecturas, el valor más alto.
  const pesa = x => (x.origen === 'lectura' ? 1 : 0);
  const porDia = [];
  for (const p of ps) {
    const u = porDia[porDia.length - 1];
    if (!u || u.fecha !== p.fecha) { porDia.push(p); continue; }
    const gana = pesa(p) !== pesa(u) ? pesa(p) > pesa(u) : p.origen === 'lectura' ? (p.ts || 0) >= (u.ts || 0) : p.horas > u.horas;
    if (gana) porDia[porDia.length - 1] = p;
  }
  const ult = porDia[porDia.length - 1];
  const ant = porDia.length > 1 ? porDia[porDia.length - 2] : null;
  let prom = PROM_DEFECTO, conDatos = false;
  if (ant) {
    const d = diasActivos(t, ant.fecha, ult.fecha);
    if (d > 0 && ult.horas >= ant.horas) { prom = (ult.horas - ant.horas) / d; conDatos = true; }
  }
  const dias = ult.fecha < hoy() ? diasActivos(t, ult.fecha, hoy()) : 0;
  const diasCal = Math.max(0, diasEntre(ult.fecha, hoy()));
  const parada = paradaActiva(t);
  const estimado = ult.horas + prom * dias;
  const c = calc(t);
  const faltan = c.int - (estimado - c.ultS);
  const diasService = prom > 0 && !parada ? Math.ceil(faltan / prom) : null;
  const fService = diasService != null ? (() => { const f = new Date(); f.setDate(f.getDate() + Math.max(0, diasService)); return fechaLocal(f); })() : null;
  const estado = faltan < 0 ? 'vencido' : faltan <= c.int * 0.15 ? 'pronto' : 'ok';
  // promedio de cada tramo, para el historial
  const tramos = porDia.map((p, i) => {
    const a = porDia[i - 1]; const d = a ? diasActivos(t, a.fecha, p.fecha) : 0;
    return { ...p, promTramo: a && d > 0 ? (p.horas - a.horas) / d : null };
  });
  return { ult, prom, conDatos, dias, diasCal, parada, estimado, faltan, diasService, fService, estado, int: c.int, ultS: c.ultS, pct: Math.min(100, Math.max(0, (estimado - c.ultS) / c.int * 100)), tramos };
}

function importBanner() {
  const faltan = IMPORTAR.filter(i => !tractores.some(t => t.id === i.id || t.nombre.toLowerCase() === i.nombre.toLowerCase()));
  if (!puedeEditar || !faltan.length) return '';
  return `<div class="importar"><span>Hay ${faltan.length} tractor${faltan.length > 1 ? 'es' : ''} listo${faltan.length > 1 ? 's' : ''} para cargar: ${faltan.map(i => `<b>${esc(i.nombre)}</b> (${esc(i.centro)})`).join(', ')}.</span><button class="btn" id="btn-importar">Importar</button></div>`;
}
function dibujarHorometros() {
  const el = $('#vista-horo');
  if (!tractores.length) {
    el.innerHTML = importBanner() + `<div class="vacio" style="margin-top:16px"><h3>Todavía no hay tractores${puedeEditar ? '' : ' cargados'}</h3>${puedeEditar ? '<p>Agregá el primero con «+ Tractor».</p>' : ''}</div>`;
    return;
  }
  let lista = visibles().map(t => ({ t, e: estimar(t) }));
  // Pantalla principal: solo la tabla resumen. Al tocar un tractor se abre su detalle.
  const det = detalle ? tractores.find(t => t.id === detalle) : null;
  if (!det) {
    detalle = null;
    el.innerHTML = importBanner() + (lista.length ? tablaResumen(lista) : `<p class="sin">No hay tractores en ${esc(centroSel)}.</p>`);
    return;
  }
  lista = [{ t: det, e: estimar(det) }];
  abiertos.add(det.id);
  let cAnt = centroDe(det);
  el.innerHTML = `<button class="volver" data-act="volver">← Todos los tractores</button>
  <p class="det-centro">${esc(lugarDe(det))}</p>
  <div class="hlista det">` + lista.map(({ t, e }) => {
    const srv = e.estado === 'vencido' ? `Service vencido hace ${num(-e.faltan)} h` : `Faltan ${num(e.faltan)} h para el service`;
    const cuando = e.estado === 'vencido' ? '' : e.parada ? ' · parado, no suma horas' : e.fService ? ` · aprox. ${e.diasService <= 0 ? 'hoy' : e.diasService === 1 ? 'mañana' : 'el ' + fmtCorta(e.fService)}` : '';
    const abierto = abiertos.has(t.id);
    const histPar = paradas.filter(x => x.tractorId === t.id).sort((a, b) => (a.desde < b.desde ? 1 : -1)).map(x => `<li class="hp"><span>${esc(fmtCorta(x.desde))}</span><b>STOP</b><em>${esc(x.motivo)}${x.nota ? ' — ' + esc(x.nota) : ''}</em><small>${x.hasta ? 'hasta ' + esc(fmtCorta(x.hasta)) : 'sigue parado'}</small>${puedeEditar ? `<button class="x" data-act="borrar-parada" data-pid="${esc(x.id)}" aria-label="Borrar parada">×</button>` : ''}</li>`).join('');
    const hist = e.tramos.slice().reverse().map(p => `<li><span>${esc(fmtCorta(p.fecha))}</span><b>${num(p.horas)} h</b><em>${p.promTramo != null ? num(p.promTramo) + ' h/día' : ''}</em><small>${p.origen === 'lectura' ? 'Lectura' + (puedeEditar && quienCargo(p.id) ? ' · ' + esc(quienCargo(p.id)) : '') : p.origen === 'alta' ? 'Alta' : p.origen === 'service' ? 'Service' : 'Uso'}</small>${puedeEditar && p.origen === 'lectura' && !String(p.id).startsWith('cl-') ? `<button class="x" data-act="borrar-lectura" data-lid="${esc(p.id)}" aria-label="Borrar lectura">×</button>` : ''}</li>`).join('');
    const cab = centroSel === 'Todos' && centroDe(t) !== cAnt ? `<h2 class="centro-tit">${esc(cAnt = centroDe(t))}</h2>` : '';
    const p = e.parada;
    const banda = p ? `<div class="stop-banda"><b>⛔ PARADO</b> desde ${esc(fmtDia(p.desde).toLowerCase())} (${diasEntre(p.desde, hoy()) + 1} día${diasEntre(p.desde, hoy()) ? 's' : ''}) · ${esc(p.motivo)}${p.nota ? ' — ' + esc(p.nota) : ''}</div>` : '';
    return cab + `<article class="hc tr ${e.estado} ${p ? 'parado' : ''}" data-id="${esc(t.id)}">${banda}
      <div class="hc-top"><div><div class="tr-name">${esc(t.nombre)}</div><div class="tr-mod">${esc(t.modelo || '')}</div>${t.info ? `<div class="tr-info">${esc(t.info)}</div>` : ''}</div>
        <div class="hc-prom ${e.conDatos ? '' : 'sd'}">${num(e.prom)} h/día<small>${e.conDatos ? 'promedio real' : 'sin datos'}</small></div></div>
      <div class="horo" aria-label="Horómetro estimado ${num(e.estimado)} horas">${horometro(e.estimado)}</div>
      <div class="hc-ult">${e.diasCal > 0 ? `Estimado hoy · última lectura <b>${num(e.ult.horas)} h</b> el ${esc(fmtCorta(e.ult.fecha))} (+${num(e.prom * e.dias)} h en ${e.dias} día${e.dias === 1 ? '' : 's'} de trabajo${e.diasCal > e.dias ? `, ${e.diasCal - e.dias} parado` : ''})` : `Lectura de hoy`}</div>
      <div class="gauge"><div class="bar"><i style="width:${e.pct.toFixed(1)}%"></i></div>
        <div class="est"><b>${srv}${cuando}</b><span>cada ${num(e.int)} h · último a ${num(e.ultS)}</span></div></div>
      <div class="hc-acts">
        <button class="btn" data-act="lectura">Actualizar horómetro</button>
        <button class="${p ? 'btn marcha' : 'btn stop'}" data-act="${p ? 'marcha' : 'stop'}">${p ? '▶ En marcha' : '⛔ STOP'}</button>
        <button class="chip" data-act="ver">${abierto ? 'Ocultar' : 'Historial'}</button>
        <button class="btn ghost ed" data-act="service-t">🔧 Registrar service</button>
        <button class="btn ghost ed" data-act="editar-t">✏️ Editar datos</button>
      </div>
      ${abierto ? `<ul class="hist">${histPar}${hist}</ul>` : ''}
    </article>`;
  }).join('') + '</div>';
}
const abiertos = new Set();
let detalle = null;

function tablaResumen(lista) {
  // Los más atrasados arriba: primero el más vencido, después los que menos les falta.
  const filas = lista.slice().sort((x, y) => x.e.faltan - y.e.faltan || x.t.nombre.localeCompare(y.t.nombre)).map(({ t, e }) => {
    const prox = e.ultS + e.int;
    const falta = e.faltan < 0 ? `Vencido ${num(-e.faltan)} h` : `${num(e.faltan)} h`;
    return `<tr class="${e.estado}" data-act="abrir" data-id="${esc(t.id)}" tabindex="0">
      <td><b>${esc(t.nombre)}</b>${e.parada ? ' <span class="r-stop">⛔ Parado</span>' : ''}<span class="r-cm">${esc(lugarDe(t))}</span></td>
      <td class="r-c">${esc(lugarDe(t))}</td>
      <td class="n">${num(e.estimado)}</td>
      <td class="n">${num(prox)}</td>
      <td class="n r-f">${falta}</td></tr>`;
  }).join('');
  return `<div class="resumen-wrap"><table class="resumen"><thead><tr><th>Tractor</th><th class="r-c">Centro</th><th class="n">Horas actuales</th><th class="n">Próximo service</th><th class="n">Falta</th></tr></thead><tbody>${filas}</tbody></table></div>
  <p class="r-nota">Tocá un tractor para ver el detalle.</p>`;
}

function dibujarCentros() {
  const hay = tractores.some(t => centroDe(t) === 'Sin centro');
  const ops = ['Todos', ...listaCentros(), ...(hay ? ['Sin centro'] : [])];
  if (!ops.includes(centroSel)) centroSel = 'Todos';
  $('#centros').innerHTML = ops.map(c => {
    const n = c === 'Todos' ? tractores.length : tractores.filter(t => centroDe(t) === c).length;
    return `<button data-centro="${esc(c)}" class="${c === centroSel ? 'on' : ''}">${esc(c)} <small>${n}</small></button>`;
  }).join('');
}
function mostrarVista() {
  // El historial de service lo ve solo Lucas (con la cuenta abierta).
  if (vista === 'cambios' && !puedeEditar) vista = 'horo';
  $('#vista-cambios').hidden = vista !== 'cambios';
  $('#vista-horo').hidden = vista !== 'horo';
  $('#vista-uso').hidden = vista !== 'uso';
  $('#vista-service').hidden = vista !== 'service';
  for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.tab === vista);
  document.body.dataset.vista = vista;
}

// ---------- dibujo ----------
function horometro(v) {
  const [ent, dec] = (Math.round(v * 10) / 10).toFixed(1).split('.');
  const dig = ent.padStart(5, '0').split('');
  return dig.map(d => `<span>${d}</span>`).join('') + `<i>,</i><span class="dec">${dec}</span><em>h</em>`;
}

function dibujarFlota() {
  const el = $('#flota');
  if (!tractores.length) {
    el.innerHTML = puedeEditar
      ? `<div class="vacio"><h3>Todavía no hay tractores</h3><p>Agregá el primero con su horómetro actual y cada cuántas horas le toca service.</p><button class="btn" id="btn-primero">+ Agregar tractor</button></div>`
      : `<div class="vacio"><h3>Todavía no hay tractores cargados</h3></div>`;
    if (puedeEditar) $('#btn-primero').onclick = () => abrirTractor();
    return;
  }
  let cAnt = null;
  el.innerHTML = visibles().map(t => {
    const cab = centroSel === 'Todos' && centroDe(t) !== cAnt ? `<h2 class="centro-tit">${esc(cAnt = centroDe(t))}</h2>` : '';
    const c = calc(t);
    const est = c.estado === 'vencido' ? `Service vencido hace ${num(-c.faltan)} h`
      : `Service en ${num(c.faltan)} h`;
    const pa = paradaActiva(t);
    return cab + `<article class="tr ${c.estado} ${filtro === t.id ? 'sel' : ''} ${pa ? 'parado' : ''}" data-id="${esc(t.id)}">${pa ? `<div class="stop-banda"><b>⛔ PARADO</b> · ${esc(pa.motivo)}</div>` : ''}
      <button class="tr-main" data-act="filtro" aria-label="Ver registros de ${esc(t.nombre)}">
        <div class="tr-top"><div><div class="tr-name">${esc(t.nombre)}</div><div class="tr-mod">${esc(t.modelo || '')}</div></div>
        <div class="tr-30">${num(c.h30)} h en 30 días</div></div>
        <div class="horo" aria-label="Horómetro ${num(c.actual)} horas">${horometro(c.actual)}</div>
        <div class="gauge"><div class="bar"><i style="width:${c.pct.toFixed(1)}%"></i></div>
        <div class="est"><b>${est}</b><span>cada ${num(c.int)} h · último a ${num(c.ultS)}</span></div></div>
      </button>
      <div class="tr-acts">
        <button data-act="cargar">Cargar horas</button><button data-act="service">Service</button><button data-act="editar">Editar</button>
      </div></article>`;
  }).join('');
}

function dibujarLista() {
  const lista = registros
    .filter(r => !filtro || r.tractorId === filtro)
    .filter(r => puedeEditar || r.tipo !== 'service')
    .filter(r => centroSel === 'Todos' || centroDe(tractores.find(t => t.id === r.tractorId) || {}) === centroSel)
    .sort((a, b) => (b.fecha > a.fecha ? 1 : b.fecha < a.fecha ? -1 : (b.ts || 0) - (a.ts || 0)))
    .slice(0, filtro ? 300 : 80);
  $('#regs-titulo').textContent = filtro ? 'Registros de ' + nombreT(filtro) : 'Últimos registros';
  $('#btn-quitar-filtro').hidden = !filtro;
  if (!lista.length) { $('#lista').innerHTML = `<p class="sin">Sin registros todavía.${puedeEditar ? ' Tocá «Cargar horas» para empezar.' : ''}</p>`; return; }
  let html = '', dia = '';
  for (const r of lista) {
    if (r.fecha !== dia) { dia = r.fecha; html += `<div class="dia">${esc(fmtDia(dia))}</div>`; }
    if (r.tipo === 'service') {
      html += `<button class="reg service" data-id="${esc(r.id)}"><span class="q"><span class="tag">Service</span>${esc(nombreT(r.tractorId))}</span>
        <span class="d">${esc(r.nota || 'Service realizado')}</span><span class="h">${num(r.fin)}<small>horómetro</small></span></button>`;
    } else {
      const det = [r.tarea, r.lote, r.operador].filter(Boolean).map(esc).join(' · ');
      html += `<button class="reg" data-id="${esc(r.id)}"><span class="q">${esc(nombreT(r.tractorId))}</span>
        <span class="d">${det}${r.nota ? ' — ' + esc(r.nota) : ''}</span>
        <span class="h">${num(r.fin - r.inicio)} h<small>${num(r.inicio)} → ${num(r.fin)}</small></span></button>`;
    }
  }
  $('#lista').innerHTML = html;
}

function dibujarResumen() {
  const mes = hoy().slice(0, 7);
  const hMes = registros.filter(r => r.tipo !== 'service' && String(r.fecha).startsWith(mes)).reduce((a, r) => a + (r.fin - r.inicio), 0);
  const venc = tractores.filter(t => estimar(t).estado === 'vencido').length;
  const pron = tractores.filter(t => estimar(t).estado === 'pronto').length;
  const nombreMes = new Date().toLocaleDateString('es-AR', { month: 'long' });
  let txt = `<b>${num(hMes)} h</b> trabajadas en ${esc(nombreMes)}`;
  if (venc) txt += ` · <b>${venc}</b> con service vencido`;
  else if (pron) txt += ` · <b>${pron}</b> con service cerca`;
  $('#resumen').innerHTML = txt;
}

function dibujar() {
  dibujarCentros(); dibujarResumen(); dibujarFlota(); dibujarLista(); dibujarHorometros(); dibujarServices(); dibujarCambios(); mostrarVista();
  const ops = [...new Set(registros.map(r => r.operador).filter(Boolean))];
  const lotes = [...new Set(registros.map(r => r.lote).filter(Boolean))];
  $('#dl-operadores').innerHTML = ops.map(o => `<option value="${esc(o)}">`).join('');
  $('#dl-lotes').innerHTML = lotes.map(o => `<option value="${esc(o)}">`).join('');
  const hayEj = store?.modo === 'local' && (tractores.some(t => t.ejemplo) || registros.some(r => r.ejemplo));
  if (hayEj) mostrarAviso('Estos son datos de ejemplo para que veas cómo funciona.', 'Borrar ejemplos', async () => { await store.borrarEjemplos(); ocultarAviso(); });
  else if ($('#aviso').dataset.tipo === 'ej') ocultarAviso();
  $('#pie').textContent = store?.modo === 'nube'
    ? (puedeEditar ? 'Datos compartidos con el equipo. Si no hay señal, se guardan en el celular y se suben solos al volver.'
                   : 'Datos compartidos: se actualizan solos. Solo el responsable puede cargar o modificar.')
    : 'Modo prueba: los datos quedan guardados solo en este celular.';
}

// ---------- avisos y toast ----------
function mostrarAviso(texto, boton, accion) {
  const a = $('#aviso');
  a.dataset.tipo = boton ? 'ej' : 'err';
  a.innerHTML = `<span>${esc(texto)}</span>` + (boton ? `<button class="chip">${esc(boton)}</button>` : '');
  if (boton) a.querySelector('button').onclick = accion;
  a.hidden = false;
}
function ocultarAviso() { const a = $('#aviso'); a.hidden = true; a.dataset.tipo = ''; }
let tToast;
function toast(texto, boton, accion) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(texto)}</span>` + (boton ? `<button>${esc(boton)}</button>` : '');
  if (boton) t.querySelector('button').onclick = () => { t.hidden = true; accion(); };
  t.hidden = false;
  clearTimeout(tToast); tToast = setTimeout(() => { t.hidden = true; }, boton ? 7000 : 3500);
}

// ---------- formularios ----------
const opcionesTractor = sel => [...listaCentros(), 'Sin centro'].map(c => {
  const ts = tractores.filter(t => centroDe(t) === c).sort((a, b) => a.nombre.localeCompare(b.nombre));
  return ts.length ? `<optgroup label="${esc(c)}">` + ts.map(t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('') + '</optgroup>' : '';
}).join('');
$('#u-tarea').innerHTML = TAREAS.map(t => `<option>${esc(t)}</option>`).join('');
let editando = null;

function abrirUso(tractorId, reg) {
  if (!tractores.length) { abrirTractor(); return; }
  editando = reg || null;
  const tid = reg?.tractorId || tractorId || filtro || leer('ht-ultimo-tractor', null) || tractores[0].id;
  $('#u-tractor').innerHTML = opcionesTractor(tid);
  $('#uso-titulo').textContent = reg ? 'Editar registro' : 'Cargar horas';
  $('#u-fecha').value = reg?.fecha || hoy();
  $('#u-inicio').value = reg ? reg.inicio : calc(tractores.find(t => t.id === $('#u-tractor').value)).actual;
  $('#u-fin').value = reg ? reg.fin : '';
  $('#u-operador').value = reg?.operador ?? leer('ht-operador', '');
  $('#u-tarea').value = reg?.tarea || leer('ht-tarea', TAREAS[0]);
  $('#u-lote').value = reg?.lote || '';
  $('#u-nota').value = reg?.nota || '';
  $('#u-err').textContent = '';
  $('#f-uso').querySelector('.btn.peligro')?.remove();
  if (reg) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn peligro'; b.textContent = 'Borrar';
    b.onclick = () => { $('#dlg-uso').close(); borrarReg(reg); };
    $('#f-uso .f-acts').prepend(b);
  }
  actualizarCalc();
  $('#dlg-uso').showModal();
  if (!reg) setTimeout(() => $('#u-fin').focus(), 50);
}
function actualizarCalc() {
  const i = parseFloat($('#u-inicio').value), f = parseFloat($('#u-fin').value), el = $('#u-calc');
  if (isNaN(i) || isNaN(f)) { el.textContent = 'Horas trabajadas: —'; el.className = 'calc'; return; }
  el.textContent = 'Horas trabajadas: ' + num(f - i) + ' h';
  el.className = 'calc' + (f <= i || f - i > 24 ? ' mal' : '');
}
$('#u-inicio').oninput = actualizarCalc;
$('#u-fin').oninput = actualizarCalc;
$('#u-tractor').onchange = () => { if (!editando) { $('#u-inicio').value = calc(tractores.find(t => t.id === $('#u-tractor').value)).actual; actualizarCalc(); } };
$('#f-uso').onsubmit = e => {
  e.preventDefault();
  const i = parseFloat($('#u-inicio').value), f = parseFloat($('#u-fin').value);
  if (isNaN(i) || isNaN(f)) { $('#u-err').textContent = 'Completá los dos horómetros.'; return; }
  if (f <= i) { $('#u-err').textContent = 'El horómetro al terminar tiene que ser mayor que al empezar.'; return; }
  if (f - i > 24) { $('#u-err').textContent = 'Son más de 24 horas en un día. Revisá los números.'; return; }
  const op = $('#u-operador').value.trim();
  if (!op) { $('#u-err').textContent = 'Poné quién manejó.'; return; }
  const r = {
    id: editando?.id || nuevoId(), tipo: 'uso', tractorId: $('#u-tractor').value, fecha: $('#u-fecha').value || hoy(),
    inicio: i, fin: f, operador: op, tarea: $('#u-tarea').value, lote: $('#u-lote').value.trim(), nota: $('#u-nota').value.trim(),
    ts: editando?.ts || Date.now()
  };
  guardar('ht-operador', op); guardar('ht-tarea', r.tarea); guardar('ht-ultimo-tractor', r.tractorId);
  store.poner('registros', r);
  $('#dlg-uso').close();
  toast(editando ? 'Registro actualizado' : `Guardado: ${num(f - i)} h en ${nombreT(r.tractorId)}`);
  editando = null;
};

const horoHoy = id => { const t = tractores.find(x => x.id === id); return t ? Math.round(estimar(t).estimado * 10) / 10 : ''; };
const fotoOk = f => typeof f === 'string' && /^fotos\/[\w.-]+\.(jpe?g|png|webp)$/i.test(f);
// svEdit: el service que se está modificando (null = uno nuevo).
let svEdit = null, fotoVieja = false;
function abrirService(tractorId, r) {
  if (!tractores.length) { abrirTractor(); return; }
  svEdit = r || null;
  const tid = r ? (tractores.some(t => t.id === r.tractorId) ? r.tractorId : tractores[0].id) : (tractorId || tractores[0].id);
  $('#s-tractor').innerHTML = opcionesTractor(tid);
  $('#s-titulo').textContent = r ? 'Modificar service' : 'Registrar service';
  $('#f-service button[type=submit]').textContent = r ? 'Guardar cambios' : 'Guardar service';
  $('#s-fecha').value = r ? r.fecha : hoy();
  $('#s-horo').value = r ? r.fin : horoHoy(tid);
  $('#s-nota').value = r ? r.nota || '' : ''; $('#s-err').textContent = '';
  prepararQuien('#s-quien');
  quitarFoto();
  // Si ya tenía foto, se muestra y se puede quitar o cambiar por otra.
  const mini = r && (typeof r.mini === 'string' && r.mini.startsWith('data:image/') ? r.mini : (fotoOk(r.fotoUrl) ? r.fotoUrl : ''));
  if (r && (r.fotoId || fotoOk(r.fotoUrl))) {
    fotoVieja = true;
    if (mini) $('#s-prev').src = mini;
    $('#s-prev-box').hidden = false; $('#s-recortar').hidden = true;
  }
  $('#dlg-service').showModal();
}
$('#s-tractor').onchange = () => { if (!svEdit) $('#s-horo').value = horoHoy($('#s-tractor').value); };
// Achica la foto para guardarla en la base (un documento admite hasta 1 MB).
function achicarFoto(file, lado, calidad) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', calidad));
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la foto.')); };
    img.src = url;
  });
}
// La foto elegida (o recortada) queda acá hasta guardar el service.
let fotoElegida = null, fotoOriginal = null, cropper = null;
function quitarFoto() {
  fotoElegida = fotoOriginal = null; fotoVieja = false; $('#s-recortar').hidden = false;
  $('#s-foto').value = ''; $('#s-prev-box').hidden = true; $('#s-prev').removeAttribute('src');
}
async function mostrarPrevia() {
  try { $('#s-prev').src = await achicarFoto(fotoElegida, 480, 0.7); $('#s-prev-box').hidden = false; }
  catch (e) { $('#s-err').textContent = e.message; }
}
function abrirRecorte() {
  if (!fotoOriginal) return;
  if (!window.Cropper) { $('#s-err').textContent = 'No se pudo abrir el recorte. Se usa la foto entera.'; return; }
  const img = $('#rec-img');
  if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
  img.dataset.url = URL.createObjectURL(fotoOriginal);
  img.src = img.dataset.url;
  $('#dlg-recorte').showModal();
  if (cropper) { cropper.destroy(); cropper = null; }
  img.onload = () => {
    cropper = new Cropper(img, { viewMode: 1, autoCropArea: 0.9, background: false, responsive: true, checkOrientation: true, movable: true, zoomable: true, rotatable: true });
  };
}
function cerrarRecorte() { if (cropper) { cropper.destroy(); cropper = null; } $('#dlg-recorte').close(); }
$('#s-foto').onchange = () => {
  const f = $('#s-foto').files[0]; if (!f) return;
  $('#s-err').textContent = '';
  fotoOriginal = fotoElegida = f; fotoVieja = false; $('#s-recortar').hidden = false;
  mostrarPrevia();
  abrirRecorte();
};
$('#s-recortar').onclick = abrirRecorte;
$('#s-quitar').onclick = quitarFoto;
$('#rec-girar').onclick = () => cropper?.rotate(90);
$('#rec-toda').onclick = () => { fotoElegida = fotoOriginal; cerrarRecorte(); mostrarPrevia(); };
$('#rec-ok').onclick = () => {
  if (!cropper) { cerrarRecorte(); return; }
  const c = cropper.getCroppedCanvas({ maxWidth: 2400, maxHeight: 2400, fillColor: '#fff', imageSmoothingQuality: 'high' });
  if (!c) { cerrarRecorte(); return; }
  c.toBlob(b => { if (b) fotoElegida = b; cerrarRecorte(); mostrarPrevia(); }, 'image/jpeg', 0.9);
};
$('#f-service').onsubmit = async e => {
  e.preventDefault();
  const h = numero($('#s-horo').value);
  if (isNaN(h)) { $('#s-err').textContent = 'Poné el horómetro del service.'; return; }
  if (!tomarQuien('#s-quien', '#s-err')) return;
  const btn = $('#f-service button[type=submit]');
  const ant = svEdit, deClaude = ant?.fuente === 'claude';
  const r = { id: ant && !deClaude ? ant.id : nuevoId(), tipo: 'service', tractorId: $('#s-tractor').value, fecha: $('#s-fecha').value || hoy(), inicio: h, fin: h, operador: '', tarea: 'Service', lote: '', nota: $('#s-nota').value.trim(), ts: ant && !deClaude ? ant.ts || Date.now() : Date.now() };
  // Al modificar sin tocar la foto, se conserva la que tenía.
  if (ant && fotoVieja) {
    if (ant.fotoId) { r.fotoId = ant.fotoId; r.mini = ant.mini || ''; }
    else if (fotoOk(ant.fotoUrl)) r.fotoUrl = ant.fotoUrl;
  }
  const f = fotoElegida;
  if (f) {
    btn.disabled = true; btn.textContent = 'Preparando foto…';
    try {
      let full = '';
      for (const [lado, q] of [[1600, 0.72], [1280, 0.65], [1000, 0.6], [800, 0.55]]) { full = await achicarFoto(f, lado, q); if (full.length < 700000) break; }
      r.fotoId = nuevoId();
      r.mini = await achicarFoto(f, 240, 0.6);
      await store.poner('fotos', { id: r.fotoId, tractorId: r.tractorId, servicio: r.id, data: full, ts: r.ts });
    } catch (err) {
      $('#s-err').textContent = 'No se pudo guardar la foto: ' + (err.message || err); btn.disabled = false; btn.textContent = 'Guardar service'; return;
    }
    btn.disabled = false; btn.textContent = 'Guardar service';
  }
  guardarService(r, ant);
  if (ant) {
    // La foto anterior se borra si se quitó o se cambió por otra.
    if (ant.fotoId && r.fotoId !== ant.fotoId && !deClaude) store.borrar('fotos', ant.fotoId);
    // Los cargados desde el chat no se pueden cambiar en el archivo: se ocultan y queda esta copia.
    if (deClaude) store.poner('services', { id: 'oc-' + ant.id, tipo: 'oculta', oculta: ant.id, ts: Date.now() });
  }
  svEdit = null;
  $('#dlg-service').close();
  registrarCambio(ant ? 'Modificó service' : 'Service', r.tractorId, `a las ${num(r.fin)} h (${fmtCorta(r.fecha)})${r.nota ? ' · ' + r.nota : ''}`, r.id);
  toast(ant ? 'Service modificado' : 'Service registrado en ' + nombreT(r.tractorId));
};

// ---------- historial de service ----------
function dibujarServices() {
  const el = $('#vista-service'); if (!el) return;
  if (!puedeEditar) {
    // Los demás pueden cargar un service, pero el historial lo ve solo Lucas.
    el.innerHTML = `<div class="sv-head"><h2>Services</h2><button class="btn sv-nuevo" data-sv="nuevo">🔧 Registrar service</button></div>
      <p class="sin">Tocá «Registrar service» para cargar uno nuevo. El historial de services lo ve solo Lucas.</p>`;
    return;
  }
  const ids = new Set(visibles().map(t => t.id));
  const l = registros.filter(r => r.tipo === 'service' && (ids.has(r.tractorId) || (centroSel === 'Todos' && String(r.tractorId).startsWith('sin:'))))
    .sort((a, b) => (b.fecha > a.fecha ? 1 : b.fecha < a.fecha ? -1 : (b.ts || 0) - (a.ts || 0)));
  const priv = `<p class="sv-priv"><button class="chip" data-sv="copia">💾 Descargar copia de seguridad</button> <button class="chip" data-sv="restaurar">↩️ Restaurar una copia</button>` +
    (store?.modo === 'nube' ? ` <button class="chip" data-sv="reglas">🔒 Permisos en Firebase (privacidad y cuentas)</button>` : '') + `</p>`;
  el.innerHTML = `<div class="sv-head"><h2>Historial de service</h2><button class="btn sv-nuevo" data-sv="nuevo">🔧 Registrar service</button></div>` +
    (l.length ? `<div class="sv-lista">` + l.map(r => {
      const t = tractores.find(x => x.id === r.tractorId);
      const mini = typeof r.mini === 'string' && r.mini.startsWith('data:image/') ? r.mini : (fotoOk(r.fotoUrl) ? r.fotoUrl : '');
      return `<button class="sv" data-sv="ver" data-id="${esc(r.id)}">
        ${mini ? `<img src="${esc(mini)}" alt="">` : `<span class="sv-sin">Sin foto</span>`}
        <span class="sv-txt"><b>${esc(t?.nombre || nombreT(r.tractorId))}</b><small>${esc(t ? lugarDe(t) : '')}</small>
        <span>${esc(fmtDia(r.fecha))} · a las ${num(r.fin)} h</span>${r.nota ? `<em>${esc(r.nota)}</em>` : ''}</span></button>`;
    }).join('') + `</div>` : `<p class="sin">Todavía no hay services registrados${centroSel !== 'Todos' ? ' en ' + esc(centroSel) : ''}.</p>`) + priv;
}
let svAbierto = null, pendienteService = false;
// ---------- copia de seguridad (solo Lucas) ----------
const COLS_COPIA = ['tractores', 'registros', 'lecturas', 'paradas', 'services', 'fotos'];
async function descargarCopia() {
  if (!puedeEditar) return;
  toast('Armando la copia…');
  try {
    const copia = { app: 'TRACTORES', fecha: new Date().toISOString(), version: 1 };
    for (const c of COLS_COPIA) copia[c] = await store.todo(c);
    const blob = new Blob([JSON.stringify(copia)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `tractores-copia-${hoy()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    const n = c => copia[c].length;
    toast(`Copia lista: ${n('tractores')} tractores, ${n('lecturas')} lecturas, ${n('services')} services, ${n('fotos')} fotos.`);
  } catch (e) { toast('No se pudo armar la copia: ' + (e.message || e)); }
}
// Restaurar: vuelve a poner lo que hay en el archivo. No borra nada de lo que ya está cargado.
async function restaurarCopia(file) {
  if (!puedeEditar || !file) return;
  let copia;
  try { copia = JSON.parse(await file.text()); } catch { toast('Ese archivo no es una copia de la app.'); return; }
  if (copia?.app !== 'TRACTORES') { toast('Ese archivo no es una copia de la app.'); return; }
  const total = COLS_COPIA.reduce((a, c) => a + (Array.isArray(copia[c]) ? copia[c].length : 0), 0);
  if (!confirm(`Copia del ${new Date(copia.fecha).toLocaleString('es-AR')} con ${total} datos.\nSe vuelven a cargar; lo que tenés ahora no se borra. ¿Seguimos?`)) return;
  let ok = 0, mal = 0;
  for (const c of COLS_COPIA) for (const d of (Array.isArray(copia[c]) ? copia[c] : [])) {
    if (!d || typeof d.id !== 'string' || !d.id) continue;
    try { await store.ponerSeguro(c, d); ok++; } catch { mal++; }
  }
  toast(mal ? `Restaurados ${ok} datos. ${mal} no se pudieron cargar.` : `Listo: restaurados ${ok} datos.`);
}
// ---------- entrar: correo y contraseña (encargados) o Google (Lucas) ----------
let modoEntrar = 'entrar';
function abrirEntrar(modo = 'entrar') {
  modoEntrar = modo;
  const crear = modo === 'crear';
  $('#e-titulo').textContent = crear ? 'Crear cuenta' : 'Entrar';
  $('#e-nombre-box').hidden = !crear;
  $('#e-nombre').required = crear;
  $('#e-clave').autocomplete = crear ? 'new-password' : 'current-password';
  $('#e-ok').textContent = crear ? 'Crear cuenta' : 'Entrar';
  $('#e-cambiar').textContent = crear ? 'Ya tengo cuenta: entrar' : 'No tengo cuenta: crear una';
  $('#e-olvide').hidden = crear;
  $('#e-err').textContent = '';
  if (!$('#dlg-entrar').open) $('#dlg-entrar').showModal();
}
const errorEntrar = e => ({
  'auth/invalid-email': 'El correo no es válido.',
  'auth/missing-password': 'Poné la contraseña.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'No hay una cuenta con ese correo. Tocá «Crear una».',
  'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Tocá «Entrar».',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 letras o números.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
  'auth/network-request-failed': 'No hay conexión. Probá de nuevo.',
  'auth/operation-not-allowed': 'Todavía no está activado el ingreso con correo. Avisale a Lucas.'
}[e.code] || 'No se pudo: ' + (e.message || e));
$('#e-cambiar').onclick = () => abrirEntrar(modoEntrar === 'crear' ? 'entrar' : 'crear');
$('#e-google').onclick = () => { $('#dlg-entrar').close(); store.entrar(); };
$('#e-olvide').onclick = async () => {
  const mail = $('#e-mail').value.trim();
  if (!mail) { $('#e-err').textContent = 'Escribí tu correo y tocá de nuevo «Me olvidé la contraseña».'; return; }
  try { await store.recuperar(mail); $('#e-err').textContent = 'Te mandamos un correo para cambiar la contraseña. Mirá también en spam.'; }
  catch (e) { $('#e-err').textContent = errorEntrar(e); }
};
$('#f-entrar').onsubmit = async e => {
  e.preventDefault();
  const mail = $('#e-mail').value.trim(), clave = $('#e-clave').value, nombre = $('#e-nombre').value.trim().replace(/\s+/g, ' ');
  if (modoEntrar === 'crear' && nombre.length < 2) { $('#e-err').textContent = 'Poné tu nombre.'; return; }
  const btn = $('#e-ok'); btn.disabled = true;
  try {
    if (modoEntrar === 'crear') await store.crearCuenta(nombre.slice(0, 60), mail, clave);
    else await store.entrarCorreo(mail, clave);
    $('#dlg-entrar').close(); $('#e-clave').value = '';
    toast(modoEntrar === 'crear' ? 'Cuenta creada. Ya podés cargar horas y services.' : 'Listo, entraste.');
  } catch (err) { $('#e-err').textContent = errorEntrar(err); }
  finally { btn.disabled = false; }
};
// Texto de reglas de Firestore con el correo de la cuenta abierta (no se guarda en el código público).
function textoReglas(mail) {
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function esLucas() {
      return request.auth != null && request.auth.token.email == '${mail}' && request.auth.token.email_verified == true;
    }
    // Cualquiera puede cargar horas y services: con cuenta de correo, o sin cuenta poniendo su nombre.
    function cuenta() {
      return request.auth == null || request.auth.token.firebase.sign_in_provider == 'password';
    }
    function d() { return request.resource.data; }
    // Historial de service y fotos: los lee solo Lucas; los encargados pueden cargar uno nuevo.
    match /services/{id} {
      allow read, write: if esLucas();
      allow create: if cuenta() && d().tipo == 'service' && d().tractorId is string && d().fecha is string && d().fin is number
        && d().keys().hasOnly(['tipo', 'tractorId', 'fecha', 'inicio', 'fin', 'operador', 'tarea', 'lote', 'nota', 'ts', 'fotoId', 'mini']);
    }
    match /fotos/{id} {
      allow read, write: if esLucas();
      allow create: if cuenta() && d().keys().hasOnly(['tractorId', 'servicio', 'data', 'ts']);
    }
    // Quién hizo cada cambio: lo lee solo Lucas; cada uno anota lo suyo.
    match /cambios/{id} {
      allow read, write: if esLucas();
      allow create: if d().ts is number && d().nombre is string && d().nombre.size() <= 80 && (
        (request.auth == null && !('uid' in d())) ||
        (request.auth != null && request.auth.token.firebase.sign_in_provider == 'password' && d().uid == request.auth.uid));
    }
    // Lecturas del horómetro: cualquiera puede sumar (no borrar ni cambiar).
    match /lecturas/{id} {
      allow create: if cuenta() && d().keys().hasOnly(['tractorId', 'fecha', 'horas', 'ts', 'deService'])
        && d().tractorId is string && d().fecha is string && d().horas is number && d().ts is number;
    }
    // Al cargar un service, solo se puede adelantar el último service del tractor.
    match /tractores/{id} {
      allow update: if cuenta() && d().diff(resource.data).affectedKeys()
        .hasOnly(['ultimoService', 'ultimoServiceFecha', 'ultimoServiceTs', 'ultimoServiceAlta']);
    }
    // El resto lo ven todos y lo carga solo Lucas.
    match /{col}/{id} {
      allow read: if col != 'services' && col != 'fotos' && col != 'cambios';
      allow write: if esLucas();
    }
  }
}`;
}
function abrirReglas() {
  const u = window.firebase?.auth?.().currentUser;
  if (!u || !u.email) { toast('Entrá con tu cuenta para ver este paso.'); return; }
  $('#reglas-txt').textContent = textoReglas(u.email.replace(/[^\w.@+-]/g, ''));
  $('#dlg-reglas').showModal();
}
$('#copia-archivo').onchange = () => { const f = $('#copia-archivo').files[0]; $('#copia-archivo').value = ''; restaurarCopia(f); };
$('#reglas-copiar').onclick = async () => {
  const txt = $('#reglas-txt').textContent;
  try { await navigator.clipboard.writeText(txt); toast('Copiado. Ahora pegalo en Firebase → Firestore → Reglas.'); }
  catch { const r = document.createRange(); r.selectNodeContents($('#reglas-txt')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Mantené apretado el texto y tocá Copiar.'); }
};
async function abrirFoto(r) {
  svAbierto = r;
  const t = tractores.find(x => x.id === r.tractorId);
  $('#foto-tit').textContent = 'Service — ' + (t?.nombre || nombreT(r.tractorId));
  $('#foto-txt').textContent = `${fmtDia(r.fecha)} · a las ${num(r.fin)} h${r.nota ? '\n' + r.nota : ''}${r.fuente === 'claude' ? '\nCargado desde el chat con Claude.' : ''}`;
  const img = $('#foto-img');
  const mini = typeof r.mini === 'string' && r.mini.startsWith('data:image/') ? r.mini : (fotoOk(r.fotoUrl) ? r.fotoUrl : '');
  img.hidden = !mini; if (mini) img.src = mini; else img.removeAttribute('src');
  $('#foto-sin').hidden = !!(r.fotoId || r.fotoUrl);
  const b = $('#foto-borrar'); b.hidden = !puedeEditar; b.classList.remove('seguro'); b.textContent = 'Borrar service';
  $('#foto-editar').hidden = !puedeEditar;
  $('#dlg-foto').showModal();
  if (r.fotoId) {
    try {
      const f = await store.leer('fotos', r.fotoId);
      if (svAbierto === r && f && typeof f.data === 'string' && f.data.startsWith('data:image/')) { img.src = f.data; img.hidden = false; }
    } catch {}
  }
}
$('#foto-borrar').onclick = () => {
  const b = $('#foto-borrar'), r = svAbierto; if (!r) return;
  if (!b.classList.contains('seguro')) { b.classList.add('seguro'); b.textContent = 'Sí, borrar'; return; }
  if (r.fuente === 'claude') store.poner('services', { id: 'oc-' + r.id, tipo: 'oculta', oculta: r.id, ts: Date.now() });
  else borrarService(r);
  $('#dlg-foto').close();
  registrarCambio('Borró service', r.tractorId, `a las ${num(r.fin)} h (${fmtCorta(r.fecha)})`, r.id);
  toast('Service borrado');
};
$('#foto-editar').onclick = () => { const r = svAbierto; if (!r || !puedeEditar) return; $('#dlg-foto').close(); abrirService(null, r); };
$('#vista-service').addEventListener('click', e => {
  const b = e.target.closest('[data-sv]'); if (!b) return;
  if (b.dataset.sv === 'reglas') { abrirReglas(); return; }
  if (b.dataset.sv === 'copia') { descargarCopia(); return; }
  if (b.dataset.sv === 'restaurar') { $('#copia-archivo').click(); return; }
  if (b.dataset.sv === 'nuevo') {
    if (puedeEditar || puedeHoras) { abrirService(); return; }
    if (store?.entrar) { pendienteService = true; toast('Entrá con tu cuenta de Google para cargar el service.'); store.entrar(); }
    return;
  }
  const r = registros.find(x => x.id === b.dataset.id); if (r) abrirFoto(r);
});

let tEdit = null;
function abrirTractor(t) {
  tEdit = t || null;
  $('#t-titulo').textContent = t ? 'Editar tractor' : 'Nuevo tractor';
  $('#t-nombre').value = t?.nombre || '';
  $('#t-modelo').value = t?.modelo || '';
  const cs = listaCentros(), elegido = t ? centroDe(t) : (cs.includes(centroSel) ? centroSel : cs[0]);
  if (!cs.includes(elegido)) cs.push(elegido);
  $('#t-centro').innerHTML = cs.map(c => `<option ${c === elegido ? 'selected' : ''}>${esc(c)}</option>`).join('') + `<option value="__nuevo">＋ Agregar centro…</option>`;
  $('#t-centro').dataset.antes = elegido;
  $('#t-area').value = t?.area || '';
  $('#t-info').value = t?.info || '';
  $('#dl-areas').innerHTML = [...new Set(tractores.map(x => x.area).filter(Boolean))].map(a => `<option value="${esc(a)}">`).join('');
  $('#t-horo').value = t ? Math.round(estimar(t).estimado * 10) / 10 : '';
  $('#t-horo').dataset.antes = $('#t-horo').value;
  $('#t-intervalo').value = t?.intervalo || 250;
  $('#t-ultimo').value = t ? calc(t).ultS : '';
  $('#t-err').textContent = '';
  const b = $('#t-borrar'); b.hidden = !t; b.classList.remove('seguro'); b.textContent = 'Borrar tractor';
  $('#dlg-tractor').showModal();
}
$('#t-borrar').onclick = () => {
  const b = $('#t-borrar');
  const n = registros.filter(r => r.tractorId === tEdit.id).length;
  if (!b.classList.contains('seguro')) { b.classList.add('seguro'); b.textContent = n ? `Sí, borrar con sus ${n} registros` : 'Sí, borrar'; return; }
  for (const r of registros.filter(r => r.tractorId === tEdit.id && !String(r.id).startsWith('cl-'))) { store.borrar(r.tipo === 'service' ? 'services' : 'registros', r.id); if (r.fotoId) store.borrar('fotos', r.fotoId); }
  for (const l of lecturas.filter(l => l.tractorId === tEdit.id)) store.borrar('lecturas', l.id);
  for (const x of paradas.filter(x => x.tractorId === tEdit.id)) store.borrar('paradas', x.id);
  store.borrar('tractores', tEdit.id);
  if (filtro === tEdit.id) filtro = null;
  $('#dlg-tractor').close();
  toast('Tractor borrado');
};
$('#t-centro').onchange = () => {
  const sel = $('#t-centro');
  if (sel.value !== '__nuevo') { sel.dataset.antes = sel.value; return; }
  const n = (prompt('Nombre del nuevo centro (por ejemplo: Maquinaria)') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  if (!n || n === 'Todos' || n === 'Sin centro') { sel.value = sel.dataset.antes || CENTROS[0]; return; }
  const ya = [...sel.options].find(o => o.value.toLowerCase() === n.toLowerCase() && o.value !== '__nuevo');
  if (!ya) { const o = document.createElement('option'); o.textContent = n; sel.insertBefore(o, sel.lastElementChild); }
  sel.value = ya ? ya.value : n; sel.dataset.antes = sel.value;
};
$('#f-tractor').onsubmit = e => {
  e.preventDefault();
  const nombre = $('#t-nombre').value.trim(), horo = numero($('#t-horo').value), int = numero($('#t-intervalo').value);
  let ult = numero($('#t-ultimo').value);
  if (!nombre) { $('#t-err').textContent = 'Poné un nombre.'; return; }
  if (isNaN(horo)) { $('#t-err').textContent = 'Poné el horómetro actual.'; return; }
  if (isNaN(int) || int < 10) { $('#t-err').textContent = 'El intervalo de service tiene que ser de al menos 10 horas.'; return; }
  if (isNaN(ult)) ult = tEdit ? calc(tEdit).ultS : horo;
  if (ult > horo) { $('#t-err').textContent = 'El último service no puede ser mayor que el horómetro actual.'; return; }
  // Al editar, el horómetro de alta queda como estaba; si cambió el número, se guarda como lectura de hoy.
  if ($('#t-centro').value === '__nuevo') { $('#t-err').textContent = 'Elegí un centro.'; return; }
  const t = { ...(tEdit || {}), id: tEdit?.id || nuevoId(), nombre, modelo: $('#t-modelo').value.trim(), centro: $('#t-centro').value, area: $('#t-area').value.trim(), info: $('#t-info').value.trim(), horoInicial: tEdit ? tEdit.horoInicial : horo, intervalo: int, ultimoService: ult };
  // Si se cambió a mano el último service, pasa a ser el dato más nuevo.
  if (tEdit && ult !== calc(tEdit).ultS) { t.ultimoServiceFecha = hoy(); t.ultimoServiceTs = Date.now(); t.ultimoServiceAlta = { v: ult, f: t.ultimoServiceFecha, ts: t.ultimoServiceTs }; }
  delete t.ejemplo;
  if (!tEdit) t.creado = Date.now();
  store.poner('tractores', t);
  if (tEdit && numero($('#t-horo').dataset.antes) !== horo) store.poner('lecturas', { id: nuevoId(), tractorId: t.id, fecha: hoy(), horas: horo, ts: Date.now() });
  $('#dlg-tractor').close();
  registrarCambio(tEdit ? 'Editó datos' : 'Agregó tractor', t.id, t.nombre, t.id);
  toast(tEdit ? 'Tractor actualizado' : 'Tractor agregado');
};

function borrarReg(r) {
  store.borrar('registros', r.id);
  toast('Registro borrado', 'Deshacer', () => store.poner('registros', r));
}

for (const b of document.querySelectorAll('[data-cerrar]')) b.onclick = () => b.closest('dialog').close();
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

// ---------- eventos de la pantalla ----------
$('#flota').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = b.closest('.tr').dataset.id, t = tractores.find(x => x.id === id);
  const act = b.dataset.act;
  if (act === 'filtro') { filtro = filtro === id ? null : id; dibujarFlota(); dibujarLista(); if (filtro) $('.regs').scrollIntoView({ behavior: 'smooth' }); }
  if (!puedeEditar) return;
  if (act === 'cargar') abrirUso(id);
  if (act === 'service') abrirService(id);
  if (act === 'editar') abrirTractor(t);
});
$('#lista').addEventListener('click', e => {
  const b = e.target.closest('.reg'); if (!b || !puedeEditar) return;
  const r = registros.find(x => x.id === b.dataset.id); if (!r) return;
  if (r.tipo === 'service') {
    abrirFoto(r);
  } else abrirUso(null, r);
});
$('#btn-entrar').onclick = () => rol !== 'ver' ? store.salir() : abrirEntrar();
$('#centros').addEventListener('click', e => {
  const b = e.target.closest('[data-centro]'); if (!b) return;
  centroSel = b.dataset.centro; guardar('ht-centro', centroSel); filtro = null; dibujar();
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  vista = b.dataset.tab; guardar('ht-vista', vista); mostrarVista(); scrollTo({ top: 0 });
});
$('#vista-horo').addEventListener('click', e => {
  if (e.target.id === 'btn-importar') {
    if (!puedeEditar) return;
    const faltan = IMPORTAR.filter(i => !tractores.some(t => t.id === i.id || t.nombre.toLowerCase() === i.nombre.toLowerCase()));
    for (const i of faltan) store.poner('tractores', { ...i, creado: Date.now() });
    toast(`Cargados ${faltan.length} tractor${faltan.length > 1 ? 'es' : ''}`);
    return;
  }
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'abrir') { detalle = b.dataset.id; dibujarHorometros(); scrollTo({ top: 0 }); return; }
  if (b.dataset.act === 'volver') { detalle = null; dibujarHorometros(); scrollTo({ top: 0 }); return; }
  const id = b.closest('.hc').dataset.id;
  if (b.dataset.act === 'ver') { abiertos.has(id) ? abiertos.delete(id) : abiertos.add(id); dibujarHorometros(); return; }
  if (b.dataset.act === 'lectura') { if (puedeHoras) abrirLectura(id); return; }
  if (b.dataset.act === 'service-t' && !puedeEditar) { if (puedeHoras) abrirService(id); return; }
  if (!puedeEditar) return;
  if (b.dataset.act === 'service-t') abrirService(id);
  if (b.dataset.act === 'editar-t') abrirTractor(tractores.find(t => t.id === id));
  if (b.dataset.act === 'stop') abrirStop(id);
  if (b.dataset.act === 'marcha') abrirMarcha(id);
  if (b.dataset.act === 'borrar-parada') {
    const x = paradas.find(y => y.id === b.dataset.pid); if (!x) return;
    store.borrar('paradas', x.id);
    toast('Parada borrada', 'Deshacer', () => store.poner('paradas', x));
  }
  if (b.dataset.act === 'borrar-lectura') {
    const l = lecturas.find(x => x.id === b.dataset.lid); if (!l) return;
    store.borrar('lecturas', l.id);
    registrarCambio('Borró lectura', l.tractorId, `${num(l.horas)} h (${fmtCorta(l.fecha)})`, l.id);
    toast('Lectura borrada', 'Deshacer', () => store.poner('lecturas', l));
  }
});
$('#vista-horo').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-act=abrir]')) { e.preventDefault(); e.target.click(); }
});
let stopT = null, stopModo = 'stop';
function abrirStop(id) {
  stopT = tractores.find(t => t.id === id); stopModo = 'stop';
  $('#p-titulo').textContent = '⛔ STOP — ' + stopT.nombre;
  $('#p-fecha-lbl').firstChild.textContent = 'Parado desde';
  $('#p-fecha').value = hoy();
  $('#p-motivo-lbl').hidden = false; $('#p-nota-lbl').hidden = false;
  $('#p-motivo').innerHTML = MOTIVOS.map(m => `<option>${esc(m)}</option>`).join('');
  $('#p-nota').value = ''; $('#p-err').textContent = '';
  $('#p-ok').textContent = 'Parar tractor'; $('#p-ok').className = 'btn stop';
  $('#dlg-parada').showModal();
}
function abrirMarcha(id) {
  stopT = tractores.find(t => t.id === id); stopModo = 'marcha';
  const p = paradaActiva(stopT);
  $('#p-titulo').textContent = '▶ ' + stopT.nombre + ' vuelve a trabajar';
  $('#p-fecha-lbl').firstChild.textContent = 'Trabaja de nuevo desde';
  $('#p-fecha').value = hoy();
  $('#p-motivo-lbl').hidden = true; $('#p-nota-lbl').hidden = true;
  $('#p-err').textContent = `Estaba parado desde el ${fmtCorta(p.desde)} (${p.motivo}).`;
  $('#p-ok').textContent = 'Poner en marcha'; $('#p-ok').className = 'btn';
  $('#dlg-parada').showModal();
}
$('#f-parada').onsubmit = e => {
  e.preventDefault();
  const f = $('#p-fecha').value || hoy();
  if (f > hoy()) { $('#p-err').textContent = 'La fecha no puede ser futura.'; return; }
  if (stopModo === 'stop') {
    store.poner('paradas', { id: nuevoId(), tractorId: stopT.id, desde: f, hasta: null, motivo: $('#p-motivo').value, nota: $('#p-nota').value.trim(), ts: Date.now() });
    toast(stopT.nombre + ' parado: no suma horas hasta que vuelva a marcha');
  } else {
    const p = paradaActiva(stopT);
    if (f < p.desde) { $('#p-err').textContent = 'No puede ser antes de que se paró.'; return; }
    store.poner('paradas', { ...p, hasta: f });
    toast(stopT.nombre + ' en marcha de nuevo');
  }
  $('#dlg-parada').close();
};
function abrirLectura(tractorId) {
  if (!tractores.length) { if (puedeEditar) abrirTractor(); return; }
  $('#l-tractor').innerHTML = opcionesTractor(tractorId || tractores[0].id);
  $('#l-fecha').value = hoy();
  $('#l-horas').value = '';
  $('#l-err').textContent = '';
  prepararQuien('#l-quien');
  infoLectura();
  $('#dlg-lectura').showModal();
  setTimeout(() => $('#l-horas').focus(), 50);
}
function infoLectura() {
  const t = tractores.find(x => x.id === $('#l-tractor').value); if (!t) return;
  const e = estimar(t), h = numero($('#l-horas').value), f = $('#l-fecha').value || hoy();
  let txt = `Última: ${num(e.ult.horas)} h el ${fmtCorta(e.ult.fecha)}`;
  const d = diasEntre(e.ult.fecha, f);
  if (!isNaN(h)) txt = `Vas a guardar ${num(h)} h · ` + txt;
  if (!isNaN(h) && d > 0 && h >= e.ult.horas) txt += ` · nuevo promedio: ${num((h - e.ult.horas) / d)} h/día`;
  $('#l-info').textContent = txt;
}
$('#l-tractor').onchange = infoLectura;
$('#l-horas').oninput = infoLectura;
$('#l-fecha').onchange = infoLectura;
$('#f-lectura').onsubmit = e => {
  e.preventDefault();
  const t = tractores.find(x => x.id === $('#l-tractor').value);
  const h = numero($('#l-horas').value), f = $('#l-fecha').value || hoy();
  if (isNaN(h) || h < 0) { $('#l-err').textContent = 'Poné las horas que marca el horómetro (solo números).'; return; }
  if (f > hoy()) { $('#l-err').textContent = 'La fecha no puede ser futura.'; return; }
  if (!tomarQuien('#l-quien', '#l-err')) return;
  // Se guarda lo que puso, con un solo toque (aunque sea menor que el dato anterior).
  const l = { id: nuevoId(), tractorId: t.id, fecha: f, horas: h, ts: Date.now() };
  store.poner('lecturas', l);
  registrarCambio('Horómetro', t.id, `${num(h)} h (${fmtCorta(f)})`, l.id);
  $('#dlg-lectura').close();
  toast(`Horómetro de ${t.nombre}: ${num(h)} h`);
};
$('#btn-quitar-filtro').onclick = () => { filtro = null; dibujarFlota(); dibujarLista(); };
$('#fab').onclick = () => abrirUso();
$('#btn-nuevo-tractor').onclick = () => abrirTractor();
$('#btn-copiar').onclick = async () => {
  const filas = [['Fecha', 'Tractor', 'Tipo', 'Horómetro inicio', 'Horómetro fin', 'Horas', 'Operador', 'Tarea', 'Lote', 'Nota']];
  for (const r of registros.filter(r => !filtro || r.tractorId === filtro).sort((a, b) => (a.fecha > b.fecha ? 1 : -1))) {
    filas.push([r.fecha, nombreT(r.tractorId), r.tipo === 'service' ? 'Service' : 'Uso', num(r.inicio), num(r.fin), r.tipo === 'service' ? '' : num(r.fin - r.inicio), r.operador, r.tarea, r.lote, r.nota]);
  }
  const txt = filas.map(f => f.map(c => String(c ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
  try { await navigator.clipboard.writeText(txt); toast('Copiado. Pegalo en Excel o Numbers.'); }
  catch { toast('No se pudo copiar en este celular.'); }
};

// ---------- instalar como app ----------
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalar = e; $('#btn-instalar').hidden = false; });
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (esIOS && !instalada) $('#btn-instalar').hidden = false;
$('#btn-instalar').onclick = async () => {
  if (promptInstalar) { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; $('#btn-instalar').hidden = true; }
  else toast('En Safari: tocá Compartir y después «Agregar a pantalla de inicio».');
};
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Si se instala una versión nueva mientras la app está abierta, recarga una vez para mostrarla.
  const habia = !!navigator.serviceWorker.controller;
  let recargo = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !recargo) { recargo = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}

// ---------- arranque ----------
// ---------- historial cargado por Claude (datos/historial.json) ----------
// Services y lecturas que Lucas manda por el chat. Se suman a lo de la base y los ven todos.
let base = { tractores: [], registros: [], lecturas: [], paradas: [] }, historial = { services: [], lecturas: [] };
const normNombre = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
function idDe(e) {
  if (e.tractorId && base.tractores.some(t => t.id === e.tractorId)) return e.tractorId;
  const n = normNombre(e.tractor);
  return base.tractores.find(t => normNombre(t.nombre) === n)?.id || 'sin:' + n;
}
function combinar() {
  tractores = base.tractores;
  const sv = (historial.services || []).filter(e => e && e.id && e.fecha && !isNaN(numero(e.horas))).map(e => ({
    id: 'cl-' + e.id, tipo: 'service', tractorId: idDe(e), tractorNombre: e.tractor, fecha: e.fecha, inicio: numero(e.horas), fin: numero(e.horas),
    operador: '', tarea: 'Service', lote: '', nota: String(e.nota || ''), ts: Date.parse(e.fecha) || 0, fuente: 'claude',
    fotoUrl: fotoOk(e.foto) ? e.foto : '', mini: ''
  }));
  const lc = (historial.lecturas || []).filter(e => e && e.id && e.fecha && !isNaN(numero(e.horas))).map(e => ({
    id: 'cl-' + e.id, tractorId: idDe(e), fecha: e.fecha, horas: numero(e.horas), ts: Date.parse(e.fecha) || 0, fuente: 'claude'
  }));
  // Services del chat que Lucas borró o modificó desde la app.
  const ocultas = new Set((base.registros || []).filter(r => r.tipo === 'oculta').map(r => r.oculta));
  // Services viejos que quedaron en la lista pública: se mudan a la parte privada (ver migrarServices).
  const priv = base.services || [];
  for (const r of priv) if (r.tipo === 'oculta') ocultas.add(r.oculta);
  const idsPriv = new Set(priv.map(r => r.id));
  const usos = (base.registros || []).filter(r => r.tipo !== 'oculta' && !idsPriv.has(r.id));
  registros = usos.concat(priv.filter(r => r.tipo === 'service'), sv.filter(r => !ocultas.has(r.id)));
  migrarServices();
  limpiarNombres();
  lecturas = (base.lecturas || []).concat(lc);
  paradas = base.paradas || [];
  dibujar();
}
// ---------- services privados ----------
// Cada service se guarda en 'services' (solo Lucas). Lo que ven todos queda en la ficha del tractor
// (último service) y como lectura del horómetro ese día, sin el detalle ni la foto.
const svDe = tid => registros.filter(r => r.tipo === 'service' && r.tractorId === tid);
function sincronizarTractor(tid, lista) {
  const t = base.tractores.find(x => x.id === tid); if (!t) return;
  if (!puedeEditar) {
    const m = { v: +t.ultimoService || 0, f: t.ultimoServiceFecha || (t.creado ? fechaLocal(new Date(t.creado)) : ''), ts: t.ultimoServiceTs || t.creado || 0 };
    const r = lista[lista.length - 1]; if (!r) return;
    if (!(r.fecha > m.f || (r.fecha === m.f && (r.ts || 0) >= m.ts))) return;
    const nuevo = { ...t, ultimoService: +r.fin, ultimoServiceFecha: r.fecha, ultimoServiceTs: r.ts || 0 };
    if (!t.ultimoServiceAlta) nuevo.ultimoServiceAlta = m;
    store.poner('tractores', nuevo);
    return;
  }
  const alta = t.ultimoServiceAlta || { v: +t.ultimoService || 0, f: t.ultimoServiceFecha || (t.creado ? fechaLocal(new Date(t.creado)) : ''), ts: t.ultimoServiceTs || t.creado || 0 };
  let m = alta;
  for (const r of lista) {
    if (isNaN(+r.fin)) continue;
    const f = String(r.fecha || ''), ts = r.ts || 0;
    if (f > m.f || (f === m.f && ts >= m.ts)) m = { v: +r.fin, f, ts };
  }
  if (t.ultimoServiceAlta && t.ultimoService === m.v && t.ultimoServiceFecha === m.f && t.ultimoServiceTs === m.ts) return;
  store.poner('tractores', { ...t, ultimoServiceAlta: alta, ultimoService: m.v, ultimoServiceFecha: m.f, ultimoServiceTs: m.ts });
}
function guardarService(r, ant) {
  store.poner('services', r);
  store.poner('lecturas', { id: 'sv-' + r.id, tractorId: r.tractorId, fecha: r.fecha, horas: r.fin, ts: r.ts || Date.now(), deService: true });
  const quitar = new Set([r.id, ant?.id].filter(Boolean));
  if (ant && ant.tractorId !== r.tractorId) sincronizarTractor(ant.tractorId, svDe(ant.tractorId).filter(x => !quitar.has(x.id)));
  sincronizarTractor(r.tractorId, svDe(r.tractorId).filter(x => !quitar.has(x.id)).concat(r));
}
function borrarService(r) {
  store.borrar('services', r.id); store.borrar('registros', r.id); store.borrar('lecturas', 'sv-' + r.id);
  if (r.fotoId) store.borrar('fotos', r.fotoId);
  sincronizarTractor(r.tractorId, svDe(r.tractorId).filter(x => x.id !== r.id));
}
// Quién cargó una lectura (solo para Lucas).
function quienCargo(id) {
  const c = (base.cambios || []).filter(x => x.ref === id && x.accion === 'Horómetro').sort((a, b) => b.ts - a.ts)[0];
  return c ? c.nombre : '';
}
// Lecturas viejas que guardaron el nombre a la vista: el nombre pasa al registro privado.
let limpiando = false;
function limpiarNombres() {
  if (limpiando || !puedeEditar || !base.privOk) return;
  const con = (base.lecturas || []).filter(l => l.por);
  if (!con.length) return;
  limpiando = true;
  Promise.all(con.map(l => store.ponerSeguro('cambios', { id: 'por-' + l.id, ts: l.ts || Date.now(), accion: 'Horómetro', tractorId: l.tractorId, detalle: `${num(l.horas)} h (${fmtCorta(l.fecha)})`, ref: l.id, nombre: l.por })
    .then(() => { const { por, ...sin } = l; return store.ponerSeguro('lecturas', sin); })))
    .catch(() => {}).finally(() => setTimeout(() => { limpiando = false; }, 5000));
}
// ---------- registro de cambios (solo Lucas) ----------
function dibujarCambios() {
  const el = $('#vista-cambios'); if (!el) return;
  if (!puedeEditar) { el.innerHTML = ''; return; }
  const ids = new Set(visibles().map(t => t.id));
  const l = (base.cambios || []).filter(c => centroSel === 'Todos' || ids.has(c.tractorId)).sort((a, b) => b.ts - a.ts).slice(0, 400);
  let html = `<h2>Quién hizo cada cambio</h2><p class="r-nota">Esto lo ves solo vos.</p>`, dia = '';
  if (!l.length) html += `<p class="sin">Todavía no hay cambios anotados.</p>`;
  else {
    html += `<div class="cambios">`;
    for (const c of l) {
      const d = new Date(c.ts), f = fechaLocal(d);
      if (f !== dia) { dia = f; html += `<div class="dia">${esc(fmtDia(f))}</div>`; }
      html += `<div class="cb"><span class="cb-h">${esc(d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }))}</span>
        <span class="cb-t"><b>${esc(c.nombre || '—')}</b> · ${esc(c.accion)} · ${esc(nombreT(c.tractorId))}<small>${esc(c.detalle || '')}${c.email && c.email !== c.nombre ? ' · ' + esc(c.email) : ''}</small></span></div>`;
    }
    html += `</div>`;
  }
  el.innerHTML = html;
}
let migrando = false;
function migrarServices() {
  if (migrando || !puedeEditar || !base.privOk) return;
  const viejos = (base.registros || []).filter(r => r.tipo === 'service' || r.tipo === 'oculta');
  if (!viejos.length) return;
  migrando = true;
  const tids = new Set(viejos.filter(r => r.tipo === 'service').map(r => r.tractorId));
  for (const tid of tids) sincronizarTractor(tid, registros.filter(r => r.tipo === 'service' && r.tractorId === tid));
  // Se borra de la lista pública solo cuando la copia privada quedó guardada.
  Promise.all(viejos.map(r => store.ponerSeguro('services', r).then(() => {
    if (r.tipo === 'service') store.poner('lecturas', { id: 'sv-' + r.id, tractorId: r.tractorId, fecha: r.fecha, horas: r.fin, ts: r.ts || Date.now(), deService: true });
    store.borrar('registros', r.id);
  }))).catch(() => {}).finally(() => setTimeout(() => { migrando = false; }, 5000));
}
async function cargarHistorial() {
  try {
    const r = await fetch('datos/historial.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    historial = { services: Array.isArray(j.services) ? j.services : [], lecturas: Array.isArray(j.lecturas) ? j.lecturas : [] };
    combinar();
  } catch {}
}

async function iniciar() {
  try {
    store = window.FIREBASE_CONFIG ? await storeFirebase(window.FIREBASE_CONFIG) : storeLocal();
  } catch (e) {
    mostrarAviso('No se pudo conectar con la base compartida. Uso el modo prueba en este celular.');
    store = storeLocal();
  }
  if (store.modo === 'nube' && !firebase.auth().currentUser) ponerRol('ver');
  actualizarModo();
  store.escuchar(d => { base = d; combinar(); });
  cargarHistorial();
}
iniciar();
}
