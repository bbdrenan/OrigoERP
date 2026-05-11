🌐 Guia: Configurar Domínio no Registro.br e Apontar para Vercel

## Pré-requisitos

- ✅ Domínio registrado: `www.origoerp.com.br`

- ✅ Conta Vercel criada

- ✅ Projeto OrigoERP deployado no Vercel

- ✅ Chaves Stripe configuradas

---

## Passo 1: Acessar Registro.br

### 1.1 Fazer Login

1. Acesse [https://www.registro.br](https://www.registro.br)

1. Clique em **"Fazer Login"** (canto superior direito )

1. Insira suas credenciais (CPF/CNPJ + senha)

1. Clique em **"Entrar"**

### 1.2 Acessar Gerenciamento de Domínios

1. No menu superior, clique em **"Meus Domínios"**

1. Procure por `origoerp.com.br` na lista

1. Clique no domínio para abrir as configurações

---

## Passo 2: Encontrar os Nameservers do Vercel

### 2.1 Acessar Vercel

1. Acesse [https://vercel.com](https://vercel.com)

1. Faça login com sua conta

1. Clique no seu projeto **OrigoERP**

1. Vá para **Settings** (engrenagem no canto superior direito )

### 2.2 Encontrar Nameservers

1. No menu esquerdo, clique em **"Domains"**

1. Você verá uma lista de domínios

1. Procure por `origoerp.com.br`

1. Se não estiver lá, clique em **"Add Domain"**

1. Digite `origoerp.com.br`

1. Clique em **"Add"**

### 2.3 Copiar Nameservers do Vercel

Você verá uma tela com:

```
Nameserver 1: ns1.vercel-dns.com
Nameserver 2: ns2.vercel-dns.com
Nameserver 3: ns3.vercel-dns.com
Nameserver 4: ns4.vercel-dns.com
```

**Copie esses 4 nameservers** - você precisará deles no próximo passo.

---

## Passo 3: Configurar Nameservers no Registro.br

### 3.1 Acessar Configuração de DNS

1. Volte para [https://www.registro.br](https://www.registro.br)

1. Clique em **"Meus Domínios"**

1. Clique em `origoerp.com.br`

1. Procure por **"Servidores de Nomes (DNS )"** ou **"Nameservers"**

1. Clique em **"Editar"** ou **"Alterar"**

### 3.2 Inserir Nameservers do Vercel

Você verá um formulário com campos para nameservers:

```
Servidor de Nomes 1: ________________
Servidor de Nomes 2: ________________
Servidor de Nomes 3: ________________
Servidor de Nomes 4: ________________
```

**Preencha com os nameservers do Vercel:**

```
Servidor de Nomes 1: ns1.vercel-dns.com
Servidor de Nomes 2: ns2.vercel-dns.com
Servidor de Nomes 3: ns3.vercel-dns.com
Servidor de Nomes 4: ns4.vercel-dns.com
```

### 3.3 Salvar Alterações

1. Clique em **"Salvar"** ou **"Confirmar"**

1. Você receberá uma confirmação

1. **Aguarde 24-48 horas** para a propagação do DNS

---

## Passo 4: Configurar Domínio no Vercel

### 4.1 Adicionar Domínio

1. Volte para Vercel: [https://vercel.com](https://vercel.com)

1. Vá para seu projeto **OrigoERP**

1. Clique em **Settings** → **Domains**

1. Clique em **"Add Domain"**

1. Digite `www.origoerp.com.br`

1. Clique em **"Add"**

### 4.2 Verificar Status

Você verá uma tela com status:

```
✅ Valid Configuration
```

Se vir isso, significa que o domínio está configurado corretamente!

---

## Passo 5: Configurar SSL/HTTPS

### 5.1 Ativar SSL Automático

1. No Vercel, vá para **Settings** → **Domains**

1. Procure por `www.origoerp.com.br`

1. Você verá **"SSL/TLS Certificate"**

1. Clique em **"Provision SSL Certificate"** (se não estiver ativado )

1. Aguarde alguns minutos

### 5.2 Confirmar SSL

Após alguns minutos, você verá:

```
✅ Valid SSL Certificate
```

---

## Passo 6: Testar Domínio

### 6.1 Acessar via Navegador

1. Abra seu navegador

1. Digite `https://www.origoerp.com.br`

1. Você deve ver seu app OrigoERP carregando

1. Verifique se o cadeado 🔒 aparece (SSL ativo )

### 6.2 Testar em Diferentes Dispositivos

- [ ] Desktop (Chrome, Firefox, Safari)

- [ ] Mobile (iPhone, Android)

- [ ] Testar velocidade ([https://www.speedtest.net](https://www.speedtest.net) )

---

## Passo 7: Configurar Webhooks Stripe

### 7.1 Acessar Stripe Dashboard

1. Acesse [https://dashboard.stripe.com](https://dashboard.stripe.com)

1. Faça login com sua conta Stripe

1. Vá para **Developers** (menu esquerdo )

1. Clique em **"Webhooks"**

### 7.2 Adicionar Webhook

1. Clique em **"Add Endpoint"**

1. No campo **"Endpoint URL"**, digite:

   ```
   https://www.origoerp.com.br/api/webhook/stripe
   ```

1. Em **"Events to send"**, selecione:
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`

### 7.3 Salvar Webhook

1. Clique em **"Add Endpoint"**

1. Você receberá uma **Signing Secret**

1. Copie esse secret e salve em um lugar seguro

### 7.4 Adicionar Secret ao Vercel

1. Volte para Vercel

1. Vá para seu projeto **OrigoERP**

1. Clique em **Settings** → **Environment Variables**

1. Clique em **"Add New"**

1. Preencha:
  - **Name**: `STRIPE_WEBHOOK_SECRET`
  - **Value**: (cole o secret do Stripe )

1. Clique em **"Save"**

---

## Passo 8: Testar Webhooks

### 8.1 Testar no Stripe

1. No Stripe Dashboard, vá para **Developers** → **Webhooks**

1. Clique no webhook que você criou

1. Clique em **"Send test event"**

1. Selecione um evento (ex: `payment_intent.succeeded`)

1. Clique em **"Send event"**

### 8.2 Verificar Resposta

Você deve ver:

```
✅ Sent
```

Se vir erro, verifique:

- URL do webhook está correta

- Signing secret está configurado no Vercel

- Seu servidor está respondendo

---

## Passo 9: Configurar Email de Suporte

### 9.1 Adicionar Email no Registro.br

1. Volte para [https://www.registro.br](https://www.registro.br)

1. Clique em **"Meus Domínios"**

1. Clique em `origoerp.com.br`

1. Procure por **"Contato Administrativo"**

1. Atualize o email para: `admin@origoerp.com.br`

1. Clique em **"Salvar"**

---

## Troubleshooting

### Domínio não carrega

**Problema**: Ao acessar `www.origoerp.com.br`, vejo erro 404 ou página em branco

**Solução**:

1. Aguarde 24-48 horas para propagação do DNS

1. Limpe o cache do navegador (Ctrl+Shift+Delete )

1. Tente em outro navegador

1. Verifique se o nameserver está correto no Registro.br

### SSL não funciona

**Problema**: Vejo aviso de certificado inválido

**Solução**:

1. Aguarde alguns minutos para Vercel provisionar o certificado

1. Verifique se o domínio está correto no Vercel

1. Tente acessar via HTTPS ([https://www.origoerp.com.br](https://www.origoerp.com.br) )

### Webhooks não funcionam

**Problema**: Stripe mostra erro ao enviar webhook

**Solução**:

1. Verifique se a URL do webhook está correta

1. Verifique se o signing secret está configurado no Vercel

1. Verifique logs no Vercel (Deployments → Logs)

1. Teste com `curl`:

   ```bash
   curl https://www.origoerp.com.br/api/webhook/stripe
   ```

---

## Próximos Passos

Após configurar o domínio:

1. ✅ Gerar builds finais (iOS/Android )

1. ✅ Submeter nas lojas (App Store + Google Play)

1. ✅ Configurar analytics (Mixpanel/Segment)

1. ✅ Monitorar performance (Sentry/LogRocket)

1. ✅ Lançar marketing

---

## Checklist Final

- [ ] Domínio registrado no Registro.br

- [ ] Nameservers apontam para Vercel

- [ ] Domínio carrega no navegador

- [ ] SSL/HTTPS ativo (cadeado 🔒)

- [ ] Webhooks Stripe configurados

- [ ] Teste de webhook bem-sucedido

- [ ] Email de suporte atualizado

- [ ] Builds finais gerados

- [ ] Pronto para lançamento! 🚀

---

**Versão**: 1.0.0**Última atualização**: 11/05/2026**Desenvolvido por**: Manus AI

## Suporte

Se tiver dúvidas:

1. Consulte a documentação do Registro.br

1. Consulte a documentação do Vercel

1. Consulte a documentação do Stripe

1. Envie email para: [support@origoerp.com.br](mailto:support@origoerp.com.br)