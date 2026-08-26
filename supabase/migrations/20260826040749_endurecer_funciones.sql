-- search_path fijo también en las funciones de configuración: sin esto, alguien
-- que pueda cambiar el search_path de su sesión podría alterar qué resuelven.
alter function public.cfg_tz()        set search_path = pg_catalog;
alter function public.cfg_paso_min()  set search_path = pg_catalog;
alter function public.cfg_margen_h()  set search_path = pg_catalog;
alter function public.cfg_horizonte() set search_path = pg_catalog;

-- btree_gist fuera de public, al esquema que Supabase reserva para extensiones
alter extension btree_gist set schema extensions;

comment on function public.crear_turno(text, date, text, text, text, text, text) is
  'SECURITY DEFINER a propósito: es la única puerta del público a la tabla turnos, '
  'que no tiene política para anon. La función valida todo y sólo devuelve el turno recién creado.';
comment on function public.horarios_disponibles(date, text) is
  'SECURITY DEFINER a propósito: necesita leer turnos y bloqueos, que el público no puede leer. '
  'Devuelve únicamente horas, ningún dato personal.';
