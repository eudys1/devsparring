-- 16-10-2026: cuánto quieres acordarte de lo que repasas. Es la "retención
-- deseada" de FSRS: bajarla significa menos repasos a cambio de olvidar algo más;
-- subirla, al revés. Hasta hoy iba fija en 0,85 para todos.
alter table public.perfiles
  add column if not exists retencion numeric(3, 2) not null default 0.85;

alter table public.perfiles drop constraint if exists perfiles_retencion_check;
alter table public.perfiles add constraint perfiles_retencion_check
  check (retencion in (0.80, 0.85, 0.90));
