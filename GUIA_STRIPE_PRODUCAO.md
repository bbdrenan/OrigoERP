# 🔐 Guia de Integração Stripe em Produção - OrigoERP

## 📋 Pré-requisitos

### 1. Conta Stripe
- Criar conta em [stripe.com](https://stripe.com)
- Verificar email
- Completar informações da empresa
- Ativar modo live (produção)

### 2. Chaves Stripe
- **Publishable Key**: Pública, pode ser exposta no frontend
- **Secret Key**: Privada, NUNCA expor no frontend
- **Webhook Secret**: Para verificar webhooks autênticos

---

## 🔑 Configurar Variáveis de Ambiente

### 1. Arquivo `.env.production`
```bash
# Stripe Keys (Production)
STRIPE_PUBLISHABLE_KEY=pk_live_YOUR_PUBLISHABLE_KEY
STRIPE_SECRET_KEY=sk_live_YOUR_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET

# App Config
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_YOUR_PUBLISHABLE_KEY
```

### 2. Adicionar ao `app.config.ts`
```typescript
const env = {
  stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY,
};
```

### 3. Adicionar ao `eas.json`
```json
{
  "build": {
    "production": {
      "env": {
        "STRIPE_SECRET_KEY": "@stripe_secret_key",
        "STRIPE_WEBHOOK_SECRET": "@stripe_webhook_secret"
      }
    }
  }
}
```

---

## 💳 Implementar Checkout com Stripe

### 1. Frontend - React Native
```typescript
import { loadStripe } from '@stripe/stripe-react-native';

export async function initializeStripe() {
  const { error } = await loadStripe({
    publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    merchantIdentifier: 'merchant.com.origoerp',
  });

  if (error) {
    console.error('Erro ao inicializar Stripe:', error);
  }
}

export async function processPayment(amount: number, email: string) {
  try {
    // 1. Criar Payment Intent no servidor
    const response = await fetch('https://seu-servidor.com/api/payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, email }),
    });

    const { clientSecret } = await response.json();

    // 2. Confirmar pagamento
    const { error, paymentIntent } = await confirmPayment(clientSecret, {
      type: 'Card',
      billingDetails: { email },
    });

    if (error) {
      console.error('Erro no pagamento:', error);
      return { success: false, error };
    }

    return { success: true, paymentIntent };
  } catch (error) {
    console.error('Erro ao processar pagamento:', error);
    return { success: false, error };
  }
}
```

### 2. Backend - Node.js/Express
```typescript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Criar Payment Intent
app.post('/api/payment-intent', async (req, res) => {
  try {
    const { amount, email } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Converter para centavos
      currency: 'brl',
      receipt_email: email,
      metadata: {
        app: 'OrigoERP',
        timestamp: new Date().toISOString(),
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Erro ao criar Payment Intent:', error);
    res.status(500).json({ error: error.message });
  }
});
```

---

## 🪝 Configurar Webhooks

### 1. Criar Endpoint de Webhook
```typescript
import { raw } from 'express';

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
      console.error('Erro ao verificar webhook:', error);
      return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    // Processar eventos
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
        console.log(`Evento não tratado: ${event.type}`);
    }

    res.json({ received: true });
  }
);
```

### 2. Handlers de Eventos
```typescript
async function handlePaymentSucceeded(paymentIntent: any) {
  const { id, amount, receipt_email, metadata } = paymentIntent;

  // Atualizar banco de dados
  await db.payments.create({
    stripePaymentId: id,
    amount: amount / 100,
    email: receipt_email,
    status: 'succeeded',
    metadata,
  });

  // Enviar email de confirmação
  await sendEmail({
    to: receipt_email,
    subject: 'Pagamento Confirmado - OrigoERP',
    template: 'payment-success',
    data: { amount: amount / 100 },
  });

  // Ativar assinatura/plano
  await activateSubscription(receipt_email);
}

async function handlePaymentFailed(paymentIntent: any) {
  const { id, receipt_email } = paymentIntent;

  // Registrar falha
  await db.payments.create({
    stripePaymentId: id,
    email: receipt_email,
    status: 'failed',
  });

  // Enviar email de falha
  await sendEmail({
    to: receipt_email,
    subject: 'Falha no Pagamento - OrigoERP',
    template: 'payment-failed',
  });
}
```

### 3. Registrar Webhook no Stripe
1. Acesse [Dashboard Stripe](https://dashboard.stripe.com)
2. Vá para "Webhooks"
3. Clique em "Add endpoint"
4. URL: `https://seu-servidor.com/webhook/stripe`
5. Selecione eventos:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.deleted`
6. Copie o "Signing secret"
7. Adicione ao `.env.production`

---

## 🧪 Testar Webhooks Localmente

### 1. Usar Stripe CLI
```bash
# Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Escutar webhooks
stripe listen --forward-to localhost:3000/webhook/stripe

# Copiar signing secret
# Adicionar ao .env
```

### 2. Disparar Eventos de Teste
```bash
# Simular pagamento bem-sucedido
stripe trigger payment_intent.succeeded

# Simular pagamento falhado
stripe trigger payment_intent.payment_failed

# Simular criação de assinatura
stripe trigger customer.subscription.created
```

---

## 📊 Monitorar Pagamentos

### 1. Dashboard Stripe
- Acesse [Dashboard Stripe](https://dashboard.stripe.com)
- Vá para "Payments"
- Visualize todos os pagamentos
- Verifique status e detalhes

### 2. Logs de Webhook
- Vá para "Webhooks"
- Clique no endpoint
- Veja logs de eventos
- Verifique respostas

### 3. Relatórios
- Vá para "Reports"
- Analise receita, transações, etc.
- Exporte dados para análise

---

## 🔒 Segurança

### 1. Nunca Expor Secret Key
```typescript
// ❌ ERRADO - Nunca fazer isso
const secretKey = 'sk_live_...'; // Nunca commitar

// ✅ CORRETO - Usar variáveis de ambiente
const secretKey = process.env.STRIPE_SECRET_KEY;
```

### 2. Validar Webhooks
```typescript
// Sempre verificar assinatura
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

### 3. Usar HTTPS
```typescript
// Sempre usar HTTPS em produção
if (process.env.NODE_ENV === 'production') {
  if (!req.secure) {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
}
```

### 4. Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requisições por IP
});

app.post('/api/payment-intent', limiter, async (req, res) => {
  // ...
});
```

---

## 💰 Planos de Assinatura

### 1. Criar Planos no Stripe
```typescript
// Plano Básico
const basicPlan = await stripe.products.create({
  name: 'OrigoERP Básico',
  type: 'service',
});

await stripe.prices.create({
  product: basicPlan.id,
  unit_amount: 9900, // R$ 99,00
  currency: 'brl',
  recurring: { interval: 'month' },
});

// Plano Premium
const premiumPlan = await stripe.products.create({
  name: 'OrigoERP Premium',
  type: 'service',
});

await stripe.prices.create({
  product: premiumPlan.id,
  unit_amount: 29900, // R$ 299,00
  currency: 'brl',
  recurring: { interval: 'month' },
});
```

### 2. Criar Assinatura
```typescript
app.post('/api/subscribe', async (req, res) => {
  try {
    const { email, priceId } = req.body;

    // Criar ou obter customer
    let customer = await stripe.customers.list({
      email,
      limit: 1,
    });

    if (customer.data.length === 0) {
      customer = await stripe.customers.create({ email });
    } else {
      customer = customer.data[0];
    }

    // Criar assinatura
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## ✅ Checklist de Produção

- [ ] Chaves Stripe configuradas em `.env.production`
- [ ] Webhook registrado no Stripe
- [ ] Webhook secret configurado
- [ ] Testes de pagamento realizados
- [ ] Testes de webhook realizados
- [ ] HTTPS habilitado
- [ ] Rate limiting configurado
- [ ] Logs de erro configurados
- [ ] Monitoramento de pagamentos ativo
- [ ] Documentação de suporte pronta

---

## 📞 Suporte

- **Documentação Stripe**: https://stripe.com/docs
- **API Reference**: https://stripe.com/docs/api
- **Webhook Events**: https://stripe.com/docs/api/events
- **Support**: support@stripe.com

---

**Seu app está pronto para processar pagamentos com segurança! 🎉**
