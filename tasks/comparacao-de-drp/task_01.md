---
id: task_01
status: completed
title: Criar nucleo puro de selecao, pareamento e calculo comparativo
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies: []
---

# Tarefa 1: Criar nucleo puro de selecao, pareamento e calculo comparativo

## Visao Geral
Criar o modulo sem estado React que representa as regras da comparacao manual e os calculos por par. Este nucleo sera a fonte reutilizavel para a tela e deve preservar as formulas, os formatos e a mascara financeira ja existentes.

<critical>
- LEIA sempre o PRD, a TechSpec e os ADRs da feature antes de implementar.
- REFERENCIE as secoes de interfaces centrais, modelos de dados, KPIs e visibilidade financeira da TechSpec; nao altere as formulas existentes.
- A selecao e o pareamento devem depender apenas de IDs e da posicao dos arrays, nunca de nome, ano, mes, lote, ciclo ou data.
- TESTES sao obrigatorios para todas as invariantes e bordas descritas nesta tarefa.
</critical>

<requirements>
- Criar as funcoes puras de selecao exclusiva, derivacao de Disponiveis, remocao e reordenacao de IDs.
- Criar a derivacao de pares posicionais, descartando IDs desconhecidos e representando posicoes ausentes como placeholders na previa.
- Calcular a comparacao por dataset usando `calculateConsolidatedKpis(dataset.data)` e casar resultados por ID de `KPI_DEFINITIONS`.
- Excluir KPIs textuais do delta aritmetico e manter a comparacao baseada no DRP inteiro do arquivo.
- Calcular delta absoluto, delta relativo, pontos percentuais para percentuais/margens e tendencia neutra conforme a precisao de exibicao.
- Tratar base nula, zero, ausente ou nao numerica como variacao nao aplicavel, sem divisao por zero.
- Aplicar a mascara financeira a valores, deltas, variacoes e tendencia sem alterar os valores internos usados na matematica.
- Adicionar Vitest e o script `test` ao projeto para executar a suite do nucleo.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 1.1 Definir os tipos de selecao, pares, tendencia e linhas comparativas conforme os contratos da TechSpec.
- [x] 1.2 Implementar as operacoes puras que mantem pertencimento exclusivo e ordem explicita dos IDs.
- [x] 1.3 Implementar pares posicionais, bloqueio logico de resultados vazios/desalinhados e descarte de referencias invalidas.
- [x] 1.4 Implementar calculo e formatacao semantica dos deltas a partir dos KPIs consolidados existentes.
- [x] 1.5 Implementar a camada de mascaramento financeiro preservando a ausencia de vazamento por tendencia ou variacao.
- [x] 1.6 Adicionar a configuracao minima do Vitest e testes unitarios do modulo puro.

## Detalhes de Implementacao
Concentrar a logica em `comparisonUtils.ts`, sem acesso a router, estado React ou componentes. Reutilizar `UploadedDataset`, `calculateConsolidatedKpis`, `KPI_DEFINITIONS`, `KpiValueFormat`, `FINANCIAL_KPI_IDS`, `HIDDEN_FINANCIAL_VALUE` e os formatadores existentes. A tipagem deve separar valores internos calculados da representacao exibida quando necessario, para que um campo mascarado nao force a conversao dos valores usados na matematica.

Os contratos e regras detalhados estao nas secoes `Interfaces Centrais`, `Modelos de Dados`, `KPIs e diferencas`, `Visibilidade financeira` e `Abordagem de Testes` da TechSpec. O modulo deve permitir que as tarefas de UI consumam a mesma derivacao para Disponiveis, grupos, previa e resultados sem duplicar linhas DRP.

### Arquivos Relevantes
- `src/utils/comparisonUtils.ts`: novo nucleo de selecao, pares, calculos e mascara.
- `src/types/dataset.ts`: contrato existente de `UploadedDataset` e dados completos de cada arquivo.
- `src/utils/kpiCalculations.ts`: fonte dos KPIs, definicoes, formatos e margem calculada.
- `src/utils/financialKpis.ts`: IDs financeiros e valor de mascara existentes.
- `src/utils/formatters.ts`: convencoes atuais de moeda, percentual e numero.
- `package.json`: novo script `test` e dependencia de desenvolvimento do Vitest.
- `package-lock.json`: lockfile atualizado pela dependencia de testes.
- `src/utils/comparisonUtils.test.ts`: novo conjunto de testes unitarios do nucleo.

### Arquivos Dependentes
- `src/App.tsx`: consumira as operacoes de selecao e reordenacao ao manter os arrays da sessao.
- `src/components/ComparisonTab.tsx`: consumira pares e linhas comparativas na renderizacao.
- `src/components/ComparisonPairPreview.tsx`: consumira a previa posicional inclusive em estado desalinhado.
- `src/components/ComparisonResults.tsx`: consumira calculos e linhas mascaradas.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): determina selecao manual e pareamento posicional.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): determina IDs ordenados, calculo puro e mascara de derivados financeiros.

## Entregaveis
- Modulo puro de comparacao com contratos tipados e sem dependencia de componentes ou router.
- Funcoes de selecao exclusiva, Disponiveis, reordenacao, pares, calculo de KPI, delta e tendencia.
- Mascara financeira que oculta tambem diferencas, variacoes e tendencia quando desativada.
- Dependencia/configuracao minima do Vitest e script `npm run test`.
- Testes unitarios com entradas numericas, monetarias, percentuais, base zero, nulos, IDs invalidos, grupos vazios e grupos desalinhados.

## Testes
- Testes unitarios:
  - [x] Adicionar um ID em um grupo remove-o de Disponiveis e impede sua inclusao no outro grupo.
  - [x] Remover e reordenar preservam os demais IDs e a ordem original de upload em Disponiveis.
  - [x] Parear arrays com nomes, anos, lotes e ciclos diferentes somente pelo indice.
  - [x] Gerar placeholders para a previa desalinhada e bloquear resultados quando os tamanhos divergem ou ambos estao vazios.
  - [x] Calcular diferenca absoluta para numero, moeda e percentual, identificando pontos percentuais quando aplicavel.
  - [x] Retornar variacao relativa nao aplicavel para base zero, nula ou valor nao numerico.
  - [x] Classificar aumento, queda e estabilidade considerando a precisao de exibicao.
  - [x] Mascarar valor base, valor comparado, deltas, variacao e tendencia de KPIs financeiros sem mascarar KPIs nao financeiros.
- Testes de integracao:
  - [x] Confirmar que `calculateConsolidatedKpis` recebe o `data` completo de cada dataset sem filtro de periodo, ciclo ou lote.
- Validacao operacional:
  - [x] Executar `npm run test` e confirmar que todos os testes do nucleo passam.
- Todos os testes planejados devem passar.

## Criterios de Sucesso
- O nucleo nao consulta metadados temporais para ordenar ou parear.
- Nenhum par ou resultado parcial e produzido para referencias invalidas, grupos vazios ou tamanhos diferentes.
- Os valores internos seguem as formulas atuais e a camada de exibicao consegue mascarar todos os derivados financeiros.
- `npm run test` passa com a cobertura das regras de risco da feature.
