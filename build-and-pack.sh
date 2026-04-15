#!/bin/bash
# Script de Build e Empacotamento para Deploy
# Uso: bash build-and-pack.sh
# Resultado: drp-viewer-build-[DATA].tar.gz pronto para enviar ao servidor

set -e  # Parar em caso de erro

echo "🔨 DRP Viewer - Build e Empacotamento para Deploy"
echo "================================================="

# Definir data/hora
BUILD_DATE=$(date +%Y%m%d-%H%M%S)
BUILD_NAME="drp-viewer-build-${BUILD_DATE}"
ARCHIVE_NAME="${BUILD_NAME}.tar.gz"

# Passo 1: Limpar build anterior
echo "🧹 Limpando builds anteriores..."
rm -rf dist/

# Passo 2: Gerar novo build
echo "🔨 Gerando build de produção..."
npm run build

if [ ! -d "dist" ]; then
    echo "❌ Erro: Pasta dist não foi criada!"
    exit 1
fi

# Passo 3: Criar diretório temporário
echo "📦 Empacotando arquivos..."
mkdir -p "/tmp/${BUILD_NAME}"
cp -r dist/* "/tmp/${BUILD_NAME}/"

# Passo 4: Criar archive compactado
cd /tmp
tar -czf "${ARCHIVE_NAME}" "${BUILD_NAME}/"

# Passo 5: Mover arquivo para projeto
mv "${ARCHIVE_NAME}" "$(cd - && pwd)/"

# Passo 6: Limpeza
rm -rf "/tmp/${BUILD_NAME}"

# Sucesso
echo ""
echo "✅ Build concluído com sucesso!"
echo ""
echo "📋 Informações do arquivo:"
echo "   Nome: ${ARCHIVE_NAME}"
echo "   Caminho: $(pwd)/${ARCHIVE_NAME}"
echo "   Tamanho: $(du -sh ${ARCHIVE_NAME} | cut -f1)"
echo ""
echo "🚀 Próximos passos:"
echo "   1. Enviar arquivo ao servidor:"
echo "      scp ${ARCHIVE_NAME} seu-usuario@seu-dominio.com:/home/seu-usuario/web/"
echo ""
echo "   2. No servidor, descompactar:"
echo "      tar -xzf ${ARCHIVE_NAME}"
echo "      mv ${BUILD_NAME}/* drp-viewer/"
echo "      rm -rf ${BUILD_NAME} ${ARCHIVE_NAME}"
echo ""
echo "   3. Atualizar permissões:"
echo "      chmod -R 755 /home/seu-usuario/web/drp-viewer/"
echo ""
echo "   4. Recarregar Nginx:"
echo "      sudo systemctl reload nginx"
echo ""
echo "================================================="
