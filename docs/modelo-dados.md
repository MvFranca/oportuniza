# Modelo de dados

Modelo conceitual e lógico do Oportuniza no Ciclo 1 (06/10/2026). O schema executável está em [backend/prisma/schema.prisma](../backend/prisma/schema.prisma) e espelha os tipos de [src/types/domain.ts](../src/types/domain.ts). Neste ciclo o banco sobe vazio: não há migração nem rota de cadastro. As telas continuam gravando no `localStorage`.

## Modelo conceitual

- **Candidato** informa uma ou mais necessidades de acessibilidade e pode enviar candidaturas.
- **Empresa** oferece critérios de acessibilidade e publica vagas.
- **Critério de acessibilidade** é um catálogo fechado de oito itens, usado pelo candidato, pela empresa e pela vaga.
- **Vaga** pertence a uma empresa e declara quais critérios oferece.
- **Candidatura** liga um candidato a uma vaga e guarda o status do processo.

```mermaid
erDiagram
  Candidate ||--o{ CandidateNeed : informa
  AccessibilityCriterion ||--o{ CandidateNeed : classifica
  Company ||--o{ CompanyAccessibility : oferece
  AccessibilityCriterion ||--o{ CompanyAccessibility : classifica
  Company ||--o{ Job : publica
  Job ||--o{ JobCriterion : declara
  AccessibilityCriterion ||--o{ JobCriterion : classifica
  Candidate ||--o{ Application : envia
  Job ||--o{ Application : recebe
```

## Catálogo de critérios

Os identificadores são os mesmos de `ACCESSIBILITY_CRITERIA` no frontend.

| Identificador            | Nome                                    |
| ------------------------ | --------------------------------------- |
| `acessibilidade-fisica`  | Acessibilidade física                   |
| `jornada-flexivel`       | Jornada flexível                        |
| `ferramentas-assistivas` | Ferramentas assistivas                  |
| `interprete-libras`      | Intérprete de Libras                    |
| `trabalho-remoto`        | Trabalho remoto                         |
| `leitor-de-tela`         | Sistemas compatíveis com leitor de tela |
| `transporte-adaptado`    | Transporte adaptado                     |
| `capacitacao-inclusiva`  | Capacitação inclusiva                   |

## Modelo lógico

Nomes de tabela em inglês, iguais aos tipos TypeScript. Chave primária `id` em texto (`cuid`), exceto o critério, cuja chave é o identificador do catálogo, e as tabelas de ligação, cuja chave é o par de chaves estrangeiras.

### Candidate

Candidato. E-mail único.

| Coluna    | Tipo      | Restrição          |
| --------- | --------- | ------------------ |
| id        | texto     | PK                 |
| name      | texto     | obrigatório        |
| email     | texto     | único, obrigatório |
| phone     | texto     | obrigatório        |
| city      | texto     | obrigatório        |
| about     | texto     | obrigatório        |
| createdAt | data/hora | obrigatório        |
| updatedAt | data/hora | obrigatório        |

### Company

Empresa. E-mail único.

| Coluna    | Tipo      | Restrição          |
| --------- | --------- | ------------------ |
| id        | texto     | PK                 |
| name      | texto     | obrigatório        |
| city      | texto     | obrigatório        |
| state     | texto     | obrigatório        |
| about     | texto     | obrigatório        |
| email     | texto     | único, obrigatório |
| createdAt | data/hora | obrigatório        |
| updatedAt | data/hora | obrigatório        |

### AccessibilityCriterion

| Coluna      | Tipo  | Restrição                     |
| ----------- | ----- | ----------------------------- |
| id          | texto | PK, identificador do catálogo |
| label       | texto | obrigatório                   |
| description | texto | obrigatório                   |

### CandidateNeed

Necessidades do candidato. Chave `(candidateId, criterionId)`.

### CompanyAccessibility

Critérios oferecidos pela empresa. Chave `(companyId, criterionId)`.

### Job

Vaga. `slug` único. `modality`: `presencial`, `hibrido`, `remoto`. `contractType`: `clt`, `estagio`, `pj`. `activities` e `requirements` são listas de texto.

| Coluna       | Tipo           | Restrição          |
| ------------ | -------------- | ------------------ |
| id           | texto          | PK                 |
| slug         | texto          | único, obrigatório |
| title        | texto          | obrigatório        |
| companyId    | texto          | FK para Company    |
| location     | texto          | obrigatório        |
| modality     | enumeração     | obrigatório        |
| contractType | enumeração     | obrigatório        |
| salary       | texto          | obrigatório        |
| summary      | texto          | obrigatório        |
| activities   | lista de texto | obrigatório        |
| requirements | lista de texto | obrigatório        |
| createdAt    | data/hora      | obrigatório        |
| updatedAt    | data/hora      | obrigatório        |

### JobCriterion

Critérios declarados na vaga. Chave `(jobId, criterionId)`.

### Application

Candidatura. O protótipo hoje grava nome, e-mail e telefone na própria inscrição. `candidateId` fica opcional até o cadastro persistido do Ciclo 2, e passa a apontar para `Candidate` quando esse vínculo existir.

Status, com o valor do frontend entre parênteses quando o nome no banco difere:

| Valor no banco | Valor no frontend |
| -------------- | ----------------- |
| `recebida`     | `recebida`        |
| `em_analise`   | `em-analise`      |
| `entrevista`   | `entrevista`      |
| `recusada`     | `recusada`        |
| `contratada`   | `contratada`      |

| Coluna        | Tipo       | Restrição                      |
| ------------- | ---------- | ------------------------------ |
| id            | texto      | PK                             |
| jobId         | texto      | FK para Job                    |
| candidateId   | texto      | FK opcional para Candidate     |
| candidateName | texto      | obrigatório                    |
| email         | texto      | obrigatório                    |
| phone         | texto      | obrigatório                    |
| presentation  | texto      | obrigatório                    |
| status        | enumeração | obrigatório, padrão `recebida` |
| createdAt     | data/hora  | obrigatório                    |
| updatedAt     | data/hora  | obrigatório                    |

## O que este modelo não inclui

Autenticação, consentimento de dados pessoais e o campo de área de atuação da vaga ficam para os ciclos em que o cronograma os pede. Não entram neste schema.
