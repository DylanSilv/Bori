-- ⚠️ Precios de ejemplo: confirmar con Bori antes de publicar.
insert into public.servicios (slug, nombre, descripcion, precio, duracion_min, destacado, etiqueta, orden) values
  ('corte-clasico',   'Corte clásico',      'Lavado, corte a tijera y máquina, peinado y terminación con navaja en los bordes.',  700,  45, false, null,            1),
  ('corte-barba',     'Corte + Barba',      'El combo completo: corte a medida más perfilado de barba con toalla caliente.',     1000,  75, true,  'El más pedido', 2),
  ('perfilado-barba', 'Perfilado de barba', 'Diseño según tu rostro, toalla caliente, aceite y bálsamo para dejarla prolija.',     450,  30, false, null,            3),
  ('corte-infantil',  'Corte infantil',     'Para los más chicos, con paciencia y sin apuro. Hasta 12 años.',                      550,  40, false, null,            4),
  ('freestyle',       'Diseño y freestyle', 'Líneas, degradados y diseños a mano alzada. Traé la referencia que quieras.',         850,  60, false, null,            5),
  ('express',         'Arreglo express',    'Retoque de contornos y nuca entre corte y corte, para llegar prolijo al finde.',      300,  20, false, null,            6);

-- ⚠️ Horarios supuestos: confirmar con Bori. 0 = domingo.
insert into public.horarios (dia_semana, abre, cierra) values
  (0, null,    null),      -- domingo cerrado
  (1, null,    null),      -- lunes cerrado
  (2, '10:00', '20:00'),
  (3, '10:00', '20:00'),
  (4, '10:00', '20:00'),
  (5, '10:00', '20:00'),
  (6, '09:00', '18:00');
