# Lo del Bori Estudio — sitio web

Landing de una sola página para la barbería, con servicios, precios, galería de
trabajos, opiniones y reserva por WhatsApp.

Los turnos se reservan en la página, con disponibilidad real: los horarios que
se ofrecen son los que están efectivamente libres, y dos personas no pueden
tomar el mismo.

Sin build y sin librerías: HTML, CSS y JavaScript. El backend es Supabase
(Postgres), al que se le habla con `fetch` común.

```
lo-del-bori/
├── index.html          ← estructura y textos fijos
├── css/styles.css      ← diseño (tokens de color, tipografía, layout)
├── js/main.js          ← ⭐ TODO lo editable está en el objeto CONFIG de arriba
├── panel.html          ← trastienda de Bori (turnos, precios, horarios)
├── js/api.js           ← habla con Supabase (sin librerías, fetch pelado)
├── js/reserva.js       ← el flujo de reserva
├── js/panel.js         ← el panel
├── assets/img/         ← acá van las fotos
├── design-system/      ← guía de diseño generada (referencia, no se publica)
└── _version-dorado/    ← la primera versión (negro + dorado), por si querés volver
```

---

## ⚠️ Antes de publicar: 4 cosas a completar

Todo se edita en **`js/main.js`**, en el bloque `CONFIG` de las primeras líneas.

### 1. Precios (obligatorio)
Los precios cargados **son de ejemplo**, sacados de un rango típico de barbería
en Uruguay. No son los de Bori — están en la historia destacada "Precios 💸" de
Instagram. Se cambian desde el panel, pestaña **Precios**; ojo que es lo que se
le cobra a quien reserva.

### 2. Opiniones (obligatorio)
Hay cinco reseñas escritas y listas para publicar **en cuanto las confirmes**.
No son de clientes reales: las redacté yo con el tono que usaría un cliente
uruguayo, para que Bori no arranque de una hoja en blanco.

Tal como están **no se pueden publicar**: serían reseñas inventadas de personas
que no existen. Dos formas de resolverlo, cualquiera sirve:

- Mandárselas a clientes de verdad y preguntarles si les representan. Si dicen
  que sí, cambiás el nombre por el suyo y listo.
- Usarlas solo como referencia de largo y tono, y reemplazar el texto por lo que
  te escriban ellos.

En los dos casos, cuando estén confirmadas borrá el `esEjemplo: true` de cada
una en `CONFIG.testimonios`. El cartel de advertencia de la página desaparece
solo cuando no quede ninguna con esa marca.

### 3. Dirección
`CONFIG.direccion` está vacío. Cuando lo completes se llena solo en la ficha de
contacto, en el pie y en el botón "Cómo llegar".
También hay que completarla en `index.html`, en el bloque `application/ld+json`
(los campos `streetAddress` y `addressLocality`) — eso es lo que lee Google para
mostrar el negocio en el mapa.

### 4. Horarios
Martes a sábado es una suposición mía. Se confirman desde el panel, pestaña
**Horarios**. De esto depende qué turnos ofrece la web, así que si está mal,
la gente va a reservar cuando la barbería está cerrada.

---

---

## ⚙️ Puesta en marcha del sistema de turnos

La base ya está creada, con el esquema, los datos y las funciones andando.
Proyecto Supabase: **`lo-del-bori`** (`qvxmshvjyreiojvhyniy`, región São Paulo,
tier gratuito, $0/mes). Faltan tres cosas que sólo podés hacer vos.

### 1. Crear el usuario del panel — obligatorio

Sin esto, `panel.html` no deja entrar a nadie. En el panel de Supabase:

**Authentication → Users → Add user**, con email y contraseña. Marcá
"Auto Confirm User" para que no tenga que verificar el mail.

No creé el usuario yo a propósito: no manejo contraseñas de nadie.

### 2. Activar el mail de confirmación — recomendado

Hoy la reserva funciona perfecto, pero el mail no sale: la función responde
`sin_configurar` y el sitio lo trata como lo que es, un extra que falló. El
turno queda igual.

Para activarlo:

1. Crear cuenta en [resend.com](https://resend.com) (gratis, 3.000 mails/mes).
2. Verificar el dominio, o usar `onboarding@resend.dev` para probar.
3. En Supabase, **Edge Functions → confirmar-turno → Secrets**, agregar:

| Secreto | Para qué | Ejemplo |
|---|---|---|
| `RESEND_API_KEY` | La clave de Resend | `re_...` |
| `MAIL_DESDE` | Remitente | `Lo del Bori <turnos@lodelbori.com>` |
| `MAIL_BARBERIA` | Copia para Bori de cada turno | `bori@...` |
| `DIRECCION` | Sale en el mail y en el calendario | `Av. Italia 1234` |

### 3. Confirmar precios y horarios — obligatorio

Ahora se editan **desde el panel**, no desde el código. Entrá a `panel.html`,
pestañas **Precios** y **Horarios**. Lo que pongas ahí es lo que se muestra en
la web y lo que se cobra al reservar.

`CONFIG.servicios` y `CONFIG.horarios` en `js/main.js` quedaron como red de
seguridad: sólo se usan si la base no responde, para que la página nunca salga
vacía. Si cambiás los precios en el panel, conviene copiarlos también ahí.

---

## Cómo funciona la reserva

**Del lado del cliente:** servicio → día → hora → datos → confirmado, con el
botón para agregarlo a Google Calendar o bajar el `.ics` (que además le pone
un recordatorio dos horas antes).

**Del lado de la base**, tres cosas que vale la pena saber:

- **La disponibilidad se calcula en el servidor, siempre.** El navegador
  pregunta y Postgres responde mirando los turnos tomados, los bloqueos y el
  horario del día. Nunca se confía en lo que el navegador diga tener.
- **El doble booking es imposible, y no por el código.** La tabla tiene una
  restricción de exclusión de Postgres: dos turnos confirmados no pueden
  solaparse ni un minuto. Aunque dos personas aprieten "confirmar" en el mismo
  instante, la base rechaza a una. Está probado: el intento devuelve `23P01`.
- **Los datos personales no son legibles desde la web.** La tabla de turnos no
  tiene ninguna política para el público. Reservar pasa por una función que
  valida todo y devuelve sólo el turno recién creado. La consulta de horarios
  libres devuelve horas y nada más: ni un nombre, ni un teléfono.

La clave que está en `js/api.js` es la **publishable**, hecha para vivir en el
navegador. Lo que protege los datos son las políticas RLS, no esconderla. La
clave secreta (`service_role`) no está en el repo ni tiene que estar nunca:
sólo la usa la Edge Function, del lado del servidor.

### Lo que no se puede hacer

**Mandarle un WhatsApp automático al cliente.** Una web no puede enviar
WhatsApps: `wa.me` sólo abre el chat con el texto escrito y la persona tiene
que apretar enviar. El envío automático necesita la WhatsApp Business API de
Meta, con cuenta de empresa verificada y costo por mensaje. Por eso la
confirmación va por mail, que sí es automático y gratis.

**Avisar de una cancelación.** Si Bori cancela un turno desde el panel, el
horario se libera en la web pero al cliente no le llega nada: hay que avisarle
a mano. El panel lo recuerda cada vez.

---

## El panel de Bori

En `panel.html`, con el usuario del paso 1.

- **Agenda** — turnos de hoy, 7 días o 30, agrupados por día, con teléfono y
  mail a un clic, y cuánto hay para facturar. Se pueden cancelar y reactivar.
- **Bloqueos** — cerrar un rango de horas o días enteros. Vacaciones, un
  feriado, un turno médico. Desaparecen de la web al instante.
- **Precios** — precio y duración de cada servicio. La duración define cuántos
  huecos ocupa el turno en la grilla.
- **Horarios** — apertura y cierre por día. Dejando las dos horas vacías, el
  día queda cerrado.

La sesión vive en `sessionStorage` y se borra al cerrar la pestaña. La
contraseña no se guarda en ningún lado.


## Fotos

La galería, el hero y la portada para compartir **ya tienen fotos cargadas**, así
que el sitio se puede mostrar hoy mismo. No son de Lo del Bori: son fotos de
barbería descargadas de Unsplash, cuya licencia permite uso comercial sin
atribución obligatoria. Son un relleno digno, no la versión final.

Para cambiarlas por las de Bori, pisá los archivos en `assets/img/` con el mismo
nombre y no hay que tocar nada más:

| Archivo | Dónde se ve | Formato |
|---|---|---|
| `hero.jpg` | Fondo de la portada | Apaisado 16:9, oscuro |
| `trabajo-1.jpg` … `trabajo-6.jpg` | Galería "Trabajos" | Vertical 3:4 |
| `og-cover.jpg` | Al compartir el link | 1200×630 |

Si cambiás las fotos, actualizá también el texto `alt` de cada una en
`CONFIG.galeria`: es lo que describe la imagen a quien no puede verla, y ahora
mismo describe las fotos de relleno, no las de Bori.

Ojo: la galería se ve en blanco y negro y recupera el color al pasar el mouse.
Es a propósito, va con el estilo del sitio.

Peso total de las imágenes: 1,3 MB. Si agregás más, mantenelas por debajo de
250 KB cada una.

## Ver el sitio en local

```bash
cd ~/Desktop/lo-del-bori && python3 -m http.server 4188
```

Y abrir http://localhost:4188

---

## Publicarlo

Es un sitio estático, así que sirve cualquier hosting gratuito. Con Netlify
alcanza con arrastrar la carpeta a app.netlify.com/drop. También funciona
GitHub Pages o Vercel. No hace falta configurar nada.

---

## Decisiones de diseño

El estilo es una reinterpretación del lenguaje visual de la plantilla *The Chair*
que pasaste. El código es propio y escrito desde cero — de esa referencia se tomó
la gramática visual, no los archivos.

Qué se tomó de ahí:

- **Bicromía papel/tinta** alternando secciones claras (`#EFEAE3`) y oscuras
  (`#121110`). Sin dorado y sin ningún color de marca: el único color del sitio
  es el punto verde de estado.
- **Mayúsculas con mucho tracking** para etiquetas y navegación, en una sola
  familia (Inter), con los títulos en peso normal y tamaño grande.
- **Capítulos numerados** — `01 / LLEGADA`, `03 / CARTA` — con una etiqueta de
  estado en la esquina opuesta.
- **Servicios como filas de tabla**, no como tarjetas: número, nombre,
  descripción, precio y flecha, separados por líneas finas.
- **Enlaces subrayados con flecha ↗** y botones de caja, en vez de botones
  redondeados.
- **Dock fijo abajo a la izquierda** con el estado del local y el acceso a reserva.
- Radio de borde 0 y cero sombras en todo el sitio.

Las animaciones, todas hechas con CSS y un poco de JavaScript propio:

- **Los títulos entran por líneas.** El JS mide dónde corta cada línea el
  navegador, envuelve cada una en su máscara y las hace subir escalonadas. Se
  recalcula al cambiar el ancho de la ventana, porque ahí cambian los cortes.
- **La portada se aleja al scrollear** — escala de 1 a 0,88 mientras la sección
  siguiente pasa por encima.
- **Máquina de escribir con cursor que parpadea** en la esquina de la portada,
  rotando entre "Con cita previa", "Uno a uno" y "Sin esperas". Como el texto
  muta todo el tiempo, se oculta a los lectores de pantalla y en su lugar hay
  una versión fija.
- **Los enlaces cambian de etiqueta al pasarles el mouse**: la palabra sube y
  sale mientras su duplicado entra desde abajo.
- **Las fotos se destapan hacia arriba** cuando entran en pantalla.
- **Las filas de servicio entran desde la izquierda** y se invierten a negro al
  pasar el mouse.
- **La línea de cada capítulo se dibuja** de izquierda a derecha.
- La frase del manifiesto se ilumina palabra por palabra a medida que scrolleás.

Todo esto se apaga solo si el sistema tiene activado "reducir movimiento": los
títulos ni siquiera se parten, el texto se muestra completo y quieto. Está
verificado emulando esa preferencia, no solo escrito en el CSS.

Qué es propio del negocio:

- **El estado del local se calcula solo** a partir de `CONFIG.horarios`: la web
  sabe si está abierto ahora, a qué hora cierra, o qué día vuelve a abrir, y lo
  muestra en el hero, en el dock y en la cabecera de "La casa". Se refresca cada
  minuto sin recargar. No hay ninguna hora escrita a mano.
- La frase del manifiesto se ilumina palabra por palabra a medida que scrolleás.

Accesibilidad, medido sobre la página renderizada:

- **Contraste mínimo del sitio: 5.37:1**, por encima del 4.5:1 que exige WCAG AA.
  Las palabras "apagadas" del manifiesto usan color en vez de opacidad
  justamente para que se lean siempre.
- El texto de la portada va sobre una foto, así que ahí el contraste no se puede
  calcular con los colores del CSS: **se midió píxel por píxel sobre la imagen
  renderizada**, escondiendo el texto y fotografiando el fondo. Da **8.76:1 en
  escritorio y 6.18:1 en móvil**. Si cambiás `hero.jpg` por una foto más clara,
  conviene volver a mirarlo.
- **Cero targets táctiles por debajo de 44px** en pantallas de dedo (comprobado
  con emulación táctil real, no solo achicando la ventana).
- Sin scroll horizontal a 375, 768 y 1440px. Navegación por teclado con foco
  visible, `Escape` cierra el menú, y las animaciones se apagan solas si el
  sistema tiene activado "reducir movimiento".
- Sin errores de consola.

Sin librerías: nada de React, Tailwind ni GSAP. Todo es HTML, CSS e Inter desde
Google Fonts, así que carga rápido en datos móviles.

---

## Volver a la versión dorada

La primera versión (negro y dorado, tipografía Cormorant) está guardada entera en
`_version-dorado/`. Para restaurarla:

```bash
cd ~/Desktop/lo-del-bori && cp _version-dorado/index.html . && cp _version-dorado/styles.css css/ && cp _version-dorado/main.js js/
```
