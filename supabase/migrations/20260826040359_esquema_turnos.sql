-- Necesaria para la restricción de exclusión que impide turnos superpuestos
create extension if not exists btree_gist;

-- ---------------------------------------------------------------- servicios
create table public.servicios (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  nombre        text not null,
  descripcion   text not null default '',
  precio        integer not null check (precio >= 0),
  duracion_min  integer not null check (duracion_min > 0 and duracion_min <= 480),
  destacado     boolean not null default false,
  etiqueta      text,
  orden         integer not null default 0,
  activo        boolean not null default true,
  creado_en     timestamptz not null default now()
);
comment on table public.servicios is 'Carta de servicios. Fuente de verdad de precios y duraciones.';

-- ---------------------------------------------------------------- horarios
-- Un renglón por día de semana. 0 = domingo, igual que extract(dow).
create table public.horarios (
  dia_semana smallint primary key check (dia_semana between 0 and 6),
  abre       time,
  cierra     time,
  constraint horarios_coherentes check (
    (abre is null and cierra is null) or (abre is not null and cierra is not null and abre < cierra)
  )
);
comment on table public.horarios is 'Horario de apertura. abre/cierra en NULL = cerrado ese día.';

-- ---------------------------------------------------------------- bloqueos
-- Vacaciones, un feriado, o un rato que Bori se reserva para él.
create table public.bloqueos (
  id        uuid primary key default gen_random_uuid(),
  inicio    timestamptz not null,
  fin       timestamptz not null,
  motivo    text not null default '',
  creado_en timestamptz not null default now(),
  constraint bloqueos_rango check (fin > inicio)
);

-- ---------------------------------------------------------------- turnos
create table public.turnos (
  id           uuid primary key default gen_random_uuid(),
  codigo       text not null unique
                 default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  servicio_id  uuid not null references public.servicios(id) on delete restrict,
  inicio       timestamptz not null,
  fin          timestamptz not null,
  nombre       text not null check (length(btrim(nombre)) between 2 and 80),
  telefono     text not null check (length(btrim(telefono)) between 6 and 30),
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 120),
  notas        text not null default '' check (length(notas) <= 500),
  estado       text not null default 'confirmado' check (estado in ('confirmado', 'cancelado')),
  email_enviado boolean not null default false,
  creado_en    timestamptz not null default now(),
  constraint turnos_rango check (fin > inicio)
);

-- El seguro de verdad contra el doble booking: lo garantiza Postgres, no la app.
-- Dos turnos confirmados no pueden solaparse ni un minuto.
alter table public.turnos
  add constraint turnos_sin_solapamiento
  exclude using gist (tstzrange(inicio, fin) with &&)
  where (estado = 'confirmado');

create index turnos_inicio_idx on public.turnos (inicio) where estado = 'confirmado';
create index turnos_email_idx  on public.turnos (lower(email));
create index bloqueos_inicio_idx on public.bloqueos (inicio);
