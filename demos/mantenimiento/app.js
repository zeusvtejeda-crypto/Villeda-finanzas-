/* Demo: recordatorios de mantenimiento (2, 4 o 6 meses) + bitácora y alertas al dueño.
   Datos ficticios guardados sólo en este navegador (localStorage). Sin servidor. */
(() => {
  'use strict';
  const N = window.NEGOCIO || { nombre: 'Demo', lada: '322', dueno: 'Dueño' };
  const CLAVE = 'demo-mantenimiento-v1';
  const TIPOS = ['Minisplit', 'Aire de ventana', 'Aire tipo paquete', 'Refrigerador', 'Congelador', 'Cámara fría', 'Enfriador comercial', 'Fábrica de hielo'];
  const FRECS = [2, 4, 6];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  // ------------------------------------------------------------ utilidades
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id = () => Math.random().toString(36).slice(2, 10);
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const sumarMeses = (d, n) => { const r = new Date(d); const dia = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + n); r.setDate(Math.min(dia, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate())); return r; };
  const sumarDias = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
  const fecha = (s) => { const d = typeof s === 'string' ? deIso(s) : s; return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
  const fechaHora = (t) => { const d = new Date(t); return `${d.getDate()} ${MESES[d.getMonth()]} · ${d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`; };
  const dias = (d) => Math.round((d - hoy()) / 864e5);
  const mxn = (n) => '$' + Number(n || 0).toLocaleString('es-MX');

  // ------------------------------------------------------------ datos ficticios
  function semilla() {
    const usuarios = [
      { id: 'dueno', nombre: N.dueno || 'Dueño', rol: 'dueno' },
      { id: 'ana', nombre: 'Ana (admin)', rol: 'admin' },
      { id: 'luis', nombre: 'Luis (recepción)', rol: 'admin' },
    ];
    const base = [
      ['Hotel Playa Sol', 'Av. Francisco Medina Ascencio 1520', [['Minisplit', 'Carrier 2 ton', 'Lobby', 2, -9], ['Cámara fría', 'Bohn', 'Cocina', 2, 3], ['Fábrica de hielo', 'Scotsman', 'Bar', 4, 20]]],
      ['Restaurante El Malecón', 'Paseo Díaz Ordaz 640', [['Refrigerador', 'Imbera', 'Barra', 2, -2], ['Congelador', 'Torrey', 'Bodega', 4, 12]]],
      ['María González', 'Fluvial Vallarta, calle Sierra 21', [['Minisplit', 'Mirage 1 ton', 'Recámara', 6, 5], ['Minisplit', 'Mirage 1.5 ton', 'Sala', 6, 5]]],
      ['Clínica Dental Sonrisa', 'Versalles, calle Niza 300', [['Minisplit', 'LG 1.5 ton', 'Consultorio 1', 4, -15], ['Minisplit', 'LG 1.5 ton', 'Consultorio 2', 4, -15]]],
      ['Carnicería Don Pepe', 'Ixtapa, calle Morelos 88', [['Enfriador comercial', 'Imbera', 'Mostrador', 2, 1], ['Cámara fría', 'Bohn', 'Trastienda', 2, 26]]],
      ['Jorge Ramírez', 'Mojoneras, calle Pino 14', [['Aire de ventana', 'Frigidaire', 'Recámara', 6, 45]]],
      ['Oficinas Grupo Bahía', 'Marina Vallarta, Torre B piso 3', [['Aire tipo paquete', 'Trane 5 ton', 'Azotea', 4, 9], ['Minisplit', 'Gree 1 ton', 'Site', 2, -30]]],
      ['Paletería La Michoacana', 'Centro, Juárez 410', [['Congelador', 'Metalfrío', 'Exhibidor', 2, 17]]],
      ['Laura Torres', 'Bucerías, calle Lázaro Cárdenas 9', [['Minisplit', 'Midea 1 ton', 'Estudio', 6, 70]]],
      ['Gimnasio Fuerza Total', 'Pitillal, Av. Las Torres 220', [['Minisplit', 'York 2 ton', 'Área de pesas', 2, 6], ['Minisplit', 'York 2 ton', 'Cardio', 2, 6]]],
    ];
    const clientes = [], equipos = [], servicios = [];
    base.forEach(([nombre, dir, eqs], i) => {
      const c = { id: id(), nombre, tel: `${N.lada || '322'}555${String(1000 + i * 37).slice(-4)}`, dir, notas: '' };
      clientes.push(c);
      eqs.forEach(([tipo, marca, ubicacion, frecuencia, enDias]) => {
        const proximo = sumarDias(hoy(), enDias);
        const ultimo = sumarMeses(proximo, -frecuencia);
        const e = { id: id(), clienteId: c.id, tipo, marca, ubicacion, frecuencia, ultimo: iso(ultimo), recordado: '' };
        equipos.push(e);
        servicios.push({ id: id(), equipoId: e.id, fecha: e.ultimo, tecnico: 'Técnico 1', notas: 'Limpieza general y revisión de gas.', costo: 650 });
      });
    });
    const hace = (min) => new Date(Date.now() - min * 6e4).toISOString();
    const bitacora = [
      { id: id(), t: hace(35), usuario: 'ana', accion: 'Editó cliente', detalle: clientes[1].nombre, cambios: [{ campo: 'Teléfono', antes: '3225550999', despues: clientes[1].tel }], leida: false },
      { id: id(), t: hace(80), usuario: 'luis', accion: 'Registró servicio', detalle: `${clientes[4].nombre} · Enfriador comercial`, cambios: [{ campo: 'Costo', antes: '', despues: mxn(850) }], leida: false },
      { id: id(), t: hace(60 * 20), usuario: 'ana', accion: 'Cambió frecuencia', detalle: `${clientes[0].nombre} · Minisplit (Lobby)`, cambios: [{ campo: 'Frecuencia', antes: 'Cada 4 meses', despues: 'Cada 2 meses' }], leida: true },
      { id: id(), t: hace(60 * 26), usuario: 'luis', accion: 'Agregó cliente', detalle: clientes[9].nombre, cambios: [], leida: true },
    ];
    return { usuarios, actual: 'ana', clientes, equipos, servicios, bitacora, ajustes: { alertaWhatsDueno: true, alertaCorreoDueno: false }, creado: iso(hoy()) };
  }

  let S;
  try { S = JSON.parse(localStorage.getItem(CLAVE)); } catch { S = null; }
  if (!S || !S.clientes) S = semilla();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* modo privado */ } };

  const yo = () => S.usuarios.find((u) => u.id === S.actual) || S.usuarios[0];
  const esDueno = () => yo().rol === 'dueno';
  const nombreUsuario = (uid) => (S.usuarios.find((u) => u.id === uid) || { nombre: uid }).nombre;
  const cliente = (cid) => S.clientes.find((c) => c.id === cid);
  const proximo = (e) => sumarMeses(deIso(e.ultimo), e.frecuencia);
  function estado(e) {
    const d = dias(proximo(e));
    if (d < 0) return { clase: 'vencido', txt: `Vencido hace ${-d} día${d === -1 ? '' : 's'}`, d };
    if (d === 0) return { clase: 'vencido', txt: 'Toca hoy', d };
    if (d <= 7) return { clase: 'semana', txt: `En ${d} día${d === 1 ? '' : 's'}`, d };
    if (d <= 30) return { clase: 'mes', txt: `En ${d} días`, d };
    return { clase: 'aldia', txt: 'Al día', d };
  }
  const sinLeer = () => S.bitacora.filter((b) => !b.leida).length;

  // ------------------------------------------------------------ bitácora + alertas al dueño
  function registrar(accion, detalle, cambios = [], extra = {}) {
    const u = yo();
    const ent = { id: id(), t: new Date().toISOString(), usuario: u.id, accion, detalle, cambios, leida: u.rol === 'dueno', ...extra };
    S.bitacora.unshift(ent);
    guardar();
    if (u.rol !== 'dueno') {
      const canales = [S.ajustes.alertaWhatsDueno && 'WhatsApp', S.ajustes.alertaCorreoDueno && 'correo'].filter(Boolean);
      toast(`📲 Alerta al dueño${canales.length ? ' por ' + canales.join(' y ') : ''}: ${u.nombre} · ${accion} — ${detalle}`, 'dueno');
    }
    pintarCabecera();
  }
  const difs = (antes, despues, etiquetas) => Object.keys(etiquetas)
    .filter((k) => String(antes[k] ?? '') !== String(despues[k] ?? ''))
    .map((k) => ({ campo: etiquetas[k], antes: fmtCampo(k, antes[k]), despues: fmtCampo(k, despues[k]) }));
  const fmtCampo = (k, v) => (k === 'frecuencia' ? `Cada ${v} meses` : k === 'ultimo' && v ? fecha(v) : v ?? '');

  // ------------------------------------------------------------ interfaz base
  function toast(msg, cls = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + cls; t.textContent = msg;
    $('#toasts').append(t);
    setTimeout(() => t.remove(), 4200);
  }
  function pintarCabecera() {
    $('#nombreNegocio').textContent = N.nombre;
    document.title = `${N.nombre} · Mantenimientos (demo)`;
    const sel = $('#selUsuario');
    sel.innerHTML = S.usuarios.map((u) => `<option value="${u.id}"${u.id === S.actual ? ' selected' : ''}>${u.rol === 'dueno' ? '👑 ' : ''}${esc(u.nombre)}</option>`).join('');
    const n = sinLeer();
    $('#btnCampana').hidden = !esDueno();
    $('#cuentaAlertas').hidden = !n; $('#cuentaAlertas').textContent = n;
    const tabs = [['inicio', '🏠', 'Inicio'], ['recordatorios', '⏰', 'Recordatorios'], ['clientes', '👥', 'Clientes']];
    if (esDueno()) tabs.push(['historial', '📜', 'Historial']);
    tabs.push(['ajustes', '⚙️', 'Ajustes']);
    const actual = (location.hash.slice(1) || 'inicio').split('/')[0];
    $('#menu').innerHTML = tabs.map(([r, i, t]) => `<a href="#${r}"${actual === r || (r === 'clientes' && actual === 'cliente') ? ' aria-current="page"' : ''}><i aria-hidden="true">${i}</i>${t}${r === 'historial' && n ? `<span class="punto">${n}</span>` : ''}</a>`).join('');
  }

  // Modal genérico: campos [{n, l, t, v, ops, req}] → promesa con valores o null.
  function formulario(titulo, campos, txtOk = 'Guardar', htmlExtra = '') {
    return new Promise((res) => {
      const dlg = $('#modal'), f = $('#modalForm');
      f.innerHTML = `<h2>${esc(titulo)}</h2>${htmlExtra}${campos.map((c) => {
        const atr = `name="${c.n}"${c.req ? ' required' : ''}`;
        if (c.t === 'select') return `<label class="campo">${esc(c.l)}<select ${atr}>${c.ops.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(c.v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
        if (c.t === 'textarea') return `<label class="campo">${esc(c.l)}<textarea ${atr} rows="3">${esc(c.v)}</textarea></label>`;
        return `<label class="campo">${esc(c.l)}<input ${atr} type="${c.t || 'text'}" value="${esc(c.v)}"${c.t === 'tel' ? ' inputmode="tel"' : ''}${c.max ? ` max="${c.max}"` : ''}></label>`;
      }).join('')}<div class="pie-modal"><button class="btn" value="cancelar" formnovalidate>Cancelar</button>${txtOk ? `<button class="btn prim" value="ok">${esc(txtOk)}</button>` : ''}</div>`;
      dlg.onclose = () => {
        if (dlg.returnValue !== 'ok') return res(null);
        const fd = new FormData(f); const r = {};
        campos.forEach((c) => { r[c.n] = String(fd.get(c.n) ?? '').trim(); });
        res(r);
      };
      dlg.returnValue = '';
      dlg.showModal();
      const primero = f.querySelector('input,select,textarea'); if (primero) primero.focus();
    });
  }

  // ------------------------------------------------------------ tarjeta de equipo
  function tarjetaEquipo(e, conCliente = true) {
    const c = cliente(e.clienteId), st = estado(e);
    return `<li class="item"><div class="fila"><div>${conCliente ? `<h3><a href="#cliente/${c.id}">${esc(c.nombre)}</a></h3><p>${esc(e.tipo)} · ${esc(e.marca)} · ${esc(e.ubicacion)}</p>` : `<h3>${esc(e.tipo)} · ${esc(e.ubicacion)}</h3><p>${esc(e.marca)}</p>`}
      <p>Cada ${e.frecuencia} meses · último ${fecha(e.ultimo)} · próximo <b>${fecha(proximo(e))}</b></p>${e.recordado ? `<p>✅ Recordatorio enviado el ${fecha(e.recordado)}</p>` : ''}</div>
      <span class="chip ${st.clase}">${st.txt}</span></div>
      <div class="botones"><button class="btn wa" data-acc="recordar" data-id="${e.id}">WhatsApp al cliente</button><button class="btn prim" data-acc="servicio" data-id="${e.id}">Registrar servicio</button>${conCliente ? '' : `<button class="btn" data-acc="editar-equipo" data-id="${e.id}">Editar</button><button class="btn peligro" data-acc="borrar-equipo" data-id="${e.id}">Eliminar</button>`}</div></li>`;
  }
  const porFecha = (a, b) => proximo(a) - proximo(b);

  // ------------------------------------------------------------ vistas
  const V = {};
  V.inicio = () => {
    const eqs = S.equipos.slice().sort(porFecha);
    const cnt = (f) => eqs.filter(f).length;
    const venc = cnt((e) => estado(e).d <= 0), sem = cnt((e) => estado(e).clase === 'semana'), mes = cnt((e) => estado(e).clase === 'mes');
    const urg = eqs.filter((e) => estado(e).d <= 30).slice(0, 6);
    return `<h1>Hola, ${esc(yo().nombre.split(' ')[0])}</h1><p class="sub">${esc(N.giro || '')} · ${fecha(hoy())}</p>
      ${esDueno() ? `<div class="aviso-rol">👑 Vista del dueño: ves <b>todo lo que hace tu equipo</b>. Tienes <b>${sinLeer()}</b> alerta${sinLeer() === 1 ? '' : 's'} sin revisar. <a href="#historial">Ver historial</a></div>` : `<div class="aviso-rol">👤 Estás como <b>${esc(yo().nombre)}</b>. Cada cambio que hagas le llega como alerta al dueño y queda en el historial.</div>`}
      <div class="kpis"><a class="kpi rojo" href="#recordatorios/vencido"><b>${venc}</b><span>Vencidos / hoy</span></a><a class="kpi naranja" href="#recordatorios/semana"><b>${sem}</b><span>Esta semana</span></a><a class="kpi amarillo" href="#recordatorios/mes"><b>${mes}</b><span>Este mes</span></a><a class="kpi" href="#clientes"><b>${S.equipos.length}</b><span>Equipos · ${S.clientes.length} clientes</span></a></div>
      <h2>Lo más urgente</h2>${urg.length ? `<ul class="lista">${urg.map((e) => tarjetaEquipo(e)).join('')}</ul>` : '<p class="vacio">Nada pendiente en los próximos 30 días. 🎉</p>'}`;
  };
  V.recordatorios = (filtro = 'todos') => {
    const F = [['todos', 'Todos'], ['vencido', 'Vencidos'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['aldia', 'Al día'], ['f2', 'Cada 2 meses'], ['f4', 'Cada 4 meses'], ['f6', 'Cada 6 meses']];
    const ok = (e) => filtro === 'todos' || (filtro[0] === 'f' ? e.frecuencia === Number(filtro.slice(1)) : estado(e).clase === filtro);
    const eqs = S.equipos.filter(ok).sort(porFecha);
    return `<h1>Recordatorios</h1><p class="sub">Cada equipo tiene su frecuencia (2, 4 o 6 meses). Al registrar el servicio, el siguiente se calcula solo.</p>
      <div class="filtros">${F.map(([v, t]) => `<button data-acc="filtro" data-id="${v}" aria-pressed="${v === filtro}">${t}</button>`).join('')}</div>
      ${eqs.length ? `<ul class="lista">${eqs.map((e) => tarjetaEquipo(e)).join('')}</ul>` : '<p class="vacio">Sin equipos en este filtro.</p>'}`;
  };
  V.clientes = () => `<h1>Clientes</h1><div class="barra-herr"><input type="search" id="buscar" placeholder="Buscar cliente, colonia o teléfono" aria-label="Buscar cliente"><button class="btn prim" data-acc="nuevo-cliente">+ Cliente</button></div><ul class="lista" id="listaClientes">${listaClientes('')}</ul>`;
  function listaClientes(q) {
    q = q.toLowerCase();
    const cs = S.clientes.filter((c) => !q || `${c.nombre} ${c.dir} ${c.tel}`.toLowerCase().includes(q)).sort((a, b) => a.nombre.localeCompare(b.nombre));
    if (!cs.length) return '<li class="vacio">Sin resultados.</li>';
    return cs.map((c) => {
      const eqs = S.equipos.filter((e) => e.clienteId === c.id).sort(porFecha);
      const st = eqs.length ? estado(eqs[0]) : null;
      return `<li class="item"><a href="#cliente/${c.id}" style="color:inherit;text-decoration:none;display:block"><div class="fila"><div><h3>${esc(c.nombre)}</h3><p>${esc(c.dir)}</p><p>${eqs.length} equipo${eqs.length === 1 ? '' : 's'}${eqs.length ? ` · próximo ${fecha(proximo(eqs[0]))}` : ''}</p></div>${st ? `<span class="chip ${st.clase}">${st.txt}</span>` : ''}</div></a></li>`;
    }).join('');
  }
  V.cliente = (cid) => {
    const c = cliente(cid);
    if (!c) return '<a class="volver" href="#clientes">← Clientes</a><p class="vacio">Este cliente ya no existe.</p>';
    const eqs = S.equipos.filter((e) => e.clienteId === c.id).sort(porFecha);
    const ids = new Set(eqs.map((e) => e.id));
    const serv = S.servicios.filter((s) => ids.has(s.equipoId)).sort((a, b) => b.fecha.localeCompare(a.fecha));
    return `<a class="volver" href="#clientes">← Clientes</a><div class="ficha"><h1 style="margin-top:0">${esc(c.nombre)}</h1><p>📞 <a href="tel:${esc(c.tel)}">${esc(c.tel)}</a></p><p>📍 ${esc(c.dir)}</p>${c.notas ? `<p>📝 ${esc(c.notas)}</p>` : ''}
      <div class="botones" style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.7rem"><button class="btn" data-acc="editar-cliente" data-id="${c.id}">Editar</button><button class="btn prim" data-acc="nuevo-equipo" data-id="${c.id}">+ Equipo</button><button class="btn peligro" data-acc="borrar-cliente" data-id="${c.id}">Eliminar cliente</button></div></div>
      <h2>Equipos</h2>${eqs.length ? `<ul class="lista">${eqs.map((e) => tarjetaEquipo(e, false)).join('')}</ul>` : '<p class="vacio">Sin equipos. Agrega el primero.</p>'}
      <h2>Servicios realizados</h2>${serv.length ? `<ul class="lista">${serv.map((s) => { const e = S.equipos.find((x) => x.id === s.equipoId); return `<li class="item"><div class="fila"><div><h3>${fecha(s.fecha)} · ${esc(e ? e.tipo + ' (' + e.ubicacion + ')' : 'Equipo')}</h3><p>${esc(s.tecnico)}${s.notas ? ' · ' + esc(s.notas) : ''}</p></div><b>${mxn(s.costo)}</b></div></li>`; }).join('')}</ul>` : '<p class="vacio">Aún no hay servicios.</p>'}`;
  };
  V.historial = (quien = 'todos') => {
    if (!esDueno()) return '<p class="vacio">🔒 Sólo el dueño ve el historial completo.</p>';
    const L = S.bitacora.filter((b) => quien === 'todos' || b.usuario === quien);
    const F = [['todos', 'Todos'], ...S.usuarios.map((u) => [u.id, u.nombre])];
    return `<h1>Historial</h1><p class="sub">Cada acción del sistema: quién, qué, cuándo y qué cambió. Tu equipo no puede borrarlo.</p>
      <div class="barra-herr"><button class="btn prim" data-acc="leidas">Marcar todo como revisado</button></div>
      <div class="filtros">${F.map(([v, t]) => `<button data-acc="filtro-hist" data-id="${v}" aria-pressed="${v === quien}">${esc(t)}</button>`).join('')}</div>
      ${L.length ? `<ul class="lista">${L.map((b) => `<li class="item log${b.leida ? '' : ' nueva'}"><div class="fila"><div><p><span class="quien">${esc(nombreUsuario(b.usuario))}</span> · ${esc(b.accion)}</p><h3>${esc(b.detalle)}</h3></div><span class="chip ${b.leida ? 'aldia' : 'vencido'}">${b.leida ? fechaHora(b.t) : 'Nuevo'}</span></div>
        ${b.cambios && b.cambios.length ? `<ul class="cambios">${b.cambios.map((c) => `<li><b>${esc(c.campo)}:</b> ${c.antes !== '' ? `<del>${esc(c.antes)}</del> → ` : ''}<ins>${esc(c.despues)}</ins></li>`).join('')}</ul>` : ''}
        ${!b.leida ? `<p>${fechaHora(b.t)}</p>` : ''}${b.respaldo && !b.restaurado ? `<div class="botones"><button class="btn" data-acc="restaurar" data-id="${b.id}">↩︎ Restaurar lo eliminado</button></div>` : ''}${b.restaurado ? '<p>↩︎ Restaurado por el dueño.</p>' : ''}</li>`).join('')}</ul>` : '<p class="vacio">Sin movimientos.</p>'}`;
  };
  V.ajustes = () => `<h1>Ajustes</h1>
    ${esDueno() ? `<h2>Alertas al dueño</h2><label class="interruptor">Avisarme por WhatsApp cada cambio de mi equipo<input type="checkbox" data-acc="aj" data-id="alertaWhatsDueno"${S.ajustes.alertaWhatsDueno ? ' checked' : ''}></label><label class="interruptor">Avisarme por correo<input type="checkbox" data-acc="aj" data-id="alertaCorreoDueno"${S.ajustes.alertaCorreoDueno ? ' checked' : ''}></label>
    <h2>Usuarios</h2><ul class="lista">${S.usuarios.map((u) => `<li class="item"><div class="fila"><div><h3>${esc(u.nombre)}</h3><p>${u.rol === 'dueno' ? 'Dueño · ve todo y recibe alertas' : 'Administrativo · sus cambios se reportan al dueño'}</p></div></div></li>`).join('')}</ul>` : '<p class="aviso-rol">🔒 Los ajustes de alertas y usuarios sólo los cambia el dueño.</p>'}
    <h2>Demo</h2><div class="item"><p>Esta demostración usa datos ficticios guardados sólo en este dispositivo. En la versión real: acceso con usuario y contraseña, datos en la nube, alertas reales por WhatsApp/correo y recordatorios automáticos a los clientes.</p><div class="botones"><button class="btn peligro" data-acc="reiniciar">Reiniciar demo</button></div></div>
    <p class="sub" style="margin-top:1rem">Demo preparada por VILLEDA · villeda.com.mx</p>`;

  // ------------------------------------------------------------ acciones
  const etqCliente = { nombre: 'Nombre', tel: 'Teléfono', dir: 'Dirección', notas: 'Notas' };
  const etqEquipo = { tipo: 'Tipo', marca: 'Marca/modelo', ubicacion: 'Ubicación', frecuencia: 'Frecuencia', ultimo: 'Último servicio' };
  const camposCliente = (c = {}) => [{ n: 'nombre', l: 'Nombre o negocio', v: c.nombre, req: true }, { n: 'tel', l: 'Teléfono (10 dígitos)', t: 'tel', v: c.tel, req: true }, { n: 'dir', l: 'Dirección', v: c.dir }, { n: 'notas', l: 'Notas', t: 'textarea', v: c.notas }];
  const camposEquipo = (e = {}) => [{ n: 'tipo', l: 'Tipo de equipo', t: 'select', v: e.tipo || TIPOS[0], ops: TIPOS.map((t) => [t, t]) }, { n: 'marca', l: 'Marca / modelo', v: e.marca }, { n: 'ubicacion', l: 'Ubicación', v: e.ubicacion, req: true }, { n: 'frecuencia', l: 'Mantenimiento cada', t: 'select', v: e.frecuencia || 4, ops: FRECS.map((f) => [f, `${f} meses`]) }, { n: 'ultimo', l: 'Último mantenimiento', t: 'date', v: e.ultimo || iso(hoy()), max: iso(hoy()), req: true }];
  const limpiaTel = (t) => t.replace(/\D/g, '').slice(-10);

  const ACC = {
    async 'nuevo-cliente'() {
      const r = await formulario('Nuevo cliente', camposCliente()); if (!r) return;
      const c = { id: id(), ...r, tel: limpiaTel(r.tel) }; S.clientes.push(c);
      registrar('Agregó cliente', c.nombre, difs({}, c, etqCliente)); location.hash = 'cliente/' + c.id;
    },
    async 'editar-cliente'(cid) {
      const c = cliente(cid); const r = await formulario('Editar cliente', camposCliente(c)); if (!r) return;
      const nuevo = { ...c, ...r, tel: limpiaTel(r.tel) }; const ch = difs(c, nuevo, etqCliente);
      if (!ch.length) return toast('Sin cambios.');
      Object.assign(c, nuevo); registrar('Editó cliente', c.nombre, ch); render();
    },
    async 'borrar-cliente'(cid) {
      const c = cliente(cid); const eqs = S.equipos.filter((e) => e.clienteId === cid);
      const r = await formulario(`¿Eliminar a ${c.nombre}?`, [], 'Eliminar', `<p>Se eliminarán también sus ${eqs.length} equipo(s). ${esDueno() ? '' : 'El dueño recibirá una alerta y podrá restaurarlo.'}</p>`); if (!r) return;
      S.clientes = S.clientes.filter((x) => x.id !== cid); S.equipos = S.equipos.filter((e) => e.clienteId !== cid);
      registrar('Eliminó cliente', c.nombre, [{ campo: 'Equipos eliminados', antes: '', despues: String(eqs.length) }], { respaldo: { clientes: [c], equipos: eqs } });
      location.hash = 'clientes';
    },
    async 'nuevo-equipo'(cid) {
      const r = await formulario('Nuevo equipo', camposEquipo()); if (!r) return;
      const e = { id: id(), clienteId: cid, ...r, frecuencia: Number(r.frecuencia), recordado: '' }; S.equipos.push(e);
      registrar('Agregó equipo', `${cliente(cid).nombre} · ${e.tipo} (${e.ubicacion})`, difs({}, e, etqEquipo)); render();
    },
    async 'editar-equipo'(eid) {
      const e = S.equipos.find((x) => x.id === eid); const r = await formulario('Editar equipo', camposEquipo(e)); if (!r) return;
      const nuevo = { ...e, ...r, frecuencia: Number(r.frecuencia) }; const ch = difs(e, nuevo, etqEquipo);
      if (!ch.length) return toast('Sin cambios.');
      Object.assign(e, nuevo);
      registrar(ch.length === 1 && ch[0].campo === 'Frecuencia' ? 'Cambió frecuencia' : 'Editó equipo', `${cliente(e.clienteId).nombre} · ${e.tipo} (${e.ubicacion})`, ch); render();
    },
    async 'borrar-equipo'(eid) {
      const e = S.equipos.find((x) => x.id === eid);
      const r = await formulario(`¿Eliminar ${e.tipo} (${e.ubicacion})?`, [], 'Eliminar'); if (!r) return;
      S.equipos = S.equipos.filter((x) => x.id !== eid);
      registrar('Eliminó equipo', `${cliente(e.clienteId).nombre} · ${e.tipo} (${e.ubicacion})`, [], { respaldo: { clientes: [], equipos: [e] } }); render();
    },
    async servicio(eid) {
      const e = S.equipos.find((x) => x.id === eid), c = cliente(e.clienteId);
      const r = await formulario(`Servicio · ${e.tipo} (${e.ubicacion})`, [{ n: 'fecha', l: 'Fecha del servicio', t: 'date', v: iso(hoy()), max: iso(hoy()), req: true }, { n: 'tecnico', l: 'Técnico', v: 'Técnico 1' }, { n: 'costo', l: 'Cobrado (MXN)', t: 'number', v: 650 }, { n: 'notas', l: 'Qué se hizo', t: 'textarea', v: 'Limpieza general, revisión de gas y drenaje.' }],
        'Guardar servicio', `<p>${esc(c.nombre)} · cada ${e.frecuencia} meses</p>`); if (!r) return;
      const antes = e.ultimo; S.servicios.push({ id: id(), equipoId: e.id, ...r, costo: Number(r.costo) || 0 });
      if (r.fecha > e.ultimo) e.ultimo = r.fecha;
      e.recordado = '';
      registrar('Registró servicio', `${c.nombre} · ${e.tipo} (${e.ubicacion})`, [{ campo: 'Último servicio', antes: fecha(antes), despues: fecha(e.ultimo) }, { campo: 'Próximo', antes: '', despues: fecha(proximo(e)) }, { campo: 'Cobrado', antes: '', despues: mxn(r.costo) }]);
      toast(`✅ Próximo mantenimiento: ${fecha(proximo(e))}`); render();
    },
    async recordar(eid) {
      const e = S.equipos.find((x) => x.id === eid), c = cliente(e.clienteId), st = estado(e);
      const cuando = st.d < 0 ? `le tocaba el ${fecha(proximo(e))}` : st.d === 0 ? 'le toca hoy' : `le toca el ${fecha(proximo(e))}`;
      const msg = `Hola, ${c.nombre}. Le saluda ${N.nombre}. ❄️\nSu ${e.tipo.toLowerCase()} (${e.ubicacion}) ${cuando} su mantenimiento de cada ${e.frecuencia} meses.\n¿Le agendamos una visita? Respóndanos con el día y la hora que le acomoden.`;
      const r = await formulario(`Recordatorio para ${c.nombre}`, [], 'Abrir WhatsApp', `<p class="vista-msg">${esc(msg)}</p><p class="sub" style="margin:.5rem 0 0">En la versión real también puede enviarse automático en la fecha.</p>`); if (!r) return;
      e.recordado = iso(hoy());
      registrar('Envió recordatorio', `${c.nombre} · ${e.tipo} (${e.ubicacion})`, [{ campo: 'Mensaje por WhatsApp', antes: '', despues: `al ${c.tel}` }]);
      window.open(`https://wa.me/52${limpiaTel(c.tel)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      render();
    },
    restaurar(bid) {
      const b = S.bitacora.find((x) => x.id === bid); if (!b || !b.respaldo) return;
      b.respaldo.clientes.forEach((c) => { if (!cliente(c.id)) S.clientes.push(c); });
      b.respaldo.equipos.forEach((e) => { if (!S.equipos.some((x) => x.id === e.id) && cliente(e.clienteId)) S.equipos.push(e); });
      b.restaurado = true; b.leida = true;
      registrar('Restauró', b.detalle); toast('↩︎ Restaurado.'); render();
    },
    leidas() { S.bitacora.forEach((b) => { b.leida = true; }); guardar(); pintarCabecera(); render(); },
    filtro(v) { location.hash = 'recordatorios/' + v; },
    'filtro-hist'(v) { location.hash = 'historial/' + v; },
    aj(k, el) { S.ajustes[k] = el.checked; guardar(); toast('Ajuste guardado.'); },
    async reiniciar() {
      const r = await formulario('¿Reiniciar la demo?', [], 'Reiniciar', '<p>Se borran los cambios de este dispositivo y vuelven los datos de ejemplo.</p>'); if (!r) return;
      S = semilla(); guardar(); location.hash = 'inicio'; render();
    },
  };

  // ------------------------------------------------------------ enrutado
  function render() {
    const [ruta, arg] = (location.hash.slice(1) || 'inicio').split('/');
    const fn = V[ruta] || V.inicio;
    if (ruta === 'historial' && !esDueno()) { location.hash = 'inicio'; return; }
    $('#vista').innerHTML = fn(arg ? decodeURIComponent(arg) : undefined);
    pintarCabecera();
    const b = $('#buscar'); if (b) b.oninput = () => { $('#listaClientes').innerHTML = listaClientes(b.value); };
  }
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acc]'); if (!el || el.type === 'checkbox') return;
    ev.preventDefault(); ACC[el.dataset.acc]?.(el.dataset.id, el);
  });
  document.addEventListener('change', (ev) => { const el = ev.target.closest('input[type=checkbox][data-acc]'); if (el) ACC[el.dataset.acc](el.dataset.id, el); });
  $('#selUsuario').addEventListener('change', (ev) => {
    S.actual = ev.target.value; guardar();
    toast(esDueno() ? `👑 Entraste como dueño: ${sinLeer()} alerta(s) nuevas de tu equipo.` : `Entraste como ${yo().nombre}.`);
    if (!esDueno() && location.hash.startsWith('#historial')) location.hash = 'inicio'; else render();
  });
  $('#btnCampana').addEventListener('click', () => { location.hash = 'historial'; });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
