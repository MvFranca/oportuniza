# Checklist de acessibilidade

Lista da equipe para cada entrega quinzenal, derivada das diretrizes WCAG e dos critérios de aceite do cronograma. Uma entrega só fecha quando os itens aplicáveis à interface daquele ciclo estão atendidos.

Como usar: percorrer o fluxo entregue do início ao fim, inclusive o caso de erro, só com teclado. Marcar cada item como atende, não atende ou não se aplica, e anotar a correção. Repetir com leitor de tela (VoiceOver, NVDA ou TalkBack) a partir do Ciclo 2.

## Itens

1. **Teclado.** Dá para chegar a todo controle e acionar botões, links e campos sem mouse. A ordem de tabulação segue a ordem visual.
2. **Foco visível.** O elemento focado tem contorno perceptível, com contraste de pelo menos 3:1 contra a superfície adjacente.
3. **Contraste de texto.** Texto comum com pelo menos 4,5:1. Texto grande (a partir de 24px, ou 18,7px em negrito) com pelo menos 3:1.
4. **Rótulos.** Cada campo, botão e link tem nome descritivo reconhecível por leitor de tela. Ícone sem texto visível tem `aria-label` ou texto só para leitor.
5. **Erros de formulário.** A mensagem fica associada ao campo, o resumo recebe foco e o leitor é informado do erro.
6. **Alternativa textual.** Imagem e ícone que transmitem informação têm alternativa. Vídeo em Libras, quando existir, tem legenda e transcrição.
7. **Idioma e estrutura.** A página declara `lang="pt-BR"`, tem um `h1` e um link para pular ao conteúdo.

## Paleta medida em 05/10/2026

Cores de [src/app/globals.css](../src/app/globals.css). Razão de contraste calculada a partir dos valores OKLCH e, no alto contraste, a partir do hexadecimal. Critério de texto comum: 4,5:1.

### Tema padrão

| Par                                             | Razão   | Resultado                          |
| ----------------------------------------------- | ------- | ---------------------------------- |
| Texto (`foreground`) sobre fundo (`background`) | 16,99:1 | atende                             |
| Texto do cartão sobre cartão                    | 17,72:1 | atende                             |
| Texto sobre botão primário                      | 6,13:1  | atende                             |
| Texto secundário sobre fundo secundário         | 11,47:1 | atende                             |
| Texto atenuado (`muted-foreground`) sobre fundo | 7,12:1  | atende                             |
| Texto atenuado sobre superfície atenuada        | 6,53:1  | atende                             |
| Texto de destaque sobre superfície de destaque  | 15,85:1 | atende                             |
| Cor de erro (`destructive`) sobre fundo         | 4,57:1  | atende                             |
| Anel de foco (`ring`) sobre fundo               | 6,04:1  | atende (mínimo de componente: 3:1) |

### Alto contraste

| Par                                      | Razão   | Resultado |
| ---------------------------------------- | ------- | --------- |
| Branco sobre preto                       | 21:1    | atende    |
| Preto sobre amarelo                      | 19,56:1 | atende    |
| Amarelo sobre preto                      | 19,56:1 | atende    |
| Vermelho de erro (`#ff6b6b`) sobre preto | 7,57:1  | atende    |

### Correção aplicada neste ciclo

O destaque da página inicial usava um degradê de `primary` até `sky-400`. Texto claro sobre `sky-400` (`#38bdf8`) fica em 2,09:1 e não atende. O fim do degradê passou a ser `primary-deep` (`oklch(0.32 0.11 254)`), com texto claro em 12,38:1. No alto contraste, `primary-deep` permanece amarelo, com texto preto em 19,56:1.

O parágrafo do destaque usa o texto primário a 90% de opacidade sobre `primary`, em 5,27:1. Atende.

## Verificação do Ciclo 1

Fluxos conferidos: início (`/`) e cadastro de candidato (`/cadastro/candidato`).

| Item                         | Início                                                                                                 | Cadastro de candidato                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Teclado e ordem de tabulação | atende: o primeiro Tab cai no skip link e, seguindo a tabulação, Enter em "Buscar vagas" abre `/vagas` | atende: Tab sai de "Nome completo" e cai em "E-mail"                                                                    |
| Foco visível                 | atende: o skip link focado tem contorno com largura diferente de zero                                  | atende: o mesmo contorno global de 3px na cor `ring` (6,04:1)                                                           |
| Contraste                    | atende: paleta e destaque corrigido, medidos acima                                                     | atende: texto e erro dentro da paleta medida                                                                            |
| Rótulos                      | atende: links e botões da barra e do destaque têm nome                                                 | atende: campos com `label` associado ao `id`                                                                            |
| Erros                        | não se aplica                                                                                          | atende: formulário vazio no nome exibe o resumo com `role="alert"`, o campo fica `aria-invalid` e o foco volta para ele |
| Alternativa textual          | atende neste fluxo: ícones do destaque acompanham texto visível                                        | atende neste fluxo                                                                                                      |
| Idioma e estrutura           | atende: `pt-BR`, um `h1`, skip link para `#conteudo`                                                   | atende: `pt-BR`, um `h1`, skip link                                                                                     |

Ensaio feito com Playwright (`e2e/ciclo1-teclado.spec.ts`) em 05/10/2026.

## Verificação do Ciclo 2 (leitores de tela)

Compatibilidade com leitores nativos (VoiceOver, NVDA, TalkBack) — não há widget de TTS embutido. Escopo: todas as rotas com `main#conteudo`, `h1`, título de documento e skip link.

| Item | Situação |
| ---- | -------- |
| `aria-describedby` | Campos dos formulários de login, candidato, empresa, candidatura e publicar vaga apontam para dica e/ou erro via `describedByIds` |
| Resumo de erros | `#form-error-summary` recebe foco e `scrollIntoView` após submit inválido (`role="alert"`, `aria-live="assertive"`) |
| Títulos de página | Layouts com `metadata.title` em entrar, cadastros, vagas, detalhe, candidaturas, empresa e acesso negado |
| Listas dinâmicas | Contagem de vagas filtradas com `aria-live="polite"`; sucesso de candidatura e publicação de vaga anunciados |
| Tabelas | Candidaturas (candidato e empresa) com `caption` para leitores de tela |
| Landmarks | `header` + `nav`, `main#conteudo`, rodapé; skip link “Pular para o conteúdo principal” |

Ensaios automatizados: `e2e/ciclo1-teclado.spec.ts` e `e2e/smoke.spec.ts` (foco no resumo de erros). Ensaio manual com leitor de tela permanece na validação com usuários do Ciclo 4.

## Verificação do Ciclo 3 (publicação, busca e responsividade)

Fluxos: `/empresa` (publicar/editar), `/vagas` (filtros + paginação), `/vagas/[slug]`.

| Item | Situação |
| ---- | -------- |
| Teclado e foco | Formulário de publicação/edição usa resumo de erros com foco; filtros de busca navegáveis |
| Contraste | Mesma paleta do Ciclo 1; cartões e filtros em `bg-card` / `bg-background` |
| Busca | Contagem com `aria-live`; paginação com `nav` nomeada |
| Responsividade | Filtros em grid sm/md; colunas de tabela ocultas em telas estreitas; ensaio viewport 390×844 |
| Edição | `/empresa/vagas/[id]` com `h1` e link de retorno |

Ensaios: `e2e/ciclo3-vagas.spec.ts` e `e2e/smoke.spec.ts` (03/11/2026).
