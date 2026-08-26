alter table public.servicios enable row level security;
alter table public.horarios  enable row level security;
alter table public.bloqueos  enable row level security;
alter table public.turnos    enable row level security;

-- --------------------------------------------------------------- servicios
-- La web pública necesita leer la carta.
create policy servicios_lectura_publica on public.servicios
  for select to anon, authenticated using (activo = true);

-- Bori (logueado) administra la carta desde el panel.
create policy servicios_admin on public.servicios
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------- horarios
create policy horarios_lectura_publica on public.horarios
  for select to anon, authenticated using (true);

create policy horarios_admin on public.horarios
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------- bloqueos
-- No se exponen al público: la disponibilidad sale de la función, que corre
-- como definer y ya los tiene en cuenta.
create policy bloqueos_admin on public.bloqueos
  for all to authenticated using (true) with check (true);

-- ------------------------------------------------------------------ turnos
-- Sin política para anon a propósito: los turnos tienen nombre, teléfono y
-- mail de gente real. El público NUNCA lee esta tabla ni escribe directo;
-- reservar pasa sí o sí por public.crear_turno().
create policy turnos_admin on public.turnos
  for all to authenticated using (true) with check (true);
