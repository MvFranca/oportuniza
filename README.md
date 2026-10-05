# OPORTUNIZA

Marketplace de vagas voltado à inclusão de pessoas com deficiência. Frontend em Next.js com dados mockados, filtros de acessibilidade, matching por perfil e formulários acessíveis.

Protótipo acadêmico — Instituto Federal de Alagoas, Campus Arapiraca, 2026.

## Como executar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — ambiente de desenvolvimento
- `npm run build` — build de produção
- `npm run lint` — lint
- `npm test` — testes smoke com Playwright

## Páginas

- `/` — início
- `/vagas` — busca com filtros de acessibilidade
- `/vagas/[slug]` — detalhe da vaga e candidatura
- `/candidaturas` — acompanhamento de status
- `/empresa` — publicação de vagas e gestão de candidatos
- `/cadastro/candidato` e `/cadastro/empresa` — cadastros com critérios de acessibilidade
