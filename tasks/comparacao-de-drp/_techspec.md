# TechSpec: Comparacao de DRP

**Status:** Rascunho para aprovacao
**Feature:** `comparacao-de-drp`
**Diretorio resolvido:** `tasks/comparacao-de-drp`
**PRD:** [`_prd.md`](_prd.md)
**Idioma:** pt-BR

## Resumo Executivo

A feature sera adicionada como uma nova rota/aba da SPA existente, recebendo a
lista de `UploadedDataset` mantida pelo `App.tsx`. O estado da montagem sera
representado por dois arrays ordenados de IDs, com pertencimento exclusivo:
cada arquivo fica em Disponiveis, Grupo Base ou Grupo Comparado. A selecao
continuara disponivel durante a sessao ao trocar de rota, mas nao sera
persistida entre sessoes.

O calculo ficara em funcoes puras que reutilizam `calculateConsolidatedKpis`,
`KPI_DEFINITIONS` e os formatadores atuais. Os pares serao derivados somente
pela posicao dos arrays. A previa sera renderizada antes dos resultados, e os
resultados so aparecerao quando houver a mesma quantidade de arquivos nos dois
grupos. O trade-off principal e adicionar estado de feature ao componente raiz
para preservar a selecao entre abas, mantendo a implementacao simples e sem
introduzir API, persistencia ou dependencia de metadados temporais.

## Historico de Revisoes

| Versao | Data | Autor | Comentario |
| :----- | :--- | :---- | :--------- |
| 0.1 | 2026-08-12 | Codex | Rascunho tecnico inicial baseado no PRD 0.2 e na exploracao do codigo |

## Arquitetura do Sistema

### Visao dos Componentes

- **`App.tsx`**: adiciona o `TabId` de comparacao, a rota `/comparacao`, a
  entrada de navegacao e o estado efemero dos dois grupos. Mantem a selecao
  consistente quando um dataset e removido ou todos os dados sao limpos.
- **`ComparisonTab.tsx`**: orquestra a experiencia da rota. Recebe `datasets`,
  os IDs ordenados e callbacks de selecao/reordenacao; deriva arquivos
  disponiveis, previa e resultados. Mantem localmente somente a visibilidade
  financeira da propria tela, seguindo o padrao dos demais indicadores.
- **`comparisonUtils.ts`**: modulo puro para invariantes de selecao,
  construcao de pares, calculo de deltas e aplicacao da mascara na camada de
  apresentacao. Nao deve acessar router, estado React ou metadados para
  ordenar.
- **`ComparisonGroupList.tsx`**: exibe Disponiveis, Grupo Base e Grupo
  Comparado. Cada item mostra nome do arquivo, metadados ja existentes e
  quantidade de registros. Os grupos exibem posicao e controles acessiveis
  para adicionar, remover e mover para cima/baixo.
- **`ComparisonPairPreview.tsx`**: mostra a correspondencia posicional em
  ordem, com placeholders para posicoes sem arquivo quando os tamanhos estao
  diferentes. Fica acima dos KPIs no fluxo visual.
- **`ComparisonResults.tsx`**: renderiza um bloco por par valido e uma tabela
  de KPIs comparaveis com base, comparado, diferenca, variacao e tendencia.
  Nao atribui semantica de bom ou ruim a aumento/queda.
- **`FinancialVisibilityToggle.tsx`**: componente existente reutilizado na
  nova tela. O utilitario da comparacao mascara todos os campos derivados que
  possam revelar um KPI financeiro oculto.
- **`calculateConsolidatedKpis` e `KPI_DEFINITIONS`**: contratos existentes
  para as metricas. Cada dataset e calculado isoladamente; nenhum grupo e
  consolidado antes do pareamento.

### Fluxo de Dados

1. O upload continua criando datasets no `App.tsx`; nenhum dado novo e salvo
   fora da memoria da aplicacao.
2. A tela recebe a lista completa e deriva Disponiveis removendo os IDs dos
   dois grupos. A ordem original da lista de upload e preservada nessa lista.
3. Adicionar um item inclui seu ID no fim do array escolhido. Remover o item o
   devolve para Disponiveis. Reordenar troca apenas vizinhos no array do grupo.
4. A previa usa o indice `i` para associar `baseIds[i]` a
   `comparedIds[i]`. Nao consulta nome, ano, mes, lote, ciclo ou data de
   upload.
5. Quando os tamanhos sao iguais e maiores que zero, cada par calcula seus
   KPIs usando somente `dataset.data` e gera a tabela correspondente.
6. A camada de apresentacao aplica a visibilidade financeira depois do calculo
   e antes de renderizar valores, deltas, variacoes ou tendencia.

### Preservacao dos Fluxos Existentes

- As rotas de importacao, indicadores consolidados, AS e cargo permanecem com
  seus componentes e filtros atuais.
- A nova rota nao usa `PeriodSelector` ou `CycleFilter`, portanto nao altera a
  semantica das telas existentes nem cria seletor de periodo base/comparado.
- O estado de dataset ativo continua sendo usado pelas telas atuais. A
  comparacao usa a lista completa de datasets, independentemente do dataset
  ativo.

## Desenho de Implementacao

### Interfaces Centrais

Os novos contratos devem trabalhar com IDs e referencias aos datasets atuais,
sem duplicar as linhas DRP:

```ts
type ComparisonSelection = {
  baseIds: string[];
  comparedIds: string[];
};

type ComparisonTrend =
  | "increase"
  | "decrease"
  | "stable"
  | "not-applicable";

interface KpiComparisonRow {
  id: string;
  title: string;
  format: KpiValueFormat;
  baseValue: number | null;
  comparedValue: number | null;
  absoluteDelta: number | null;
  relativeDelta: number | null;
  trend: ComparisonTrend;
  isFinancial: boolean;
}
```

As funcoes centrais terao contratos equivalentes aos seguintes:

```ts
function buildComparisonPairs(
  baseIds: string[],
  comparedIds: string[],
  datasets: UploadedDataset[]
): ComparisonPairPreview[];

function calculateDatasetComparison(
  base: UploadedDataset,
  compared: UploadedDataset
): KpiComparisonRow[];

function maskComparisonRows(
  rows: KpiComparisonRow[],
  showFinancialValues: boolean
): KpiComparisonRow[];
```

Convenções:

- IDs desconhecidos sao descartados na derivacao de pares e na lista de
  grupos; eles nao podem produzir resultado parcial.
- `baseIds.length !== comparedIds.length` bloqueia resultados.
- A igualdade de tamanhos com zero itens tambem bloqueia resultados; a tela
  orienta o usuario a selecionar pelo menos um arquivo por grupo.
- Valores nulos, nao numericos ou ausentes produzem `null` no delta e
  `not-applicable` na tendencia.

### Modelos de Dados

#### Selecao manual

Nao sera criada uma entidade persistida. O modelo de selecao e efemero no
estado React do `App.tsx`:

- `comparisonBaseDatasetIds: string[]`: IDs em ordem do Grupo Base.
- `comparisonComparedDatasetIds: string[]`: IDs em ordem do Grupo Comparado.
- `availableDatasets`: derivado por `datasets.filter` removendo os IDs dos dois
  arrays.

A invariavel de exclusividade sera mantida pelos callbacks de adicao/remocao e
verificada nos testes. O componente nao recebe arrays de objetos mutaveis; usa
IDs para evitar duplicacao das linhas e para manter a ordenacao explicita.

#### Pares

Cada par e uma projecao efemera de dois datasets:

- `index`: indice visual iniciado em 1.
- `baseDatasetId` e `comparedDatasetId`.
- `baseDataset` e `comparedDataset`, quando a posicao estiver preenchida.

Para a previa em estado desalinhado, `Math.max(baseIds.length,
comparedIds.length)` define o numero de linhas e a ponta ausente aparece como
placeholder. Para resultados, somente a condicao de tamanhos iguais e pelo
menos um item e aceita.

#### KPIs e diferencas

- Cada lado do par chama `calculateConsolidatedKpis(dataset.data)`, que ja usa
  `marginMode: "calculated"` e as formulas existentes para margens.
- O casamento dos KPIs usa `KPI_DEFINITIONS`/`id`, nunca a ordem acidental do
  objeto retornado.
- KPIs textuais, atualmente `tipociclo`, nao recebem delta aritmetico e ficam
  fora da tabela de KPIs comparaveis. A comparacao continua considerando todo
  o `dataset.data`; isso nao cria filtro de ciclo nem altera o KPI existente.
- Para KPIs numericos, `absoluteDelta = comparedValue - baseValue` quando os
  dois valores sao numericos.
- Para percentuais e margens, o delta absoluto e exibido em pontos
  percentuais, mantendo o valor interno na mesma escala percentual usada pelo
  app. Para os demais formatos, o delta absoluto usa o formato do KPI, como
  moeda ou numero.
- `relativeDelta = absoluteDelta / baseValue * 100` quando os dois valores
  sao numericos e `baseValue !== 0`. Com base nula ou zero, a variacao relativa
  e `null` e aparece como nao aplicavel.
- A tendencia e derivada do delta absoluto arredondado na precisao de exibicao:
  `increase` para delta positivo, `decrease` para delta negativo e `stable`
  para delta exibido como zero. Sem delta, usa `not-applicable`.
- A tendencia e neutra e textual; nao havera semaforo de desempenho nem
  classificacao de aumento como bom ou ruim.

#### Visibilidade financeira

`isFinancialKpi` e `FINANCIAL_KPI_IDS` continuam sendo a fonte de verdade para
KPIs monetarios. O calculo completo permanece em memoria para manter as
formulas consistentes, mas `maskComparisonRows` substitui por
`HIDDEN_FINANCIAL_VALUE` os cinco campos exibidos de uma linha financeira:
valor base, valor comparado, diferenca absoluta, diferenca relativa e
tendencia. Tambem remove qualquer detalhe derivado da apresentacao. Assim, a
direcao de variacao nao vaza enquanto a visibilidade estiver desligada.

### Estados e Feedbacks da Tela

- **Sem arquivos carregados:** mensagem para voltar a Importacao e carregar
  arquivos.
- **Arquivos carregados sem grupos:** lista completa em Disponiveis e
  orientacao para selecionar um item para cada grupo.
- **Somente um grupo preenchido:** orientacao para completar o outro grupo.
- **Tamanhos diferentes:** alerta de desalinhamento com as contagens e
  resultados de KPI bloqueados; a previa pode mostrar placeholders para deixar
  a posicao faltante evidente.
- **Tamanhos iguais e maiores que zero:** previa exibida seguida pelos
  resultados, um bloco por par.
- **Dataset removido durante a tela:** seus IDs sao removidos dos grupos pelo
  estado raiz; a lista e a previa sao recalculadas sem referencias invalidas.

### Integracao com Rotas e Navegacao

- Expandir `TabId` com `comparison`.
- Adicionar a aba "Comparacao de DRP" e mapear sua troca para
  `/comparacao`.
- No efeito que deriva `activeTab` de `location.pathname`, reconhecer
  `/comparacao` antes do fallback para importacao.
- Adicionar uma `Route` que renderiza `ComparisonTab` com `datasets`, os dois
  arrays de IDs e callbacks do `App`.
- Nao alterar os caminhos ou props das rotas existentes.

### Acessibilidade e Interacao

- Listas de grupos usam elementos semanticos e posicao visivel para cada item.
- Botoes de adicionar, remover, mover para cima e mover para baixo possuem
  texto ou `aria-label` explicito, estado disabled nas bordas e foco de
  teclado.
- A previa usa cabecalhos claros `Base` e `Comparado`; a tabela de resultados
  usa `caption`/cabecalho equivalente e texto para aumento, queda,
  estabilidade ou indisponibilidade.
- A ordem sera ajustada por botoes de teclado, sem depender de drag-and-drop ou
  de uma nova biblioteca.

## Pontos de Integracao

Nao ha API, banco, autenticacao, servico externo ou outro repositorio. A unica
fronteira e o estado em memoria do `App.tsx` com os utilitarios e componentes
React do proprio projeto.

## Analise de Impacto

| Componente | Tipo de Impacto | Descricao e Risco | Acao Necessaria |
| :--------- | :-------------- | :---------------- | :-------------- |
| `src/App.tsx` | Modificado | Nova aba/rota e estado de selecao; risco de IDs obsoletos apos remocao | Adicionar estado, callbacks, rota e limpeza dos IDs |
| `src/components/ComparisonTab.tsx` | Novo | Orquestracao da tela; risco de misturar filtros existentes | Consumir somente datasets completos e props de selecao |
| `src/components/ComparisonGroupList.tsx` | Novo | Montagem e reordenacao manual; risco de duplicacao visual | Usar arrays ordenados e callbacks de exclusao mutua |
| `src/components/ComparisonPairPreview.tsx` | Novo | Confirmacao visual posicional | Renderizar indice e placeholders sem reordenar |
| `src/components/ComparisonResults.tsx` | Novo | Tabela por par e KPI; risco de vazamento financeiro | Receber linhas ja mascaradas para exibicao |
| `src/utils/comparisonUtils.ts` | Novo | Pares, deltas e mascara; risco de formulas divergentes | Reutilizar calculadoras e formatadores atuais |
| `src/types/dataset.ts` | Preservado | `UploadedDataset` ja contem o contrato necessario | Nao duplicar ou alterar campos de periodo |
| `src/utils/kpiCalculations.ts` | Preservado | Fonte dos KPIs consolidados | Reusar `calculateConsolidatedKpis`; nao alterar formulas |
| `src/utils/financialKpis.ts` | Preservado/estendido se necessario | Fonte dos IDs financeiros e texto de mascara | Reusar constantes; adicionar somente helper especifico se reduzir duplicacao |
| `src/components/TabNavigation.tsx` e CSS da tela | Modificado/novo | Nova entrada e layout responsivo | Manter convencoes visuais existentes e estados acessiveis |

## Estrategia de Entrega e Ativacao

A entrega sera um release unico na aplicacao local, sem feature flag,
migracao, backfill ou servico novo. A rota nova e aditiva; as rotas existentes
continuam disponiveis. Rollback consiste em remover a rota/aba e os novos
componentes/utilitarios, sem alteracao de dados persistidos.

## Abordagem de Testes

### Testes Unitarios

O nucleo deve ser testado como funcoes puras, sem montar React:

- pertencimento exclusivo ao adicionar, remover e mover itens;
- derivacao de Disponiveis preservando a ordem de upload;
- pareamento estritamente por indice, inclusive com nomes, anos, lotes e
  ciclos diferentes;
- previa com tamanhos diferentes e bloqueio com grupos vazios ou desalinhados;
- calculo de delta absoluto para numero, moeda e percentual;
- calculo de variacao relativa e retorno nao aplicavel para base nula, zero ou
  valor nao numerico;
- classificacao de aumento, queda e estabilidade na precisao exibida;
- mascara financeira aplicada a valores, deltas e tendencia, sem mascarar
  KPIs nao financeiros.

Como o repositorio ainda nao possui runner de testes, a implementacao deve
adicionar Vitest, usando a integracao natural com Vite, somente para o
utilitario puro e um script `test`. Nao e necessario introduzir uma biblioteca
de teste de componentes neste recorte.

### Testes de Integracao e Aceitacao

Validar no navegador local, com `npm run dev`, pelo menos:

- upload de varios CSVs e aparicao de todos em Disponiveis;
- exclusao mutua ao colocar um arquivo em um grupo;
- remocao e reordenacao refletidas imediatamente na previa;
- bloqueio quando as contagens divergem e liberacao quando ficam iguais;
- resultados na mesma ordem da previa, com um bloco por par;
- ausencia de seletor de periodo e filtro de ciclo/lote na nova rota;
- mascara financeira nos cinco campos derivados e ausencia de tendencia
  financeira quando os valores estao ocultos;
- navegacao para outras abas, retorno preservando a selecao na sessao e
  remocao/limpeza de datasets sem itens fantasmas;
- comportamento de teclado e leitura textual dos estados de tendencia.

Verificacoes existentes: `npm run lint` e `npm run build`.

## Sequenciamento de Desenvolvimento

### Ordem de Construcao

1. Criar os tipos, invariantes e funcoes puras de `comparisonUtils.ts`, junto
   aos testes Vitest. Este passo nao depende de componentes React.
2. Integrar o estado de selecao, limpeza de IDs, nova aba e rota no `App.tsx`;
   depende dos contratos do passo 1.
3. Criar os componentes de listas, grupos e controles de reordenacao;
   depende das props e callbacks definidos no passo 2.
4. Criar a previa de pares e os estados de desalinhamento;
   depende da derivacao de pares do passo 1 e da selecao renderizada no passo 3.
5. Criar resultados por KPI, formatacao de deltas e mascara financeira;
   depende dos calculos do passo 1 e da previa do passo 4.
6. Aplicar estilos responsivos, semantica de tabela e acessibilidade da nova
   rota; depende da estrutura final dos passos 3 a 5.
7. Executar testes, lint, build e roteiro manual com datasets de tamanhos e
   valores diferentes; depende de todos os passos anteriores.

### Dependencias Tecnicas

- Node/npm e dependencias atuais do projeto.
- Nenhuma API ou infraestrutura externa.
- Vitest como unica nova dependencia de desenvolvimento para o nucleo
  matematico, caso o lockfile seja atualizado durante a implementacao.

## Monitoramento e Observabilidade

Nao ha telemetria ou backend nesta aplicacao local. A observabilidade da
feature sera feita por estados explicitos na interface e pelo roteiro de
aceitacao. Erros de calculo ou referencias invalidas devem ser tratados como
estado vazio/bloqueado, sem gerar pareamento parcial silencioso.

## Consideracoes Tecnicas

### Decisoes Principais

- **Estado em memoria no `App.tsx`**: preserva a montagem ao trocar de aba e
  respeita a ausencia de persistencia entre sessoes. O custo e aumentar os
  contratos do componente raiz.
- **IDs ordenados em arrays**: representa diretamente a regra posicional e
  evita duplicar linhas DRP. A alternativa de objetos ou sort por metadados foi
  rejeitada por aumentar risco de reordenacao implicita.
- **Calculo por dataset e par**: preserva o significado dos KPIs existentes e
  evita transformar a comparacao em um agregado de grupo.
- **Resultados reativos sem filtro adicional**: os KPIs aparecem abaixo da
  previa assim que a correspondencia 1:1 e valida; nao e necessario estado de
  execucao separado nem botao que possa ficar desatualizado.
- **Mascaramento depois do calculo**: conserva a formula e impede vazamento de
  derivativos financeiros. A visibilidade nao deve modificar os valores usados
  na matematica.

### Riscos Conhecidos

- **Pares montados em ordem inesperada pelo usuario**: mitigacao com posicao
  explicita, botoes de reordenacao e previa antes dos resultados.
- **Grupo com quantidade diferente**: mitigacao com contadores, alerta e
  bloqueio completo dos resultados.
- **Diferenca percentual enganosa em base zero**: mitigacao retornando
  nao-aplicavel, sem divisao por zero.
- **Vazamento por tendencia financeira**: mitigacao mascarando tambem a
  tendencia e as variacoes derivadas.
- **Lista extensa de resultados**: mitigacao com um bloco/tabela por par,
  estrutura responsiva e calculo memoizado; virtualizacao fica fora do escopo
  ate haver evidencia de necessidade.

## Registros de Decisao de Arquitetura

- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md):
  define selecao manual, ordem do usuario e pareamento posicional 1:1.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md):
  define arrays de IDs exclusivos no estado da sessao, calculo sem metadados e
  mascara dos derivados financeiros.

