# Dayane Ateliê

Vitrine digital e painel administrativo do Dayane Ateliê (TCC — UNESPAR).

Stack: Next.js (App Router) e Supabase (PostgreSQL, Auth e Storage). Sem servidor de API separado: a interface e a camada de servidor ficam no Next.js (Server Components e Server Actions); banco, autenticação e arquivos ficam no Supabase.

## Como rodar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra http://localhost:3000.

## Variáveis de ambiente

Preencha o `.env.local` (veja `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `CONTACT_EMAIL` — fallback do e-mail de contato
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` — login local só em desenvolvimento, sem Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — apenas para `npm run seed:demo` (nunca no cliente)

Em produção, o painel usa apenas Supabase Auth e a tabela `administradores`.

## Banco de dados

O schema está em `supabase/schema.sql`. Aplique no SQL Editor do Supabase e vincule o usuário Auth em `public.administradores`.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Sobe o build |
| `npm run lint` | ESLint |
| `npm run seed:demo` | Dados de demonstração |
| `npm run seed:demo:limpar` | Remove dados de demonstração |
