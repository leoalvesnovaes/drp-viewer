# 📦 DEPLOY.md - Publicação da DRP Viewer em Produção

## 📋 Resumo

A **DRP Viewer** é uma Single Page Application (SPA) front-end que processa CSV no navegador. Este guia descreve como publicá-la em uma VPS da Hostinger com Nginx.

### Características
- ✅ Sem backend
- ✅ Sem banco de dados  
- ✅ Processamento 100% no navegador
- ✅ Build estático pronto para servir
- ✅ SPA com roteamento client-side

---

## 🎯 Opção Principal: Deploy em VPS Hostinger com Nginx

### Passo 1: Gerar Build de Produção (no seu computador)

```bash
# Na raiz do projeto
npm run build
```

**Resultado esperado:**
- Pasta `dist/` criada
- Arquivos estáticos prontos para produção
- Assets otimizados e versionados

**Verificar conteúdo:**
```bash
# Visualizar estrutura
ls -la dist/

# Resultado esperado:
# dist/
# ├── index.html
# ├── assets/
# │   ├── index-*.css
# │   ├── index-*.js
# │   ├── react-*.js
# │   └── vendor-*.js
```

### Passo 2: Preparar Servidor VPS na Hostinger

#### Conectar via SSH
```bash
ssh seu-usuario@seu-dominio.com
# ou
ssh seu-usuario@seu-ip-do-servidor
```

#### Criar diretório para a aplicação
```bash
# Criar pasta para a aplicação
mkdir -p /home/seu-usuario/web/drp-viewer

# Verificar permissões
ls -la /home/seu-usuario/web/
```

### Passo 3: Enviar Arquivos de Build para o VPS

**Usando SCP (secure copy):**
```bash
# Do seu computador local
scp -r dist/* seu-usuario@seu-dominio.com:/home/seu-usuario/web/drp-viewer/
```

**Alternativa com tar+gzip (mais rápido para muitos arquivos):**
```bash
# No seu computador
tar -czf drp-viewer-build.tar.gz dist/

# Enviar arquivo compactado
scp drp-viewer-build.tar.gz seu-usuario@seu-dominio.com:/home/seu-usuario/web/

# No servidor, descompactar
cd /home/seu-usuario/web/
tar -xzf drp-viewer-build.tar.gz
mv dist/* drp-viewer/
rm -rf dist drp-viewer-build.tar.gz
```

### Passo 4: Configurar Nginx

#### Criar arquivo de configuração do Nginx

No servidor VPS, crie ou edite o arquivo de configuração:

```bash
nano /etc/nginx/sites-available/drp-viewer
```

**Cole a seguinte configuração:**

```nginx
server {
    listen 80;
    listen [::]:80;
    
    server_name seu-dominio.com www.seu-dominio.com;
    
    # Redirecionar HTTP para HTTPS (opcional, recomendado com Let's Encrypt)
    # return 301 https://$server_name$request_uri;

    root /home/seu-usuario/web/drp-viewer;
    index index.html index.htm;

    # Servir arquivos estáticos
    location ~* \.(?:css|js|svg|woff|woff2|ttf|eot|map)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Fallback para index.html - ESSENCIAL para SPA
    # Qualquer rota que não corresponder a um arquivo será servida como index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Bloquear acesso direto a arquivos sensíveis
    location ~ /\.git {
        deny all;
    }

    location ~ /node_modules {
        deny all;
    }
}
```

#### Ativar a configuração

```bash
# Criar link simbólico
sudo ln -s /etc/nginx/sites-available/drp-viewer /etc/nginx/sites-enabled/

# Testar sintaxe do Nginx
sudo nginx -t

# Resultado esperado:
# nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
# nginx: configuration file /etc/nginx/nginx.conf test is successful
```

#### Recarregar Nginx

```bash
sudo systemctl reload nginx
```

### Passo 5: Configurar SSL/HTTPS (Recomendado)

Se não tiver certificado SSL, use Let's Encrypt com Certbot:

```bash
# Instalar Certbot (se não estiver instalado)
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Gerar certificado
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com

# Certbot vai:
# 1. Validar o domínio
# 2. Gerar certificado SSL
# 3. Atualizar automaticamente a configuração do Nginx para HTTPS
```

### Passo 6: Testar Acesso

#### Testar localmente no servidor
```bash
# Testar se página carrega
curl -I http://seu-dominio.com/

# Testar roteamento SPA
curl -I http://seu-dominio.com/indicadores
curl -I http://seu-dominio.com/indicadores/as/AS63
```

#### Testar no navegador
1. Abra: `http://seu-dominio.com` (ou `https://` se estiver com SSL)
2. Clique em "Indicadores" para testar navegação
3. Carregue um CSV para validar funcionamento
4. Teste navegação entre abas e rotas
5. Faça um refresh (F5) em uma rota interna - deve continuar funcionando

---

## 🔄 Atualizar Aplicação em Produção

Sempre que houver uma nova versão:

```bash
# No seu computador
npm run build

# Enviar novos arquivos (sobrescrever)
scp -r dist/* seu-usuario@seu-dominio.com:/home/seu-usuario/web/drp-viewer/

# No servidor (opcional): limpar cache do navegador nos clientes, eles vão baixar novos assets
# Os clientes recebem novo index.html com novos hashes de assets
```

---

## 📊 Estrutura de Arquivos no VPS

```
/home/seu-usuario/web/drp-viewer/
├── index.html (recarregado em cada acesso à raiz)
├── assets/
│   ├── index-[hash].css
│   ├── index-[hash].js
│   ├── react-[hash].js
│   └── vendor-[hash].js
└── favicon.svg
```

---

## 🛠️ Troubleshooting

### Erro 404 ao acessar rotas internas
**Solução:** Verificar se a configuração do Nginx tem `try_files $uri $uri/ /index.html;`

### Erro de permissão ao fazer deploy
```bash
# No servidor, ajustar permissões
chmod -R 755 /home/seu-usuario/web/drp-viewer/
```

### Nginx não inicia
```bash
# Verificar logs
sudo journalctl -u nginx -n 50
# ou
sudo tail -f /var/log/nginx/error.log
```

### Assets não carregam
```bash
# Verificar se diretório assets existe
ls -la /home/seu-usuario/web/drp-viewer/assets/

# Se necessário, reconstruir localmente e enviar novamente
npm run build
```

---

## 🚀 Deploy com Automação (Opcional)

Se quiser automatizar o deploy com um script:

```bash
# Criar arquivo deploy.sh no VPS
nano ~/deploy.sh
```

**Conteúdo:**
```bash
#!/bin/bash
# Script de deploy automático

set -e  # Parar em caso de erro

echo "🔄 Atualizando DRP Viewer..."

# Backup do build anterior
if [ -d "/home/seu-usuario/web/drp-viewer.bak" ]; then
    rm -rf /home/seu-usuario/web/drp-viewer.bak
fi
cp -r /home/seu-usuario/web/drp-viewer /home/seu-usuario/web/drp-viewer.bak

# Extrair novo build
cd /tmp
tar -xzf drp-viewer-build.tar.gz
cp -r dist/* /home/seu-usuario/web/drp-viewer/
rm -rf dist drp-viewer-build.tar.gz

# Ajustar permissões
chmod -R 755 /home/seu-usuario/web/drp-viewer/

# Recarregar Nginx
sudo systemctl reload nginx

echo "✅ Deploy concluído com sucesso!"
```

Dar permissão de execução:
```bash
chmod +x ~/deploy.sh
```

---

## 📝 Checklist de Deploy

- [ ] Build desafio gerado com `npm run build`
- [ ] Pasta `dist/` contém `index.html` e `assets/`
- [ ] Arquivos enviados para `/home/seu-usuario/web/drp-viewer/`
- [ ] Configuração do Nginx criada em `/etc/nginx/sites-available/drp-viewer`
- [ ] Link simbólico criado em `/etc/nginx/sites-enabled/`
- [ ] Sintaxe do Nginx testada: `sudo nginx -t`
- [ ] Nginx recarregado: `sudo systemctl reload nginx`
- [ ] Aplicação acessível em `http://seu-dominio.com`
- [ ] Roteamento interno funciona (teste navegação)
- [ ] Refresh em rotas internas funciona (SPA fallback)
- [ ] Certificado SSL configurado (recomendado)

---

## 📞 Suporte

Para mais informações:
- Documentação Nginx SPA: https://nginx.org/docs/
- Documentação Vite Build: https://vitejs.dev/guide/static-deploy.html
- Documentação Hostinger: https://www.hostinger.com/help/

---

**Versão:** 1.0  
**Atualizado:** Abril de 2026  
**Status:** ✅ Pronto para produção
