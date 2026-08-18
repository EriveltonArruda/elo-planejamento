# ADEPE — Planejamento Estratégico-Orçamentário (2027–2031)

App web para a ADEPE cadastrar e enviar para análise técnica seu
planejamento estratégico-orçamentário: Diretoria → Objetivo Estratégico →
OKR → KR → API (Ação/Projeto/Iniciativa) → Item Orçamentário → Natureza de
Despesa.

Migração de um protótipo Power Platform (ver `contexto/`) para um app real
em Next.js + Prisma + Supabase.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **Prisma** + **Supabase Postgres** (região São Paulo — `sa-east-1`)
- **Supabase Auth** (e-mail/senha)
- **Tailwind CSS v4** com o tema visual do protótipo (`contexto/adepe-planejamento-prototipo.jsx`)
- Deploy no **Vercel**, região `gru1`

## Desenvolvimento

```bash
npm install
cp .env.example .env   # preencher com as credenciais do Supabase
npx prisma generate
npm run dev
```

## Referência

Toda a especificação funcional, wireframes e dados reais extraídos da
planilha oficial da ADEPE estão em [`contexto/`](./contexto) — não faz
parte do app, só do briefing.
