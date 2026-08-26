/* =============================================================================
   Lo del Bori — panel de Bori

   El token de sesión vive en sessionStorage: se borra al cerrar la pestaña.
   No se guarda la contraseña en ningún lado.
   ============================================================================= */

(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s = '') => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const plata = (n) => '$' + new Intl.NumberFormat('es-UY').format(n);

  const TZ = 'America/Montevideo';
  const CLAVE_SESION = 'lodelbori.panel';

  const fmtHora = new Intl.DateTimeFormat('es-UY', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
  const fmtDia  = new Intl.DateTimeFormat('es-UY', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });

  let token = null;
  let rango = 'semana';

  const avisar = (t) => { const a = $('#panelAvisos'); if (a) a.textContent = t; };

  /* ---------------------------------------------------------------- sesión */

  function guardarSesion(datos) {
    token = datos.access_token;
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify({
      token: datos.access_token,
      vence: Date.now() + (datos.expires_in || 3600) * 1000
    }));
  }

  function recuperarSesion() {
    try {
      const g = JSON.parse(sessionStorage.getItem(CLAVE_SESION) || 'null');
      if (g && g.token && g.vence > Date.now() + 30000) { token = g.token; return true; }
    } catch { /* sesión ilegible: se vuelve a pedir el ingreso */ }
    sessionStorage.removeItem(CLAVE_SESION);
    return false;
  }

  function salir() {
    token = null;
    sessionStorage.removeItem(CLAVE_SESION);
    $('#panel').hidden = true;
    $('#ingreso').hidden = false;
    $('#iPass').value = '';
  }

  /** Si el token venció a mitad de camino, se vuelve al ingreso sin drama. */
  function manejar(e, dondeMostrar) {
    console.error('[panel]', e.codigo || '', e.message);
    if (e.codigo === '401' || e.codigo === 'PGRST301') { salir(); return true; }
    if (dondeMostrar) {
      dondeMostrar.innerHTML = `<p class="panel__vacio">No se pudo cargar. ${esc(e.message || '')}</p>`;
    }
    return false;
  }

  /* --------------------------------------------------------------- ingreso */

  $('#formIngreso').addEventListener('submit', async (e) => {
    e.preventDefault();
    const boton = $('#btnIngresar');
    const error = $('#ingresoError');
    error.textContent = '';
    boton.disabled = true; boton.textContent = 'Entrando…';

    try {
      const datos = await Api.ingresar($('#iEmail').value.trim(), $('#iPass').value);
      guardarSesion(datos);
      $('#iPass').value = '';
      entrar();
    } catch (err) {
      console.error('[panel] ingreso:', err.codigo || '', err.message);
      error.textContent = err.codigo === 'red' || err.codigo === 'timeout'
        ? 'No hay conexión con el servidor.'
        : 'Email o contraseña incorrectos.';
    } finally {
      boton.disabled = false; boton.textContent = 'Entrar';
    }
  });

  $('#btnSalir').addEventListener('click', salir);

  function entrar() {
    $('#ingreso').hidden = true;
    $('#panel').hidden = false;
    cargarAgenda();
    cargarBloqueos();
    cargarServicios();
    cargarHorarios();
  }

  /* ------------------------------------------------------------ pestañas */

  $$('.panel__tab').forEach(b => b.addEventListener('click', () => {
    $$('.panel__tab').forEach(x => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'true');
    const cual = b.dataset.tab;
    $('#tabAgenda').hidden    = cual !== 'agenda';
    $('#tabBloqueos').hidden  = cual !== 'bloqueos';
    $('#tabServicios').hidden = cual !== 'servicios';
    $('#tabHorarios').hidden  = cual !== 'horarios';
  }));

  /* -------------------------------------------------------------- agenda */

  $$('[data-rango]').forEach(b => b.addEventListener('click', () => {
    $$('[data-rango]').forEach(x => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'true');
    rango = b.dataset.rango;
    cargarAgenda();
  }));

  async function cargarAgenda() {
    const caja = $('#agendaLista');
    const dias = rango === 'hoy' ? 1 : rango === 'semana' ? 7 : 30;

    const desde = new Date(); desde.setHours(0, 0, 0, 0);
    const hasta = new Date(desde); hasta.setDate(hasta.getDate() + dias);

    caja.innerHTML = '<p class="panel__cargando micro">Cargando…</p>';

    let turnos;
    try {
      turnos = await Api.turnosDe(desde.toISOString(), hasta.toISOString(), token);
    } catch (e) { manejar(e, caja); return; }

    const activos = turnos.filter(t => t.estado === 'confirmado');
    const plataTotal = activos.reduce((s, t) => s + ((t.servicios && t.servicios.precio) || 0), 0);

    $('#agendaResumen').innerHTML = `
      <p class="panel__dato"><b>${activos.length}</b><span class="micro">turnos</span></p>
      <p class="panel__dato"><b>${plata(plataTotal)}</b><span class="micro">a facturar</span></p>
      <p class="panel__dato"><b>${turnos.length - activos.length}</b><span class="micro">cancelados</span></p>`;

    if (!turnos.length) {
      caja.innerHTML = '<p class="panel__vacio">No hay turnos en este período.</p>';
      return;
    }

    // Agrupados por día, que es como se mira una agenda
    const porDia = new Map();
    turnos.forEach(t => {
      const clave = new Date(t.inicio).toLocaleDateString('sv-SE', { timeZone: TZ });
      if (!porDia.has(clave)) porDia.set(clave, []);
      porDia.get(clave).push(t);
    });

    caja.innerHTML = [...porDia.entries()].map(([dia, lista]) => `
      <div class="panel__dia">
        <p class="panel__dia-t micro">${esc(fmtDia.format(new Date(lista[0].inicio)))}</p>
        ${lista.map(t => `
          <div class="turno${t.estado === 'cancelado' ? ' turno--cancelado' : ''}">
            <span class="turno__hora">${esc(fmtHora.format(new Date(t.inicio)))}<small>${esc(fmtHora.format(new Date(t.fin)))}</small></span>
            <span class="turno__quien">
              <b>${esc(t.nombre)}</b>
              <span class="turno__srv">${esc((t.servicios && t.servicios.nombre) || '—')} · ${plata((t.servicios && t.servicios.precio) || 0)}</span>
              ${t.notas ? `<span class="turno__notas">“${esc(t.notas)}”</span>` : ''}
            </span>
            <span class="turno__contacto">
              <a href="https://wa.me/598${esc(t.telefono.replace(/\D/g,'').replace(/^598/,'').replace(/^0/,''))}" target="_blank" rel="noopener">${esc(t.telefono)}</a>
              <a href="mailto:${esc(t.email)}">${esc(t.email)}</a>
              <span class="turno__codigo micro">${esc(t.codigo)}</span>
            </span>
            <span class="turno__acc">
              ${t.estado === 'confirmado'
                ? `<button class="turno__btn" type="button" data-cancelar="${esc(t.id)}" data-nombre="${esc(t.nombre)}">Cancelar</button>`
                : `<button class="turno__btn" type="button" data-reactivar="${esc(t.id)}">Reactivar</button>`}
            </span>
          </div>`).join('')}
      </div>`).join('');

    caja.querySelectorAll('[data-cancelar]').forEach(b => b.addEventListener('click', async () => {
      if (!confirm(`¿Cancelar el turno de ${b.dataset.nombre}?\n\nEl horario vuelve a quedar libre en la web. Avisale vos al cliente: el sistema no le manda nada.`)) return;
      b.disabled = true;
      try { await Api.cambiarEstado(b.dataset.cancelar, 'cancelado', token); avisar('Turno cancelado'); cargarAgenda(); }
      catch (e) { manejar(e); b.disabled = false; }
    }));

    caja.querySelectorAll('[data-reactivar]').forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      try { await Api.cambiarEstado(b.dataset.reactivar, 'confirmado', token); cargarAgenda(); }
      catch (e) {
        // Si mientras tanto alguien tomó ese horario, la base lo impide
        b.disabled = false;
        alert(e.codigo === '23P01'
          ? 'No se puede reactivar: ese horario ya lo tomó otra persona.'
          : 'No se pudo reactivar.');
        manejar(e);
      }
    }));
  }

  /* ------------------------------------------------------------ bloqueos */

  const hoyIso = () => new Date().toLocaleDateString('sv-SE', { timeZone: TZ });

  $('#bDesdeDia').value = hoyIso();
  $('#bHastaDia').value = hoyIso();

  $('#formBloqueo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const error = $('#bloqueoError');
    error.textContent = '';

    const desde = new Date(`${$('#bDesdeDia').value}T${$('#bDesdeHora').value}:00`);
    const hasta = new Date(`${$('#bHastaDia').value}T${$('#bHastaHora').value}:00`);

    if (isNaN(desde) || isNaN(hasta)) { error.textContent = 'Revisá las fechas.'; return; }
    if (hasta <= desde) { error.textContent = 'El final tiene que ser posterior al inicio.'; return; }

    try {
      await Api.bloquear(desde.toISOString(), hasta.toISOString(), $('#bMotivo').value.trim(), token);
      $('#bMotivo').value = '';
      avisar('Bloqueo creado');
      cargarBloqueos();
      cargarAgenda();
    } catch (err) {
      if (!manejar(err)) error.textContent = 'No se pudo crear el bloqueo.';
    }
  });

  async function cargarBloqueos() {
    const caja = $('#bloqueosLista');
    let lista;
    try { lista = await Api.bloqueos(new Date().toISOString(), token); }
    catch (e) { manejar(e, caja); return; }

    if (!lista.length) { caja.innerHTML = '<p class="panel__vacio">No hay bloqueos activos.</p>'; return; }

    caja.innerHTML = lista.map(b => `
      <div class="turno">
        <span class="turno__hora">${esc(fmtHora.format(new Date(b.inicio)))}<small>${esc(fmtHora.format(new Date(b.fin)))}</small></span>
        <span class="turno__quien">
          <b>${esc(fmtDia.format(new Date(b.inicio)))}</b>
          <span class="turno__srv">${esc(b.motivo || 'Sin motivo')}</span>
        </span>
        <span class="turno__contacto"></span>
        <span class="turno__acc">
          <button class="turno__btn" type="button" data-borrar="${esc(b.id)}">Quitar</button>
        </span>
      </div>`).join('');

    caja.querySelectorAll('[data-borrar]').forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      try { await Api.borrarBloqueo(b.dataset.borrar, token); cargarBloqueos(); }
      catch (e) { manejar(e); b.disabled = false; }
    }));
  }

  /* ----------------------------------------------------------- servicios */

  async function cargarServicios() {
    const caja = $('#serviciosLista');
    let lista;
    try { lista = await Api.servicios(); }
    catch (e) { manejar(e, caja); return; }

    caja.innerHTML = lista.map(s => `
      <form class="editable" data-slug="${esc(s.slug)}">
        <span class="editable__nombre">${esc(s.nombre)}</span>
        <label class="editable__campo">
          <span class="micro">Precio</span>
          <input type="number" name="precio" value="${s.precio}" min="0" max="99999" step="10" required>
        </label>
        <label class="editable__campo">
          <span class="micro">Minutos</span>
          <input type="number" name="duracion_min" value="${s.duracion_min}" min="5" max="480" step="5" required>
        </label>
        <button class="turno__btn" type="submit">Guardar</button>
        <span class="editable__ok" aria-live="polite"></span>
      </form>`).join('');

    caja.querySelectorAll('.editable').forEach(f => f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = f.querySelector('.editable__ok');
      const boton = f.querySelector('button');
      boton.disabled = true; ok.textContent = '';
      try {
        await Api.actualizarServicio(f.dataset.slug, {
          precio: Number(f.precio.value),
          duracion_min: Number(f.duracion_min.value)
        }, token);
        ok.textContent = 'Guardado';
        avisar('Servicio actualizado');
        setTimeout(() => { ok.textContent = ''; }, 2500);
      } catch (err) {
        if (!manejar(err)) ok.textContent = 'No se pudo guardar';
      } finally { boton.disabled = false; }
    }));
  }

  /* ------------------------------------------------------------ horarios */

  const NOMBRES = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

  async function cargarHorarios() {
    const caja = $('#horariosPanel');
    let lista;
    try { lista = await Api.horarios(); }
    catch (e) { manejar(e, caja); return; }

    const orden = [1,2,3,4,5,6,0];
    lista.sort((a,b) => orden.indexOf(a.dia_semana) - orden.indexOf(b.dia_semana));

    caja.innerHTML = lista.map(h => `
      <form class="editable" data-dia="${h.dia_semana}">
        <span class="editable__nombre">${NOMBRES[h.dia_semana]}</span>
        <label class="editable__campo">
          <span class="micro">Abre</span>
          <input type="time" name="abre" value="${h.abre ? h.abre.slice(0,5) : ''}">
        </label>
        <label class="editable__campo">
          <span class="micro">Cierra</span>
          <input type="time" name="cierra" value="${h.cierra ? h.cierra.slice(0,5) : ''}">
        </label>
        <button class="turno__btn" type="submit">Guardar</button>
        <span class="editable__ok" aria-live="polite"></span>
      </form>`).join('');

    caja.querySelectorAll('.editable').forEach(f => f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = f.querySelector('.editable__ok');
      const boton = f.querySelector('button');
      const abre = f.abre.value || null;
      const cierra = f.cierra.value || null;

      if ((abre && !cierra) || (!abre && cierra)) { ok.textContent = 'Poné las dos horas, o ninguna'; return; }
      if (abre && cierra && abre >= cierra) { ok.textContent = 'El cierre va después'; return; }

      boton.disabled = true; ok.textContent = '';
      try {
        await Api.guardarHorario(Number(f.dataset.dia), abre, cierra, token);
        ok.textContent = abre ? 'Guardado' : 'Marcado como cerrado';
        avisar('Horario actualizado');
        setTimeout(() => { ok.textContent = ''; }, 2500);
      } catch (err) {
        if (!manejar(err)) ok.textContent = 'No se pudo guardar';
      } finally { boton.disabled = false; }
    }));
  }

  /* ------------------------------------------------------------- arranque */

  if (recuperarSesion()) entrar();
})();
