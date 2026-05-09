# 🔐 Guia: Configurar Webhook Stripe em Produção

Este guia explica como configurar o webhook Stripe para processar pagamentos automaticamente quando o OrigoERP estiver em produção.

---

## 📌 O que é um Webhook?

Um webhook é um callback automático que o Stripe envia para seu servidor quando um evento ocorre (ex: pagamento confirmado, assinatura cancelada). Sem webhook, você precisaria verificar manualmente o status de cada pagamento.

Com webhook configurado, o fluxo é:
1. Usuário clica em "Assinar Plano"
2. Stripe processa o pagamento
3. Stripe envia webhook para seu servidor
4. Seu servidor atualiza o status da assinatura no banco de dados
5. Usuário recebe acesso ao plano automaticamente

---

## 🔑 Passo 1: Obter Chaves Stripe

Acesse [dashboard.stripe.com](https://dashboard.stripe.com):

1. Clique em "Developers" no menu esquerdo
2. Clique em "API keys"
3. Você verá duas chaves:
   - **Publishable key**: Usada no frontend (segura compartilhar)
   - **Secret key**: Usada no backend (NUNCA compartilhe)

Copie ambas as chaves. Você usará a **Secret key** para configurar o webhook.

---

## 🌐 Passo 2: Obter URL de Webhook

Seu webhook precisa de uma URL pública onde o Stripe possa enviar eventos. Se você está usando Vercel ou similar, sua URL será algo como:

```
https://origoerp.com.br/api/webhook/stripe
```

Se ainda não tem um domínio, você pode usar um serviço temporário como [ngrok.com](https://ngrok.com) para testes:

```bash
ngrok http 3000
```

Isso gerará uma URL como `https://abc123.ngrok.io` que você pode usar temporariamente.

---

## ⚙️ Passo 3: Criar Endpoint de Webhook no Servidor

Abra `server/_core/index.ts` e adicione o endpoint de webhook:

```typescript
import Stripe from "stripe";
import { Router } from "express";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

const router = Router();

// Webhook do Stripe
router.post("/webhook/stripe", express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;

  let event;

  try {
    // Verificar assinatura do webhook
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error(`Webhook Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    return res.sendStatus(400);
  }

  // Processar eventos
  switch (event.type) {
    case 'customer.subscription.updated':
      const subscriptionUpdated = event.data.object as Stripe.Subscription;
      console.log(`Subscription updated: ${subscriptionUpdated.id}`);
      // Atualizar status no banco de dados
      break;

    case 'customer.subscription.deleted':
      const subscriptionDeleted = event.data.object as Stripe.Subscription;
      console.log(`Subscription deleted: ${subscriptionDeleted.id}`);
      // Atualizar status para cancelado no banco de dados
      break;

    case 'invoice.payment_succeeded':
      const invoiceSucceeded = event.data.object as Stripe.Invoice;
      console.log(`Invoice paid: ${invoiceSucceeded.id}`);
      // Renovar assinatura ou adicionar créditos
      break;

    case 'invoice.payment_failed':
      const invoiceFailed = event.data.object as Stripe.Invoice;
      console.log(`Invoice failed: ${invoiceFailed.id}`);
      // Notificar usuário para atualizar método de pagamento
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({received: true});
});

export default router;
```

---

## 🔗 Passo 4: Registrar Webhook no Stripe

Acesse [dashboard.stripe.com](https://dashboard.stripe.com):

1. Clique em "Developers" > "Webhooks"
2. Clique em "Add endpoint"
3. Preencha:
   - **Endpoint URL**: `https://origoerp.com.br/api/webhook/stripe`
   - **Events to send**: Selecione os eventos que quer receber:
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
     - `charge.refunded`

4. Clique em "Add endpoint"

Você receberá um **Signing secret** (webhook secret). Copie este valor.

---

## 🔐 Passo 5: Configurar Variáveis de Ambiente

Adicione as variáveis de ambiente no seu servidor:

```bash
# .env.production
STRIPE_SECRET_KEY=sk_live_... (sua chave secreta de produção)
STRIPE_WEBHOOK_SECRET=whsec_... (seu webhook secret)
STRIPE_PUBLISHABLE_KEY=pk_live_... (sua chave pública de produção)
```

Se estiver usando Vercel, adicione estas variáveis no painel:
1. Acesse seu projeto no Vercel
2. Clique em "Settings" > "Environment Variables"
3. Adicione cada variável

---

## 🧪 Passo 6: Testar Webhook Localmente

Para testar antes de colocar em produção, use a CLI do Stripe:

```bash
# Instalar CLI do Stripe
brew install stripe/stripe-cli/stripe

# Fazer login
stripe login

# Escutar webhooks locais
stripe listen --forward-to localhost:3000/api/webhook/stripe

# Em outro terminal, simular um evento
stripe trigger customer.subscription.updated
```

Você verá o evento sendo processado no seu servidor.

---

## 📊 Passo 7: Monitorar Webhooks em Produção

No dashboard do Stripe:

1. Clique em "Developers" > "Webhooks"
2. Clique no endpoint que você criou
3. Você verá:
   - **Recent events**: Lista de eventos enviados
   - **Status**: Se o webhook foi bem-sucedido (200) ou falhou
   - **Response**: Resposta do seu servidor

Se um webhook falhar, o Stripe tentará reenviar automaticamente por 3 dias.

---

## ⚠️ Boas Práticas de Segurança

**Sempre verificar a assinatura do webhook**: Nunca confie em webhooks sem verificar a assinatura. O código acima já faz isso com `stripe.webhooks.constructEvent()`.

**Usar HTTPS**: Seu endpoint deve estar em HTTPS (nunca HTTP). O Stripe não enviará webhooks para URLs HTTP.

**Não expor chaves**: Nunca coloque sua **Secret key** no frontend. Use apenas no backend.

**Testar em staging**: Sempre teste webhooks em um ambiente de staging antes de produção.

---

## 🔄 Fluxo Completo de Pagamento com Webhook

1. **Usuário clica em "Assinar Plano"**
   - Frontend chama `stripe.createCheckout()`

2. **Stripe cria sessão de checkout**
   - Retorna URL de checkout

3. **Usuário paga na página do Stripe**
   - Insere dados do cartão

4. **Stripe processa pagamento**
   - Se bem-sucedido, cria assinatura

5. **Stripe envia webhook**
   - Evento: `customer.subscription.updated`
   - Seu servidor recebe e processa

6. **Seu servidor atualiza banco de dados**
   - Marca usuário como "Premium"
   - Libera funcionalidades premium

7. **Usuário recebe acesso**
   - App detecta que usuário é Premium
   - Mostra funcionalidades liberadas

---

## 📞 Troubleshooting

**Problema**: Webhook não está sendo recebido
**Solução**: Verifique se a URL está correta e acessível. Use `curl` para testar:
```bash
curl -X POST https://origoerp.com.br/api/webhook/stripe \
  -H "Content-Type: application/json" \
  -d '{"type": "customer.subscription.updated"}'
```

**Problema**: "Invalid signature" error
**Solução**: Certifique-se de que o `STRIPE_WEBHOOK_SECRET` está correto e não expirou.

**Problema**: Webhook recebido mas não processado
**Solução**: Verifique os logs do servidor para erros. Adicione `console.log()` para debug.

---

## 🎯 Próximos Passos

Após configurar o webhook:

1. **Testar fluxo completo**: Faça um pagamento de teste para garantir que tudo funciona
2. **Monitorar eventos**: Acompanhe os webhooks no dashboard do Stripe
3. **Configurar notificações**: Envie emails aos usuários quando assinatura for confirmada
4. **Implementar retry logic**: Se webhook falhar, tente novamente

---

**Versão**: 1.0.0  
**Última atualização**: 09/05/2026  
**Desenvolvido por**: Manus AI
