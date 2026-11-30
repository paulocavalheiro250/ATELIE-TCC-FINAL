
create schema if not exists private;

revoke all on schema private from public, anon;

create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  categoria_pai_id uuid references public.categorias (id) on delete set null,
  nome text not null,
  slug text not null unique,
  ordem integer not null default 0
);

create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  categoria_id uuid not null references public.categorias (id),
  tipo text not null check (tipo in ('produto', 'servico')),
  nome text not null,
  slug text not null unique,
  descricao text not null default '',
  preco numeric(10, 2),
  tamanhos text[] not null default '{}',
  cores text[] not null default '{}',
  sob_encomenda boolean not null default false,
  prazo_texto text,
  publicado boolean not null default false,
  destaque boolean not null default false,
  quantidade integer not null default 0,
  criado_em timestamptz not null default now()
);

alter table public.produtos
  add column if not exists quantidade integer not null default 0;

create table if not exists public.produto_imagens (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.produtos (id) on delete cascade,
  caminho text not null,
  legenda text not null default '',
  ordem integer not null default 0
);

create table if not exists public.tabelas_medidas (
  id uuid primary key default gen_random_uuid(),
  categoria_id uuid references public.categorias (id) on delete set null,
  nome text not null default 'Tabela de medidas',
  conteudo text not null default ''
);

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

create table if not exists public.administradores (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.configuracoes (
  id integer primary key check (id = 1),
  whatsapp text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  email text not null default '',
  endereco text not null default '',
  horario_atendimento text not null default '',
  texto_sobre text not null default ''
);

alter table public.configuracoes
  add column if not exists email text not null default '';

create index if not exists categorias_categoria_pai_id_idx
  on public.categorias (categoria_pai_id);

create index if not exists produtos_categoria_id_idx
  on public.produtos (categoria_id);

create index if not exists produtos_publicados_criado_em_idx
  on public.produtos (criado_em desc)
  where publicado;

create index if not exists produto_imagens_produto_id_ordem_idx
  on public.produto_imagens (produto_id, ordem);

create index if not exists tabelas_medidas_categoria_id_idx
  on public.tabelas_medidas (categoria_id);

create index if not exists produtos_tabela_medida_id_idx
  on public.produtos (tabela_medida_id);

create index if not exists produto_estoques_produto_id_idx
  on public.produto_estoques (produto_id);
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.administradores as administradora
    where administradora.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

grant usage on schema public to anon, authenticated, service_role;

grant select on public.categorias, public.produtos, public.produto_imagens, public.tabelas_medidas, public.produto_estoques, public.configuracoes
  to anon, authenticated, service_role;
grant insert, update, delete on public.categorias, public.produtos, public.produto_imagens, public.tabelas_medidas, public.produto_estoques, public.configuracoes
  to authenticated, service_role;

revoke all on table public.administradores from public, anon;
grant select on public.administradores to authenticated, service_role;
grant insert, update, delete on public.administradores to service_role;

alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
alter table public.produto_imagens enable row level security;
alter table public.tabelas_medidas enable row level security;
alter table public.produto_estoques enable row level security;
alter table public.administradores enable row level security;
alter table public.configuracoes enable row level security;
drop policy if exists "Leitura publica de categorias" on public.categorias;
drop policy if exists "Administradora gerencia categorias" on public.categorias;
drop policy if exists "Administradora insere categorias" on public.categorias;
drop policy if exists "Administradora atualiza categorias" on public.categorias;
drop policy if exists "Administradora remove categorias" on public.categorias;

create policy "Leitura publica de categorias"
on public.categorias for select
to anon, authenticated
using (true);

create policy "Administradora insere categorias"
on public.categorias for insert
to authenticated
with check ((select private.is_admin()));

create policy "Administradora atualiza categorias"
on public.categorias for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Administradora remove categorias"
on public.categorias for delete
to authenticated
using ((select private.is_admin()));

drop policy if exists "Leitura publica de produtos publicados" on public.produtos;
drop policy if exists "Administradora le todos os produtos" on public.produtos;
drop policy if exists "Administradora gerencia produtos" on public.produtos;
drop policy if exists "Visitante le produtos publicados" on public.produtos;
drop policy if exists "Autenticada le produtos" on public.produtos;
drop policy if exists "Administradora insere produtos" on public.produtos;
drop policy if exists "Administradora atualiza produtos" on public.produtos;
drop policy if exists "Administradora remove produtos" on public.produtos;

create policy "Visitante le produtos publicados"
on public.produtos for select
to anon
using (publicado = true);

create policy "Autenticada le produtos"
on public.produtos for select
to authenticated
using (publicado = true or (select private.is_admin()));

create policy "Administradora insere produtos"
on public.produtos for insert
to authenticated
with check ((select private.is_admin()));

create policy "Administradora atualiza produtos"
on public.produtos for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Administradora remove produtos"
on public.produtos for delete
to authenticated
using ((select private.is_admin()));

drop policy if exists "Leitura publica de fotos de produtos publicados" on public.produto_imagens;
drop policy if exists "Administradora gerencia fotos" on public.produto_imagens;
drop policy if exists "Visitante le fotos de produtos publicados" on public.produto_imagens;
drop policy if exists "Autenticada le fotos" on public.produto_imagens;
drop policy if exists "Administradora insere fotos" on public.produto_imagens;
drop policy if exists "Administradora atualiza fotos do catalogo" on public.produto_imagens;
drop policy if exists "Administradora remove fotos do catalogo" on public.produto_imagens;

create policy "Visitante le fotos de produtos publicados"
on public.produto_imagens for select
to anon
using (
  exists (
    select 1
    from public.produtos
    where produtos.id = produto_imagens.produto_id
      and produtos.publicado = true
  )
);

create policy "Autenticada le fotos"
on public.produto_imagens for select
to authenticated
using (
  (select private.is_admin())
  or exists (
    select 1
    from public.produtos
    where produtos.id = produto_imagens.produto_id
      and produtos.publicado = true
  )
);

create policy "Administradora insere fotos"
on public.produto_imagens for insert
to authenticated
with check ((select private.is_admin()));

create policy "Administradora atualiza fotos do catalogo"
on public.produto_imagens for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Administradora remove fotos do catalogo"
on public.produto_imagens for delete
to authenticated
using ((select private.is_admin()));

drop policy if exists "Leitura publica de medidas" on public.tabelas_medidas;
drop policy if exists "Administradora gerencia medidas" on public.tabelas_medidas;
drop policy if exists "Administradora insere medidas" on public.tabelas_medidas;
drop policy if exists "Administradora atualiza medidas" on public.tabelas_medidas;
drop policy if exists "Administradora remove medidas" on public.tabelas_medidas;

create policy "Leitura publica de medidas"
on public.tabelas_medidas for select
to anon, authenticated
using (true);

create policy "Administradora insere medidas"
on public.tabelas_medidas for insert
to authenticated
with check ((select private.is_admin()));

create policy "Administradora atualiza medidas"
on public.tabelas_medidas for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Administradora remove medidas"
on public.tabelas_medidas for delete
to authenticated
using ((select private.is_admin()));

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
    select 1
    from public.produtos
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
    select 1
    from public.produtos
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

drop policy if exists "Ler o proprio registro de administradora" on public.administradores;

create policy "Ler o proprio registro de administradora"
on public.administradores for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Leitura publica das configuracoes" on public.configuracoes;
drop policy if exists "Administradora edita configuracoes" on public.configuracoes;
drop policy if exists "Administradora insere configuracoes" on public.configuracoes;

create policy "Leitura publica das configuracoes"
on public.configuracoes for select
to anon, authenticated
using (true);

create policy "Administradora insere configuracoes"
on public.configuracoes for insert
to authenticated
with check ((select private.is_admin()) and id = 1);

create policy "Administradora edita configuracoes"
on public.configuracoes for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()) and id = 1);

insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do update set public = true;
drop policy if exists "Leitura publica das fotos" on storage.objects;
drop policy if exists "Administradora envia fotos" on storage.objects;
drop policy if exists "Administradora atualiza fotos" on storage.objects;
drop policy if exists "Administradora remove fotos" on storage.objects;

create policy "Leitura publica das fotos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'produtos');

create policy "Administradora envia fotos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'produtos' and (select private.is_admin()));

create policy "Administradora atualiza fotos"
on storage.objects for update
to authenticated
using (bucket_id = 'produtos' and (select private.is_admin()))
with check (bucket_id = 'produtos' and (select private.is_admin()));

create policy "Administradora remove fotos"
on storage.objects for delete
to authenticated
using (bucket_id = 'produtos' and (select private.is_admin()));

insert into public.categorias (id, categoria_pai_id, nome, slug, ordem) values
  ('10000000-0000-4000-8000-000000000001', null, 'Vestuário', 'vestuario', 1),
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Roupas de eventos', 'roupas-de-eventos', 1),
  ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Roupas casuais', 'roupas-casuais', 2),
  ('10000000-0000-4000-8000-000000000004', null, 'Costura criativa', 'costura-criativa', 2),
  ('10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000004', 'Estojos', 'estojos', 1),
  ('10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000004', 'Necessaires e outros acessórios', 'necessaires', 2),
  ('10000000-0000-4000-8000-000000000007', null, 'Serviços', 'servicos', 3),
  ('10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000007', 'Consertos', 'consertos', 1),
  ('10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000001', 'Pijamas', 'pijamas', 3)
on conflict (id) do nothing;

insert into public.configuracoes (id, endereco, horario_atendimento, texto_sobre)
values (
  1,
  'União da Vitória, PR',
  'Horário combinado pelo WhatsApp',
  'Tudo começou em 2018, quando transformei um sonho em realidade com a chegada da minha primeira máquina de costura. Desde o primeiro traço e pontadinha, mergulhei em um processo contínuo de aprendizado e dedicação: aperfeiçoei técnicas, construí meu portfólio e me especializei dividindo meus dias entre a delicadeza dos ajustes de costura e a criação autoral de peças de vestuário.

Trabalhar nessa área exige estudo constante, pesquisa de tendências e muito carinho em cada detalhe. A cada curso concluído e a cada novo projeto concluído, o ateliê evoluiu junto comigo.

Em 2026, demos mais um passo importante com o lançamento desta página. Este espaço nasceu para apresentar nossos serviços, aproximar você do nosso trabalho diário e oferecer vestuário e ajustes de altíssima qualidade, tudo feito sob medida para atender às suas necessidades com o cuidado e a dedicação que você merece.'
)
on conflict (id) do nothing;
