# 📊 DRP Viewer - Arquitetura e Organização

## Visão Geral
**DRP Viewer** é uma aplicação SPA (Single Page Application) para importar, visualizar e analisar dados operacionais/financeiros de um CSV estruturado (36 colunas) com preservação completa de rastreabilidade e pronto para futuras evoluções.

---

## 🎯 Princípios de Design

### 1. **Rastreabilidade Completa**
Cada valor no sistema é rastreável desde sua origem no CSV até a exibição final:
```
CSV Bruto (originalLabel) 
  → _rawValues[originalLabel] (string)
  → detectAndParse() 
  → normalizedKey (number|string|null)
  → formatValue()
  → _displayValues[normalizedKey] (string formatado pt-BR)
```

### 2. **Sem Suposições de Negócio**
- Não toma decisões implícitas sobre significado das colunas
- Preserva ambas as colunas duplicadas de remuneração (remuneracao1 e remuneracao2)
- Trata encoding corrompido de forma segura e explícita
- Mantém nomes originais com problemas de encoding (éTEIS, UNITµRIO, REMUNERA€ÇO)

### 3. **Separação Clara de Responsabilidades**
- **Parsing**: Conversão de string → tipo correto
- **Mapping**: Mapeamento de labels originais → keys normalizadas
- **Rendering**: Formatação para exibição pt-BR

---

## 📁 Estrutura de Pastas

```
src/
├── types/
│   └── drp.ts                 # Tipos TypeScript (interface de dados)
│
├── utils/
│   ├── drpMapping.ts          # Méta-configuração de TODAS as 36 colunas
│   ├── parsers.ts             # Funções de parsing (moeda, %, decimal, etc)
│   ├── formatters.ts          # Funções de formatação para pt-BR
│   └── csvProcessor.ts        # Orquestração: CSV → Normalized → Display
│
├── components/
│   ├── CsvUpload.tsx          # Upload via file input ou drag-drop
│   ├── SummaryCards.tsx       # Cards com resumo e estatísticas
│   └── DataTable.tsx          # Tabela com scroll horizontal
│
└── App.tsx                    # Componente raiz
```

---

## 🔧 Arquivos Chave e Responsabilidades

### `src/types/drp.ts`
Define as interfaces para todo o pipeline de transformação:

```typescript
// Representa exatamente como vem do CSV (labels originais)
interface DRPRawRow {
  " NOME SQUAD / TIME": string;
  "REMUNERA€ÇO": string;           // Com encoding corrompido preservado
  "HORAS éTEIS": string;           // Com encoding corrompido preservado
  // ...36 colunas
}

// Dados normalizados: labels → keys + valores parseados
interface DRPNormalizedRow {
  _rawValues: Record<string, string>;  // Backup de valores brutos para auditoria
  nomeSquadTime: string;               // Normalizado
  remuneracao1: number | null;         // Parseado
  horasUteis: number | null;           // Parseado
  // ... todas as 36 colunas
}

// Para exibição: adiciona valores formatados pt-BR
interface DRPDisplayRow extends DRPNormalizedRow {
  _displayValues: Record<string, string>;  // "R$ 15.342,74", "100,00%", etc
}
```

### `src/utils/drpMapping.ts` - **ARQUIVO MAIS IMPORTANTE**

Contém a definição explícita de TODAS as 36 colunas com metadata completa:

```typescript
// Array definitivo com metadata
const DRP_COLUMN_DEFINITIONS: readonly DRPColumnDefinition[] = [
  {
    columnIndex: 1,
    originalLabel: " NOME SQUAD / TIME",      // Exato, com espaço
    normalizedKey: "nomeSquadTime",           // Interno
    conversionType: "text",                   // Tipo de parsing
    displayLabel: "Squad / Time",             // Para UI
    description: "Nome do squad ou time",     // Para documentação
    category: "squad",                        // Agrupamento
  },
  // ... 35 mais colunas
]

// Mapas derivados automaticamente (evita duplicação):
export const DRP_COLUMN_MAPPING = { ... }     // originalLabel → normalizedKey
export const DRP_FIELD_LABELS = { ... }       // normalizedKey → displayLabel
export const DRP_FIELD_TYPE = { ... }         // normalizedKey → tipo exibição
export const DRP_CONVERSION_TYPE = { ... }    // normalizedKey → tipo parse
export const DRP_FIELDS_BY_CATEGORY = { ... } // category → [normalizedKeys]

// Funções auxiliares para debugging/futuras evoluções
export function getColumnDef(normalizedKey) { ... }
export function getFieldsByCategory(category) { ... }
export function getFilterableFields() { ... }
export function getFinancialFields() { ... }
```

**Vantagem**: Se uma coluna mudar, você muda em UM único lugar (DRP_COLUMN_DEFINITIONS) e tudo else se atualiza automaticamente.

### `src/utils/parsers.ts`

Três funções principais de parsing com tratamento robusto:

```typescript
// Moeda Brasileira: "R$ 15.342,74" → 15342.74
parseBrazilianCurrency(value: string): number | null

// Percentual Brasileiro: "100,65%" → 100.65
parseBrazilianPercentage(value: string): number | null

// Decimal Brasileiro: "160,5" → 160.5
parseBrazilianDecimal(value: string): number | null

// Orquestra parsing correto conforme tipo de campo
detectAndParse(value: string, fieldName: normalizedKey): number | string | null
```

Cada função:
- Trata valores vazios/inválidos retornando `null`
- Detecta números negativos corretamente
- Lida com padrão brasileiro (vírgula como decimal)
- Fallback gracioso para decimal genérico

### `src/utils/formatters.ts`

Funções para formatação pt-BR:

```typescript
// number → "R$ 15.342,74"
formatCurrency(value: number | null): string

// number → "100,00%"
formatPercentage(value: number | null): string

// number → "160,50"
formatDecimal(value: number | null): string

// Roteador universal
formatValue(value: unknown, type: "string"|"currency"|"percentage"|"number"): string

// Formata objeto completo
formatRowForDisplay(row: Record<string, unknown>, fieldTypes: Record): Record<string, string>
```

### `src/utils/csvProcessor.ts` - **ORQUESTRAÇÃO**

Coordena todo o pipeline:

```
1. Papa.parse() 
   → CSV string com labels originais

2. normalizeRow()
   → Backup em _rawValues
   → Para cada (originalLabel → normalizedKey):
      → rawValue = rawRow[originalLabel]
      → parsedValue = detectAndParse(rawValue, normalizedKey)

3. formatRowForDisplay()
   → Para cada normalizedKey:
      → displayValue = formatValue(parsedValue, type)
      → _displayValues[normalizedKey] = displayValue

4. Retorna DRPDisplayRow com ambos: valores parseados + formatados
```

---

## 📊 Pipeline Completo de Transformação

### Exemplo: Coluna HORAS éTEIS

```
CSV bruto:
  "HORAS éTEIS": "160,5"

↓ DRPRawRow

normalizeRow():
  _rawValues["HORAS éTEIS"] = "160,5"  // Backup bruto
  
  Lookup: "HORAS éTEIS" → normalizedKey = "horasUteis"
  detectAndParse("160,5", "horasUteis")
    → Tipo: "decimal" (from DRP_COLUMN_DEFINITIONS)
    → parseBrazilianDecimal("160,5") → 160.5
  
  horasUteis: 160.5

↓ DRPNormalizedRow

formatRowForDisplay():
  horasUteis: 160.5 → formatDecimal(160.5, 2) → "160,50"
  _displayValues["horasUteis"] = "160,50"

↓ DRPDisplayRow (pronto para render)
```

### Exemplo: Coluna REMUNERA€ÇO (com encoding corrompido)

```
CSV bruto:
  "REMUNERA€ÇO": "R$ 8.500,00"

↓ DRPRawRow

normalizeRow():
  _rawValues["REMUNERA€ÇO"] = "R$ 8.500,00"  // Preserva exatamente
  
  Lookup: "REMUNERA€ÇO" → normalizedKey = "remuneracao1"
  detectAndParse("R$ 8.500,00", "remuneracao1")
    → Tipo: "currency" (from DRP_COLUMN_DEFINITIONS)
    → parseBrazilianCurrency("R$ 8.500,00") → 8500.0
  
  remuneracao1: 8500.0

↓ DRPNormalizedRow

formatRowForDisplay():
  remuneracao1: 8500.0 → formatCurrency(8500.0) → "R$ 8.500,00"
  _displayValues["remuneracao1"] = "R$ 8.500,00"

↓ DRPDisplayRow (pronto para render na tabela)
```

---

## 🎨 Componentes React

### `CsvUpload.tsx`
- Upload via clique no input
- Drag-and-drop
- Validação `.csv`
- Callback `onUpload(content, fileName)`

### `SummaryCards.tsx`
Exibe:
- Nome do arquivo
- Total de registros
- Total de colunas
- Profissionais únicos
- Squads únicos
- AS únicas
- Innovation Studios únicos

### `DataTable.tsx`
- Renderiza tabela com todas as 36 colunas
- Scroll horizontal com header fixo
- Usa `_displayValues` para exibição formatada
- Cabeçalhos com labels amigáveis

---

## 🚀 Como Evoluir o Projeto

### Adicionar um Filtro por AS

```typescript
// 1. Usar getFilterableFields() ou getFieldsByCategory()
const filterFields = getFilterableFields();  // ["as", "perfil", ...]

// 2. Criar componente Filter
function FilterByAS({ data, onFilter }: Props) {
  const uniqueAS = new Set(data.map(row => row.as));
  // Renderizar checkboxes ou select
}

// 3. No App.tsx, usar state para filtro
const [filteredData, setFilteredData] = useState(data);
const handleFilter = (as: string) => {
  setFilteredData(data.filter(row => row.as === as));
}
```

### Adicionar Agrupamento por Squad

```typescript
// 1. Agrupar dados
function groupBySquad(data: DRPDisplayRow[]) {
  return data.reduce((acc, row) => {
    const squad = row.nomeSquadTime || "N/A";
    if (!acc[squad]) acc[squad] = [];
    acc[squad].push(row);
    return acc;
  }, {} as Record<string, DRPDisplayRow[]>);
}

// 2. Renderizar tabelas agrupadas
Object.entries(groupedData).forEach(([squad, rows]) => {
  <section>
    <h3>{squad}</h3>
    <DataTable data={rows} />
  </section>
})
```

### Adicionar Cards Financeiros

```typescript
// 1. Usar getFinancialFields()
const financialFields = getFinancialFields();
// ["horasDesenv", "horasConclud", "receitaBruta", "valorPis", ...]

// 2. Calcular totalizações
function calculateTotals(data: DRPDisplayRow[]): Record<string, number> {
  const totals = {} as Record<string, number>;
  
  financialFields.forEach(fieldName => {
    totals[fieldName] = data.reduce((sum, row) => {
      const val = row[fieldName];
      return sum + (typeof val === "number" ? val : 0);
    }, 0);
  });
  
  return totals;
}

// 3. Renderizar
Object.entries(totals).forEach(([fieldName, value]) => {
  const label = DRP_FIELD_LABELS[fieldName];
  const type = DRP_FIELD_TYPE[fieldName];
  <Card>
    {label}: {formatValue(value, type)}
  </Card>
})
```

### Adicionar Gráficos (com Recharts)

```typescript
// 1. Preparar dados para gráfico
function prepareSquadRevenueChart(data: DRPDisplayRow[]) {
  const grouped = groupBySquad(data);
  return Object.entries(grouped).map(([squad, rows]) => {
    const totalReceita = rows.reduce((sum, row) => 
      sum + (row.receitaBruta || 0), 0);
    return { squad, receita: totalReceita };
  });
}

// 2. Renderizar
<BarChart data={chartData}>
  <XAxis dataKey="squad" />
  <YAxis />
  <Bar dataKey="receita" />
</BarChart>
```

---

## 🧪 Testabilidade

A arquitetura foi projetada para ser altamente testável:

```typescript
// Cada função de parsing pode ser testada isolada
describe("parseBrazilianCurrency", () => {
  test("deve converter 'R$ 15.342,74' para 15342.74", () => {
    expect(parseBrazilianCurrency("R$ 15.342,74")).toBe(15342.74);
  });
  test("deve suportar valores negativos", () => {
    expect(parseBrazilianCurrency("-R$ 10.406,11")).toBe(-10406.11);
  });
});

// Cada função de formatação pode ser testada isolada
describe("formatCurrency", () => {
  test("deve formatar 15342.74 como 'R$ 15.342,74'", () => {
    expect(formatCurrency(15342.74)).toBe("R$ 15.342,74");
  });
});

// normalizeRow pode ser testada sem React
describe("normalizeRow", () => {
  test("deve mapear corretamente colunas com encoding", () => {
    const raw = { "HORAS éTEIS": "160,5", ... };
    const normalized = normalizeRow(raw);
    expect(normalized.horasUteis).toBe(160.5);
    expect(normalized._rawValues["HORAS éTEIS"]).toBe("160,5");
  });
});
```

---

## 📝 Manutenção Futura

### Se uma coluna mudar de tipo

**Antes** (sem boa arquitetura):
- Encontrar todas as refs ao campo
- Atualizar parser, formatter, label, etc
- Risco de quebrar coisas

**Depois** (com esta arquitetura):
1. Editar `DRP_COLUMN_DEFINITIONS` - um único entry
2. Pronto! Tudo else se atualiza automaticamente

### Se adicionar coluna

1. Adicionar novo `DRPColumnDefinition` a `DRP_COLUMN_DEFINITIONS`
2. Adicionar tipo a `DRPRawRow` e `DRPNormalizedRow` em `types/drp.ts`
3. Tudo else atualiza automaticamente via DRP_COLUMN_MAPPING

### Se mudar formato de parsing

1. Editar função de parser em `parsers.ts`
2. Editar `detectAndParse()` se necessário
3. Tudo else recebe novo valor automaticamente

---

## 🔍 Como Debugar

```typescript
// 1. Ver toda metadata de uma coluna
import { getColumnDef } from "@/utils/drpMapping";
const def = getColumnDef("remuneracao1");
console.log(def);
// {
//   columnIndex: 15,
//   originalLabel: "REMUNERA€ÇO",
//   normalizedKey: "remuneracao1",
//   conversionType: "currency",
//   displayLabel: "Remuneração 1",
//   category: "remuneracao",
// }

// 2. Ver valores brutos vs parseados vs formatados
const row: DRPDisplayRow = ...;
console.log(row._rawValues["REMUNERA€ÇO"]);      // "R$ 8.500,00" (texto original)
console.log(row.remuneracao1);                   // 8500 (parseado)
console.log(row._displayValues["remuneracao1"]); // "R$ 8.500,00" (formatado)

// 3. Ver todas as colunas financeiras
import { getFinancialFields } from "@/utils/drpMapping";
console.log(getFinancialFields());
// ["horasDesenv", "horasConclud", "receitaBruta", ...]

// 4. Ver campos por categoria
import { getFieldsByCategory } from "@/utils/drpMapping";
console.log(getFieldsByCategory("custos"));
// ["custoHoraUnitario", "custoHoraTotal", "ratecard"]
```

---

## 📋 Checklist para Futuras Releases

Quando adicionar features:

- [ ] A transformação preserva rastreabilidade? (_rawValues mantido?)
- [ ] Se adicionar campo, editar DRP_COLUMN_DEFINITIONS?
- [ ] Se mudar parsing, o novo valor é parseado corretamente?
- [ ] A formatação pt-BR está correta no resultado final?
- [ ] Não estou fazendo suposições sobre negócio que não são explícitas?
- [ ] O código é mantível por alguém que não está familiarizado?

---

## 💡 Resumo

| Aspecto | Como é garantido |
|--------|-----------------|
| **Rastreabilidade** | _rawValues, _displayValues + pipeline claro |
| **Sem suposições** | DRP_COLUMN_DEFINITIONS é a fonte da verdade |
| **Encoding corrompido** | Preservado exatamente, mapeado explicitamente |
| **Manutenibilidade** | Uma fonte de verdade, mudanças propagam-se |
| **Extensibilidade** | Pontos claros para filtros, agrupamentos, gráficos |
| **Testabilidade** | Funções puras sem dependências complexas |

