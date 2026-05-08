# 🚀 Guia Completo: DigitalOcean Spaces para Origo

## O que é DigitalOcean Spaces?

DigitalOcean Spaces é um serviço de armazenamento de arquivos (como Google Drive ou Dropbox para desenvolvedores). Você pode:
- ✅ Fazer upload de imagens, PDFs, documentos
- ✅ Fazer backup automático de dados
- ✅ Servir arquivos estáticos (CSS, JS, imagens)
- ✅ Integrar com seu app automaticamente

**Custo:** $5/mês para 250GB de armazenamento

---

## 📋 Passo a Passo: Criar um Space

### Passo 1: Acessar DigitalOcean

1. Acesse https://cloud.digitalocean.com
2. Faça login com sua conta
3. No menu lateral, clique em **"Spaces"** (ou procure por "Spaces Object Storage")

### Passo 2: Criar um Novo Space

1. Clique no botão **"Create Space"** (ou "Criar Space")
2. Preencha os dados:
   - **Space Name**: `origo-backup` (ou qualquer nome único)
   - **Region**: Escolha a mais próxima de você
     - São Paulo: `sfo3` (mais próximo)
     - Ou: `nyc3` (Nova York)
   - **Restrict File Listing**: Deixe DESATIVADO (para facilitar)

3. Clique em **"Create Space"**

**Pronto!** Seu Space foi criado! 🎉

---

## 🔑 Passo 3: Gerar Chaves de Acesso

Agora você precisa de chaves para o app acessar o Space.

### Opção A: Gerar Token de API (Recomendado)

1. No menu lateral, clique em **"API"** → **"Tokens/Keys"**
2. Clique em **"Generate New Token"**
3. Preencha:
   - **Token Name**: `origo-app-token`
   - **Expiration**: Deixe em branco (sem expiração)
   - **Scopes**: Selecione `read` e `write`
4. Clique em **"Generate Token"**
5. **COPIE E GUARDE** o token em um lugar seguro!

### Opção B: Gerar Chaves de Acesso (Access Key / Secret Key)

1. No menu lateral, clique em **"API"** → **"Spaces Keys"** (ou "Object Storage Keys")
2. Clique em **"Generate New Key"**
3. Preencha:
   - **Key Name**: `origo-app-key`
4. Clique em **"Generate Key"**
5. **COPIE E GUARDE**:
   - Access Key (como usuário)
   - Secret Key (como senha)

---

## 📝 Passo 4: Configurar no App Origo

Agora vamos adicionar as credenciais do DigitalOcean no app.

### Informações que você precisa:

- **Space Name**: `origo-backup` (ou o nome que você criou)
- **Region**: `sfo3` ou `nyc3` (a que você escolheu)
- **Access Key**: (gerado no passo anterior)
- **Secret Key**: (gerado no passo anterior)

### Adicionar ao `.env.local`:

Abra o arquivo `/home/ubuntu/reluiz-business-app/.env.local` e adicione:

```env
# DigitalOcean Spaces
DO_SPACES_NAME=origo-backup
DO_SPACES_REGION=sfo3
DO_SPACES_ACCESS_KEY=seu_access_key_aqui
DO_SPACES_SECRET_KEY=seu_secret_key_aqui
```

**Substitua** `seu_access_key_aqui` e `seu_secret_key_aqui` pelos valores reais!

---

## 🔗 Passo 5: Testar Conexão

Execute este comando para testar se está funcionando:

```bash
npm test -- digitalocean
```

**Resultado esperado:**
```
✓ DigitalOcean Spaces connection test passed
✓ Upload test file successfully
✓ Download test file successfully
```

---

## 📤 Passo 6: Usar no App

Agora você pode fazer upload de arquivos no seu app:

```typescript
import { uploadToSpaces } from '@/lib/digitalocean-spaces';

// Fazer upload de um arquivo
const url = await uploadToSpaces(file, 'uploads/');
console.log('Arquivo disponível em:', url);
```

---

## 🎯 Casos de Uso

### 1. Backup Automático de Dados
```typescript
// Fazer backup dos dados do app
const backup = await exportDataToSpaces();
```

### 2. Upload de Imagens
```typescript
// Usuário faz upload de foto de perfil
const photoUrl = await uploadToSpaces(photo, 'profiles/');
```

### 3. Sincronizar com Supabase
```typescript
// Salvar URL da imagem no Supabase
await supabase
  .from('users')
  .update({ photo_url: photoUrl })
  .eq('id', userId);
```

---

## 🔒 Segurança

⚠️ **IMPORTANTE:**
- ❌ Nunca compartilhe suas chaves publicamente
- ❌ Não faça commit das chaves no Git
- ✅ Use `.env.local` (já está no `.gitignore`)
- ✅ Regenere as chaves se achar que foram expostas

---

## 🆘 Troubleshooting

### "Access Denied" ao fazer upload
- Verifique se as chaves estão corretas
- Confirme que o Space existe
- Regenere as chaves

### "Space not found"
- Verifique o nome do Space
- Confirme a região
- Tente criar um novo Space

### "Invalid credentials"
- Copie as chaves novamente (pode ter espaço em branco)
- Regenere as chaves no DigitalOcean
- Reinicie o app: `pnpm dev`

---

## 📊 Monitorar Uso

1. Acesse https://cloud.digitalocean.com
2. Clique em **"Spaces"**
3. Veja o uso de armazenamento
4. Clique no seu Space para ver os arquivos

---

## 💰 Custo

- **$5/mês**: 250GB de armazenamento
- **Transferência de dados**: Incluída (até certo limite)
- **Requisições**: Incluídas

---

## 🚀 Próximos Passos

1. ✅ Criar Space
2. ✅ Gerar chaves
3. ✅ Adicionar ao `.env.local`
4. ✅ Testar conexão
5. 📍 **Você está aqui!**
6. Implementar upload de imagens no app
7. Configurar backup automático
8. Sincronizar com Supabase

---

## 📞 Suporte

Se tiver dúvidas:
1. Verifique o console do app (F12)
2. Confirme as credenciais
3. Tente regenerar as chaves
4. Reinicie o servidor: `pnpm dev`

**Sucesso!** 🎉
