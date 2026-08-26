/* =============================================================================
   Lo del Bori — capa de datos (Supabase / PostgREST)

   Sin librerías: PostgREST es HTTP común, así que alcanza con fetch. El sitio
   sigue sin dependencias externas.

   Sobre la clave de acá abajo: es la clave PÚBLICA (publishable). Está pensada
   para vivir en el navegador. Lo que protege los datos no es esconderla, son
   las políticas RLS de la base: la tabla de turnos no tiene ninguna política
   para el público, así que con esta clave no se puede leer ni un nombre ni un
   teléfono. Reservar sólo se puede a través de la función crear_turno.
   La clave SECRETA (service_role) no está acá ni tiene que estarlo nunca.
   ============================================================================= */

const SUPABASE = {
  url: 'https://qvxmshvjyreiojvhyniy.supabase.co',
  clave: 'sb_publishable_yz652SBsQC6WKhC4W8KxiQ_xjD0uUwY'
};

/** Error con el código de PostgREST a mano, para no perderlo por el camino. */
class ErrorApi extends Error {
  constructor(mensaje, codigo, detalle) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.codigo = codigo || null;
    this.detalle = detalle || null;
  }
}

/**
 * Llama a la API. Nunca se traga el error: si algo falla, se lee el cuerpo y
 * se conserva el código. Un catch vacío acá haría que los fallos sean
 * invisibles y el usuario sólo vea "no se pudo".
 */
async function pedir(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo = null, token = null, cabeceras = {}, timeoutMs = 12000 } = opciones;

  const control = new AbortController();
  const corte = setTimeout(() => control.abort(), timeoutMs);

  let respuesta;
  try {
    respuesta = await fetch(SUPABASE.url + ruta, {
      method: metodo,
      signal: control.signal,
      headers: {
        'apikey': SUPABASE.clave,
        'Authorization': 'Bearer ' + (token || SUPABASE.clave),
        'Content-Type': 'application/json',
        ...cabeceras
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch (e) {
    clearTimeout(corte);
    if (e.name === 'AbortError') throw new ErrorApi('La conexión tardó demasiado.', 'timeout');
    throw new ErrorApi('No hay conexión con el servidor.', 'red');
  }
  clearTimeout(corte);

  const texto = await respuesta.text();
  let datos = null;
  if (texto) { try { datos = JSON.parse(texto); } catch { datos = texto; } }

  if (!respuesta.ok) {
    const codigo = (datos && datos.code) || String(respuesta.status);
    const mensaje = (datos && (datos.message || datos.error_description || datos.error)) || 'Error del servidor';
    // PGRST203 = dos funciones con el mismo nombre y distinta firma.
    // No aparece en los logs de Postgres, así que conviene nombrarlo fuerte.
    if (codigo === 'PGRST203') {
      console.error('[api] Overloads RPC duplicados en la base:', mensaje);
    }
    throw new ErrorApi(mensaje, codigo, datos && datos.details);
  }

  return datos;
}

const rpc = (nombre, args, opciones = {}) =>
  pedir('/rest/v1/rpc/' + nombre, { metodo: 'POST', cuerpo: args, ...opciones });

/* ------------------------------------------------------------------ público */

const Api = {
  ErrorApi,

  /** Carta de servicios, ordenada. Fuente de verdad de precios y duraciones. */
  servicios: () =>
    pedir('/rest/v1/servicios?select=slug,nombre,descripcion,precio,duracion_min,destacado,etiqueta&activo=eq.true&order=orden.asc'),

  /** Horario de apertura de la semana. */
  horarios: () =>
    pedir('/rest/v1/horarios?select=dia_semana,abre,cierra&order=dia_semana.asc'),

  /** Horas libres de un día. Se calcula en el servidor contra turnos y bloqueos. */
  horasLibres: (fechaISO, servicioSlug) =>
    rpc('horarios_disponibles', { p_fecha: fechaISO, p_servicio_slug: servicioSlug })
      .then(filas => (filas || []).map(f => f.hora)),

  /** Qué días del rango tienen al menos un hueco, para apagar el resto. */
  diasConCupo: (desdeISO, hastaISO, servicioSlug) =>
    rpc('dias_con_cupo', { p_desde: desdeISO, p_hasta: hastaISO, p_servicio_slug: servicioSlug })
      .then(filas => (filas || []).map(f => f.dia)),

  /** Reserva. Devuelve {ok:true, ...} o {ok:false, error:'...'}. */
  reservar: (datos) =>
    rpc('crear_turno', {
      p_servicio_slug: datos.servicio,
      p_fecha:         datos.fecha,
      p_hora:          datos.hora,
      p_nombre:        datos.nombre,
      p_telefono:      datos.telefono,
      p_email:         datos.email,
      p_notas:         datos.notas || ''
    }),

  /* ------------------------------------------------- panel (requiere login) */

  ingresar: (email, password) =>
    pedir('/auth/v1/token?grant_type=password', { metodo: 'POST', cuerpo: { email, password } }),

  turnosDe: (desdeISO, hastaISO, token) =>
    pedir(`/rest/v1/turnos?select=id,codigo,inicio,fin,nombre,telefono,email,notas,estado,servicios(nombre,precio)` +
          `&inicio=gte.${desdeISO}&inicio=lt.${hastaISO}&order=inicio.asc`, { token }),

  cambiarEstado: (id, estado, token) =>
    pedir('/rest/v1/turnos?id=eq.' + id, {
      metodo: 'PATCH', cuerpo: { estado }, token,
      cabeceras: { Prefer: 'return=representation' }
    }),

  bloquear: (inicioISO, finISO, motivo, token) =>
    pedir('/rest/v1/bloqueos', {
      metodo: 'POST', cuerpo: { inicio: inicioISO, fin: finISO, motivo }, token,
      cabeceras: { Prefer: 'return=representation' }
    }),

  bloqueos: (desdeISO, token) =>
    pedir('/rest/v1/bloqueos?select=id,inicio,fin,motivo&fin=gte.' + desdeISO + '&order=inicio.asc', { token }),

  borrarBloqueo: (id, token) =>
    pedir('/rest/v1/bloqueos?id=eq.' + id, { metodo: 'DELETE', token }),

  actualizarServicio: (slug, campos, token) =>
    pedir('/rest/v1/servicios?slug=eq.' + encodeURIComponent(slug), {
      metodo: 'PATCH', cuerpo: campos, token,
      cabeceras: { Prefer: 'return=representation' }
    }),

  guardarHorario: (diaSemana, abre, cierra, token) =>
    pedir('/rest/v1/horarios?dia_semana=eq.' + diaSemana, {
      metodo: 'PATCH', cuerpo: { abre, cierra }, token,
      cabeceras: { Prefer: 'return=representation' }
    }),

  /** Dispara el mail de confirmación. Si falla, el turno ya quedó reservado igual. */
  enviarConfirmacion: (codigo) =>
    pedir('/functions/v1/confirmar-turno', { metodo: 'POST', cuerpo: { codigo }, timeoutMs: 9000 })
};
