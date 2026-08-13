# PRD: Comparacao de DRP

## Visao Geral

A feature de comparacao de DRP permite que usuarios comparem arquivos de DRP carregados no app por meio de dois grupos definidos manualmente:

- Grupo Base
- Grupo Comparado

O usuario escolhe explicitamente quais arquivos carregados entram em cada grupo e define a ordem dos arquivos dentro de cada grupo. A comparacao e posicional: o primeiro arquivo do Grupo Base e comparado com o primeiro arquivo do Grupo Comparado, o segundo com o segundo, e assim sucessivamente.

O sistema nao deve inferir, agrupar, ordenar ou parear arquivos por ano, mes, lote ou ciclo. Tambem nao deve haver seletor de periodo base ou seletor de periodo comparado, porque a composicao da comparacao sera feita por selecao de arquivos nos grupos.

O valor para o negocio esta em permitir que usuarios que ja conhecem o significado dos arquivos carregados, por exemplo 12 arquivos de 2025 e 12 arquivos de 2026, montem uma comparacao controlada e transparente sem depender de regras automaticas de reconhecimento temporal.

Usuarios principais:

- Gestores de operacao que precisam comparar DRPs inteiros em pares definidos manualmente.
- Analistas de planejamento, controladoria ou PMO que carregam muitos arquivos e sabem quais devem compor o Grupo Base e o Grupo Comparado.
- Liderancas que consultam indicadores consolidados e precisam identificar variacoes por par de arquivos.

Contexto local observado:

- O app ja aceita upload de multiplos CSVs e mantem cada arquivo como um dataset carregado localmente.
- O app ja calcula KPIs consolidados para os dados carregados.
- O app ja possui mascara de valores financeiros, que deve continuar sendo respeitada na comparacao.
- A nova tela deve preservar os fluxos e componentes atuais fora da experiencia de comparacao.

## Objetivos

- Listar todos os arquivos carregados para que o usuario escolha quais participam da comparacao.
- Permitir mover ou selecionar arquivos para o Grupo Base e para o Grupo Comparado.
- Permitir que a ordem dos arquivos em cada grupo fique explicita e seja ajustavel pelo usuario.
- Gerar pares somente pela posicao dos arquivos nos dois grupos.
- Mostrar uma previa dos pares antes da exibicao dos KPIs.
- Impedir ou deixar indisponivel a execucao da comparacao quando os grupos nao tiverem a mesma quantidade de arquivos.
- Comparar o DRP inteiro de cada arquivo pareado, sem filtro de ciclo e sem filtro de lote.
- Para cada KPI consolidado comparavel, exibir valor base, valor comparado, diferenca absoluta, diferenca percentual e indicacao visual de aumento, queda ou estabilidade.
- Para KPIs percentuais ou margens, usar diferenca em pontos percentuais quando aplicavel.
- Manter a mascara de valores financeiros existente, incluindo valores comparados, diferencas e variacoes derivadas.
- Preservar todos os fluxos e componentes atuais fora da nova tela de comparacao.

Indicadores de sucesso:

- Um usuario consegue carregar muitos arquivos e montar manualmente dois grupos com a mesma quantidade de itens.
- A ordem dos arquivos em cada grupo fica clara antes da comparacao.
- A previa mostra exatamente os pares que serao comparados, sem pares automaticos adicionais.
- A comparacao fica indisponivel ou bloqueada quando nao ha correspondencia 1:1 entre os grupos.
- A tela comunica rapidamente se cada KPI aumentou, caiu ou permaneceu estavel, sem sugerir que aumento/queda e necessariamente bom ou ruim.

## Historico de Revisoes

| Versao | Data       | Autor | Comentario |
| :----- | :--------- | :---- | :--------- |
| 0.1 | 2026-08-12 | Codex | Rascunho inicial para revisao |
| 0.2 | 2026-08-12 | Codex | Escopo atualizado para selecao manual de grupos e pareamento posicional |

## Historias de Usuario

- Como analista de planejamento, quero selecionar arquivos carregados para o Grupo Base e para o Grupo Comparado para montar a comparacao conforme meu criterio.
- Como usuario que carregou muitos arquivos, quero ordenar manualmente os arquivos de cada grupo para controlar quais pares serao comparados.
- Como gestor de operacao, quero ver uma previa dos pares antes dos KPIs para confirmar que a comparacao representa a leitura desejada.
- Como usuario, quero ser alertado quando os grupos tiverem quantidades diferentes para evitar comparacoes incompletas ou desalinhadas.
- Como lideranca, quero ver valor base, valor comparado, diferencas e indicacao de aumento/queda/estabilidade para cada KPI consolidado.
- Como usuario que oculta valores financeiros, quero que a comparacao preserve a mascara financeira tambem nas diferencas e variacoes.

## Funcionalidades Principais

### 1. Lista de arquivos carregados

A tela de comparacao deve apresentar todos os arquivos carregados no app. Cada arquivo deve ser identificavel pelo usuario, usando informacoes disponiveis como nome do arquivo e demais metadados ja exibidos pelo produto quando existirem.

A lista deve servir como origem para montagem dos grupos. O sistema nao deve classificar automaticamente arquivos por ano, mes, lote ou ciclo para fins de comparacao.

### 2. Montagem manual dos grupos

O usuario deve conseguir selecionar ou mover arquivos para:

- Grupo Base
- Grupo Comparado

Um arquivo selecionado para um grupo deve aparecer de forma explicita nesse grupo. A experiencia deve deixar claro quais arquivos foram escolhidos e quais ainda estao apenas na lista de carregados.

Nao havera seletor de periodo base nem seletor de periodo comparado. A selecao dos arquivos nos grupos e a propria definicao do que e base e do que e comparado.

### 3. Ordem explicita e ajustavel

Os arquivos dentro de cada grupo devem ter ordem visivel. O usuario deve conseguir ajustar essa ordem antes de executar ou consultar os resultados comparativos.

A ordem definida pelo usuario e a unica regra de pareamento. O sistema nao deve reordenar os arquivos automaticamente por nome, data, ano, mes, lote, ciclo ou qualquer outro criterio de negocio.

### 4. Previa dos pares

Antes dos KPIs, a tela deve mostrar uma previa dos pares que serao comparados:

- Par 1: primeiro arquivo do Grupo Base vs primeiro arquivo do Grupo Comparado.
- Par 2: segundo arquivo do Grupo Base vs segundo arquivo do Grupo Comparado.
- E assim por diante.

A previa deve ser a fonte visual de confirmacao da comparacao. Nao devem ser criadas comparacoes automaticas adicionais fora desses pares.

### 5. Validacao de correspondencia 1:1

A comparacao exige que os dois grupos tenham a mesma quantidade de arquivos. Quando as quantidades forem diferentes, a tela deve alertar o usuario e impedir ou deixar indisponivel a execucao/visualizacao dos resultados de KPI ate que exista correspondencia 1:1.

Estados esperados:

- Nenhum grupo definido: orientar o usuario a selecionar arquivos para os dois grupos.
- Apenas um grupo definido: orientar o usuario a completar o outro grupo.
- Quantidades diferentes: mostrar alerta de desalinhamento e bloquear resultados.
- Quantidades iguais com pelo menos um par: permitir visualizar a previa e os KPIs comparativos.

### 6. Resultado comparativo por KPI

Para cada par de arquivos, o sistema deve comparar o DRP inteiro usando os KPIs consolidados existentes. Para cada KPI comparavel, deve exibir:

- Nome do KPI.
- Valor base.
- Valor comparado.
- Diferenca absoluta.
- Diferenca percentual, quando matematicamente aplicavel.
- Indicacao visual de aumento, queda ou estabilidade.

Para KPIs monetarios e numericos, a diferenca absoluta deve usar o mesmo formato do KPI. Para percentuais e margens, a variacao principal deve ser exibida em pontos percentuais. Quando o valor base for zero, nulo ou nao numerico, a diferenca percentual deve ser tratada como nao aplicavel.

### 7. Comparacao do DRP inteiro

A comparacao deve considerar todo o conteudo de cada arquivo selecionado para um par. Nao deve haver filtro de ciclo nem filtro de lote nesta entrega.

O sistema nao deve agrupar varios arquivos em um unico resultado por mes, ano, lote ou ciclo. Cada linha de comparacao nasce de um par posicional definido pelo usuario.

### 8. Consistencia com visibilidade financeira

Quando valores financeiros estiverem ocultos na experiencia existente, a comparacao tambem deve respeitar essa visibilidade. Valores financeiros, diferencas absolutas financeiras e variacoes que permitam inferir valores mascarados devem permanecer ocultos ou indisponiveis conforme a mesma regra de privacidade visual.

## Sistemas ou Projetos Impactados

- `drp-viewer`: aplicacao local de visualizacao de DRP, responsavel por upload, selecao de arquivos carregados, calculo de KPIs consolidados e exibicao da comparacao.

Nao ha outros sistemas, servicos externos ou repositorios impactados conhecidos neste PRD.

## Experiencia e Fluxos Impactados

Fluxo principal:

1. O usuario carrega um ou mais arquivos de DRP no app.
2. O usuario acessa a nova tela de comparacao.
3. A tela lista todos os arquivos carregados.
4. O usuario seleciona ou move arquivos para o Grupo Base.
5. O usuario seleciona ou move arquivos para o Grupo Comparado.
6. O usuario ajusta a ordem dos arquivos em cada grupo.
7. A tela mostra a previa dos pares pela posicao definida.
8. Se os grupos tiverem quantidades iguais, a tela exibe os KPIs comparativos por par.
9. Se os grupos tiverem quantidades diferentes, a tela alerta o usuario e mantem os resultados indisponiveis ate o ajuste.

Estados e feedbacks:

- Sem arquivos carregados: orientar o usuario a carregar arquivos antes de comparar.
- Arquivos carregados sem grupos completos: orientar selecao para Grupo Base e Grupo Comparado.
- Grupos com quantidades diferentes: alertar que a comparacao exige correspondencia 1:1.
- Pares prontos: mostrar a previa antes dos KPIs.
- Resultados disponiveis: apresentar diferencas por KPI com rotulos claros de base e comparado.

A experiencia deve ser objetiva e adequada para operacao recorrente, com enfase em lista, ordem, pares e leitura tabular dos KPIs.

## Restricoes Tecnicas de Alto Nivel

- A feature deve operar somente sobre arquivos carregados no app.
- A comparacao deve usar os KPIs consolidados ja existentes como base de definicao de metricas.
- Nao deve haver inferencia, agrupamento, ordenacao ou pareamento por ano, mes, lote ou ciclo.
- Nao deve haver seletor de periodo base nem seletor de periodo comparado.
- Nao deve haver filtro de ciclo nem filtro de lote nesta entrega.
- A execucao/visualizacao dos KPIs deve exigir correspondencia 1:1 entre Grupo Base e Grupo Comparado.
- O sistema deve preservar a mascara de valores financeiros existente.
- A nova tela deve preservar os fluxos e componentes atuais fora da experiencia de comparacao.
- A experiencia deve ser responsiva e acessivel, com indicacoes visuais acompanhadas de texto para aumento, queda e estabilidade.

## Nao Objetivos (Fora de Escopo)

- Inferir ano, mes, lote ou ciclo para montar comparacoes.
- Agrupar arquivos por ano, mes, lote ou ciclo.
- Parear arquivos automaticamente por nome, ano, mes, lote, ciclo ou data.
- Criar comparacoes automaticas adicionais alem dos pares posicionais definidos pelo usuario.
- Selecionar periodo base ou periodo comparado por controles de periodo.
- Filtrar comparacoes por ciclo P/R.
- Filtrar comparacoes por lote.
- Comparar agregados de varios arquivos como um unico grupo consolidado.
- Comparar por AS, cargo ou profissional nesta primeira entrega.
- Persistir configuracoes de grupos entre sessoes.
- Exportar comparacoes para CSV, PDF ou imagem.
- Criar novos KPIs ou alterar formulas dos KPIs consolidados existentes.
- Definir se aumento/queda de cada KPI e bom ou ruim por semaforo de performance.

## Estrategia de Entrega

Entrega unica dentro do app local, liberada quando a tela permitir montar Grupo Base e Grupo Comparado, ordenar arquivos, validar correspondencia 1:1, mostrar previa dos pares e exibir KPIs comparativos por par. Nao ha necessidade conhecida de rollout gradual, migracao ou feature flag para este recorte.

## Metricas de Sucesso

- Usuarios conseguem montar grupos Base e Comparado a partir dos arquivos carregados sem depender de inferencia automatica.
- A ordem dos grupos e entendida antes da execucao da comparacao.
- A previa dos pares corresponde exatamente aos resultados exibidos.
- Comparacoes com quantidades diferentes entre grupos ficam bloqueadas ou indisponiveis.
- A mascara financeira se mantem aplicada em valores e diferencas derivadas.
- Usuarios relatam reducao de trabalho manual para comparar arquivos de DRP pareados.

## Riscos e Mitigacoes

- Risco: usuarios montarem pares na ordem errada.
  Mitigacao: mostrar ordem explicita e previa dos pares antes dos KPIs.

- Risco: grupos com tamanhos diferentes gerarem leitura incompleta.
  Mitigacao: alertar o desalinhamento e bloquear resultados ate haver correspondencia 1:1.

- Risco: sinal visual de aumento/queda ser entendido como positivo/negativo.
  Mitigacao: usar linguagem neutra de tendencia, sem semaforo de sucesso por KPI.

- Risco: valores financeiros ocultos vazarem por diferencas.
  Mitigacao: mascarar tambem deltas e variacoes financeiras quando a visibilidade financeira estiver desativada.

## Registros de Decisao de Arquitetura

- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): define comparacao por selecao manual de arquivos, ordem do usuario e pareamento posicional 1:1.

## Perguntas em Aberto

Nao ha perguntas em aberto registradas para este rascunho.
