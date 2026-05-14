# 🪝 Configuração de Webhook Stripe - OrigoERP

## 📋 O que é um Webhook?

Um webhook é uma forma de o Stripe notificar seu servidor sobre eventos importantes (pagamentos bem-sucedidos, falhas, etc.) em tempo real.

---

## 🔧 Passo 1: Registrar Webhook no Stripe

### 1.1 Acessar Dashboard Stripe
1. Vá para: https://dashboard.stripe.com
2. Clique em **"Webhooks"** (no menu esquerdo)
3. Clique em **"Add endpoint"**

### 1.2 Configurar Endpoint
1. **Endpoint URL**: `https://seu-servidor.com/webhook/stripe`
   - ⚠️ Substitua `seu-servidor.com` pela URL real do seu servidor
   - Exemplos:
     - `https://origoerp.com/webhook/stripe`
     - `https://api.origoerp.com/webhook/stripe`
     - `https://seu-dominio.com/api/webhook/stripe`

2. **API Version**: Deixe como padrão (versão mais recente)

3. **Clique em "Select events"**

### 1.3 Selecionar Eventos
Marque os seguintes eventos:

#### 💳 Payment Intent Events
- ✅ `payment_intent.succeeded` - Pagamento bem-sucedido
- ✅ `payment_intent.payment_failed` - Pagamento falhado
- ✅ `payment_intent.canceled` - Pagamento cancelado

#### 📅 Subscription Events
- ✅ `customer.subscription.created` - Assinatura criada
- ✅ `customer.subscription.updated` - Assinatura atualizada
- ✅ `customer.subscription.deleted` - Assinatura cancelada

#### 💰 Invoice Events
- ✅ `invoice.payment_succeeded` - Fatura paga
- ✅ `invoice.payment_failed` - Fatura não paga

### 1.4 Criar Webhook
1. Clique em **"Add endpoint"**
2. Você verá a mensagem: **"Endpoint created"**
3. Copie o **"Signing secret"** (começa com `whsec_`)

---

## 🔐 Passo 2: Configurar Secret no Servidor

### 2.1 Adicionar ao `.env.production`
```bash
STRIPE_WEBHOOK_SECRET=whsec_test_YOUR_WEBHOOK_SECRET_HERE
```

### 2.2 Adicionar ao `eas.json` (para builds)
```json
{
  "build": {
    "production": {
      "env": {
        "STRIPE_WEBHOOK_SECRET": "@stripe_webhook_secret"
      }
    }
  }
}
```

---

## 🧪 Passo 3: Testar Webhook Localmente

### 3.1 Instalar Stripe CLI
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Linux
curl https://files.stripe.com/stripe-cli/install.sh -o install.sh
bash install.sh

# Windows
choco install stripe-cli
```

### 3.2 Login no Stripe
```bash
stripe login
```
Isso vai abrir seu navegador para autenticar.

### 3.3 Escutar Webhooks Localmente
```bash
stripe listen --forward-to localhost:3000/webhook/stripe
```

Você verá:
```
> Ready! Your webhook signing secret is: whsec_test_...
```

Copie este secret e adicione ao `.env` para testes locais.

### 3.4 Disparar Eventos de Teste
Em outro terminal:
```bash
# Simular pagamento bem-sucedido
stripe trigger payment_intent.succeeded

# Simular pagamento falhado
stripe trigger payment_intent.payment_failed

# Simular criação de assinatura
stripe trigger customer.subscription.created

# Simular cancelamento de assinatura
stripe trigger customer.subscription.deleted
```

---

## 📝 Passo 4: Implementar Handler de Webhook

### 4.1 Criar Endpoint no Backend
```typescript
import Stripe from 'stripe';
import { raw } from 'express';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

app.post(
  '/webhook/stripe',
  raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      // Verificar assinatura do webhook
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        webhookSecret
      );
    } catch (error) {
      console.error('❌ Erro ao verificar webhook:', error.message);
      return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    // Processar eventos
    console.log(`📨 Evento recebido: ${event.type}`);

    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      default:
        console.log(`⚠️ Evento não tratado: ${event.type}`);
    }

    res.json({ received: true });
  }
);
```

### 4.2 Implementar Handlers

```typescript
// Pagamento bem-sucedido
async function handlePaymentSucceeded(paymentIntent: any) {
  const { id, amount, receipt_email } = paymentIntent;

  console.log(`✅ Pagamento bem-sucedido: ${id}`);
  console.log(`   Valor: R$ ${(amount / 100).toFixed(2)}`);
  console.log(`   Email: ${receipt_email}`);

  // 1. Atualizar banco de dados
  await db.payments.create({
    stripePaymentId: id,
    amount: amount / 100,
    email: receipt_email,
    status: 'succeeded',
    createdAt: new Date(),
  });

  // 2. Enviar email de confirmação
  await sendEmail({
    to: receipt_email,
    subject: '✅ Pagamento Confirmado - OrigoERP',
    template: 'payment-success',
    data: {
      amount: (amount / 100).toFixed(2),
      date: new Date().toLocaleDateString('pt-BR'),
    },
  });

  // 3. Ativar assinatura/plano
  await activateSubscription(receipt_email);

  // 4. Rastrear evento
  analytics.track('payment_succeeded', {
    paymentId: id,
    amount: amount / 100,
  });
}

// Pagamento falhado
async function handlePaymentFailed(paymentIntent: any) {
  const { id, receipt_email, last_payment_error } = paymentIntent;

  console.log(`❌ Pagamento falhado: ${id}`);
  console.log(`   Motivo: ${last_payment_error?.message}`);

  // 1. Registrar falha
  await db.payments.create({
    stripePaymentId: id,
    email: receipt_email,
    status: 'failed',
    errorMessage: last_payment_error?.message,
  });

  // 2. Enviar email de falha
  await sendEmail({
    to: receipt_email,
    subject: '❌ Falha no Pagamento - OrigoERP',
    template: 'payment-failed',
    data: {
      reason: last_payment_error?.message,
      supportEmail: 'support@origoerp.com',
    },
  });

  // 3. Rastrear evento
  analytics.track('payment_failed', {
    paymentId: id,
    reason: last_payment_error?.message,
  });
}

// Assinatura criada
async function handleSubscriptionCreated(subscription: any) {
  const { id, customer, items } = subscription;

  console.log(`📅 Assinatura criada: ${id}`);

  // 1. Salvar assinatura
  await db.subscriptions.create({
    stripeSubscriptionId: id,
    stripeCustomerId: customer,
    plan: items.data[0].plan.id,
    status: 'active',
  });

  // 2. Ativar acesso premium
  await activatePremiumAccess(customer);

  // 3. Rastrear evento
  analytics.track('subscription_created', {
    subscriptionId: id,
  });
}

// Assinatura cancelada
async function handleSubscriptionDeleted(subscription: any) {
  const { id, customer } = subscription;

  console.log(`🗑️ Assinatura cancelada: ${id}`);

  // 1. Atualizar status
  await db.subscriptions.update(
    { stripeSubscriptionId: id },
    { status: 'canceled' }
  );

  // 2. Desativar acesso premium
  await deactivatePremiumAccess(customer);

  // 3. Rastrear evento
  analytics.track('subscription_deleted', {
    subscriptionId: id,
  });
}
```

---

## ✅ Checklist de Produção

- [ ] Webhook registrado no Dashboard Stripe
- [ ] URL do webhook configurada corretamente
- [ ] Eventos selecionados (payment_intent, subscription)
- [ ] Signing secret copiado e adicionado ao `.env.production`
- [ ] Handler de webhook implementado no backend
- [ ] Todos os event types tratados
- [ ] Testes locais com Stripe CLI funcionando
- [ ] Emails de confirmação/falha configurados
- [ ] Logging de eventos implementado
- [ ] Analytics rastreando eventos
- [ ] HTTPS habilitado no servidor
- [ ] Rate limiting configurado
- [ ] Monitoramento de erros ativo

---

## 🔍 Monitorar Webhooks

### No Dashboard Stripe
1. Vá para: https://dashboard.stripe.com/webhooks
2. Clique no endpoint
3. Veja:
   - ✅ Eventos entregues com sucesso
   - ❌ Eventos falhados
   - ⏱️ Tempo de resposta
   - 📝 Detalhes de cada evento

### Logs de Erro
```bash
# Ver logs do servidor
tail -f /var/log/origoerp/server.log | grep webhook

# Filtrar por tipo de evento
tail -f /var/log/origoerp/server.log | grep "payment_intent"
```

---

## 🆘 Troubleshooting

### Webhook não está sendo recebido
1. Verifique se a URL é acessível publicamente
2. Verifique se o firewall permite conexões HTTPS
3. Verifique se o endpoint retorna status 200
4. Verifique os logs no Dashboard Stripe

### Erro: "Invalid signature"
1. Verifique se o `STRIPE_WEBHOOK_SECRET` está correto
2. Verifique se você está usando `raw()` middleware no Express
3. Verifique se não está fazendo parse do body antes do webhook

### Erro: "Event not found"
1. Verifique se o ID do evento está correto
2. Verifique se você tem permissão para acessar o evento
3. Verifique se o evento ainda existe (eventos antigos são deletados)

---

## 📞 Suporte

- **Documentação Stripe**: https://stripe.com/docs/webhooks
- **Webhook Events**: https://stripe.com/docs/api/events
- **Testing**: https://stripe.com/docs/testing
- **Support**: support@stripe.com

---

**Seu webhook está pronto para produção! 🎉**
