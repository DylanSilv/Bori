/* =============================================================================
   Lo del Bori — reserva de turnos

   Flujo: servicio → día → hora → datos → confirmado.

   La disponibilidad NUNCA se calcula acá. El navegador pregunta y el servidor
   responde; al confirmar, el servidor vuelve a verificar por su cuenta. Entre
   que se pinta la grilla y se aprieta confirmar puede pasar cualquier cosa.
   ============================================================================= */

(() => {
  'use strict';

  const MESES = ['enero','febrero','marzo','abril','mayo','junio',
                 'julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const DIAS_CORTOS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const DIAS_LARGOS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

  const HORIZONTE_DIAS = 60;      // igual que cfg_horizonte() en la base
  const REFRESCO_MS    = 45000;   // cada cuánto se repregunta la disponibilidad

  const ERRORES = {
    no_disponible:     'Ese horario se acaba de ocupar. Elegí otro, por favor.',
    ocupado:           'Alguien reservó ese horario hace un segundo. Elegí otro.',
    servicio_invalido: 'Ese servicio ya no está disponible.',
    nombre_invalido:   'Escribí tu nombre completo.',
    telefono_invalido: 'Revisá el teléfono.',
    email_invalido:    'Revisá el email: parece que falta algo.',
    datos_invalidos:   'Algún dato quedó mal. Revisalo y probá de nuevo.',
    demasiados_turnos: 'Ya tenés tres turnos reservados. Escribinos por WhatsApp si necesitás otro.'
  };

  /* ------------------------------------------------------------- utilidades */

  // Fecha local a 'YYYY-MM-DD'. Nunca toISOString(): eso pasa a UTC y en
  // Uruguay (UTC-3) puede devolver el día anterior.
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const desdeIso = (s) => { const [a,m,d] = s.split('-').map(Number); return new Date(a, m-1, d); };
  const hoy = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
  const sumarDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
  const esc = (s='') => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
                                 .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const plata = (n) => '$' + new Intl.NumberFormat('es-UY').format(n);

  const fechaLarga = (isoStr) => {
    const d = desdeIso(isoStr);
    return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  };

  /* ------------------------------------------------------------------ estado */

  const estado = {
    abierto: false,
    paso: 1,
    servicios: [],
    servicio: null,
    mes: null,            // Date, primer día del mes visible
    diasConCupo: new Set(),
    fecha: null,
    horas: [],
    hora: null,
    resultado: null,
    disparadorPrevio: null,
    timerRefresco: null,
    cargando: false
  };

  let raiz = null;

  /* --------------------------------------------------------------- armazón */

  function construir() {
    raiz = document.createElement('div');
    raiz.className = 'rsv';
    raiz.id = 'reserva';
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-labelledby', 'rsvTitulo');
    raiz.hidden = true;
    raiz.innerHTML = `
      <div class="rsv__barra">
        <p class="micro rsv__paso" id="rsvPaso">01 / Servicio</p>
        <p class="micro rsv__marca" id="rsvTitulo">Reservar turno</p>
        <button class="rsv__cerrar" type="button" id="rsvCerrar" aria-label="Cerrar la reserva">
          <span class="micro">Cerrar</span> <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div class="rsv__cuerpo" id="rsvCuerpo"></div>
      <div class="rsv__pie" id="rsvPie"></div>
      <p class="sr-only" aria-live="polite" id="rsvAvisos"></p>
    `;
    document.body.appendChild(raiz);

    raiz.querySelector('#rsvCerrar').addEventListener('click', cerrar);
    raiz.addEventListener('keydown', alTeclear);

    // Si vuelve a la pestaña, la disponibilidad puede haber cambiado
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && estado.abierto && estado.paso === 3) cargarHoras();
    });
  }

  const avisar = (texto) => { const a = raiz.querySelector('#rsvAvisos'); if (a) a.textContent = texto; };

  /* ------------------------------------------------------------ abrir/cerrar */

  async function abrir(slugPreseleccionado) {
    if (!raiz) construir();
    estado.disparadorPrevio = document.activeElement;
    estado.abierto = true;
    raiz.hidden = false;
    document.body.classList.add('rsv-abierta');

    if (!estado.servicios.length) {
      pintarCargando('Buscando los servicios…');
      try {
        estado.servicios = await Api.servicios();
      } catch (e) {
        pintarError('No pudimos cargar los servicios.', e);
        return;
      }
    }

    const pre = slugPreseleccionado && estado.servicios.find(s => s.slug === slugPreseleccionado);
    if (pre) { estado.servicio = pre; irA(2); } else { estado.servicio = null; irA(1); }
  }

  function cerrar() {
    estado.abierto = false;
    raiz.hidden = true;
    document.body.classList.remove('rsv-abierta');
    clearInterval(estado.timerRefresco);
    estado.timerRefresco = null;
    if (estado.disparadorPrevio && estado.disparadorPrevio.focus) estado.disparadorPrevio.focus();
  }

  function reiniciar() {
    estado.servicio = null; estado.fecha = null; estado.hora = null;
    estado.resultado = null; estado.diasConCupo = new Set(); estado.horas = [];
  }

  function alTeclear(e) {
    if (e.key === 'Escape') { e.stopPropagation(); cerrar(); return; }
    if (e.key !== 'Tab') return;
    // Encierro del foco: mientras el diálogo está abierto, el tabulador no sale
    const focos = raiz.querySelectorAll('button:not([disabled]), [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
    if (!focos.length) return;
    const primero = focos[0], ultimo = focos[focos.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }

  /* ------------------------------------------------------------- navegación */

  const ETIQUETAS = { 1: 'Servicio', 2: 'Día', 3: 'Hora', 4: 'Tus datos', 5: 'Listo' };

  function irA(paso) {
    estado.paso = paso;
    raiz.querySelector('#rsvPaso').textContent =
      String(paso).padStart(2, '0') + ' / ' + ETIQUETAS[paso];
    clearInterval(estado.timerRefresco);
    estado.timerRefresco = null;

    if (paso === 1) pintarServicios();
    if (paso === 2) pintarCalendario();
    if (paso === 3) { pintarHoras(); cargarHoras(); estado.timerRefresco = setInterval(cargarHoras, REFRESCO_MS); }
    if (paso === 4) pintarFormulario();
    if (paso === 5) pintarConfirmacion();

    const foco = raiz.querySelector('.rsv__cuerpo button:not([disabled]), .rsv__cuerpo input');
    if (foco) foco.focus();
  }

  const cuerpo = () => raiz.querySelector('#rsvCuerpo');
  const pie    = () => raiz.querySelector('#rsvPie');

  function pintarCargando(texto) {
    cuerpo().innerHTML = `<p class="rsv__cargando micro">${esc(texto)}</p>`;
    pie().innerHTML = '';
  }

  function pintarError(texto, error) {
    if (error) console.error('[reserva]', error.codigo || '', error.message || error);
    const detalle = error && error.codigo ? ` (${esc(error.codigo)})` : '';
    cuerpo().innerHTML = `
      <div class="rsv__error">
        <p class="rsv__error-t">${esc(texto)}</p>
        <p class="rsv__error-d">Probá de nuevo en un momento, o escribinos por WhatsApp y lo arreglamos a mano.${detalle}</p>
      </div>`;
    pie().innerHTML = `<a class="box-btn box-btn--on-bone" data-wa href="#">Escribir por WhatsApp</a>`;
    if (typeof window.aplicarEnlacesWa === 'function') window.aplicarEnlacesWa(pie());
  }

  const botonVolver = (paso, texto) =>
    `<button class="rsv__volver arrow-link arrow-link--atras" type="button" data-volver="${paso}">${esc(texto)}</button>`;

  /* ---------------------------------------------------- paso 1: el servicio */

  function pintarServicios() {
    cuerpo().innerHTML = `
      <h2 class="rsv__titulo">¿Qué te vas a hacer?</h2>
      <div class="rsv__servicios">
        ${estado.servicios.map((s, i) => `
          <button class="rsv__servicio" type="button" data-slug="${esc(s.slug)}">
            <span class="rsv__servicio-n micro">${String(i+1).padStart(2,'0')}</span>
            <span class="rsv__servicio-txt">
              <span class="rsv__servicio-nombre">${esc(s.nombre)}
                ${s.etiqueta ? `<span class="row__tag">${esc(s.etiqueta)}</span>` : ''}</span>
              <span class="rsv__servicio-desc">${esc(s.descripcion)}</span>
            </span>
            <span class="rsv__servicio-precio">${plata(s.precio)}
              <small>${s.duracion_min} min</small></span>
          </button>`).join('')}
      </div>`;
    pie().innerHTML = '';

    cuerpo().querySelectorAll('[data-slug]').forEach(b => b.addEventListener('click', () => {
      estado.servicio = estado.servicios.find(s => s.slug === b.dataset.slug);
      estado.fecha = null; estado.hora = null; estado.diasConCupo = new Set();
      estado.mes = new Date(hoy().getFullYear(), hoy().getMonth(), 1);
      irA(2);
    }));
  }

  /* -------------------------------------------------------- paso 2: el día */

  function pintarCalendario() {
    if (!estado.mes) estado.mes = new Date(hoy().getFullYear(), hoy().getMonth(), 1);

    cuerpo().innerHTML = `
      <h2 class="rsv__titulo">¿Qué día te queda bien?</h2>
      <p class="rsv__elegido micro">${esc(estado.servicio.nombre)} · ${estado.servicio.duracion_min} min · ${plata(estado.servicio.precio)}</p>
      <div class="cal" id="cal"></div>
      <p class="rsv__nota micro" id="calNota">Los días apagados no tienen lugar para este servicio.</p>`;
    pie().innerHTML = botonVolver(1, 'Cambiar de servicio');
    enganchar();
    dibujarMes();
    cargarDias();
  }

  function dibujarMes() {
    const cal = raiz.querySelector('#cal');
    if (!cal) return;

    const mes = estado.mes;
    const primero = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const diasEnMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    // La semana arranca el lunes: getDay() da 0 para domingo, hay que correrlo
    const corrimiento = (primero.getDay() + 6) % 7;

    const min = hoy();
    const max = sumarDias(min, HORIZONTE_DIAS);
    const mesAnteriorPosible = new Date(mes.getFullYear(), mes.getMonth() - 1, 1) >= new Date(min.getFullYear(), min.getMonth(), 1);
    const mesSiguientePosible = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) <= max;

    let celdas = '';
    for (let i = 0; i < corrimiento; i++) celdas += '<span class="cal__vacia"></span>';

    for (let d = 1; d <= diasEnMes; d++) {
      const fecha = new Date(mes.getFullYear(), mes.getMonth(), d);
      const f = iso(fecha);
      const pasado = fecha < min;
      const fueraDeRango = pasado || fecha > max;
      const conCupo = estado.diasConCupo.has(f);
      const deshabilitado = fueraDeRango || !conCupo;
      const esHoy = f === iso(min);
      const elegido = f === estado.fecha;
      // "ya pasó" y "no queda lugar" son cosas distintas y se ven distinto
      const motivo = pasado ? ', ya pasó' : deshabilitado ? ', sin lugar' : '';
      celdas += `
        <button class="cal__dia${esHoy ? ' cal__dia--hoy' : ''}${elegido ? ' cal__dia--elegido' : ''}${pasado ? ' cal__dia--pasado' : ''}"
                type="button" data-fecha="${f}" ${deshabilitado ? 'disabled' : ''}
                aria-label="${esc(fechaLarga(f))}${motivo}"
                ${elegido ? 'aria-current="date"' : ''}>${d}</button>`;
    }

    cal.innerHTML = `
      <div class="cal__barra">
        <button class="cal__nav" type="button" id="calAnterior" ${mesAnteriorPosible ? '' : 'disabled'}
                aria-label="Mes anterior">‹</button>
        <p class="cal__mes" aria-live="polite">${MESES[mes.getMonth()]} ${mes.getFullYear()}</p>
        <button class="cal__nav" type="button" id="calSiguiente" ${mesSiguientePosible ? '' : 'disabled'}
                aria-label="Mes siguiente">›</button>
      </div>
      <div class="cal__semana" aria-hidden="true">${DIAS_CORTOS.map(d => `<span>${d}</span>`).join('')}</div>
      <div class="cal__grilla" role="group" aria-label="Elegí un día">${celdas}</div>`;

    const anterior = cal.querySelector('#calAnterior');
    const siguiente = cal.querySelector('#calSiguiente');
    if (anterior) anterior.addEventListener('click', () => cambiarMes(-1));
    if (siguiente) siguiente.addEventListener('click', () => cambiarMes(1));

    cal.querySelectorAll('[data-fecha]:not([disabled])').forEach(b => {
      b.addEventListener('click', () => {
        estado.fecha = b.dataset.fecha; estado.hora = null; irA(3);
      });
    });

    // Flechas para moverse por la grilla, como en cualquier calendario
    cal.querySelector('.cal__grilla').addEventListener('keydown', (e) => {
      const saltos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(e.key in saltos)) return;
      e.preventDefault();
      const dias = [...cal.querySelectorAll('.cal__dia')];
      const i = dias.indexOf(document.activeElement);
      if (i < 0) return;
      let j = i + saltos[e.key];
      while (j >= 0 && j < dias.length && dias[j].disabled) j += saltos[e.key] > 0 ? 1 : -1;
      if (j >= 0 && j < dias.length && !dias[j].disabled) dias[j].focus();
    });
  }

  function cambiarMes(delta) {
    estado.mes = new Date(estado.mes.getFullYear(), estado.mes.getMonth() + delta, 1);
    dibujarMes();
    cargarDias();
  }

  async function cargarDias() {
    const nota = raiz.querySelector('#calNota');
    const mes = estado.mes;
    const min = hoy(), max = sumarDias(min, HORIZONTE_DIAS);
    let desde = new Date(mes.getFullYear(), mes.getMonth(), 1);
    let hasta = new Date(mes.getFullYear(), mes.getMonth() + 1, 0);
    if (desde < min) desde = min;
    if (hasta > max) hasta = max;
    if (desde > hasta) { if (nota) nota.textContent = 'No hay días disponibles en este mes.'; return; }

    if (nota) nota.textContent = 'Buscando días con lugar…';
    try {
      const dias = await Api.diasConCupo(iso(desde), iso(hasta), estado.servicio.slug);
      dias.forEach(d => estado.diasConCupo.add(d));
      dibujarMes();
      if (nota) {
        nota.textContent = dias.length
          ? 'Los días apagados no tienen lugar para este servicio.'
          : 'No queda lugar este mes. Probá el mes siguiente.';
      }
      avisar(`${dias.length} días disponibles en ${MESES[mes.getMonth()]}`);
    } catch (e) {
      console.error('[reserva] días con cupo:', e.codigo || '', e.message);
      if (nota) nota.textContent = 'No pudimos ver la disponibilidad. Revisá tu conexión.';
    }
  }

  /* ------------------------------------------------------- paso 3: la hora */

  function pintarHoras() {
    cuerpo().innerHTML = `
      <h2 class="rsv__titulo">¿A qué hora?</h2>
      <p class="rsv__elegido micro">${esc(estado.servicio.nombre)} · ${esc(fechaLarga(estado.fecha))}</p>
      <div class="rsv__horas" id="rsvHoras"><p class="rsv__cargando micro">Buscando horarios libres…</p></div>
      <p class="rsv__nota micro" id="horasNota"></p>`;
    pie().innerHTML = botonVolver(2, 'Cambiar el día');
    enganchar();
  }

  async function cargarHoras() {
    const caja = raiz.querySelector('#rsvHoras');
    const nota = raiz.querySelector('#horasNota');
    if (!caja || estado.cargando) return;
    estado.cargando = true;

    try {
      const horas = await Api.horasLibres(estado.fecha, estado.servicio.slug);
      estado.horas = horas;

      if (!horas.length) {
        caja.innerHTML = `<p class="rsv__vacio">No quedan horarios libres ese día.</p>`;
        if (nota) nota.textContent = '';
        pie().innerHTML = botonVolver(2, 'Elegir otro día');
        enganchar();
        avisar('Ese día se quedó sin horarios');
        return;
      }

      caja.innerHTML = horas.map(h => `
        <button class="rsv__hora${h === estado.hora ? ' es-elegida' : ''}" type="button" data-hora="${esc(h)}">${esc(h)}</button>
      `).join('');

      caja.querySelectorAll('[data-hora]').forEach(b => b.addEventListener('click', () => {
        estado.hora = b.dataset.hora;
        irA(4);
      }));

      const ahora = new Date().toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit' });
      if (nota) nota.textContent = `${horas.length} horarios libres · actualizado ${ahora}`;
    } catch (e) {
      console.error('[reserva] horas libres:', e.codigo || '', e.message);
      caja.innerHTML = `<p class="rsv__vacio">No pudimos ver los horarios. Revisá tu conexión.</p>`;
    } finally {
      estado.cargando = false;
    }
  }

  /* ------------------------------------------------- paso 4: datos y envío */

  function pintarFormulario() {
    const s = estado.servicio;
    cuerpo().innerHTML = `
      <h2 class="rsv__titulo">Últimos datos.</h2>
      <div class="rsv__resumen">
        <p class="micro">Tu turno</p>
        <p class="rsv__resumen-l">${esc(s.nombre)}</p>
        <p class="rsv__resumen-l">${esc(fechaLarga(estado.fecha))} a las ${esc(estado.hora)}</p>
        <p class="rsv__resumen-l">${plata(s.precio)} · ${s.duracion_min} min</p>
      </div>
      <form class="rsv__form" id="rsvForm" novalidate>
        <p class="campo">
          <label class="micro" for="fNombre">Nombre y apellido</label>
          <input id="fNombre" name="nombre" type="text" autocomplete="name" required maxlength="80">
          <span class="campo__error" id="eNombre"></span>
        </p>
        <p class="campo">
          <label class="micro" for="fTel">Teléfono</label>
          <input id="fTel" name="telefono" type="tel" autocomplete="tel" required maxlength="30" placeholder="099 123 456">
          <span class="campo__error" id="eTel"></span>
        </p>
        <p class="campo">
          <label class="micro" for="fMail">Email</label>
          <input id="fMail" name="email" type="email" autocomplete="email" required maxlength="120">
          <span class="campo__ayuda micro">Te mandamos la confirmación acá.</span>
          <span class="campo__error" id="eMail"></span>
        </p>
        <p class="campo">
          <label class="micro" for="fNotas">Algo que quieras aclarar <span class="campo__opt">(opcional)</span></label>
          <textarea id="fNotas" name="notas" rows="2" maxlength="500"></textarea>
        </p>
        <p class="rsv__form-error" id="formError" role="alert"></p>
      </form>`;
    pie().innerHTML = `
      ${botonVolver(3, 'Cambiar la hora')}
      <button class="box-btn box-btn--solid" type="submit" form="rsvForm" id="rsvConfirmar">Confirmar turno</button>`;
    enganchar();

    raiz.querySelector('#rsvForm').addEventListener('submit', enviar);
  }

  function validar(datos) {
    const fallos = {};
    if (!datos.nombre || datos.nombre.trim().length < 2) fallos.nombre = 'Escribí tu nombre.';
    if (!datos.telefono || datos.telefono.replace(/\D/g, '').length < 6) fallos.telefono = 'Escribí un teléfono válido.';
    if (!datos.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.email)) fallos.email = 'Revisá el email.';
    return fallos;
  }

  async function enviar(e) {
    e.preventDefault();
    const form = e.target;
    const datos = {
      nombre: form.nombre.value.trim(),
      telefono: form.telefono.value.trim(),
      email: form.email.value.trim(),
      notas: form.notas.value.trim()
    };

    // Errores al lado de cada campo, no todos juntos arriba
    const fallos = validar(datos);
    raiz.querySelector('#eNombre').textContent = fallos.nombre || '';
    raiz.querySelector('#eTel').textContent = fallos.telefono || '';
    raiz.querySelector('#eMail').textContent = fallos.email || '';
    [['fNombre', fallos.nombre], ['fTel', fallos.telefono], ['fMail', fallos.email]].forEach(([id, mal]) => {
      const c = raiz.querySelector('#' + id);
      c.setAttribute('aria-invalid', mal ? 'true' : 'false');
    });
    if (Object.keys(fallos).length) {
      const primero = raiz.querySelector('[aria-invalid="true"]');
      if (primero) primero.focus();
      return;
    }

    const boton = raiz.querySelector('#rsvConfirmar');
    const cajaError = raiz.querySelector('#formError');
    boton.disabled = true;
    boton.textContent = 'Reservando…';
    cajaError.textContent = '';

    let r;
    try {
      r = await Api.reservar({
        servicio: estado.servicio.slug,
        fecha: estado.fecha,
        hora: estado.hora,
        ...datos
      });
    } catch (err) {
      console.error('[reserva] crear_turno:', err.codigo || '', err.message);
      cajaError.textContent = err.codigo === 'red' || err.codigo === 'timeout'
        ? 'No hay conexión. Revisá y probá de nuevo.'
        : 'No pudimos reservar. Probá otra vez en un momento.';
      boton.disabled = false; boton.textContent = 'Confirmar turno';
      return;
    }

    if (!r || !r.ok) {
      const clave = r && r.error;
      cajaError.textContent = ERRORES[clave] || 'No pudimos reservar. Probá otra vez.';
      boton.disabled = false; boton.textContent = 'Confirmar turno';
      // Si el hueco se ocupó, no tiene sentido dejarlo elegido
      if (clave === 'no_disponible' || clave === 'ocupado') {
        estado.hora = null;
        setTimeout(() => irA(3), 1600);
      }
      return;
    }

    estado.resultado = { ...r, cliente: datos };
    irA(5);

    // El mail es un extra: si falla, el turno ya está reservado igual.
    Api.enviarConfirmacion(r.codigo).catch(err => {
      console.warn('[reserva] el mail de confirmación no salió:', err.codigo || '', err.message);
      const aviso = raiz.querySelector('#rsvMailAviso');
      if (aviso) aviso.textContent = 'Tu turno quedó reservado, pero el mail de confirmación no salió. Anotá el código.';
    });
  }

  /* --------------------------------------------------- paso 5: confirmado */

  function pintarConfirmacion() {
    const r = estado.resultado;
    const inicio = new Date(r.inicio), fin = new Date(r.fin);
    const titulo = `${r.servicio} — Lo del Bori`;
    const detalle = `Turno ${r.codigo}. ${r.servicio}, ${r.duracion_min} min, ${plata(r.precio)}.`;

    cuerpo().innerHTML = `
      <p class="rsv__ok micro">Turno confirmado</p>
      <h2 class="rsv__titulo">Te esperamos.</h2>
      <div class="rsv__ticket">
        <p class="rsv__ticket-l"><span class="micro">Código</span><b>${esc(r.codigo)}</b></p>
        <p class="rsv__ticket-l"><span class="micro">Servicio</span><b>${esc(r.servicio)}</b></p>
        <p class="rsv__ticket-l"><span class="micro">Cuándo</span><b>${esc(fechaLarga(r.fecha))}, ${esc(r.hora)} a ${esc(r.hora_fin)}</b></p>
        <p class="rsv__ticket-l"><span class="micro">Precio</span><b>${plata(r.precio)}</b></p>
        <p class="rsv__ticket-l"><span class="micro">A nombre de</span><b>${esc(r.cliente.nombre)}</b></p>
      </div>
      <p class="rsv__nota micro" id="rsvMailAviso">Te mandamos la confirmación a ${esc(r.cliente.email)}.</p>
      <div class="rsv__agenda">
        <p class="micro">Agendalo para no olvidarte</p>
        <div class="rsv__agenda-b">
          <a class="box-btn box-btn--on-bone" id="rsvGoogle" target="_blank" rel="noopener" href="#">Google Calendar</a>
          <button class="box-btn box-btn--on-bone" type="button" id="rsvIcs">Apple / Outlook (.ics)</button>
        </div>
      </div>`;
    pie().innerHTML = `
      <button class="rsv__volver arrow-link" type="button" id="rsvOtro">Reservar otro turno</button>
      <button class="box-btn box-btn--solid" type="button" id="rsvListo">Listo</button>`;

    raiz.querySelector('#rsvGoogle').href = linkGoogle(titulo, detalle, inicio, fin);
    raiz.querySelector('#rsvIcs').addEventListener('click', () => bajarIcs(titulo, detalle, inicio, fin, r.codigo));
    raiz.querySelector('#rsvListo').addEventListener('click', cerrar);
    raiz.querySelector('#rsvOtro').addEventListener('click', () => { reiniciar(); irA(1); });
    avisar('Turno confirmado, código ' + r.codigo);
  }

  // Formato de fecha del estándar iCalendar: 20260903T183000Z
  const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  function linkGoogle(titulo, detalle, inicio, fin) {
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: titulo,
      dates: `${utc(inicio)}/${utc(fin)}`,
      details: detalle
    });
    const dir = (window.CONFIG && CONFIG.direccion) || '';
    if (dir) p.set('location', dir);
    return 'https://calendar.google.com/calendar/render?' + p.toString();
  }

  function bajarIcs(titulo, detalle, inicio, fin, codigo) {
    const dir = (window.CONFIG && CONFIG.direccion) || '';
    // Las líneas del .ics van separadas con CRLF; sin eso, varios calendarios lo rechazan
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lo del Bori//Turnos//ES',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${codigo}@lodelbori`,
      `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(inicio)}`,
      `DTEND:${utc(fin)}`,
      `SUMMARY:${titulo.replace(/[,;]/g, '\\$&')}`,
      `DESCRIPTION:${detalle.replace(/[,;]/g, '\\$&')}`,
      dir ? `LOCATION:${dir.replace(/[,;]/g, '\\$&')}` : '',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY',
      'DESCRIPTION:Turno en Lo del Bori en 2 horas', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].filter(Boolean).join('\r\n');

    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `turno-lodelbori-${codigo}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* --------------------------------------------------------------- enganches */

  function enganchar() {
    raiz.querySelectorAll('[data-volver]').forEach(b =>
      b.addEventListener('click', () => irA(Number(b.dataset.volver))));
  }

  /* ------------------------------------------------------------------ salida */

  window.Reserva = { abrir, cerrar };

  document.addEventListener('click', (e) => {
    const disparador = e.target.closest('[data-reservar]');
    if (!disparador) return;
    e.preventDefault();
    abrir(disparador.dataset.reservar || null);
  });
})();
