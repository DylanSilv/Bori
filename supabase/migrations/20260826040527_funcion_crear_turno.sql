-- ---------------------------------------------------------------------------
-- Reservar. Única puerta de entrada del público a la tabla de turnos.
--
-- Devuelve jsonb con {ok:true, ...} o {ok:false, error:'...'} en vez de tirar
-- excepción, para que el frontend pueda mostrar un mensaje claro sin depender
-- de parsear textos de error de Postgres.
--
-- Una sola firma y sin parámetros con DEFAULT: dos variantes de la misma
-- función hacen que PostgREST no sepa cuál llamar y devuelva PGRST203, que no
-- aparece en los logs de Postgres.
-- ---------------------------------------------------------------------------
create or replace function public.crear_turno(
  p_servicio_slug text,
  p_fecha         date,
  p_hora          text,
  p_nombre        text,
  p_telefono      text,
  p_email         text,
  p_notas         text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tz       text := public.cfg_tz();
  v_srv      public.servicios%rowtype;
  v_inicio   timestamptz;
  v_fin      timestamptz;
  v_hora     text;
  v_codigo   text;
  v_pendientes integer;
begin
  -- ---------- validación de entrada ----------
  if p_nombre is null or length(btrim(p_nombre)) < 2 then
    return jsonb_build_object('ok', false, 'error', 'nombre_invalido');
  end if;
  if p_telefono is null or length(btrim(p_telefono)) < 6 then
    return jsonb_build_object('ok', false, 'error', 'telefono_invalido');
  end if;
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('ok', false, 'error', 'email_invalido');
  end if;

  select * into v_srv from public.servicios where slug = p_servicio_slug and activo;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'servicio_invalido');
  end if;

  -- ---------- el horario pedido tiene que seguir libre ----------
  -- Se vuelve a preguntar acá, no se confía en lo que mandó el navegador:
  -- entre que se pintó la grilla y se apretó confirmar pudo pasar cualquier cosa.
  v_hora := btrim(p_hora);
  if not exists (
    select 1 from public.horarios_disponibles(p_fecha, p_servicio_slug) d
     where d.hora = v_hora
  ) then
    return jsonb_build_object('ok', false, 'error', 'no_disponible');
  end if;

  -- ---------- tope por persona ----------
  select count(*) into v_pendientes
    from public.turnos t
   where lower(t.email) = lower(btrim(p_email))
     and t.estado = 'confirmado'
     and t.inicio > now();
  if v_pendientes >= 3 then
    return jsonb_build_object('ok', false, 'error', 'demasiados_turnos');
  end if;

  v_inicio := (p_fecha + v_hora::time) at time zone v_tz;
  v_fin    := v_inicio + (v_srv.duracion_min || ' minutes')::interval;

  -- ---------- reservar ----------
  begin
    insert into public.turnos (servicio_id, inicio, fin, nombre, telefono, email, notas)
    values (v_srv.id, v_inicio, v_fin,
            btrim(p_nombre), btrim(p_telefono), lower(btrim(p_email)),
            coalesce(left(btrim(p_notas), 500), ''))
    returning codigo into v_codigo;
  exception
    -- La restricción de exclusión es la última línea de defensa: si dos
    -- personas confirman el mismo hueco en el mismo instante, una pierde acá.
    when exclusion_violation then
      return jsonb_build_object('ok', false, 'error', 'ocupado');
    when check_violation then
      return jsonb_build_object('ok', false, 'error', 'datos_invalidos');
  end;

  return jsonb_build_object(
    'ok', true,
    'codigo', v_codigo,
    'servicio', v_srv.nombre,
    'precio', v_srv.precio,
    'duracion_min', v_srv.duracion_min,
    'inicio', v_inicio,
    'fin', v_fin,
    'fecha', to_char(v_inicio at time zone v_tz, 'YYYY-MM-DD'),
    'hora', to_char(v_inicio at time zone v_tz, 'HH24:MI'),
    'hora_fin', to_char(v_fin at time zone v_tz, 'HH24:MI')
  );
end;
$$;

revoke all on function public.crear_turno(text, date, text, text, text, text, text) from public;
grant execute on function public.crear_turno(text, date, text, text, text, text, text) to anon, authenticated;
