create table public.recados (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) <= 30),
  texto text not null check (char_length(texto) between 1 and 200),
  aprovado boolean not null default false,
  criado_em timestamptz not null default now()
);

alter table public.recados enable row level security;

grant select on public.recados to anon;
grant insert (nome, texto) on public.recados to anon;

create policy "ver aprovados" on public.recados
  for select to anon using (aprovado);

create policy "enviar recado" on public.recados
  for insert to anon with check (not aprovado);