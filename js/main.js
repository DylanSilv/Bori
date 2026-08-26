/* =============================================================================
   Lo del Bori Estudio — main.js
   TODO lo editable del sitio está en el objeto CONFIG de acá abajo.
   No hace falta tocar el HTML para cambiar precios, fotos, horarios o reseñas.
   ============================================================================= */

const CONFIG = {

  /* --- Contacto -------------------------------------------------------- */
  whatsapp: {
    numero: '59891907523',                                   // sin +, sin espacios
    mensaje: 'Hola! Qué turnos hay disponibles para un corte? 💈'
  },

  // ⚠️ COMPLETAR: dirección real del estudio (aparece en la web y en Google)
  direccion: '',                    // ej: 'Av. Italia 1234, Montevideo'
  mapsQuery: 'Lo del Bori Estudio', // lo que se busca en Google Maps si no hay dirección

  /* --- Foto del hero ---------------------------------------------------- *
   * Foto apaisada del local o de las herramientas, oscura y con textura.
   * Mientras esté vacío se usa un fondo generado por CSS.
   * ---------------------------------------------------------------------- */
  heroImagen: 'assets/img/hero.jpg',
  heroAlt: 'Interior de una barbería',

  /* Frases que se escriben solas en la esquina del hero */
  frasesHero: ['Con cita previa', 'Uno a uno', 'Sin esperas'],

  /* --- Servicios y precios --------------------------------------------- *
   * ⚠️ PRECIOS DE EJEMPLO — confirmalos con Bori antes de publicar.
   * Los saqué de un rango típico de barbería en Uruguay, NO de sus precios reales.
   * (Están en la historia destacada "Precios 💸" del Instagram.)
   * ---------------------------------------------------------------------- */
  servicios: [
    {
      nombre: 'Corte clásico',
      desc: 'Lavado, corte a tijera y máquina, peinado y terminación con navaja en los bordes.',
      precio: 700,
      duracion: '45 min',
      destacado: false
    },
    {
      nombre: 'Corte + Barba',
      desc: 'El combo completo: corte a medida más perfilado de barba con toalla caliente.',
      precio: 1000,
      duracion: '1 h 15 min',
      destacado: true,
      tag: 'El más pedido'
    },
    {
      nombre: 'Perfilado de barba',
      desc: 'Diseño según tu rostro, toalla caliente, aceite y bálsamo para dejarla prolija.',
      precio: 450,
      duracion: '30 min',
      destacado: false
    },
    {
      nombre: 'Corte infantil',
      desc: 'Para los más chicos, con paciencia y sin apuro. Hasta 12 años.',
      precio: 550,
      duracion: '40 min',
      destacado: false
    },
    {
      nombre: 'Diseño y freestyle',
      desc: 'Líneas, degradados y diseños a mano alzada. Traé la referencia que quieras.',
      precio: 850,
      duracion: '1 h',
      destacado: false
    },
    {
      nombre: 'Arreglo express',
      desc: 'Retoque de contornos y nuca entre corte y corte, para llegar prolijo al finde.',
      precio: 300,
      duracion: '20 min',
      destacado: false
    }
  ],

  moneda: '$',
  monedaNota: 'UYU',

  /* --- Galería ---------------------------------------------------------- *
   * Poné las fotos en assets/img/ y escribí acá el nombre del archivo.
   * Mientras 'src' esté vacío se muestra un placeholder rayado.
   * Recomendado: vertical (3:4), máx 1200px de ancho, < 250 KB.
   * ---------------------------------------------------------------------- */
  galeria: [
    { src: 'assets/img/trabajo-1.jpg', alt: 'Cliente sentado en el sillón de barbería',        archivo: 'trabajo-1.jpg' },
    { src: 'assets/img/trabajo-2.jpg', alt: 'Barbero perfilando un degradado con navaja',      archivo: 'trabajo-2.jpg' },
    { src: 'assets/img/trabajo-3.jpg', alt: 'Recorte de barba con tijera, en blanco y negro',  archivo: 'trabajo-3.jpg' },
    { src: 'assets/img/trabajo-4.jpg', alt: 'Máquinas, tijera, peine y productos sobre la mesada', archivo: 'trabajo-4.jpg' },
    { src: 'assets/img/trabajo-5.jpg', alt: 'Corte de pelo en proceso',                        archivo: 'trabajo-5.jpg' },
    { src: 'assets/img/trabajo-6.jpg', alt: 'Sillón de barbería de cuero negro contra pared de ladrillo', archivo: 'trabajo-6.jpg' }
  ],

  /* --- Opiniones -------------------------------------------------------- *
   * ⚠️ ESTAS SON DE EJEMPLO. No las publiques como si fueran reales.
   * Reemplazalas por reseñas verdaderas y sacá el 'esEjemplo: true'.
   * Cuando ninguna tenga esEjemplo, el cartel de aviso desaparece solo.
   * ---------------------------------------------------------------------- */
  testimonios: [
    { texto: 'Hacía años que ningún corte me duraba bien más de dos semanas. Acá me escucharon, me explicaron qué me quedaba mejor según cómo me crece el pelo, y salí con algo que puedo peinar solo a la mañana.',
      nombre: 'Martín Rodríguez', rol: 'Cliente desde 2024', esEjemplo: true },
    { texto: 'Lo mejor es que no esperás. Llegás a la hora que arreglaste y ya está todo pronto. Para el que trabaja todo el día, eso vale oro.',
      nombre: 'Rodrigo Píriz', rol: 'Corte + barba, todos los meses', esEjemplo: true },
    { texto: 'Le pedí que me arreglara la barba para el casamiento de mi hermano y quedó impecable. Lo de la toalla caliente es otra cosa.',
      nombre: 'Sebastián Núñez', rol: 'Perfilado de barba', esEjemplo: true },
    { texto: 'Llevo a mi hijo de siete y es el único lugar donde no llora. Le tienen una paciencia bárbara y lo dejan mirar todo antes de empezar.',
      nombre: 'Diego Fernández', rol: 'Corte infantil', esEjemplo: true },
    { texto: 'Le mandé una foto por WhatsApp de lo que quería y me dijo antes de ir qué se podía hacer y qué no con mi pelo. Eso no lo hace nadie.',
      nombre: 'Nicolás Berretta', rol: 'Cliente nuevo', esEjemplo: true }
  ],

  /* --- Horarios --------------------------------------------------------- *
   * ⚠️ CONFIRMAR con Bori. 'dia' usa el índice de JS: 0 = domingo … 6 = sábado.
   * Poné horario: null para marcar el día como cerrado.
   * El sitio calcula solo si está abierto ahora y cuándo abre de nuevo.
   * ---------------------------------------------------------------------- */
  horarios: [
    { dia: 1, nombre: 'Lunes',     horario: null },
    { dia: 2, nombre: 'Martes',    horario: '10:00 – 20:00' },
    { dia: 3, nombre: 'Miércoles', horario: '10:00 – 20:00' },
    { dia: 4, nombre: 'Jueves',    horario: '10:00 – 20:00' },
    { dia: 5, nombre: 'Viernes',   horario: '10:00 – 20:00' },
    { dia: 6, nombre: 'Sábado',    horario: '09:00 – 18:00' },
    { dia: 0, nombre: 'Domingo',   horario: null }
  ]
};

/* =============================================================================
   Helpers
   ============================================================================= */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const escapar = (str = '') => String(str)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const dosDigitos = (n) => String(n).padStart(2, '0');

const formatearPrecio = (n) => CONFIG.moneda + new Intl.NumberFormat('es-UY').format(n);

const linkWhatsApp = () =>
  `https://wa.me/${CONFIG.whatsapp.numero}?text=${encodeURIComponent(CONFIG.whatsapp.mensaje)}`;

const linkMaps = () =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(CONFIG.direccion || CONFIG.mapsQuery);

/* =============================================================================
   Estado de apertura — se calcula desde CONFIG.horarios, no está escrito a mano
   ============================================================================= */
function partirHorario(texto) {
  // Acepta "10:00 – 20:00", "10:00-20:00", "10.00 a 20.00"
  const nums = String(texto).match(/\d{1,2}[:.]\d{2}/g);
  if (!nums || nums.length < 2) return null;
  const aMinutos = (h) => {
    const [hh, mm] = h.split(/[:.]/).map(Number);
    return hh * 60 + mm;
  };
  return { abre: aMinutos(nums[0]), cierra: aMinutos(nums[1]),
           abreTxt: nums[0].replace('.', ':'), cierraTxt: nums[1].replace('.', ':') };
}

function calcularEstado(ahora = new Date()) {
  const porDia = new Map((typeof HORARIOS !== 'undefined' ? HORARIOS : CONFIG.horarios).map(h => [h.dia, h]));
  const hoy = ahora.getDay();
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  const deHoy = porDia.get(hoy);
  const tramoHoy = deHoy && deHoy.horario ? partirHorario(deHoy.horario) : null;

  if (tramoHoy && minutosAhora >= tramoHoy.abre && minutosAhora < tramoHoy.cierra) {
    return { abierto: true, etiqueta: 'Abierto', detalle: `hasta ${tramoHoy.cierraTxt}`,
             hora: tramoHoy.cierraTxt, contexto: 'Abierto hoy / cierra' };
  }
  if (tramoHoy && minutosAhora < tramoHoy.abre) {
    return { abierto: false, etiqueta: 'Cerrado', detalle: `abre hoy ${tramoHoy.abreTxt}`,
             hora: tramoHoy.abreTxt, contexto: 'Abre hoy /' };
  }

  // Buscar el próximo día con horario, hasta una semana adelante
  for (let i = 1; i <= 7; i++) {
    const dia = (hoy + i) % 7;
    const entrada = porDia.get(dia);
    if (!entrada || !entrada.horario) continue;
    const tramo = partirHorario(entrada.horario);
    if (!tramo) continue;
    const nombre = i === 1 ? 'mañana' : entrada.nombre.toLowerCase();
    return { abierto: false, etiqueta: 'Cerrado', detalle: `abre ${nombre} ${tramo.abreTxt}`,
             hora: tramo.abreTxt, contexto: `Abre ${nombre} /` };
  }
  return { abierto: false, etiqueta: 'Cerrado', detalle: 'consultá por WhatsApp',
           hora: '—', contexto: 'Consultá /' };
}

/* =============================================================================
   Render
   ============================================================================= */
function renderHero() {
  const media = $('#heroMedia');
  if (media) {
    if (CONFIG.heroImagen) {
      media.innerHTML = `<img src="${escapar(CONFIG.heroImagen)}" alt="" fetchpriority="high" decoding="async">`;
    } else {
      media.classList.add('hero__media--empty');
    }
  }

  const estado = calcularEstado();
  const label = $('#heroEstado');
  const hora = $('#heroHora');
  if (label) label.textContent = estado.contexto;
  if (hora) hora.textContent = estado.hora;
}

/* Los servicios salen de la base: es la misma fuente que valida precio y
   duración al reservar, así que no pueden quedar desfasados. Si la base no
   responde, se pintan los de CONFIG para que la página nunca quede vacía. */
let SERVICIOS = CONFIG.servicios.map(s => ({ ...s, slug: s.slug || null }));

async function renderServicios() {
  const cont = $('#serviciosRows');
  if (!cont) return;

  pintarServicios(SERVICIOS);

  try {
    const deLaBase = await Api.servicios();
    if (deLaBase && deLaBase.length) {
      SERVICIOS = deLaBase;
      pintarServicios(SERVICIOS);
      initReveal();
    }
  } catch (e) {
    console.warn('[servicios] no se pudo leer la base, se usan los de CONFIG:', e.codigo || '', e.message);
  }
}

function pintarServicios(lista) {
  const cont = $('#serviciosRows');
  if (!cont) return;

  cont.innerHTML = lista.map((s, i) => {
    const dur = s.duracion_min ? s.duracion_min + ' min' : s.duracion;
    const tag = s.etiqueta || s.tag;
    return `
    <button class="row reveal" type="button" data-reservar="${escapar(s.slug || '')}"
       style="--reveal-delay:${i * 50}ms"
       aria-label="Reservar ${escapar(s.nombre)}, ${formatearPrecio(s.precio)}">
      <span class="row__num">${dosDigitos(i + 1)}</span>
      <span class="row__name">
        ${escapar(s.nombre)}
        ${tag ? `<span class="row__tag">${escapar(tag)}</span>` : ''}
      </span>
      <span class="row__desc">${escapar(s.desc || s.descripcion)}</span>
      <span class="row__price">
        ${formatearPrecio(s.precio)}
        <small>${escapar(dur)} / ${CONFIG.monedaNota}</small>
      </span>
      <span class="row__go" aria-hidden="true">↗</span>
    </button>`;
  }).join('');
}

function renderGaleria() {
  const grid = $('#galeriaGrid');
  if (!grid) return;

  grid.innerHTML = CONFIG.galeria.map((g, i) => {
    const contenido = g.src
      ? `<img src="${escapar(g.src)}" alt="${escapar(g.alt)}" loading="lazy" decoding="async" width="900" height="1200">`
      : `<div class="gallery__ph">
           <b>${dosDigitos(i + 1)}</b>
           <span class="micro">Foto ${i + 1}</span>
           <code>assets/img/${escapar(g.archivo)}</code>
         </div>`;
    const velo = g.src ? `<span class="gallery__velo" aria-hidden="true" style="--d:${i * 70}ms"></span>` : '';
    return `<figure class="gallery__item reveal" style="--reveal-delay:${i * 45}ms">${velo}${contenido}</figure>`;
  }).join('');
}

function renderTestimonios() {
  const cont = $('#testimoniosLista');
  if (!cont) return;

  cont.innerHTML = CONFIG.testimonios.map((t, i) => `
    <figure class="quote reveal" style="--reveal-delay:${i * 60}ms">
      <span class="quote__num">${dosDigitos(i + 1)}</span>
      <blockquote class="quote__text">“${escapar(t.texto)}”</blockquote>
      <figcaption class="quote__by micro">
        <strong>${escapar(t.nombre)}</strong>
        ${escapar(t.rol)}
      </figcaption>
    </figure>
  `).join('');

  const aviso = $('#testimoniosAviso');
  if (aviso && !CONFIG.testimonios.some(t => t.esEjemplo)) aviso.remove();
}

let HORARIOS = CONFIG.horarios;

async function renderHorarios() {
  pintarHorarios();
  try {
    const filas = await Api.horarios();
    if (filas && filas.length) {
      const nombres = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
      const recorta = (t) => t ? t.slice(0, 5) : null;
      HORARIOS = filas.map(f => ({
        dia: f.dia_semana,
        nombre: nombres[f.dia_semana],
        horario: f.abre ? `${recorta(f.abre)} – ${recorta(f.cierra)}` : null
      })).sort((a, b) => (a.dia === 0 ? 7 : a.dia) - (b.dia === 0 ? 7 : b.dia));
      pintarHorarios();
      renderEstado();
      renderHero();
    }
  } catch (e) {
    console.warn('[horarios] no se pudo leer la base, se usan los de CONFIG:', e.codigo || '', e.message);
  }
}

function pintarHorarios() {
  const lista = $('#horariosLista');
  if (!lista) return;

  const hoy = new Date().getDay();

  lista.innerHTML = HORARIOS.map(h => {
    const esHoy = h.dia === hoy;
    const clases = ['dataline'];
    if (!h.horario) clases.push('dataline--off');
    if (esHoy) clases.push('dataline--today');
    return `
      <li class="${clases.join(' ')}">
        <span class="dataline__k">${escapar(h.nombre)}${esHoy ? ' · hoy' : ''}</span>
        <span class="dataline__v">${h.horario ? escapar(h.horario) : 'Cerrado'}</span>
      </li>`;
  }).join('');
}

// reserva.js la usa para el botón de WhatsApp de su pantalla de error
window.aplicarEnlacesWa = (raiz = document) => {
  const wa = linkWhatsApp();
  $$('[data-wa]', raiz).forEach(el => { el.href = wa; el.target = '_blank'; el.rel = 'noopener'; });
};

function renderContacto() {
  window.aplicarEnlacesWa();
  $$('[data-maps]').forEach(el => { el.href = linkMaps(); });

  if (CONFIG.direccion) {
    const dir = $('#direccionTexto');
    const pie = $('#footerDireccion');
    if (dir) dir.textContent = CONFIG.direccion;
    if (pie) pie.textContent = CONFIG.direccion;
  }

  const anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();
}

function renderEstado() {
  const estado = calcularEstado();
  const texto = `${estado.etiqueta} · ${estado.detalle}`;

  const dockTexto = $('#dockTexto');
  const dockDot = $('#dockDot');
  const cabecera = $('#estadoCabecera');

  if (dockTexto) dockTexto.textContent = texto;
  if (dockDot) dockDot.classList.toggle('dock__dot--off', !estado.abierto);
  if (cabecera) cabecera.textContent = texto;
}

/* =============================================================================
   Interacciones
   ============================================================================= */
function initNav() {
  const toggle = $('#navToggle');
  const nav = $('#nav');
  if (!toggle || !nav) return;

  const etiqueta = $('.nav-toggle__label', toggle);

  const aplicar = (abierto) => {
    nav.classList.toggle('is-open', abierto);
    toggle.setAttribute('aria-expanded', String(abierto));
    toggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    if (etiqueta) etiqueta.textContent = abierto ? 'Cerrar' : 'Menú';
  };

  toggle.addEventListener('click', () => aplicar(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) aplicar(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { aplicar(false); toggle.focus(); }
  });
}

// El header se invierte cuando queda sobre una sección clara
function initHeaderYDock() {
  const header = $('#header');
  const dock = $('#dock');
  const claros = $$('.panel--bone, .panel--bone-alt');
  let ticking = false;

  const actualizar = () => {
    const y = window.scrollY;
    const borde = (parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue('--header-h')) || 74);

    if (header) {
      header.classList.toggle('is-stuck', y > 12);
      const sobreClaro = claros.some(p => {
        const r = p.getBoundingClientRect();
        return r.top <= borde && r.bottom > borde;
      });
      header.classList.toggle('is-on-bone', sobreClaro);
    }
    if (dock) dock.classList.toggle('is-visible', y > window.innerHeight * 0.55);

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(actualizar); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', actualizar, { passive: true });

  actualizar();
}

// La frase del manifiesto se ilumina palabra por palabra según el scroll
function initStatement() {
  const linea = $('#statement');
  if (!linea) return;

  const palabras = linea.textContent.trim().split(/\s+/);
  linea.innerHTML = palabras.map(p => `<span>${escapar(p)}</span>`).join(' ');
  const spans = $$('span', linea);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    spans.forEach(s => s.classList.add('is-lit'));
    return;
  }

  const seccion = linea.closest('section');
  let ticking = false;

  const actualizar = () => {
    const r = seccion.getBoundingClientRect();
    const alto = window.innerHeight;
    // 0 cuando la sección entra por abajo, 1 cuando su centro pasó el centro de pantalla
    const avance = Math.min(1, Math.max(0, (alto - r.top) / (alto * 0.85)));
    const encendidas = Math.round(avance * spans.length);
    spans.forEach((s, i) => s.classList.toggle('is-lit', i < encendidas));
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(actualizar); ticking = true; }
  }, { passive: true });

  actualizar();
}

function initReveal() {
  const items = $$('.reveal');
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (sinMovimiento || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        obs.unobserve(entrada.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

  items.forEach(el => obs.observe(el));
}

function initScrollSpy() {
  const links = $$('.nav__link');
  const secciones = links
    .map(l => document.getElementById(l.getAttribute('href').slice(1)))
    .filter(Boolean);

  if (!secciones.length || !('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      links.forEach(l => {
        if (l.getAttribute('href') === '#' + entrada.target.id) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  secciones.forEach(s => obs.observe(s));
}

/* =============================================================================
   Movimiento — el vocabulario de animación del estilo, sin librerías
   ============================================================================= */
const SIN_MOVIMIENTO = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Partir un título en líneas reales y enmascararlas -------------------
   Mide dónde corta el navegador cada línea y envuelve cada una en su propia
   máscara, para que suban una detrás de otra. Se rehace al cambiar el ancho. */
function partirEnLineas(el) {
  if (!el.dataset.htmlOriginal) el.dataset.htmlOriginal = el.innerHTML;
  el.innerHTML = el.dataset.htmlOriginal;

  // 1. Tokenizar en palabras, conservando el énfasis de <b>/<strong>/<em>
  const palabras = [];
  const recorrer = (nodo, enfasis) => {
    nodo.childNodes.forEach(hijo => {
      if (hijo.nodeType === Node.TEXT_NODE) {
        hijo.textContent.split(/\s+/).forEach(p => { if (p) palabras.push({ p, enfasis }); });
      } else if (hijo.nodeType === Node.ELEMENT_NODE) {
        const et = hijo.tagName.toLowerCase();
        recorrer(hijo, ['b', 'strong', 'em', 'i'].includes(et) ? et : enfasis);
      }
    });
  };
  recorrer(el, null);
  if (!palabras.length) return;

  const envolver = ({ p, enfasis }) => enfasis ? `<${enfasis}>${p}</${enfasis}>` : p;

  // 2. Pintarlas sueltas para que el navegador decida dónde corta cada línea
  el.innerHTML = palabras.map((w, i) =>
    `<span class="w" data-i="${i}">${envolver(w)}</span>`).join(' ');

  // 3. Agrupar por posición vertical
  const lineas = [];
  el.querySelectorAll('.w').forEach(span => {
    const arriba = Math.round(span.offsetTop);
    const ultima = lineas[lineas.length - 1];
    if (!ultima || ultima.arriba !== arriba) lineas.push({ arriba, indices: [+span.dataset.i] });
    else ultima.indices.push(+span.dataset.i);
  });

  // 4. Reconstruir con una máscara por línea
  el.innerHTML = lineas.map((linea, i) =>
    `<span class="ln"><span class="ln__i" style="--d:${i * 90}ms">` +
    linea.indices.map(j => envolver(palabras[j])).join(' ') +
    `</span></span>`).join(' ');   // el espacio mantiene el texto legible al copiar y para lectores de pantalla
  el.classList.add('es-lineas');
}

function initTitulos() {
  const titulos = $$('.hero__title, .panel-title');
  if (SIN_MOVIMIENTO() || !('IntersectionObserver' in window)) {
    titulos.forEach(t => t.classList.add('is-in'));
    return;
  }

  titulos.forEach(partirEnLineas);

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
  titulos.forEach(t => obs.observe(t));

  // El del hero entra solo al cargar, sin esperar scroll
  const hero = $('.hero__title');
  if (hero) setTimeout(() => hero.classList.add('is-in'), 120);

  // Al cambiar el ancho cambian los cortes de línea: hay que rehacerlo
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      titulos.forEach(el => {
        const yaEntro = el.classList.contains('is-in');
        partirEnLineas(el);
        if (yaEntro) el.classList.add('is-in');
      });
    }, 220);
  }, { passive: true });
}

/* --- Duplicar la etiqueta de los enlaces para el cambio al pasar el mouse - */
function initSwaps() {
  if (SIN_MOVIMIENTO()) return;
  $$('.nav__link, .arrow-link, .dock__cta').forEach(a => {
    const texto = [...a.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!texto) return;
    const etiqueta = texto.textContent.trim();
    const swap = document.createElement('span');
    swap.className = 'swap';
    swap.innerHTML = `<span class="swap__a">${escapar(etiqueta)}</span>` +
                     `<span class="swap__b" aria-hidden="true">${escapar(etiqueta)}</span>`;
    a.replaceChild(swap, texto);
  });
}

/* --- El hero se aleja mientras scrolleás -------------------------------- */
function initHeroEscala() {
  const hero = $('.hero');
  if (!hero || SIN_MOVIMIENTO()) return;
  let ticking = false;

  const actualizar = () => {
    const avance = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
    hero.style.setProperty('--hero-escala', (1 - avance * 0.12).toFixed(4));
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(actualizar); ticking = true; }
  }, { passive: true });
  actualizar();
}

/* --- Máquina de escribir con cursor que parpadea ------------------------ */
function initTyper() {
  const destino = $('#heroTyper');
  if (!destino) return;

  const frases = CONFIG.frasesHero && CONFIG.frasesHero.length
    ? CONFIG.frasesHero : ['Con cita previa'];

  // El texto muta constantemente: se oculta a los lectores de pantalla y se
  // deja una versión fija en su lugar (ver el .sr-only del HTML).
  destino.setAttribute('aria-hidden', 'true');

  if (SIN_MOVIMIENTO()) { destino.textContent = frases[0]; return; }

  const letras = document.createElement('span');
  const cursor = document.createElement('span');
  cursor.className = 'typer__cursor';
  cursor.textContent = '_';
  destino.textContent = '';
  destino.append(letras, cursor);

  let iFrase = 0, iLetra = 0, borrando = false;

  const paso = () => {
    const frase = frases[iFrase];
    iLetra += borrando ? -1 : 1;
    letras.textContent = frase.slice(0, iLetra);

    let espera = borrando ? 45 : 75;
    if (!borrando && iLetra === frase.length) { borrando = true; espera = 2200; }
    else if (borrando && iLetra === 0) { borrando = false; iFrase = (iFrase + 1) % frases.length; espera = 420; }

    setTimeout(paso, espera);
  };
  setTimeout(paso, 900);
}

/* =============================================================================
   Arranque
   ============================================================================= */
function init() {
  renderHero();
  renderServicios();
  renderGaleria();
  renderTestimonios();
  renderHorarios();
  renderContacto();
  renderEstado();

  initNav();
  initHeaderYDock();
  initStatement();
  initScrollSpy();

  // Movimiento
  initTitulos();
  initSwaps();
  initHeroEscala();
  initTyper();

  initReveal();   // último: ya existen las filas y fotos renderizadas

  // El estado de apertura se refresca cada minuto sin recargar
  setInterval(() => { renderEstado(); renderHero(); }, 60000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
