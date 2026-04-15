# 📊 DRP Viewer

Uma aplicação SPA simples para importar, visualizar e analisar dados de CSV operacional/financeiro com **36 colunas**, desenvolvida em **React + Vite + TypeScript**.

**Características principais:**
- ✅ Sem backend
- ✅ Sem banco de dados
- ✅ 100% local
- ✅ Rastreabilidade completa de dados
- ✅ Preservação de encoding corrompido
- ✅ Formatação pt-BR automática
- ✅ Pronto para futuras evoluções (filtros, agrupamentos, gráficos)

---

## 🚀 Quick Start

### 1. Instalar Dependências
```bash
npm install
```

### 2. Rodar em Desenvolvimento
```bash
npm run dev
```
Vai abrir automaticamente em `http://localhost:5173`

### 3. Build para Produção
```bash
npm run build
```

### 4. Preview do Build
```bash
npm run preview
```

---

## 📋 Como Usar

### 1. **Importar um CSV**
   - Clique no botão ou arraste um arquivo `.csv` para a zona de drop
   - O arquivo deve ter:
     - Delimitador: `;` (ponto-e-vírgula)
     - Primeira linha: cabeçalho com as 36 colunas
     - Encoding: UTF-8

### 2. **Visualizar Resumo**
   Após carregar, aparece:
   - Nome do arquivo
   - Total de registros
   - Total de colunas
   - Profissionais, squads, AS e innovation studios únicos

### 3. **Explorar a Tabela**
   - Scroll horizontal para ver todas as 36 colunas
   - Header fixo ao scroll vertical
   - Valores formatados em pt-BR

### 4. **Trocar de Arquivo**
   - Clique em "Importar Novo CSV"
   - Os dados anteriores serão substituídos

---

## 📁 Estrutura do Projeto

```
src/
├── types/
│   └── drp.ts                    # Tipos: RawRow, NormalizedRow, DisplayRow
│
├── utils/
│   ├── drpMapping.ts             # ⭐ Metadata de TODAS as 36 colunas
│   ├── parsers.ts                # Conversão: string → number
│   ├── formatters.ts             # Formatação: number → string pt-BR
│   └── csvProcessor.ts           # Orquestração: CSV → Normalized → Display
│
├── components/
│   ├── CsvUpload.tsx             # Upload com drag-drop
│   ├── SummaryCards.tsx          # Cards com resumo
│   └── DataTable.tsx             # Tabela 36 colunas
│
└── App.tsx                       # Entrada da aplicação
```

**👉 Ler primeiro:** [`ARCHITECTURE.md`](./ARCHITECTURE.md) para entender o design completo

---

## 💰 Exemplos de Conversão

### Moedas Brasileiras
```
"R$ 15.342,74"      → 15342.74      → "R$ 15.342,74"
"-R$ 10.406,11"     → -10406.11     → "-R$ 10.406,11"
" $33.965,29 "      → 33965.29      → "R$ 33.965,29"
```

### Percentuais
```
"100%"              → 100           → "100,00%"
"0,65%"             → 0.65          → "0,65%"
"-37,30%"           → -37.3         → "-37,30%"
```

### Decimais Brasileiros
```
"0,33"              → 0.33          → "0,33"
"160"               → 160           → "160,00"
"160,5"             → 160.5         → "160,50"
```

---

## 🔧 Stack Técnico

- **React 18** - UI declarativa
- **Vite** - Build tool rápido
- **TypeScript** - Type safety
- **Papa Parse** - Parsing de CSV
- **Intl.NumberFormat** - Formatação pt-BR
- **CSS Modules** - Estilos isolados

---

## 📚 Documentação

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Design detalhado, pipeline de transformação, exemplos de futuras evoluções
- Este README - Instruções de uso e quick start

---

## 💬 Suporte

Consulte [`ARCHITECTURE.md`](./ARCHITECTURE.md) para:
- Como o código foi organizado
- Pipeline completo de transformação
- Exemplos de código para futuras evoluções
- Como debugar dados
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
