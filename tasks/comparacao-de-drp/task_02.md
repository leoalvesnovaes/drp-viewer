---
id: task_02
status: completed
title: Integrar estado da sessao, navegacao e rota de comparacao
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_01
---

# Tarefa 2: Integrar estado da sessao, navegacao e rota de comparacao

## Visao Geral
Integrar a nova experiencia a SPA sem alterar as rotas e componentes existentes. O `App.tsx` passara a manter os dois arrays ordenados de IDs durante a sessao e a nova rota tera um shell tipado que permite preservar a selecao ao trocar de aba.

<critical>
- LEIA sempre o PRD, a TechSpec e os ADRs antes de modificar o componente raiz.
- Preserve os caminhos, props e filtros atuais de Importacao, Indicadores Consolidados, AS e Cargo.
- Nao introduza persistencia em URL, `localStorage`, API ou banco.
- TESTES de navegacao, limpeza e regressao sao obrigatorios.
</critical>

<requirements>
- Expandir `TabId` com `comparison` e adicionar a entrada de navegacao para "Comparacao de DRP".
- Reconhecer `/comparacao` no efeito que deriva a aba ativa, antes do fallback para Importacao.
- Navegar para `/comparacao` quando a nova aba for selecionada, sem alterar os destinos existentes.
- Manter `comparisonBaseDatasetIds` e `comparisonComparedDatasetIds` no estado do `App.tsx` durante a sessao.
- Expor callbacks tipados para adicionar, remover e mover IDs, usando o nucleo de `comparisonUtils`.
- Limpar IDs de comparacao quando um dataset for removido ou todos os dados forem limpos.
- Renderizar uma rota/shell `ComparisonTab` com a lista completa de datasets e os callbacks da sessao.
- Manter o dataset ativo e os fluxos atuais independentes da selecao de comparacao.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 2.1 Adicionar o estado efemero dos grupos e os callbacks de alteracao no `App.tsx`.
- [x] 2.2 Integrar a limpeza de selecao aos fluxos existentes de remocao individual e limpeza geral.
- [x] 2.3 Adicionar aba, reconhecimento de pathname, navegacao e rota `/comparacao`.
- [x] 2.4 Criar o shell tipado de `ComparisonTab` com estados vazios iniciais e props estaveis para as tarefas seguintes.

## Detalhes de Implementacao
Alterar apenas os pontos de integracao descritos em `Integracao com Rotas e Navegacao` e `Preservacao dos Fluxos Existentes` da TechSpec. O shell deve receber `datasets`, `baseIds`, `comparedIds` e callbacks de selecao/reordenacao, mantendo a visibilidade financeira local a propria tela conforme a decisao da TechSpec.

Os callbacks devem operar por ID e manter a exclusividade dos grupos. Ao remover um dataset, a limpeza deve ser feita de forma funcional e nao deixar referencias fantasmas. A nova rota pode iniciar com estados de ausencia de arquivos/grupos; as listas e resultados serao incorporados pelas tarefas seguintes sem criar uma segunda fonte de verdade.

### Arquivos Relevantes
- `src/App.tsx`: estado da sessao, callbacks, aba, pathname e rota.
- `src/components/ComparisonTab.tsx`: novo shell da experiencia e contrato de props.
- `src/utils/comparisonUtils.ts`: operacoes puras usadas pelos callbacks.
- `src/components/TabNavigation.tsx`: componente generico que deve continuar compativel sem mudanca de contrato.

### Arquivos Dependentes
- `src/components/ComparisonGroupList.tsx`: recebera as props do shell para listar e manipular grupos.
- `src/components/ComparisonPairPreview.tsx`: sera renderizada na rota apos a montagem dos grupos.
- `src/components/ComparisonResults.tsx`: sera renderizado na mesma rota apos a previa.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): define a composicao manual dos grupos.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): define o estado efemero no `App.tsx` e a limpeza de IDs.

## Entregaveis
- Estado ordenado dos dois grupos mantido no `App.tsx` durante a sessao.
- Nova aba e rota `/comparacao` funcionando sem modificar destinos existentes.
- Shell `ComparisonTab` com contrato de props para a lista completa de datasets.
- Limpeza de selecao integrada aos fluxos de remocao e limpeza existentes.
- Testes de integracao e regressao de navegacao, preservacao da selecao e limpeza de datasets.

## Testes
- Testes unitarios:
  - [ ] Manter a suite de `comparisonUtils` passando para os callbacks que forem conectados ao estado raiz.
  - [ ] Cobrir qualquer helper adicional de normalizacao/limpeza extraido do `App.tsx` como funcao pura.
- Testes de integracao:
  - [ ] Abrir `/comparacao` sem datasets e verificar o estado vazio sem erro de runtime.
  - [ ] Alternar entre Comparacao, Importacao e indicadores e retornar mantendo os arrays da selecao.
  - [ ] Remover um dataset selecionado e confirmar que ele desaparece da selecao; limpar todos deve zerar ambos os grupos.
  - [ ] Confirmar que as rotas e filtros existentes continuam renderizando com o dataset ativo atual.
- Validacao operacional:
  - [ ] Executar `npm run build` e `npm run lint` apos a integracao.
- Todos os testes planejados devem passar.

## Criterios de Sucesso
- A nova rota e acessivel pela navegacao e por `/comparacao`.
- A selecao permanece apenas em memoria durante a sessao e nao interfere no dataset ativo.
- Nenhuma rota existente muda de pathname, props ou semantica.
- Remocoes e limpeza geral nunca deixam IDs invalidos no estado de comparacao.
