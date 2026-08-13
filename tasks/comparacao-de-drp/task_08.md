---
id: task_08
status: completed
title: Baixar quadros comparativos como imagens
type: frontend
complexity: medium
feature: comparacao-de-drp
dependencies:
  - task_07
---

# Tarefa 8: Baixar quadros comparativos como imagens

## Visao Geral
Permitir o download de todos os quadros comparativos como PNGs em um unico arquivo ZIP.

## Subtarefas
- [x] Capturar cada quadro de resultado na ordem dos pares.
- [x] Respeitar o conteudo renderizado e a mascara financeira ativa.
- [x] Compactar as imagens e iniciar um unico download.
- [x] Exibir progresso, estado de conclusao e erro.

## Entregaveis
- Botao `Baixar imagens` habilitado em comparacoes validas.
- Um PNG por par dentro de `comparacao-drp-imagens.zip`.
- Nomes de arquivo seguros e ordenados.
- Teste unitario para nomeacao dos arquivos.

## Testes
- `npm run test -- --run`.
- `npm run lint`.
- `npm run build`.
- Confirmar que cada quadro e exportado uma vez e que a mascara visivel e preservada.

## Criterios de Sucesso
- Um clique gera um ZIP com todos os quadros comparativos.
- A ordem dos arquivos acompanha a ordem dos pares.
- O botao fica desabilitado durante a geracao e comunica o resultado.

## Evidencia de Execucao

- `src/utils/comparisonImageExport.ts` captura cada quadro renderizado em PNG, normaliza nomes e monta `comparacao-drp-imagens.zip`.
- `src/components/ComparisonResults.tsx` registra os elementos dos pares para exportacao sem alterar a ordem ou os dados exibidos.
- `src/components/ComparisonTab.tsx` exibe `Baixar imagens` somente quando a comparacao esta pronta, informa progresso e dispara um unico download.
- `src/utils/comparisonImageExport.test.ts` cobre a nomeacao ordenada e segura dos PNGs.
- `src/components/ComparisonTab.test.tsx` cobre a disponibilidade do botao somente para grupos alinhados.
- `npm run test -- --run`: 9 arquivos e 26 testes aprovados.
- `npm run lint`: aprovado.
- `npm run build`: aprovado.
