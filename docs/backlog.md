# Backlog priorizado

Backlog do Ciclo 1, em 06/10/2026. A cópia de trabalho fica neste arquivo. Os mesmos itens existem como issues no GitHub, no repositório `MvFranca/projeto-cledja`, cada um no milestone do ciclo em que será implementado.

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
- Entrega: cadastro do candidato com necessidades de acessibilidade gravadas no PostgreSQL, com autenticação.
- Protótipo: formulário em `/cadastro/candidato`, validação e rótulos. Grava no navegador. Sem login.

### RF02 Cadastro de empresa

- Prioridade: alta
- Ciclo: 2 (20/10/2026)
- Responsáveis: Ruan Ranison (API e persistência) e Marcos Vinicius (formulário)
- Frente: backend, frontend
- Issue: #6
- Entrega: cadastro da empresa com os critérios de acessibilidade que ela oferece, gravados no banco, com autenticação.
- Protótipo: formulário em `/cadastro/empresa`. Grava no navegador. O painel da empresa entra por sessão de demonstração, sem senha.

### RF03 Publicação e listagem de vagas

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsáveis: Ruan Ranison (endpoints) e Marcos Vinicius (tela de publicação)
- Frente: backend, frontend
- Issue: #7
- Entrega: a empresa cadastra e lista vagas com critérios de acessibilidade obrigatórios. A edição da vaga entra aqui; a exclusão fica no RF09.
- Protótipo: formulário de publicação em `/empresa`, critérios obrigatórios na validação da interface, listagem a partir dos dados locais. Sem edição.

### RF04 Busca de vagas

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsáveis: Ruan Ranison (filtros e consultas) e Marcos Vinicius (tela de busca)
- Frente: backend, frontend
- Issue: #8
- Entrega: busca por área de atuação, localidade e tipo de adaptação, com listagem paginada.
- Protótipo: `/vagas` filtra pelos critérios de acessibilidade e exibe a localidade. Não há campo de área de atuação nem paginação no servidor.

### RF05 Matching de perfil e vaga

- Prioridade: média
- Ciclo: 4 (17/11/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #9
- Entrega: correspondência entre as necessidades do candidato e os critérios da vaga, com pontuação e ordenação das vagas recomendadas. A primeira versão é a interseção direta dos critérios; o refinamento da pontuação pode ficar para o ciclo seguinte se o algoritmo crescer.
- Protótipo: percentual de necessidades cobertas em `src/lib/matching.ts`, calculado no navegador.

### RF06 Candidatura acessível

- Prioridade: alta
- Ciclo: 4 (17/11/2026)
- Responsável: Marcos Vinicius (formulário e teste com tecnologia assistiva), com registro no banco por Ruan Ranison
- Frente: frontend, backend
- Issue: #10
- Entrega: candidatura concluída a partir de uma vaga recomendada, com confirmação perceptível por leitor de tela e inscrição gravada no banco.
- Protótipo: formulário em `/vagas/[slug]`, resumo de erros e foco na mensagem de sucesso. Grava no navegador.

### RF07 Painel do candidato

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #11
- Entrega: o candidato acompanha o status de cada candidatura.
- Protótipo: `/candidaturas` lista as inscrições locais.

### RF08 Painel da empresa

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsáveis: Ruan Ranison (gestão das candidaturas) e Marcos Vinicius (painel)
- Frente: backend, frontend
- Issue: #12
- Entrega: a empresa vê e atualiza as candidaturas recebidas, restrita à própria conta.
- Protótipo: `/empresa` altera o status das candidaturas locais, sem autenticação real.

### RF09 Edição e exclusão

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #13
- Entrega: exclusão de vagas e edição e exclusão dos perfis de candidato e de empresa. A edição da vaga começa no RF03.
- Protótipo: não há exclusão nem edição de perfil.

### RF10 Vídeos em Libras

- Prioridade: alta
- Ciclo: 5 (01/12/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #14
- Entrega: vídeos com interpretação em Libras nas telas de cadastro e de candidatura, com legenda e transcrição. Se a gravação atrasar, a transcrição permanece publicada.
- Protótipo: bloco reservado ao vídeo, com texto no lugar da gravação.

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
- Protótipo: a busca filtra a lista em memória. Não há índice.

### RNF03 Responsividade e ajustes visuais

- Prioridade: alta
- Ciclo: 3 (03/11/2026)
- Responsável: Marcos Vinicius
- Frente: frontend
- Issue: #17
- Entrega: layout utilizável em smartphone, tablet e desktop, com alto contraste e ajuste do tamanho da fonte.
- Protótipo: barra de alto contraste e de tamanho da fonte em todas as páginas. A revisão formal de smartphone, tablet e desktop fica para o Ciclo 3.

### RNF04 Proteção de dados pessoais

- Prioridade: alta
- Ciclo: 2 (20/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #18
- Entrega: consentimento registrado no cadastro e regras de proteção dos dados pessoais documentadas.
- Protótipo: os formulários coletam nome, e-mail e telefone sem registro de consentimento.

### RNF05 Ambiente reprodutível

- Prioridade: alta
- Ciclo: 1 (06/10/2026)
- Responsável: Ruan Ranison
- Frente: backend
- Issue: #2
- Entrega: repositório com TypeScript, ESLint, Prettier, convenção de commits, Next.js, NestJS e PostgreSQL em contêiner, executável pelas instruções do README.
- Protótipo antes deste ciclo: só o frontend Next.js, sem API nem banco.

## Fora deste backlog

O cronograma cita RNF06 apenas na consolidação de 15/12/2026. O texto desse requisito está na proposta, não no cronograma, e por isso não há issue para ele aqui.
