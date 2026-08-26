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
      destacado: false,
      icono: 'tijera'
    },
    {
      nombre: 'Corte + Barba',
      desc: 'El combo completo: corte a medida más perfilado de barba con toalla caliente.',
      precio: 1000,
      duracion: '1 h 15 min',
      destacado: true,
      badge: 'El más pedido',
      icono: 'navaja'
    },
    {
      nombre: 'Perfilado de barba',
      desc: 'Diseño según tu rostro, toalla caliente, aceite y bálsamo para dejarla prolija.',
      precio: 450,
      duracion: '30 min',
      destacado: false,
      icono: 'barba'
    },
    {
      nombre: 'Corte infantil',
      desc: 'Para los más chicos, con paciencia y sin apuro. Hasta 12 años.',
      precio: 550,
      duracion: '40 min',
      destacado: false,
      icono: 'nino'
    },
    {
      nombre: 'Diseño y freestyle',
      desc: 'Líneas, degradados y diseños a mano alzada. Traé la referencia que quieras.',
      precio: 850,
      duracion: '1 h',
      destacado: false,
      icono: 'estrella'
    },
    {
      nombre: 'Arreglo express',
      desc: 'Retoque de contornos y nuca entre corte y corte, para llegar prolijo al finde.',
      precio: 300,
      duracion: '20 min',
      destacado: false,
      icono: 'reloj'
    }
  ],

  moneda: '$',
  monedaNota: 'UYU',

  /* --- Galería ---------------------------------------------------------- *
   * Poné las fotos en assets/img/ y escribí acá el nombre del archivo.
   * Mientras 'src' esté vacío se muestra un placeholder rayado.
   * Recomendado: JPG/WebP en vertical (4:5), máx 1200px de ancho, < 250 KB.
   * ---------------------------------------------------------------------- */
  galeria: [
    { src: '', alt: 'Corte degradado con barba perfilada',        archivo: 'trabajo-1.jpg' },
    { src: '', alt: 'Antes y después de un corte clásico',        archivo: 'trabajo-2.jpg' },
    { src: '', alt: 'Perfilado de barba con toalla caliente',     archivo: 'trabajo-3.jpg' },
    { src: '', alt: 'Diseño freestyle con líneas a navaja',       archivo: 'trabajo-4.jpg' },
    { src: '', alt: 'Corte infantil terminado',                   archivo: 'trabajo-5.jpg' },
    { src: '', alt: 'Interior del estudio Lo del Bori',           archivo: 'trabajo-6.jpg' }
  ],

  /* --- Opiniones -------------------------------------------------------- *
   * ⚠️ ESTAS SON DE EJEMPLO. No las publiques como si fueran reales.
   * Reemplazalas por reseñas verdaderas y sacá el 'esEjemplo: true'.
   * Cuando ninguna tenga esEjemplo, el cartel de aviso desaparece solo.
   * ---------------------------------------------------------------------- */
  testimonios: [
    {
      texto: 'Texto de ejemplo. Reemplazar por una reseña real de un cliente.',
      nombre: 'Nombre del cliente',
      rol: 'Cliente desde 2024',
      esEjemplo: true
    },
    {
      texto: 'Texto de ejemplo. Reemplazar por una reseña real de un cliente.',
      nombre: 'Nombre del cliente',
      rol: 'Cliente frecuente',
      esEjemplo: true
    },
    {
      texto: 'Texto de ejemplo. Reemplazar por una reseña real de un cliente.',
      nombre: 'Nombre del cliente',
      rol: 'Cliente nuevo',
      esEjemplo: true
    }
  ],

  /* --- Horarios --------------------------------------------------------- *
   * ⚠️ CONFIRMAR con Bori. 'dia' usa el índice de JS: 0 = domingo … 6 = sábado.
   * Poné horario: null para marcar el día como cerrado.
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
   Iconos SVG (Lucide-style). Nunca emojis como iconos.
   ============================================================================= */
const ICONOS = {
  tijera:   '<path d="M6 3l12 12M6 21L18 9" stroke-linecap="round"/><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>',
  navaja:   '<path d="M4 20l7-7M11 13l7.5-7.5a2.1 2.1 0 013 3L14 16z" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20h5" stroke-linecap="round"/>',
  barba:    '<path d="M5 4v6a7 7 0 0014 0V4" stroke-linecap="round"/><path d="M9 14c.9.7 1.9 1 3 1s2.1-.3 3-1" stroke-linecap="round"/><path d="M9 8h.01M15 8h.01" stroke-linecap="round"/>',
  nino:     '<circle cx="12" cy="9" r="4"/><path d="M5 21a7 7 0 0114 0" stroke-linecap="round"/><path d="M9 3.5a4 4 0 016 0" stroke-linecap="round"/>',
  estrella: '<path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.8 6.6 19.7l1.2-6.1L3.3 9.4l6.1-.8z" stroke-linejoin="round"/>',
  reloj:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2" stroke-linecap="round"/>',
  foto:     '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-6.5 8" stroke-linejoin="round"/>',
  estrellaLlena: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>'
};

const svg = (path, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ${extra} aria-hidden="true">${path}</svg>`;

/* =============================================================================
   Helpers
   ============================================================================= */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const escapar = (str = '') => String(str)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const formatearPrecio = (n) => CONFIG.moneda + new Intl.NumberFormat('es-UY').format(n);

const linkWhatsApp = () =>
  `https://wa.me/${CONFIG.whatsapp.numero}?text=${encodeURIComponent(CONFIG.whatsapp.mensaje)}`;

const linkWhatsAppServicio = (servicio) =>
  `https://wa.me/${CONFIG.whatsapp.numero}?text=` +
  encodeURIComponent(`Hola! Quería reservar un turno para "${servicio}". ¿Qué horarios tenés disponibles?`);

const linkMaps = () =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(CONFIG.direccion || CONFIG.mapsQuery);

/* =============================================================================
   Render
   ============================================================================= */
function renderServicios() {
  const grid = $('#serviciosGrid');
  if (!grid) return;

  grid.innerHTML = CONFIG.servicios.map((s, i) => `
    <article class="service reveal${s.destacado ? ' service--featured' : ''}" style="--reveal-delay:${i * 60}ms">
      ${s.badge ? `<span class="service__badge">${escapar(s.badge)}</span>` : ''}
      <div class="service__icon">${svg(ICONOS[s.icono] || ICONOS.tijera)}</div>
      <h3 class="service__name">${escapar(s.nombre)}</h3>
      <p class="service__desc">${escapar(s.desc)}</p>
      <div class="service__meta">
        <p class="service__price">${formatearPrecio(s.precio)} <small>${CONFIG.monedaNota}</small></p>
        <p class="service__time">${svg(ICONOS.reloj)}${escapar(s.duracion)}</p>
      </div>
      <a class="btn btn--ghost btn--block" href="${linkWhatsAppServicio(s.nombre)}"
         target="_blank" rel="noopener">Reservar este</a>
    </article>
  `).join('');
}

function renderGaleria() {
  const grid = $('#galeriaGrid');
  if (!grid) return;

  grid.innerHTML = CONFIG.galeria.map((g, i) => {
    const contenido = g.src
      ? `<img src="${escapar(g.src)}" alt="${escapar(g.alt)}" loading="lazy" decoding="async" width="800" height="1000">`
      : `<div class="gallery__placeholder">
           ${svg(ICONOS.foto)}
           <span>Foto ${i + 1}</span>
           <code>assets/img/${escapar(g.archivo)}</code>
         </div>`;
    return `<figure class="gallery__item reveal" style="--reveal-delay:${i * 50}ms">${contenido}</figure>`;
  }).join('');
}

function renderTestimonios() {
  const grid = $('#testimoniosGrid');
  if (!grid) return;

  const iniciales = (nombre) => nombre.trim().split(/\s+/).slice(0, 2)
    .map(p => p[0] || '').join('').toUpperCase() || '?';

  grid.innerHTML = CONFIG.testimonios.map((t, i) => `
    <article class="testimonial reveal" style="--reveal-delay:${i * 70}ms">
      <div class="testimonial__stars" role="img" aria-label="5 de 5 estrellas">
        ${Array.from({ length: 5 }, () =>
          `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONOS.estrellaLlena}</svg>`).join('')}
      </div>
      <blockquote class="testimonial__quote">“${escapar(t.texto)}”</blockquote>
      <figcaption class="testimonial__author">
        <span class="testimonial__avatar" aria-hidden="true">${escapar(iniciales(t.nombre))}</span>
        <span>
          <span class="testimonial__name">${escapar(t.nombre)}</span><br>
          <span class="testimonial__role">${escapar(t.rol)}</span>
        </span>
      </figcaption>
    </article>
  `).join('');

  // El aviso solo se muestra mientras queden reseñas de ejemplo
  const aviso = $('#testimoniosAviso');
  if (aviso && !CONFIG.testimonios.some(t => t.esEjemplo)) aviso.remove();
}

function renderHorarios() {
  const lista = $('#horariosLista');
  if (!lista) return;

  const hoy = new Date().getDay();

  lista.innerHTML = CONFIG.horarios.map(h => {
    const esHoy = h.dia === hoy;
    const clases = ['hours__row'];
    if (!h.horario) clases.push('hours__row--closed');
    if (esHoy) clases.push('hours__row--today');
    return `
      <li class="${clases.join(' ')}">
        <span class="hours__day">${escapar(h.nombre)}${esHoy ? ' · hoy' : ''}</span>
        <span class="hours__time">${h.horario ? escapar(h.horario) : 'Cerrado'}</span>
      </li>`;
  }).join('');
}

function renderContacto() {
  // WhatsApp en todos los enlaces marcados con data-wa
  const wa = linkWhatsApp();
  $$('[data-wa]').forEach(el => {
    el.href = wa;
    el.target = '_blank';
    el.rel = 'noopener';
  });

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

/* =============================================================================
   Interacciones
   ============================================================================= */
function initNav() {
  const toggle = $('#navToggle');
  const nav = $('#nav');
  if (!toggle || !nav) return;

  const cerrar = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú de navegación');
  };

  toggle.addEventListener('click', () => {
    const abierto = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(abierto));
    toggle.setAttribute('aria-label', abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
  });

  // Cerrar al elegir una sección o al presionar Escape
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { cerrar(); toggle.focus(); }
  });
}

function initHeaderYFab() {
  const header = $('#header');
  const fab = $('#fab');
  let ticking = false;

  const actualizar = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 24);
    if (fab) fab.classList.toggle('is-visible', y > window.innerHeight * 0.6);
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
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });

  items.forEach(el => obs.observe(el));
}

// Marca en el menú la sección que se está mirando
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
        const activo = l.getAttribute('href') === '#' + entrada.target.id;
        if (activo) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  secciones.forEach(s => obs.observe(s));
}

/* =============================================================================
   Arranque
   ============================================================================= */
function init() {
  renderServicios();
  renderGaleria();
  renderTestimonios();
  renderHorarios();
  renderContacto();

  initNav();
  initHeaderYFab();
  initScrollSpy();
  initReveal();   // último: ya existen las tarjetas renderizadas
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
