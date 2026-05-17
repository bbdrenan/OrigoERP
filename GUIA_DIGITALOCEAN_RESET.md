# 🔧 Guia Completo: Resetar DigitalOcean e Configurar SSH

**Objetivo:** Resolver o problema de SSH key e fazer o servidor rodar  
**Tempo estimado:** 30-45 minutos  
**Dificuldade:** Média

---

## ⚠️ AVISO IMPORTANTE

Este guia vai **RESETAR COMPLETAMENTE** seu droplet. Todos os dados serão perdidos, mas vamos recriar tudo do zero.

**Backup:** Se tem dados importantes, faça backup antes!

---

## 📋 PASSO 1: Destruir Droplet Atual (5 min)

### 1.1 Acessar DigitalOcean
- Abra: https://cloud.digitalocean.com
- Faça login com sua conta

### 1.2 Encontrar seu Droplet
- Clique em **"Droplets"** no menu esquerdo
- Procure pelo droplet `137.184.121.19` ou com nome `origoerp`

### 1.3 Deletar Droplet
1. Clique no droplet para abrir
2. Clique no botão **"..."** (três pontos) no topo direito
3. Clique em **"Destroy"** ou **"Delete Droplet"**
4. Confirme digitando o nome do droplet
5. **Aguarde 1-2 minutos** para deletar

---

## 📋 PASSO 2: Criar Nova Chave SSH (5 min)

### 2.1 Gerar Chave SSH Localmente
Abra seu terminal (no seu computador) e execute:

```bash
ssh-keygen -t rsa -b 4096 -f ~/.ssh/origoerp -C "origoerp@digitalocean"
```

**Quando pedir:**
- **Passphrase:** Deixe em branco (só pressione Enter 2x)

**Resultado:**
- Arquivo criado: `~/.ssh/origoerp` (chave privada)
- Arquivo criado: `~/.ssh/origoerp.pub` (chave pública)

### 2.2 Copiar Chave Pública
Execute no terminal:

```bash
cat ~/.ssh/origoerp.pub
```

**Copie todo o conteúdo** (começa com `ssh-rsa` e termina com `origoerp@digitalocean`)

---

## 📋 PASSO 3: Adicionar Chave SSH no DigitalOcean (5 min)

### 3.1 Ir para Settings de SSH
1. No painel DigitalOcean, clique em **"Settings"** (engrenagem no topo)
2. Clique em **"Security"** no menu esquerdo
3. Clique em **"SSH Keys"**

### 3.2 Adicionar Nova Chave
1. Clique em **"Add SSH Key"** ou **"New SSH Key"**
2. Cole a chave pública que você copiou
3. Dê um nome: `origoerp-key`
4. Clique em **"Add SSH Key"**

**Pronto!** Sua chave foi adicionada.

---

## 📋 PASSO 4: Criar Novo Droplet (10 min)

### 4.1 Criar Droplet
1. Clique em **"Create"** (botão verde no topo)
2. Clique em **"Droplets"**

### 4.2 Configurar Droplet
Preencha assim:

| Campo | Valor |
|-------|-------|
| **Choose an image** | Ubuntu 22.04 x64 |
| **Choose a size** | Basic / $7/month (2GB RAM, 1 vCPU) |
| **Choose a datacenter** | São Paulo (sao) ou mais próximo |
| **Authentication** | SSH Key → Selecione `origoerp-key` |
| **Hostname** | origoerp |
| **VPC Network** | Deixe padrão |

### 4.3 Criar
1. Clique em **"Create Droplet"**
2. **Aguarde 2-3 minutos** para criar

### 4.4 Copiar Novo IP
Quando terminar, você vai ver um novo IP (algo como `123.456.789.012`)
- **Copie este IP** (vamos usar em breve)

---

## 📋 PASSO 5: Conectar via SSH (5 min)

### 5.1 Conectar ao Novo Droplet
No seu terminal local, execute:

```bash
ssh -i ~/.ssh/origoerp root@SEU_NOVO_IP
```

**Substitua `SEU_NOVO_IP`** pelo IP que você copiou (ex: `123.456.789.012`)

### 5.2 Confirmar Conexão
Quando pedir:
```
Are you sure you want to continue connecting (yes/no)?
```

Digite: `yes`

### 5.3 Você Está Dentro!
Se vir algo assim:
```
root@origoerp:~#
```

**Parabéns! SSH funcionando!** ✅

---

## 📋 PASSO 6: Instalar Dependências (10 min)

Agora você está dentro do servidor. Execute esses comandos:

### 6.1 Atualizar Sistema
```bash
apt update && apt upgrade -y
```

### 6.2 Instalar Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt install -y nodejs
```

### 6.3 Instalar PostgreSQL
```bash
apt install -y postgresql postgresql-contrib
```

### 6.4 Instalar PM2 (gerenciador de processos)
```bash
npm install -g pm2
```

### 6.5 Instalar Nginx
```bash
apt install -y nginx
```

---

## 📋 PASSO 7: Configurar Banco de Dados (10 min)

### 7.1 Iniciar PostgreSQL
```bash
systemctl start postgresql
systemctl enable postgresql
```

### 7.2 Criar Usuário e Banco
```bash
sudo -u postgres psql << EOF
CREATE USER origoerp WITH PASSWORD 'origoerp123!@#';
CREATE DATABASE origoerp_prod OWNER origoerp;
ALTER ROLE origoerp WITH CREATEDB;
EOF
```

### 7.3 Verificar
```bash
sudo -u postgres psql -l
```

Você deve ver `origoerp_prod` na lista.

---

## 📋 PASSO 8: Deploy do Backend (15 min)

### 8.1 Clonar Repositório
```bash
cd /home && git clone https://github.com/SEU_USUARIO/reluiz-business-app.git
cd reluiz-business-app
```

**Substitua `SEU_USUARIO`** pelo seu usuário GitHub

### 8.2 Instalar Dependências
```bash
npm install
```

### 8.3 Configurar Variáveis de Ambiente
```bash
cat > .env.production << 'EOF'
NODE_ENV=production
DATABASE_URL=postgresql://origoerp:origoerp123!@#@localhost:5432/origoerp_prod
STRIPE_SECRET_KEY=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
STRIPE_WEBHOOK_SECRET=seu_webhook_secret_aqui
PORT=3000
EOF
```

### 8.4 Fazer Build
```bash
npm run build
```

### 8.5 Iniciar com PM2
```bash
pm2 start "npm start" --name "origoerp-backend"
pm2 save
pm2 startup
```

### 8.6 Verificar Status
```bash
pm2 status
```

Você deve ver `origoerp-backend` com status `online`.

---

## 📋 PASSO 9: Configurar Nginx (10 min)

### 9.1 Criar Arquivo de Configuração
```bash
cat > /etc/nginx/sites-available/origoerp << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
```

### 9.2 Ativar Site
```bash
ln -s /etc/nginx/sites-available/origoerp /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
```

### 9.3 Testar Nginx
```bash
nginx -t
```

Deve aparecer: `nginx: configuration file test is successful`

### 9.4 Iniciar Nginx
```bash
systemctl start nginx
systemctl enable nginx
```

---

## 📋 PASSO 10: Testar Conexão (5 min)

### 10.1 Verificar se Backend Está Rodando
```bash
curl http://localhost:3000/api/health
```

Deve retornar:
```json
{"ok":true,"timestamp":"..."}
```

### 10.2 Verificar via IP Público
No seu computador, abra no navegador:
```
http://SEU_NOVO_IP/api/health
```

Se funcionar, você vai ver a mesma resposta JSON!

---

## 📋 PASSO 11: Atualizar App (5 min)

### 11.1 Atualizar URL do Backend
No seu projeto local, abra `lib/trpc.ts` e altere:

```typescript
// De:
const url = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/trpc';

// Para:
const url = process.env.EXPO_PUBLIC_API_URL || 'http://SEU_NOVO_IP/api/trpc';
```

### 11.2 Atualizar .env
```bash
echo "EXPO_PUBLIC_API_URL=http://SEU_NOVO_IP/api/trpc" >> .env.local
```

### 11.3 Fazer Commit
```bash
git add .
git commit -m "Update backend URL to production DigitalOcean"
git push
```

---

## ✅ Checklist Final

- [ ] Droplet antigo deletado
- [ ] Nova chave SSH criada
- [ ] Novo droplet criado
- [ ] SSH conectando com sucesso
- [ ] Node.js instalado
- [ ] PostgreSQL instalado
- [ ] Banco de dados criado
- [ ] Backend deployado
- [ ] PM2 rodando backend
- [ ] Nginx configurado
- [ ] API respondendo em `/api/health`
- [ ] App atualizado com novo IP
- [ ] Builds EAS prontos
- [ ] Pronto para submeter nas lojas!

---

## 🆘 Troubleshooting

### SSH não conecta
```bash
# Verificar permissões da chave
chmod 600 ~/.ssh/origoerp
chmod 700 ~/.ssh
```

### Backend não inicia
```bash
# Ver logs do PM2
pm2 logs origoerp-backend
```

### Nginx não funciona
```bash
# Ver erros do Nginx
systemctl status nginx
tail -f /var/log/nginx/error.log
```

### Banco de dados não conecta
```bash
# Testar conexão
psql -U origoerp -d origoerp_prod -h localhost
```

---

## 📞 Próximos Passos

1. ✅ Completar este guia
2. ✅ Testar app com novo servidor
3. ✅ Gerar builds iOS/Android
4. ✅ Submeter para App Store e Google Play
5. ✅ Configurar SSL/TLS (Let's Encrypt)
6. ✅ Configurar domínio customizado

---

**Tempo total estimado:** 45 minutos  
**Resultado:** Servidor DigitalOcean 100% funcional! 🚀

Boa sorte! 💪
