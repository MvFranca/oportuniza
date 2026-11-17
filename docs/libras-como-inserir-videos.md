# VLibras: Libras no OPORTUNIZA (RF10)

Integração com o [VLibras Widget](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html) (governo federal / UFPB) — gratuito, sem token.

## Como funciona

1. `VLibrasProvider` carrega `https://vlibras.gov.br/app/vlibras-plugin.js`
2. O widget desenha o botão flutuante oficial (direita)
3. Usuário abre o VLibras e **seleciona texto** da página para o avatar assinar

No OPORTUNIZA: `src/components/a11y/vlibras-provider.tsx` + painéis em `LibrasPlayer`.

Abaixo do VLibras fica o FAB de acessibilidade (`accessibility-fab.tsx`): fonte e alto contraste.

Ícone local: `public/vlibras/access.svg`.

## Configurar

Nenhuma variável de ambiente é obrigatória. O widget sobe sozinho no layout.

Opcional (já fixo no provider): avatar `icaro`, posição `R` (direita).

## Comportamento

| Situação | O que aparece |
|----------|----------------|
| Script carregado | Botão flutuante VLibras |
| Abaixo do VLibras | Botão de configurações (fonte / contraste) |
| Clique no painel “Abrir VLibras” | Abre o widget; selecione o texto para traduzir |

APIs usadas:

- `window.VLibrasWidget.open()` — abre o tradutor
- Config pré-carregada em `window.VLibrasWidget` antes do script

## Painéis de instrução

Cadastro e candidatura têm painéis com texto semântico. Com o VLibras aberto, selecione o texto para o Ícaro (ou outro avatar) assinar.

Textos: [`src/lib/libras-videos.ts`](../src/lib/libras-videos.ts).

## Checklist

- [ ] Botão flutuante VLibras à direita após carregar a página
- [ ] FAB de acessibilidade logo abaixo do VLibras
- [ ] Selecionar texto do painel gera tradução
- [ ] Mobile ok
