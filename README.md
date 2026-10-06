# OPORTUNIZA

Marketplace de vagas voltado à inclusão de pessoas com deficiência. O frontend em Next.js ainda usa dados no navegador. A API em NestJS e o PostgreSQL sobem neste ciclo só para deixar o ambiente reprodutível: o único endpoint é o health check.

Protótipo acadêmico — Instituto Federal de Alagoas, Campus Arapiraca, 2026.

## Como executar

São necessários Node.js, npm e Docker.

```bash
npm install
npm run dev
```

O frontend abre em [http://localhost:3000](http://localhost:3000). Cadastro, vagas, candidatura e painéis gravam no `localStorage` deste navegador. Ainda não há login nem persistência no banco.

Banco e API, em outro terminal:

```bash
docker compose up -d
cd backend
copy .env.example .env
npm install
npm run start:dev
```

No PowerShell, `copy .env.example .env` cria o arquivo local. No bash, use `cp .env.example .env`. A API responde em [http://localhost:3001/health](http://localhost:3001/health) com `{ "status": "ok", "database": "up" }` quando o PostgreSQL está no ar. As credenciais de desenvolvimento estão em `.env.example` (`oportuniza` / `oportuniza`, banco `oportuniza`). No computador, o banco escuta na porta `5435`, para não disputar a `5432` com outro PostgreSQL. Dentro do contêiner a porta continua `5432`.

## Scripts

- `npm run dev` — frontend
- `npm run build` — build de produção do frontend
- `npm run lint` — lint
- `npm run format` — formata o repositório com Prettier
- `npm test` — testes smoke com Playwright
- `npm run start:dev` dentro de `backend/` — API com health check

## Commits

Mensagens no formato convencional, em português, com um destes prefixos: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

## Páginas

- `/` — início
- `/vagas` — busca com filtros de acessibilidade
- `/vagas/[slug]` — detalhe da vaga e candidatura
- `/candidaturas` — acompanhamento de status
- `/empresa` — publicação de vagas e gestão de candidatos
- `/cadastro/candidato` e `/cadastro/empresa` — cadastros com critérios de acessibilidade

## Documentos do Ciclo 1

- [docs/modelo-dados.md](docs/modelo-dados.md) — modelo conceitual e lógico
- [docs/backlog.md](docs/backlog.md) — backlog priorizado
- [docs/checklist-wcag.md](docs/checklist-wcag.md) — checklist de acessibilidade da equipe
