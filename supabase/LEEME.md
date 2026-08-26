# Backend — Supabase

Proyecto: **`lo-del-bori`** (`qvxmshvjyreiojvhyniy`), región São Paulo, tier gratuito.

Estas migraciones son las que están **efectivamente aplicadas** en el proyecto:
se bajaron de `supabase_migrations.schema_migrations`, no se escribieron a mano.
Sirven para revisar el esquema sin entrar al panel, y para recrearlo si algún día
hay que levantar otro entorno.

## Orden

| Archivo | Qué hace |
|---|---|
| `20260826040359_esquema_turnos.sql` | Tablas y la restricción de exclusión que impide el doble booking |
| `20260826040417_rls_turnos.sql` | Políticas RLS. La tabla `turnos` no tiene política para `anon`, a propósito |
| `20260826040455_funciones_disponibilidad.sql` | `horarios_disponibles()` y `dias_con_cupo()` |
| `20260826040527_funcion_crear_turno.sql` | `crear_turno()`, la única puerta del público a los turnos |
| `20260826040547_datos_iniciales.sql` | Servicios y horarios de arranque (⚠️ valores de ejemplo) |
| `20260826040749_endurecer_funciones.sql` | `search_path` fijo y `btree_gist` fuera de `public` |

## Funciones Edge

`functions/confirmar-turno/` manda el mail de confirmación vía Resend. Necesita
estos secretos configurados en Supabase; sin ellos responde `sin_configurar` y
el turno se reserva igual:

- `RESEND_API_KEY`
- `MAIL_DESDE`
- `MAIL_BARBERIA`
- `DIRECCION`

## Los avisos del linter son esperados

El linter de Supabase marca tres funciones `SECURITY DEFINER` ejecutables por
`anon`. Es intencional y es el corazón del diseño: el público no puede tocar las
tablas, sólo llamar a esas funciones, que validan todo y no devuelven datos
personales. Están documentadas con `comment on function`.
