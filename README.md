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

## 🌐 Deploy para Produção

### Deploy em VPS (RECOMENDADO)
Para publicar em uma VPS da Hostinger ou similar com Nginx:

```bash
# 1. Gerar build
npm run build

# 2. Enviar arquivos da pasta dist/ ao servidor
scp -r dist/* seu-usuario@seu-dominio.com:/home/seu-usuario/web/drp-viewer/

# 3. Configurar Nginx (ver DEPLOY.md para detalhes completos)
```

**➡️ Leia [DEPLOY.md](./DEPLOY.md) para instruções completas de publicação**

### Usando Script de Build e Empacotamento
```bash
# Script opcional que cria um arquivo pronto para upload
bash build-and-pack.sh

# Resultado: drp-viewer-build-[TIMESTAMP].tar.gz
# Pronto para enviar ao servidor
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

## � Documentação

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Design detalhado, pipeline de transformação, exemplos de futuras evoluções
- **[DEPLOY.md](./DEPLOY.md)** - Instruções completas para publicar em VPS/Hostinger
- **[GIT_SETUP.md](./GIT_SETUP.md)** - Configuração do repositório Git e envio para GitHub
- Este README - Instruções de uso e quick start

---

## 🔧 Stack Tecnológico

- **React 19** - Framework UI
- **Vite** - Build tool rápido
- **TypeScript** - Type safety
- **React Router v7** - Navegação SPA
- **Papa Parse** - Parsing de CSV
- **Intl.NumberFormat** - Formatação pt-BR
- **CSS Modules** - Estilos

---

## 💡 Futuras Opções de Distribuição

A aplicação atualmente é servida como **web estática** em VPS/hosting. No futuro, poderá ser distribuída como:
- **Desktop**: Electron ou Tauri (empacotamento em .exe, .dmg, .AppImage)
- **Mobile**: React Native ou PWA (Progressive Web App)
- Mas por enquanto, a forma web é a mais simples e manutenível

---

## 📞 Suporte & Desenvolvimento

Consulte [`ARCHITECTURE.md`](./ARCHITECTURE.md) para:
- Como o código foi organizado
- Pipeline completo de transformação de dados
- Exemplos de código para futuras evoluções
- Como debugar e estender a aplicação

---

**Versão:** 1.0.0  
**Última atualização:** Abril de 2026  
**Status:** ✅ Pronto para produção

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
