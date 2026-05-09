# 🚀 GUIA SUPER SIMPLES: CONECTAR REGISTRO.BR COM VERCEL

**Domínio:** origoerp.com.br  
**Tempo:** 5 minutos (+ 24-48h de propagação)  
**Dificuldade:** Fácil

---

## ⚠️ PROBLEMA COMUM

Você registrou o domínio no Registro.br, mas não consegue conectar com Vercel. A solução é **mudar os nameservers** do Registro.br para apontar para Vercel.

---

## 📋 PASSO A PASSO (5 MINUTOS)

### PASSO 1: Copiar Nameservers do Vercel

1. Vá para **https://vercel.com**
2. Faça login com sua conta
3. Clique no seu projeto (ou crie um novo)
4. Vá para **Settings** (engrenagem no topo)
5. Clique em **Domains** (menu esquerdo)
6. Clique em **Add Domain**
7. Digite: **origoerp.com.br**
8. Clique em **Add**
9. Vercel vai mostrar uma mensagem com os **Nameservers**

**Copie estes 2 nameservers:**
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

---

### PASSO 2: Entrar no Painel do Registro.br

1. Vá para **https://registro.br**
2. Clique em **"Meus Domínios"** (canto superior direito)
3. Faça login com seu email e senha
4. Procure por **origoerp.com.br** na lista
5. Clique em **"Gerenciar"** (ou ícone de engrenagem)

---

### PASSO 3: Encontrar Nameservers no Registro.br

1. Dentro da página de gerenciamento do domínio
2. Procure por uma aba ou seção chamada:
   - **"Nameservers"**
   - **"Servidores de Nomes"**
   - **"DNS"**
   - **"Configuração de DNS"**

3. Clique em **"Editar"** ou **"Alterar"**

---

### PASSO 4: Substituir Nameservers

Você verá algo assim:

```
Nameserver 1: ns1.registro.br
Nameserver 2: ns2.registro.br
```

**Substitua por:**

```
Nameserver 1: ns1.vercel-dns.com
Nameserver 2: ns2.vercel-dns.com
```

1. Clique no campo do Nameserver 1
2. Apague o conteúdo
3. Digite: **ns1.vercel-dns.com**
4. Clique no campo do Nameserver 2
5. Apague o conteúdo
6. Digite: **ns2.vercel-dns.com**
7. Clique em **"Salvar"** ou **"Confirmar"**

---

### PASSO 5: Confirmar no Vercel

1. Volte para Vercel
2. A página deve mostrar: **"Nameservers configured"** ✅
3. Se não aparecer, aguarde 5 minutos e recarregue

---

### PASSO 6: Aguardar Propagação (24-48 horas)

DNS leva tempo para propagar. Você pode verificar o status em:

**https://dnschecker.org**

1. Digite: **origoerp.com.br**
2. Clique em **"Check"**
3. Procure pelos nameservers do Vercel
4. Quando aparecerem em verde, está pronto! ✅

---

## ✅ VERIFICAR SE FUNCIONOU

Depois de 24-48 horas, teste:

1. Abra seu navegador
2. Digite: **https://origoerp.com.br**
3. Você deve ver o website que fez deploy no Vercel

Se não funcionar, tente:
- Limpar cache do navegador (Ctrl+Shift+Delete)
- Esperar mais tempo (DNS pode levar até 48h)
- Verificar em https://dnschecker.org

---

## 🆘 TROUBLESHOOTING

### Problema: "Domínio não encontrado"
**Solução:** Aguarde 24-48 horas. DNS leva tempo.

### Problema: "Nameservers não aparecem como configurados"
**Solução:** 
1. Volte para Registro.br
2. Verifique se digitou corretamente:
   - ns1.vercel-dns.com (com hífen, não underscore)
   - ns2.vercel-dns.com (com hífen, não underscore)
3. Clique em Salvar novamente

### Problema: "Vercel diz que domínio não está configurado"
**Solução:**
1. Vá para Vercel → Settings → Domains
2. Remova o domínio (Delete)
3. Aguarde 5 minutos
4. Adicione novamente (Add Domain)
5. Copie os nameservers novamente
6. Atualize no Registro.br

### Problema: "Ainda não funciona após 48 horas"
**Solução:** Entre em contato com suporte:
- Vercel: https://vercel.com/support
- Registro.br: https://registro.br/suporte

---

## 📋 CHECKLIST FINAL

- [ ] Copiei os nameservers do Vercel
- [ ] Entrei no painel do Registro.br
- [ ] Encontrei a seção de Nameservers
- [ ] Substitui pelos nameservers do Vercel
- [ ] Cliquei em Salvar
- [ ] Aguardei 24-48 horas
- [ ] Testei em dnschecker.org
- [ ] Testei em https://origoerp.com.br
- [ ] Website está funcionando ✅

---

**Quando terminar, me avisa que vamos para o próximo passo! 🚀**
