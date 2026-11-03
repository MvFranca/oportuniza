# OPORTUNIZA

Marketplace de vagas voltado à inclusão de pessoas com deficiência. Cadastro, login, publicação e busca de vagas ficam na API NestJS com PostgreSQL. Candidaturas e painéis de status ainda usam dados no navegador até os ciclos seguintes.

Projeto acadêmico — Instituto Federal de Alagoas, Campus Arapiraca, 2026.

## Como executar

São necessários Node.js, npm e Docker.

```bash
npm install
npm run dev
```

O frontend abre em [http://localhost:3000](http://localhost:3000). A página inicial, o login (`/entrar`) e os cadastros são públicos. Busca de vagas, candidatura e área da empresa só abrem depois do login, com a conta do papel correspondente.

Banco e API, em outro terminal:

```bash
docker compose up -d
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev
```

Repita o `.env` na raiz do frontend e em `backend/`, com o mesmo `JWT_SECRET`. A API responde em [http://localhost:3001/health](http://localhost:3001/health). O PostgreSQL escuta na porta `5435` no host.

Contas demo após o seed (senha `oportuniza123`):

- Empresa: `inclusao@valetech.example`
- Candidato: `camila.duarte@email.com`

## Scripts

- `npm run dev` — frontend
- `npm run build` — build de produção do frontend
- `npm run lint` — lint
- `npm run format` — formata o repositório com Prettier
- `npm test` — testes smoke com Playwright
- `npm run start:dev` dentro de `backend/` — API
- `npm run prisma:seed` dentro de `backend/` — critérios, empresas, candidato e vagas demo

## Commits

Mensagens no formato convencional, em português, com um destes prefixos: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

## Páginas

- `/` — início, público
- `/entrar` — login
- `/cadastro/candidato` e `/cadastro/empresa` — cadastros públicos, com senha e consentimento
- `/vagas` — busca paginada (área, localidade, critérios), só para candidato autenticado
- `/vagas/[slug]` — detalhe da vaga e candidatura, só para candidato autenticado
- `/candidaturas` — acompanhamento de status, só para candidato autenticado
- `/empresa` — publicação e listagem de vagas, só para empresa autenticada
- `/empresa/vagas/[id]` — edição de vaga
- `/acesso-negado` — aviso quando a conta não tem o papel da área

## Documentos

- [docs/Cronograma_OPORTUNIZA.docx](docs/Cronograma_OPORTUNIZA.docx) — cronograma de implementação (ABNT)
- [docs/modelo-dados.md](docs/modelo-dados.md) — modelo conceitual e lógico
- [docs/backlog.md](docs/backlog.md) — backlog priorizado
- [docs/checklist-wcag.md](docs/checklist-wcag.md) — checklist de acessibilidade da equipe
