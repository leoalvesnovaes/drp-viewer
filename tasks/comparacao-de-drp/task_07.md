---
id: task_07
status: completed
title: Gerar prompt executivo com todos os pares comparados
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_06
---

# Tarefa 7: Gerar prompt executivo com todos os pares comparados

## Visao Geral
Permitir que o usuario gere em uma acao um prompt estruturado para produzir um resumo executivo com todos os pares comparados.

## Subtarefas
- [x] Montar o prompt a partir dos resultados calculados e da ordem dos pares.
- [x] Incluir regras para nao inferir periodos e nao inventar conclusoes.
- [x] Respeitar a mascara de valores financeiros.
- [x] Exibir o prompt em dialogo acessivel com copia para a area de transferencia.

## Entregaveis
- Botao `Gerar prompt` habilitado somente para comparacoes validas.
- Prompt completo em uma unica area de texto, cobrindo todos os pares.
- Botao de copia e mensagem de sucesso/falha.
- Testes unitarios da estrutura, ordem e privacidade do prompt.

## Testes
- `npm run test -- --run`.
- `npm run lint`.
- `npm run build`.
- Confirmar que valores financeiros ocultos continuam como `Oculto` no prompt.

## Criterios de Sucesso
- Um clique gera um prompt com todos os pares na ordem atual.
- O prompt orienta resposta executiva estruturada e baseada somente nos dados fornecidos.
- Nenhum periodo, lote ou ciclo e inferido.
