---
id: task_04
status: completed
title: Implementar previa posicional e estados de bloqueio
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_03
---

# Tarefa 4: Implementar previa posicional e estados de bloqueio

## Visao Geral
Adicionar a confirmacao visual dos pares antes de qualquer KPI e comunicar os estados que impedem resultados. A previa deve refletir exatamente os arrays ordenados, inclusive mostrando a posicao ausente quando os grupos estiverem desalinhados.

<critical>
- LEIA sempre o PRD, a TechSpec e os ADRs antes de implementar a previa.
- O indice do array e a unica regra de associacao entre Base e Comparado.
- Resultados de KPI nao podem aparecer quando os grupos estao vazios, incompletos ou com tamanhos diferentes.
- TESTES dos estados de contagem e da correspondencia previa-resultados sao obrigatorios.
</critical>

<requirements>
- Criar `ComparisonPairPreview` com indice visual iniciado em 1, Base e Comparado lado a lado.
- Usar a derivacao de pares do nucleo sem ordenar, inferir ou criar combinacoes adicionais.
- Mostrar placeholders para a ponta ausente quando os tamanhos dos grupos forem diferentes.
- Comunicar os estados sem arquivos, nenhum grupo, apenas um grupo e quantidades diferentes.
- Mostrar a previa antes da secao de resultados no fluxo da tela.
- Permitir resultados somente quando os tamanhos forem iguais e maiores que zero.
- Manter a previa atualizada apos adicionar, remover ou reordenar qualquer item.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 4.1 Criar componente de previa com cabecalhos Base, Comparado e posicoes numeradas.
- [x] 4.2 Integrar a previa ao shell da comparacao abaixo dos grupos e acima dos KPIs.
- [x] 4.3 Renderizar placeholders e mensagens orientativas para estados vazios e desalinhados.
- [x] 4.4 Expor ao componente de resultados somente a condicao valida de correspondencia 1:1.

## Detalhes de Implementacao
Referenciar as secoes `Pares`, `Estados e Feedbacks da Tela` e `Acessibilidade e Interacao` da TechSpec. A quantidade visual da previa em estado desalinhado deve ser a maior entre os dois grupos, com a lacuna identificada no lado correspondente. A condicao usada para liberar resultados deve ser derivada do mesmo estado que a previa, evitando que a tabela exiba pares diferentes dos confirmados.

Os cabecalhos e textos devem deixar claro que Base e Comparado sao os lados da comparacao, sem sugerir periodo, lote ou ciclo. A previa nao deve exibir filtros ou seletores temporais.

### Arquivos Relevantes
- `src/components/ComparisonPairPreview.tsx`: novo componente visual da correspondencia posicional.
- `src/components/ComparisonTab.tsx`: ordenacao das secoes e controle dos estados.
- `src/utils/comparisonUtils.ts`: construcao de pares e regra de validade.
- `src/components/ComparisonGroupList.tsx`: origem dos arrays ordenados usados na previa.

### Arquivos Dependentes
- `src/components/ComparisonResults.tsx`: sera renderizado somente apos a previa e a validacao 1:1.
- `src/components/ComparisonTab.css`: estilizará a previa e seus placeholders na tarefa 06.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): exige confirmacao dos pares posicionais.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): define bloqueio para grupos vazios ou desalinhados.

## Entregaveis
- Previa posicional renderizada antes dos KPIs.
- Placeholders e mensagens para todos os estados de montagem previstos.
- Bloqueio de resultados para grupos vazios ou com contagens diferentes.
- Atualizacao reativa da previa apos toda mudanca de selecao ou ordem.
- Testes de integracao dos estados e da equivalencia entre previa e ordem dos grupos.

## Testes
- Testes unitarios:
  - [x] Manter os casos de pares vazios, desalinhados, validos e com IDs desconhecidos na suite do nucleo.
  - [x] Cobrir a funcao pura `getComparisonPreviewState`, que determina a disponibilidade de resultados.
- Testes de integracao:
  - [x] Sem datasets: exibir orientacao para retornar a Importacao e carregar arquivos.
  - [x] Com apenas um grupo: orientar o preenchimento do outro e nao renderizar KPIs.
  - [x] Com contagens diferentes: exibir alerta de desalinhamento e placeholder na posicao ausente.
  - [x] Com contagens iguais e pelo menos um par: mostrar a previa completa e liberar a secao de resultados.
  - [x] Reordenar um grupo e confirmar que a previa muda na mesma ordem e sem pares extras.
- Validacao operacional:
  - [x] Executar `npm run build` e verificar por renderizacao de integracao a ordem visual Previa antes de Resultados.
  - Todos os testes planejados devem passar.

## Evidencia de Execucao

- `src/components/ComparisonPairPreview.tsx` renderiza a previa em tabela semantica, com indice iniciado em 1, colunas Base/Comparado e placeholder para a ponta ausente.
- `src/components/ComparisonTab.tsx` deriva `buildComparisonPairs` e `isComparisonReady` uma vez, renderiza a previa antes do gate de Resultados e mantem o gate indisponivel sem correspondencia 1:1 valida.
- `src/utils/comparisonUtils.ts` expoe `getComparisonPreviewState` para manter os estados de montagem alinhados com a validacao pura existente.
- `src/components/ComparisonPairPreview.test.tsx` cobre posicoes 1-based, cabecalhos, placeholder e alerta de bloqueio.
- `src/components/ComparisonTab.test.tsx` cobre sem datasets, sem grupos, grupo unico, contagens diferentes, ordem posicional e liberacao da secao de resultados.
- `npm test -- --run`: 6 arquivos e 21 testes aprovados.
- `npm run lint`: aprovado sem erros.
- `npm run build`: aprovado com TypeScript e Vite.
- `npx flow-sdd flow-verify --project . --feature tasks/comparacao-de-drp`: PASS; completude, corretude e coerencia sem gaps ou warnings.

## Criterios de Sucesso
- A previa e uma confirmacao fiel dos pares posicionais, sem inferencia temporal.
- KPIs nunca aparecem para grupos vazios ou desalinhados.
- A tela orienta o usuario com mensagens claras em todos os estados previstos.
- A ordem da previa e a mesma ordem usada pelo componente de resultados.
