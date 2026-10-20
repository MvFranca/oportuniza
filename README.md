# OPORTUNIZA

Marketplace de vagas voltado à inclusão de pessoas com deficiência. O cadastro e o login ficam na API NestJS com PostgreSQL. A busca de vagas, a candidatura e os painéis ainda usam dados no navegador até os ciclos seguintes.

Projeto acadêmico — Instituto Federal de Alagoas, Campus Arapiraca, 2026.

## Como executar

São necessários Node.js, npm e Docker.

```bash
npm install
npm run dev
```

O frontend abre em [http://localhost:3000](http://localhost:3000). A página inicial, o login (`/entrar`) e os cadastros são públicos. Busca de vagas, candidatura e área da empresa só abrem depois do login, com a conta do papel correspondente.

Cadastro e login gravam a conta no PostgreSQL. Vagas, candidaturas e painéis ainda usam dados locais do navegador até os ciclos seguintes.

Banco e API, em outro terminal:

```bash
docker compose up -d
cd backend
copy .env.example .env
npm install
npm run start:dev
```

No PowerShell, `copy .env.example .env` cria o arquivo local. No bash, use `cp .env.example .env`. Repita o `.env` na raiz do frontend e em `backend/`, com o mesmo `JWT_SECRET`. A API responde em [http://localhost:3001/health](http://localhost:3001/health) com `{ "status": "ok", "database": "up" }` quando o PostgreSQL está no ar. Na primeira subida do banco, aplique o schema:

```bash
cd backend
npx prisma migrate deploy
```

As credenciais de desenvolvimento estão em `.env.example` (`oportuniza` / `oportuniza`, banco `oportuniza`). No computador, o banco escuta na porta `5435`, para não disputar a `5432` com outro PostgreSQL. Dentro do contêiner a porta continua `5432`.

Para criar uma conta, abra `/cadastro/candidato` ou `/cadastro/empresa`, informe a senha e autorize o uso dos dados. Depois entre em `/entrar`. Candidato segue para `/vagas`. Empresa segue para `/empresa`.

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

- `/` — início, público
- `/entrar` — login
- `/cadastro/candidato` e `/cadastro/empresa` — cadastros públicos, com senha e consentimento
- `/vagas` — busca com filtros de acessibilidade, só para candidato autenticado
- `/vagas/[slug]` — detalhe da vaga e candidatura, só para candidato autenticado
- `/candidaturas` — acompanhamento de status, só para candidato autenticado
- `/empresa` — publicação de vagas e gestão de candidatos, só para empresa autenticada
- `/acesso-negado` — aviso quando a conta não tem o papel da área

## Documentos

- [docs/Cronograma_OPORTUNIZA.docx](docs/Cronograma_OPORTUNIZA.docx) — cronograma de implementação (ABNT)
- [docs/modelo-dados.md](docs/modelo-dados.md) — modelo conceitual e lógico
- [docs/backlog.md](docs/backlog.md) — backlog priorizado
- [docs/checklist-wcag.md](docs/checklist-wcag.md) — checklist de acessibilidade da equipe
