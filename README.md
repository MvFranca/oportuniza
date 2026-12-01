# OPORTUNIZA

Marketplace de vagas voltado à inclusão de pessoas com deficiência. Cadastro, login, publicação, busca, candidaturas e painéis ficam na API NestJS com PostgreSQL. Instruções em Libras usam o VLibras Widget.

Projeto acadêmico — Instituto Federal de Alagoas, Campus Arapiraca, 2026.

## Como executar

São necessários Node.js, npm e Docker.

```bash
npm install
npm run dev
```

O frontend abre em [http://localhost:3000](http://localhost:3000) (ou a porta definida em `PORT`). A página inicial, o login (`/entrar`) e os cadastros são públicos. Busca de vagas, candidatura e área da empresa só abrem depois do login, com a conta do papel correspondente.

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
- `npm run prisma:seed` dentro de `backend/` — empresas, candidatos, vagas e candidaturas demo

## Commits

Mensagens no formato convencional, em português, com um destes prefixos: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

## Páginas

- `/` — início, público
- `/entrar` — login
- `/cadastro/candidato` e `/cadastro/empresa` — cadastros públicos, com senha e consentimento
- `/vagas` — busca paginada (área, localidade, critérios), autenticado
- `/vagas/[slug]` — detalhe da vaga e candidatura
- `/candidaturas` — status das candidaturas e edição/exclusão de perfil do candidato
- `/empresa` — vagas, candidaturas recebidas, publicação e edição/exclusão de perfil da empresa
- `/empresa/vagas/[id]` — edição e exclusão de vaga
- `/acesso-negado` — aviso quando a conta não tem o papel da área

## Documentos

- [docs/Cronograma_OPORTUNIZA.docx](docs/Cronograma_OPORTUNIZA.docx) — cronograma de implementação (ABNT)
- [docs/modelo-dados.md](docs/modelo-dados.md) — modelo conceitual e lógico
- [docs/backlog.md](docs/backlog.md) — backlog priorizado
- [docs/checklist-wcag.md](docs/checklist-wcag.md) — checklist de acessibilidade da equipe
- [docs/libras-como-inserir-videos.md](docs/libras-como-inserir-videos.md) — VLibras no OPORTUNIZA
