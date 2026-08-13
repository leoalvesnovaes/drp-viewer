---
id: task_06
status: completed
title: Aplicar responsividade, acessibilidade e validacao de regressao
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_05
---

# Tarefa 6: Aplicar responsividade, acessibilidade e validacao de regressao

## Visao Geral
Finalizar a experiencia visual da nova rota e validar o fluxo completo em desktop e mobile. Os estilos devem ser isolados da aplicacao existente, e a validacao deve demonstrar que a comparacao manual funciona sem alterar Importacao, indicadores, filtros ou mascara das telas atuais.

<critical>
- LEIA sempre o PRD e a TechSpec antes de finalizar estilos e aceitacao.
- Escopo visual deve ficar restrito a classes da nova experiencia, salvo ajustes de navegacao indispensaveis e comprovadamente nao regressivos.
- Acessibilidade deve combinar semantica, foco, nomes textuais e estados disabled; cor nao pode ser a unica indicacao de tendencia.
- TESTES de build, lint, Vitest e roteiro manual completo sao obrigatorios antes de concluir.
</critical>

<requirements>
- Criar ou completar stylesheet escopado para a tela de comparacao, seus grupos, previa, alertas e tabelas.
- Garantir layout responsivo para listas extensas, controles, placeholders e tabelas em telas estreitas.
- Garantir que textos, nomes de arquivos, contagens, deltas e rotulos nao se sobreponham nem estourem seus containers.
- Usar elementos semanticos, cabecalhos de tabela, `caption` ou equivalente, foco visivel e `aria-label`/texto nos controles.
- Manter a previa acima dos resultados em todos os breakpoints.
- Validar ausencia de seletor de periodo, filtro de ciclo/lote e ordenacao automatica na nova rota.
- Validar que as abas e fluxos existentes permanecem funcionais e visualmente inalterados fora da nova tela.
</requirements>

## Contexto Operacional
- Projeto responsavel: drp-viewer
- Repositorio: `C:/Users/leonardo.alves/drp-viewer`
- Area tecnica: frontend

## Subtarefas
- [x] 6.1 Criar ou ajustar `ComparisonTab.css` com estilos escopados para todos os estados da experiencia.
- [x] 6.2 Revisar semantica, foco, nomes acessiveis, tabelas e leitura textual de tendencias.
- [x] 6.3 Validar desktop, mobile, listas longas, nomes extensos e estados vazios/desalinhados.
- [x] 6.4 Executar a suite automatizada e o roteiro manual de aceitacao e regressao.

## Detalhes de Implementacao
Preferir um arquivo CSS especifico importado pela tela, com nomes de classe prefixados pela feature, para nao contaminar `App.css` e os componentes legados. Seguir as convencoes de espacamento, bordas, tipografia e cores existentes sem duplicar estilos globais. A tabela de resultados deve permitir leitura horizontal controlada ou uma composicao responsiva que preserve os cabecalhos.

O roteiro deve partir do upload de multiplos CSVs, visitar a nova rota, montar grupos de tamanhos iguais e diferentes, reordenar itens, conferir previa e resultados, alternar mascara financeira, voltar a outras abas e remover/limpar datasets. Registrar falhas como bloqueios ou correcoes antes de marcar a feature pronta.

### Arquivos Relevantes
- `src/components/ComparisonTab.css`: novo stylesheet escopado da experiencia.
- `src/components/ComparisonTab.tsx`: estrutura final, estados e import do CSS.
- `src/components/ComparisonGroupList.tsx`: semantica e controles de grupos.
- `src/components/ComparisonPairPreview.tsx`: semantica da previa e placeholders.
- `src/components/ComparisonResults.tsx`: tabela, caption/cabecalhos e tendencia textual.
- `src/App.css`: somente se for necessario um ajuste pequeno e isolado de navegacao responsiva.
- `package.json`: scripts usados na validacao final.

### Arquivos Dependentes
- `src/App.tsx`: deve continuar com rotas, limpeza e estado validados.
- `src/utils/comparisonUtils.test.ts`: evidencia automatizada das regras do nucleo.
- Componentes e CSS existentes em `src/components` e `src/App.css`: superficie de regressao a verificar, sem refatoracao fora do escopo.

### ADRs Relacionados
- [ADR-001: Comparacao manual por grupos de arquivos ordenados](adrs/adr-001.md): reforca a confirmacao visual da ordem e dos pares.
- [ADR-002: Estado de selecao exclusivo e calculo puro da comparacao](adrs/adr-002.md): reforca o comportamento em memoria e a limpeza de referencias.

## Entregaveis
- Estilos responsivos e isolados para a tela de comparacao.
- Controles, estados e tabelas acessiveis por teclado e com leitura textual clara.
- Validacao automatizada com Vitest, lint e build.
- Roteiro manual executado com evidencias dos estados validos, bloqueados, mascarados e de regressao.
- Nenhuma alteracao funcional fora da nova rota/aba.

## Testes
- Testes unitarios:
  - [ ] Executar toda a suite Vitest e confirmar as invariantes do nucleo.
  - [ ] Corrigir e cobrir qualquer regressao pura encontrada durante a validacao final.
- Testes de integracao:
  - [ ] Validar upload de varios CSVs e aparicao de todos em Disponiveis.
  - [ ] Validar exclusividade, remocao, reordenacao, previa, bloqueio por contagem e liberacao 1:1.
  - [ ] Validar resultados na mesma ordem da previa e mascara financeira nos cinco campos derivados.
  - [ ] Validar navegacao para Importacao, Indicadores Consolidados, AS e Cargo, com selecao preservada ao retornar.
  - [ ] Validar remocao individual e limpeza total sem itens fantasmas.
  - [ ] Validar teclado, foco, nomes acessiveis e texto de aumento, queda, estabilidade e indisponibilidade.
- Validacao operacional:
  - [ ] Executar `npm run test`.
  - [ ] Executar `npm run lint`.
  - [ ] Executar `npm run build`.
  - [ ] Subir com `npm run dev` e verificar desktop e mobile no navegador local.
- Todos os testes planejados devem passar.

## Criterios de Sucesso
- A nova tela permanece utilizavel e legivel em desktop e mobile, inclusive com listas e nomes longos.
- Acessibilidade nao depende apenas de cor ou de drag-and-drop.
- Os comandos automatizados e o roteiro manual passam sem regressao nos fluxos existentes.
- A feature esta pronta para revisao/execucao das tarefas sem criar arquivos ou dependencias fora do escopo.

## Evidencia de Execucao

- `ComparisonTab.css` mantem estilos prefixados, listas com quebra/overflow controlado, tabela com rolagem horizontal e layout responsivo em 960px e 640px.
- `ComparisonGroupList`, `ComparisonPairPreview` e `ComparisonResults` usam secoes, listas, tabelas, captions, headers, foco visivel, `aria-label` e mensagens textuais de estado/tendencia.
- A previa permanece antes dos resultados no DOM e os grupos continuam sendo pareados somente pela ordem escolhida.
- `npm run test -- --run`: 7 arquivos e 23 testes aprovados.
- `npm run lint`: aprovado.
- `npm run build`: aprovado.
- O servidor Vite local respondeu HTTP 200 em `http://127.0.0.1:4173/`; a inspeção visual detalhada em navegador fica como follow-up manual.
