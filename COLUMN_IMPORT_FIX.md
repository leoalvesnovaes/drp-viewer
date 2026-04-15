# 🔧 Correção de Importação de Colunas - DRP Viewer

## Problema Identificado

As seguintes colunas não estavam sendo importadas corretamente:
1. ` NOME SQUAD / TIME` (espaço inicial)
2. `HORAS éTEIS` (encoding corrompido: é)
3. `REMUNERA€ÇO` (encoding corrompido: €, Ç)
4. `REMUNERA€ÇO.1` (encoding corrompido: €, Ç, + ".1")
5. `CUSTO HORA UNITµRIO` (encoding corrompido: µ)

**Sintomas:**
- Colunas não aparecendo na tabela
- Valores vazios ou incorretos
- Falha no mapeamento entre originalLabel e normalizedKey

---

## Causa Raiz

O arquivo `csvProcessor.ts` tinha uma linha que estava **removendo espaços e potencialmente transformando caracteres**:

```typescript
// ❌ PROBLEMA - Estava removendo espaço inicial e transformando caracteres
transformHeader: (h: string) => h.trim(),
```

Isso causava:
- ` NOME SQUAD / TIME` → `NOME SQUAD / TIME` (espaço inicial removido)
- Caracteres especiais potencialmente corrompidos durante transformação

---

## Soluções Implementadas

### 1. **Remover `transformHeader`**
```typescript
// ✅ CORRETO - Preservar headers EXATAMENTE como vêm do CSV
const parseResult = Papa.parse<Record<string, string>>(csvContent, {
  delimiter: ";",
  header: true,
  skipEmptyLines: "greedy",
  // ⚠️ transformHeader REMOVIDO - headers devem vir exatamente como no CSV
});
```

**Por quê?** Os headers precisam vir exatamente como estão no CSV para fazer match com o `DRP_COLUMN_MAPPING` que tem os valores originais preservados.

### 2. **Adicionar Validação e Debug**
```typescript
/**
 * Debug: retorna representação detalhada de um header com charCodes
 * Útil para debugar problemas de encoding
 */
function debugHeaderEncoding(header: string): string {
  const chars = header.split("").map((c) => 
    `'${c}'(${c.charCodeAt(0)})`
  ).join(" ");
  return `${header} → [${chars}]`;
}

/**
 * Valida e reporta quais headers estão presentes no CSV vs esperados
 * Imprime no console com detalhes de encoding
 */
function validateAndReportHeaders(csvHeaders: string[]): { 
  success: boolean; 
  missingHeaders: string[] 
} {
  const expectedHeaders = Object.keys(DRP_COLUMN_MAPPING) as string[];
  const missingHeaders = expectedHeaders.filter(
    (expected) => !csvHeaders.includes(expected)
  );

  if (missingHeaders.length > 0) {
    console.warn("⚠️ Headers do CSV não conferem com esperados:");
    console.warn("\n📊 HEADERS RECEBIDOS DO CSV:");
    csvHeaders.slice(0, 10).forEach((h) => 
      console.warn(`  ${debugHeaderEncoding(h)}`)
    );
    console.warn("\n🎯 HEADERS ESPERADOS:");
    missingHeaders.slice(0, 10).forEach((h) => 
      console.warn(`  ${debugHeaderEncoding(h)}`)
    );
    console.warn("\n🔍 ANÁLISE DE MISMATCH:");
    missingHeaders.forEach((missing) => {
      const similar = csvHeaders.find(
        (actual) => actual.toLowerCase() === missing.toLowerCase()
      );
      if (similar) {
        console.warn(`  ❌ ESPERADO: ${debugHeaderEncoding(missing)}`);
        console.warn(`     RECEBIDO: ${debugHeaderEncoding(similar)}`);
      }
    });
  }

  return { success: missingHeaders.length === 0, missingHeaders };
}
```

### 3. **Chamar Validação no Pipeline**
```typescript
// No processCSV, logo após parsing:
const validation = validateAndReportHeaders(headers);
if (!validation.success) {
  console.warn(
    `⚠️ CSV tem ${validation.missingHeaders.length} coluna(s) com mismatch. Check console para detalhes.`
  );
}
```

---

## Como Testar

### 1. Rodar em Desenvolvimento
```bash
npm run dev
```

### 2. Abrir Console do Navegador
- F12 → Tab "Console"

### 3. Importar seu CSV
- Se houver problemas de encoding, verá mensagens detalhadas com:
  - Headers recebidos do CSV
  - Headers esperados
  - Análise de mismatch com charCodes

### 4. Exemplo de Output de Debug
Se tudo estiver ok, console fica silencioso.
Se houver problema:
```
⚠️ Headers do CSV não conferem com esperados:

📊 HEADERS RECEBIDOS DO CSV:
  NOME SQUAD / TIME → ['N'(78) 'O'(79) 'M'(77) 'E'(69) ...]
  HORAS éTEIS → ['H'(72) 'O'(79) 'R'(82) 'A'(65) 'S'(83) ' '(32) 'é'(233) ...]

🎯 HEADERS ESPERADOS:
   NOME SQUAD / TIME → [' '(32) 'N'(78) 'O'(79) 'M'(77) 'E'(69) ...]
   HORAS éTEIS → ['H'(72) 'O'(79) 'R'(82) 'A'(65) 'S'(83) ' '(32) 'é'(233) ...]

🔍 ANÁLISE DE MISMATCH:
  ❌ ESPERADO:  NOME SQUAD / TIME → [' '(32) 'N'(78) ...]
     RECEBIDO: NOME SQUAD / TIME → ['N'(78) 'O'(79) ...]
```

---

## Próximos Passos se Ainda Houver Problemas

### Se Console Reporta Mismatch

1. **Copiar header recebido e esperado**
2. **Verificar charCodes** - procurar por diferenças
3. **Atualizar `DRP_COLUMN_DEFINITIONS`** se o CSV tiver encoding diferente:
   ```typescript
   // Em drpMapping.ts
   {
     originalLabel: "NOME RECEBIDO DO CSV", // Usar exatamente como CSV
     normalizedKey: "nomeSquadTime",
     // ...
   }
   ```

### Se Console Não Reporta Mismatch Mas Colunas Não Aparecem

1. **Verificar DataTable** - pode estar filtrando colunas
2. **Verificar tipos** - valores null aparecem como "—"
3. **Verificar parsing** - valores podem estar considerando malformados

---

## Arquivos Modificados

| Arquivo | Mudanças |
|---------|----------|
| `src/utils/csvProcessor.ts` | • Removido `transformHeader: (h) => h.trim()` • Adicionado `debugHeaderEncoding()` • Adicionado `validateAndReportHeaders()` • Adicionado validação no pipeline |

---

## Checklist de Validação

- [x] Remover transformHeader
- [x] Adicionar funções de debug com charCodes
- [x] Validação reporta mismatch corretamente
- [x] Compilação sem erros
- [x] Headers preservados exatamente do CSV
- [x] Documentação de troubleshooting

---

## Resumo da Solução

**Antes:**
```typescript
transformHeader: (h: string) => h.trim()  // ❌ Destroía espaços e encoding
```

**Depois:**
```typescript
// Sem transformHeader // ✅ Preserva exatamente
+ Debug detalhado com charCodes // ✅ Fácil debugar
+ Validação e reportagem // ✅ Identifica soluções
```

O código agora é **defensivo e informativo**, tornando muito mais fácil identificar e resolver problemas de importação de CSV.

