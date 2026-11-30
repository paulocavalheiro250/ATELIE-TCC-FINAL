-- Rodar no SQL Editor do Supabase (projeto Dayane Ateliê).
-- Idempotente: pode executar mais de uma vez.

alter table public.tabelas_medidas
  alter column categoria_id drop not null;

alter table public.tabelas_medidas
  add column if not exists nome text not null default 'Tabela de medidas';

alter table public.produtos
  add column if not exists tabela_medida_id uuid references public.tabelas_medidas (id) on delete set null;

create table if not exists public.produto_estoques (
  produto_id uuid not null references public.produtos (id) on delete cascade,
  tamanho text not null,
  quantidade integer not null default 0 check (quantidade >= 0),
  primary key (produto_id, tamanho)
);

create index if not exists produtos_tabela_medida_id_idx
  on public.produtos (tabela_medida_id);

create index if not exists produto_estoques_produto_id_idx
  on public.produto_estoques (produto_id);

grant select on public.produto_estoques to anon, authenticated, service_role;
grant insert, update, delete on public.produto_estoques to authenticated, service_role;

alter table public.produto_estoques enable row level security;

drop policy if exists "Visitante le estoques de produtos publicados" on public.produto_estoques;
drop policy if exists "Autenticada le estoques" on public.produto_estoques;
drop policy if exists "Administradora insere estoques" on public.produto_estoques;
drop policy if exists "Administradora atualiza estoques" on public.produto_estoques;
drop policy if exists "Administradora remove estoques" on public.produto_estoques;

create policy "Visitante le estoques de produtos publicados"
on public.produto_estoques for select
to anon
using (
  exists (
    select 1 from public.produtos
    where produtos.id = produto_estoques.produto_id
      and produtos.publicado = true
  )
);

create policy "Autenticada le estoques"
on public.produto_estoques for select
to authenticated
using (
  (select private.is_admin())
  or exists (
    select 1 from public.produtos
    where produtos.id = produto_estoques.produto_id
      and produtos.publicado = true
  )
);

create policy "Administradora insere estoques"
on public.produto_estoques for insert
to authenticated
with check ((select private.is_admin()));

create policy "Administradora atualiza estoques"
on public.produto_estoques for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Administradora remove estoques"
on public.produto_estoques for delete
to authenticated
using ((select private.is_admin()));

insert into public.produto_estoques (produto_id, tamanho, quantidade)
select p.id, t.tamanho, case when t.ordinality = 1 then p.quantidade else 0 end
from public.produtos p
cross join lateral unnest(p.tamanhos) with ordinality as t(tamanho, ordinality)
where cardinality(p.tamanhos) > 0
on conflict (produto_id, tamanho) do nothing;
