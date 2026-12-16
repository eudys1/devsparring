-- Desde cero (16-12-2026): una sesión puede salir de las familias de un tramo
-- del plan (src/features/desde-cero/plan.ts). El plan vive en código y no se
-- guarda en el perfil: no hay ruta que elegir.
--
-- "pista/familia" de cada familia del tramo. null = sesión normal, sin tramo.
alter table public.sesiones add column if not exists familias text[];
