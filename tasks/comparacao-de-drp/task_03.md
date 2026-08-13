---
id: task_03
status: completed
title: Implementar lista de disponiveis, grupos e reordenacao manual
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_02
---

# Tarefa 3: Implementar lista de disponiveis, grupos e reordenacao manual

## Visao Geral
Construir a montagem manual da comparacao com tres areas explicitas: Disponiveis, Grupo Base e Grupo Comparado. Cada arquivo carregado aparecera exatamente em uma area, e os grupos exibirao a ordem que sera usada no pareamento.

<critical>
- LEIA sempre o PRD, a TechSpec e os ADRs antes de criar os componentes de grupo.
- Nao ordenar ou agrupar por nome, ano, mes, lote, ciclo, data ou qualquer metadado de negocio.
- A ordem de Disponiveis deve seguir a ordem de upload; a ordem dos grupos deve seguir somente as acoes do usuario.
- TESTES de exclusividade, reordenacao, acessibilidade de controles e responsividade basica sao obrigatorios.
</critical>

<requirements>
- Criar `ComparisonGroupList` para renderizar Disponiveis, Grupo Base e Grupo Comparado.
- Listar todos os datasets recebidos, identificando arquivo e metadados ja disponiveis, incluindo quantidade de registros.
- Exibir cada item de grupo com posicao visivel e controles para adicionar, remover, mover para cima e mover para baixo.
- Desabilitar mover para cima no primeiro item e mover para baixo no ultimo item.
- Garantir visualmente e por callbacks que um ID pertence a apenas uma area.
- Devolver um item removido ao conjunto Disponiveis sem alterar a ordem relativa dos demais arquivos carregados.
- Nao usar drag-and-drop ou nova biblioteca; os controles devem funcionar por teclado e mouse.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 3.1 Criar `ComparisonGroupList` com listas semanticas e identificacao consistente dos datasets.
- [x] 3.2 Conectar adicionar, remover e reordenar aos callbacks tipados do `ComparisonTab`.
- [x] 3.3 Exibir posicoes e estados disabled/foco dos controles de ordem.
- [x] 3.4 Atualizar o shell da tela para derivar Disponiveis e manter a exclusividade visual das tres areas.

## Detalhes de Implementacao
Usar os arrays ordenados de IDs do estado raiz e os datasets atuais como fonte dos objetos. A derivacao de Disponiveis deve filtrar a lista `datasets` sem chamar `sort` nem consultar metadados temporais. O componente deve consumir as operacoes puras de `comparisonUtils` indiretamente por callbacks, sem manter uma copia mutavel dos datasets.

Manter a estrutura pronta para a previa ficar abaixo das listas. Os botoes devem ter texto ou `aria-label` claro, ordem de foco previsivel e estado disabled nas bordas. O nome pode reutilizar `formatDatasetName` e o item pode exibir `fileName`/`recordCount`, mas esses metadados sao somente informativos.

### Arquivos Relevantes
- `src/components/ComparisonGroupList.tsx`: novo componente das tres areas e controles.
- `src/components/ComparisonTab.tsx`: derivacao de Disponiveis e orquestracao das listas.
- `src/utils/comparisonUtils.ts`: contratos e invariantes de selecao/reordenacao.
- `src/types/dataset.ts`: dados e metadados de `UploadedDataset`.
- `src/utils/datasetUtils.ts`: formatacao de nome existente, sem uso para ordenacao.

### Arquivos Dependentes
- `src/components/ComparisonPairPreview.tsx`: usara a ordem final dos grupos.
- `src/components/ComparisonResults.tsx`: exibira resultados na mesma ordem visual dos grupos.
- `src/components/ComparisonTab.css`: recebera o layout responsivo final na tarefa 06.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): exige ordem explicita e pareamento posicional.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): exige arrays de IDs exclusivos.

## Entregaveis
- Componente de listas com Disponiveis, Grupo Base e Grupo Comparado.
- Adicao, remocao e reordenacao manual com posicao visivel.
- Estados disabled e nomes acessiveis para controles nas bordas.
- Derivacao de Disponiveis preservando a ordem de upload e sem classificacao automatica.
- Testes de integracao/manuais para exclusividade, reordenacao e operacao por teclado.

## Testes
- Testes unitarios:
  - [x] Manter passando os testes das operacoes de exclusividade e reordenacao do nucleo.
  - [x] Cobrir qualquer funcao pura adicional usada para derivar grupos ou rotulos de posicao.
- Testes de integracao:
  - [x] Carregar varios datasets e confirmar que todos aparecem inicialmente em Disponiveis na ordem de upload.
  - [x] Adicionar um dataset a cada grupo e confirmar que ele desaparece de Disponiveis e nao aparece no outro grupo.
  - [x] Remover um item e confirmar que ele retorna a Disponiveis sem reordenar os demais.
  - [x] Reordenar itens pelos botoes e confirmar que a ordem exibida muda imediatamente.
  - [x] Usar teclado para focar, adicionar, remover e mover itens, verificando `aria-label` e estados disabled.
- Validacao operacional:
  - [x] Executar `npm run build` e `npm run lint`.
- Todos os testes planejados devem passar.

## Evidencia de Execucao

- `src/components/ComparisonGroupList.tsx` adiciona as areas semanticas Disponiveis, Grupo Base e Grupo Comparado, exibindo nome, arquivo, metadados informativos, quantidade de registros, posicao e controles nativos de teclado/mouse.
- `src/components/ComparisonTab.tsx` deriva Disponiveis por `deriveAvailableDatasets` sobre a ordem original de `datasets` e resolve os grupos exclusivamente pela ordem dos arrays de IDs, sem `sort` ou metadados de negocio.
- `src/components/ComparisonGroupList.test.tsx` verifica as tres areas, exclusividade visual, posicoes, rotulos acessiveis e limites `disabled`.
- `src/components/ComparisonTab.test.tsx` verifica a integracao do shell, a exclusao dos IDs selecionados de Disponiveis e a ordem recebida dos grupos.
- `src/utils/comparisonUtils.test.ts` cobre exclusividade, retorno a Disponiveis, preservacao da ordem relativa e reordenacao pura.
- `npm test -- --run`: 5 arquivos de teste e 16 testes aprovados.
- `npm run lint`: aprovado sem erros.
- `npm run build`: aprovado com TypeScript e Vite.
- `npx flow-sdd flow-verify --project . --feature tasks/comparacao-de-drp`: `Verdict: PASS`, sem gaps de completude, corretude ou coerencia.
- O workspace nao possui Playwright/jsdom instalado; a validacao de interacao foi coberta por botoes HTML nativos, callbacks tipados, testes puros e atributos renderizados.

## Criterios de Sucesso
- Cada dataset carregado esta em exatamente uma das tres areas.
- A tela nao realiza ordenacao ou pareamento automatico por metadados.
- A posicao exibida nos grupos e clara e pode ser ajustada sem drag-and-drop.
- As acoes de grupo nao quebram a navegacao ou os fluxos existentes.
