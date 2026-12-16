-- 16-10-2026: el modo "Detecta el fallo" (una respuesta de otro candidato con un
-- fallo sutil, y eliges qué le dirías). Las sesiones lo guardan en `modo`, cuyo
-- check solo conocía los seis de antes.
alter table public.sesiones drop constraint if exists sesiones_modo_check;
alter table public.sesiones add constraint sesiones_modo_check
  check (modo in ('flash', 'verbal', 'kata', 'review', 'fallo', 'diseno', 'star'));
