# Backlog priorizado

Backlog do Ciclo 1, em 06/10/2026, revisado em 18/10/2026. A cópia de trabalho fica neste arquivo. Os mesmos itens existem como issues no GitHub, no repositório `MvFranca/projeto-cledja`, cada um no milestone do ciclo em que será implementado.

A apresentação final passou de 15/12/2026 para 08/12/2026. Auditoria WCAG, validação com usuários e implantação da demonstração ficam nos ciclos 3 a 5. Em 08/12 a equipe só apresenta a plataforma e entrega a documentação. O uso deixa de ser o de um protótipo aberto: página inicial, login e cadastro são públicos; vagas, candidatura e área da empresa exigem sessão do papel correspondente.

Prioridade alta cobre cadastro, publicação, busca e o que o cronograma trata como entrega principal de cada ciclo. O matching (RF05) é prioridade média, como o cronograma registra na contingência.

Responsáveis: Ruan Ranison (modelagem, API e persistência) e Marcos Vinicius (frontend e design system acessível).

O protótipo Next.js já mostra várias telas, com dados no `localStorage`. Isso não conta como requisito concluído.

## Entregas do Ciclo 1

### Ambiente reprodutível

- Requisito: RNF05
- Prioridade: alta
- Ciclo: 1 (06/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #2
- Situação: entregue neste ciclo. Next.js na raiz, NestJS em `backend/` com health check, PostgreSQL 16 via `docker-compose.yml`, Prettier e convenção de commits no README.

### Modelo de dados

- Prioridade: alta
- Ciclo: 1 (06/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #3
- Situação: entregue neste ciclo. Modelo conceitual e lógico em [modelo-dados.md](modelo-dados.md) e schema Prisma. Sem migração e sem API de negócio.

### Checklist WCAG

- Prioridade: alta
- Ciclo: 1 (06/10/2026)
- Responsável: Marcos Vinicius, com a medição de contraste registrada por Ruan Ranison
- Frente: frontend
- Issue: #4
- Situação: entregue neste ciclo. Lista da equipe em [checklist-wcag.md](checklist-wcag.md), para aplicar em toda entrega seguinte.

## Requisitos funcionais

### RF01 Cadastro de candidato

- Prioridade: alta
- Ciclo: 2 (20/10/2026)
- Responsáveis: Ruan Ranison (API e persistência) e Marcos Vinicius (formulário)
- Frente: backend, frontend
- Issue: #5
- Entrega: cadastro do candidato com necessidades de acessibilidade gravadas no PostgreSQL, com autenticação. Entregue no Ciclo 2: a conta persiste no banco e a sessão libera `/vagas` e `/candidaturas`.
- Protótipo anterior: formulário em `/cadastro/candidato` gravava só no navegador, sem login.

### RF02 Cadastro de empresa

- Prioridade: alta
- Ciclo: 2 (20/10/2026)
- Responsáveis: Ruan Ranison (API e persistência) e Marcos Vinicius (formulário)
- Frente: backend, frontend
- Issue: #6
- Entrega: cadastro da empresa com os critérios de acessibilidade que ela oferece, gravados no banco, com autenticação. Entregue no Ciclo 2: a conta persiste no banco e a sessão libera `/empresa`.
- Protótipo anterior: formulário em `/cadastro/empresa` gravava no navegador e o painel abria sem senha.

### RF03 Publicação e listagem de vagas

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsáveis: Ruan Ranison (endpoints) e Marcos Vinicius (tela de publicação)
- Frente: backend, frontend
- Issue: #7
- Entrega: a empresa cadastra e lista vagas com critérios de acessibilidade obrigatórios. A edição da vaga entra aqui; a exclusão fica no RF09. Neste ciclo também se verifica teclado, foco visível e contraste nas telas novas de vaga.
- Entregue no Ciclo 3: `POST/PATCH /vagas`, `GET /vagas/minhas`, formulário em `/empresa`, edição em `/empresa/vagas/[id]`.

### RF04 Busca de vagas

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsáveis: Ruan Ranison (filtros e consultas) e Marcos Vinicius (tela de busca)
- Frente: backend, frontend
- Issue: #8
- Entrega: busca por área de atuação, localidade e tipo de adaptação, com listagem paginada.
- Entregue no Ciclo 3: `GET /vagas` com `q`, `location`, `fieldArea`, `criteria`, `page` e `pageSize`; tela `/vagas` consome a API.

### RF05 Matching de perfil e vaga

- Prioridade: média
- Ciclo: 4 (17/11/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #9
- Entrega: correspondência entre as necessidades do candidato e os critérios da vaga, com pontuação e ordenação das vagas recomendadas. A primeira versão é a interseção direta dos critérios; o refinamento da pontuação pode ficar para o ciclo seguinte se o algoritmo crescer.
- Situação: entregue. `GET /vagas?sort=compatibility` ordena pela interseção das necessidades do candidato autenticado antes da paginação.

### RF06 Candidatura acessível

- Prioridade: alta
- Ciclo: 4 (17/11/2026)
- Responsável: Marcos Vinicius (formulário e teste com tecnologia assistiva), com registro no banco por Ruan Ranison
- Frente: frontend, backend
- Issue: #10
- Entrega: candidatura concluída a partir de uma vaga recomendada, com confirmação perceptível por leitor de tela, inscrição gravada no banco e validação com usuários registrada neste ciclo.
- Situação: entregue. `POST /candidaturas` persiste no PostgreSQL; formulário em `/vagas/[slug]` consome a API.

### RF07 Painel do candidato

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #11
- Entrega: o candidato acompanha o status de cada candidatura.
- Situação: entregue. `/candidaturas` lista via `GET /candidaturas/minhas`.

### RF08 Painel da empresa

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsáveis: Ruan Ranison (gestão das candidaturas) e Marcos Vinicius (painel)
- Frente: backend, frontend
- Issue: #12
- Entrega: a empresa vê e atualiza as candidaturas recebidas, restrita à própria conta.
- Situação: entregue. `/empresa` usa `GET /candidaturas/empresa` e `PATCH /candidaturas/:id/status`.

### RF09 Edição e exclusão

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #13
- Entrega: exclusão de vagas e edição e exclusão dos perfis de candidato e de empresa. A edição da vaga começa no RF03.
- Situação: entregue. `DELETE /vagas/:id` + UI; `PATCH /auth/candidato|empresa`; `DELETE /auth/conta` com confirmação na UI.

### RF10 Instruções em Libras

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #14
- Entrega: instruções em Libras nas telas de cadastro e de candidatura via VLibras, com texto curto selecionável. No mesmo ciclo fecham a auditoria WCAG de todos os fluxos, a validação com usuários, a implantação da versão de demonstração e o rascunho da documentação técnica.
- Situação: entregue no código via **VLibras Widget** (gratuito). Botão flutuante + FAB de acessibilidade + painéis. Guia: [libras-como-inserir-videos.md](libras-como-inserir-videos.md). Validação com usuários / demo pública ainda são etapas de processo.

## Requisitos não funcionais

### RNF01 Teclado e leitor de tela

- Prioridade: alta
- Ciclo: 2 (20/10/2026), e de novo em toda entrega
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #15
- Entrega: navegação completa por teclado, foco visível, HTML semântico, rótulos e mensagens de erro anunciadas.
- Protótipo: skip link, foco visível, rótulos nos formulários e resumo de erros. Sem registro de teste com leitor de tela.

### RNF02 Tempo de resposta da busca

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #16
- Entrega: índices no PostgreSQL para a busca de vagas permanecer dentro do limite definido na proposta.
- Entregue no Ciclo 3: índices em `Job(location)`, `Job(fieldArea)`, `Job(createdAt)`, `Job(companyId)` e `JobCriterion(criterionId)`.

### RNF03 Responsividade e ajustes visuais

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #17
- Entrega: layout utilizável em smartphone, tablet e desktop, com alto contraste e ajuste do tamanho da fonte.
- Entregue no Ciclo 3: filtros e tabelas de `/vagas` e `/empresa` revisados em sm/md/lg; barra de contraste e fonte mantida; ensaio mobile em `e2e/ciclo3-vagas.spec.ts`.

### RNF04 Proteção de dados pessoais

- Prioridade: alta
- Ciclo: 2 (20/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #18
- Entrega: consentimento registrado no cadastro e regras de proteção dos dados pessoais documentadas.
- Situação: entregue. Cadastro grava `consentAt`; candidatura exige autorização LGPD; regras no [modelo-dados.md](modelo-dados.md).

### RNF05 Ambiente reprodutível

- Prioridade: alta
- Ciclo: 1 (06/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #2
- Entrega: repositório com TypeScript, ESLint, Prettier, convenção de commits, Next.js, NestJS e PostgreSQL em contêiner, executável pelas instruções do README.
- Protótipo antes deste ciclo: só o frontend Next.js, sem API nem banco.

## Fora deste backlog

O cronograma cita RNF06 na apresentação de 08/12/2026. A implantação que sustenta a disponibilidade começa no Ciclo 5 (01/12/2026). O texto desse requisito está na proposta, não no cronograma, e por isso não há issue para ele aqui.
