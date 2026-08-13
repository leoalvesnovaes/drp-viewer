---
id: task_05
status: completed
title: Implementar resultados por KPI e mascara financeira
type: frontend
complexity: high
feature: comparacao-de-drp
dependencies:
  - task_04
---

# Tarefa 5: Implementar resultados por KPI e mascara financeira

## Visao Geral
Implementar a leitura comparativa do DRP inteiro em um bloco por par, usando os KPIs consolidados existentes. A tela exibira valores Base e Comparado, diferencas, variacoes e tendencia neutra, mantendo a politica de visibilidade financeira em todos os campos derivados.

<critical>
- LEIA sempre o PRD, a TechSpec e os ADRs antes de implementar resultados.
- Calcule cada lado com `dataset.data` completo; nao use `PeriodSelector`, `CycleFilter`, filtros de lote ou agregacao dos grupos.
- Case KPIs por ID/definicao, nunca pela ordem acidental do objeto retornado.
- A mascara financeira deve impedir inferencia por valores, deltas, variacao ou tendencia.
- TESTES numericos, financeiros, de privacidade e de aceitacao da tela sao obrigatorios.
</critical>

<requirements>
- Criar `ComparisonResults` com um bloco/tabela por par valido na mesma ordem da previa.
- Exibir nome do KPI, valor Base, valor Comparado, diferenca absoluta, variacao relativa quando aplicavel e tendencia textual.
- Exibir diferenca em pontos percentuais para KPIs percentuais e margens, mantendo variacao relativa separada quando aplicavel.
- Exibir aumento, queda, estabilidade ou nao aplicavel sem semaforo de bom/ruim.
- Excluir `tipociclo` e outros valores textuais do delta aritmetico sem deixar de calcular o DRP inteiro para os KPIs numericos.
- Reutilizar `FinancialVisibilityToggle` na nova tela com estado local de visibilidade.
- Aplicar `maskComparisonRows` antes da renderizacao, ocultando os cinco campos derivados de cada KPI financeiro quando necessario.
- Nao renderizar resultados fora da condicao validada pela previa.
- Evitar recalculos desnecessarios sem introduzir cache persistente ou alterar o calculo existente.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 5.1 Criar `ComparisonResults` com tabelas semanticas e cabecalhos Base/Comparado.
- [x] 5.2 Integrar calculo por par e formatacao conforme `KpiValueFormat` e regras de pontos percentuais.
- [x] 5.3 Integrar indicador textual de tendencia, incluindo estado nao aplicavel e valores nulos.
- [x] 5.4 Integrar `FinancialVisibilityToggle` e mascara de valores, deltas, variacoes e tendencia.
- [x] 5.5 Conectar resultados ao `ComparisonTab` somente apos a previa liberar a correspondencia 1:1.

## Detalhes de Implementacao
Usar `calculateDatasetComparison` e `maskComparisonRows` do nucleo. O componente deve receber pares validos e datasets resolvidos por ID, sem reconstruir a logica de delta. Para percentuais/margens, a diferenca absoluta deve ter rotulo de pontos percentuais; para moeda e numero, deve usar o formato do KPI. Quando a base for zero, nula ou nao numerica, a variacao relativa e nao aplicavel.

Seguir as secoes `KPIs e diferencas`, `Visibilidade financeira`, `Estados e Feedbacks da Tela` e `Acessibilidade e Interacao` da TechSpec. A tabela deve fornecer texto legivel para aumento, queda, estabilidade e indisponibilidade; cor, se usada, e apenas complementar.

### Arquivos Relevantes
- `src/components/ComparisonResults.tsx`: novo componente de resultados por par.
- `src/components/ComparisonTab.tsx`: integracao, memoizacao e ordem da previa/resultados.
- `src/utils/comparisonUtils.ts`: calculo, tendencia e mascara.
- `src/utils/kpiCalculations.ts`: fonte dos KPIs e formatos existentes.
- `src/utils/financialKpis.ts`: IDs financeiros e valor oculto.
- `src/components/FinancialVisibilityToggle.tsx`: controle reutilizado de visibilidade.
- `src/utils/formatters.ts`: formatacao pt-BR de valores exibidos.

### Arquivos Dependentes
- `src/components/ComparisonPairPreview.tsx`: deve permanecer acima dos resultados.
- `src/components/ComparisonTab.css`: recebera estilos da tabela e dos estados na tarefa 06.
- `src/utils/comparisonUtils.test.ts`: suite a ampliar caso alguma regra pura de exibicao seja extraida.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): determina um resultado por par posicional.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): determina calculo por dataset completo e mascara de derivados.

## Entregaveis
- Resultados comparativos por KPI para cada par valido.
- Valores, deltas, variacoes e tendencias formatados conforme o KPI.
- Diferenca em pontos percentuais para percentuais/margens e variacao relativa nao aplicavel em base zero.
- Controle de visibilidade financeira integrado e mascara sem vazamento de tendencia.
- Tabelas acessiveis com cabecalhos e rotulos textuais de tendencia.
- Testes unitarios adicionais para regras puras de formatacao, quando extraidas, e testes de aceitacao do fluxo completo.

## Testes
- Testes unitarios:
  - [ ] Confirmar que cada lado do par calcula KPIs a partir de todo `dataset.data`.
  - [ ] Confirmar casamento por ID e exclusao dos KPIs textuais do delta.
  - [ ] Confirmar delta absoluto para numero, moeda e percentual/pontos percentuais.
  - [ ] Confirmar tendencia de aumento, queda, estabilidade e nao aplicavel.
  - [ ] Confirmar que valores financeiros ocultos nao deixam tendencia ou delta visivel.
- Testes de integracao:
  - [ ] Com dois grupos validos, renderizar um bloco de resultado para cada par na mesma ordem da previa.
  - [ ] Verificar ausencia de seletor de periodo e filtro de ciclo/lote na rota `/comparacao`.
  - [ ] Alternar a visibilidade financeira e confirmar que KPIs nao financeiros permanecem visiveis.
  - [ ] Confirmar que grupos desalinhados nao renderizam resultados.
  - [ ] Confirmar que outras abas continuam usando sua propria mascara, filtros e calculos sem regressao.
- Validacao operacional:
  - [ ] Executar `npm run test`, `npm run lint` e `npm run build`.
  - [ ] Executar o roteiro manual com datasets de tamanhos, valores e metadados temporais diferentes.
- Todos os testes planejados devem passar.

## Criterios de Sucesso
- Cada par valido produz exatamente um resultado de DRP inteiro, sem agregacao entre arquivos.
- A previa e os resultados possuem a mesma quantidade e ordem de pares.
- Diferencas, variacoes e tendencias respeitam as regras matematicas e a mascara financeira.
- A nova tela nao cria filtros ou semantica temporal e nao altera os fluxos existentes.

## Evidencia de Execucao

- `src/components/ComparisonResults.tsx` renderiza uma tabela semantica por par posicional e exibe valores Base, Comparado, diferenca, variacao e tendencia textual.
- `src/components/ComparisonTab.tsx` libera resultados somente quando `isComparisonReady` e verdadeiro e reutiliza `FinancialVisibilityToggle` com estado local.
- `maskComparisonRows` oculta valores, deltas, variacoes e tendencia dos KPIs financeiros.
- `src/components/ComparisonResults.test.tsx` cobre resultados posicionais e mascaramento sem ocultar KPIs nao financeiros.
- `npm run test -- --run`: 7 arquivos e 23 testes aprovados.
- `npm run lint`: aprovado.
- `npm run build`: aprovado.
