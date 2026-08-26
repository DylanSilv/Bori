-- Zona horaria fija: Uruguay no cambia de hora desde 2015.
-- Paso de la grilla y márgenes, en un solo lugar.
create or replace function public.cfg_tz()        returns text     language sql immutable as $$ select 'America/Montevideo' $$;
create or replace function public.cfg_paso_min()  returns integer  language sql immutable as $$ select 30 $$;
create or replace function public.cfg_margen_h()  returns integer  language sql immutable as $$ select 2 $$;
create or replace function public.cfg_horizonte() returns integer  language sql immutable as $$ select 60 $$;

-- ---------------------------------------------------------------------------
-- Horarios libres de un día para un servicio.
-- Corre como definer porque tiene que mirar turnos y bloqueos, que el público
-- no puede leer. Devuelve sólo horas: ningún dato personal sale de acá.
-- ---------------------------------------------------------------------------
create or replace function public.horarios_disponibles(p_fecha date, p_servicio_slug text)
returns table (hora text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dur    integer;
  v_abre   time;
  v_cierra time;
  v_tz     text := public.cfg_tz();
  v_ahora  timestamptz := now();
  v_hoy    date := (v_ahora at time zone v_tz)::date;
  v_desde  timestamptz;
  v_hasta  timestamptz;
  v_cur    timestamptz;
  v_fin    timestamptz;
  v_paso   interval := (public.cfg_paso_min() || ' minutes')::interval;
begin
  if p_fecha is null or p_servicio_slug is null then return; end if;
  if p_fecha < v_hoy or p_fecha > v_hoy + public.cfg_horizonte() then return; end if;

  select s.duracion_min into v_dur
    from public.servicios s
   where s.slug = p_servicio_slug and s.activo;
  if v_dur is null then return; end if;

  select h.abre, h.cierra into v_abre, v_cierra
    from public.horarios h
   where h.dia_semana = extract(dow from p_fecha)::smallint;
  if v_abre is null then return; end if;   -- cerrado ese día

  v_desde := (p_fecha + v_abre)   at time zone v_tz;
  v_hasta := (p_fecha + v_cierra) at time zone v_tz;
  v_cur   := v_desde;

  while v_cur + (v_dur || ' minutes')::interval <= v_hasta loop
    v_fin := v_cur + (v_dur || ' minutes')::interval;

    if v_cur >= v_ahora + (public.cfg_margen_h() || ' hours')::interval
       and not exists (
         select 1 from public.turnos t
          where t.estado = 'confirmado'
            and tstzrange(t.inicio, t.fin) && tstzrange(v_cur, v_fin))
       and not exists (
         select 1 from public.bloqueos b
          where tstzrange(b.inicio, b.fin) && tstzrange(v_cur, v_fin))
    then
      hora := to_char(v_cur at time zone v_tz, 'HH24:MI');
      return next;
    end if;

    v_cur := v_cur + v_paso;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Qué días del rango tienen al menos un hueco. El calendario apaga el resto
-- en vez de dejar que el cliente pinche un día y se encuentre con la nada.
-- ---------------------------------------------------------------------------
create or replace function public.dias_con_cupo(p_desde date, p_hasta date, p_servicio_slug text)
returns table (dia date)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_d date;
begin
  if p_desde is null or p_hasta is null or p_hasta < p_desde then return; end if;
  if p_hasta - p_desde > 92 then p_hasta := p_desde + 92; end if;

  v_d := p_desde;
  while v_d <= p_hasta loop
    if exists (select 1 from public.horarios_disponibles(v_d, p_servicio_slug)) then
      dia := v_d;
      return next;
    end if;
    v_d := v_d + 1;
  end loop;
end;
$$;

revoke all on function public.horarios_disponibles(date, text) from public;
revoke all on function public.dias_con_cupo(date, date, text) from public;
grant execute on function public.horarios_disponibles(date, text) to anon, authenticated;
grant execute on function public.dias_con_cupo(date, date, text) to anon, authenticated;
