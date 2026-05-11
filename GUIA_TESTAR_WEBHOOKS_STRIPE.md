# 🔌 Guia: Testar Webhooks Stripe em Produção

## O que são Webhooks?

Webhooks são **notificações automáticas** que o Stripe envia para seu servidor quando algo acontece (ex: pagamento recebido, assinatura cancelada).

---

## Pré-requisitos

- ✅ Conta Stripe criada
- ✅ Domínio `www.origoerp.com.br` configurado
- ✅ Webhook adicionado no Stripe Dashboard
- ✅ Signing Secret configurado no Vercel

---

## Passo 1: Acessar Stripe Dashboard

### 1.1 Fazer Login

1. Acesse https://dashboard.stripe.com
2. Faça login com sua conta Stripe
3. Você verá o dashboard principal

---

## Passo 2: Acessar Webhooks

### 2.1 Navegar para Webhooks

1. No menu esquerdo, clique em **"Developers"**
2. Clique em **"Webhooks"**
3. Você verá uma lista de webhooks

### 2.2 Encontrar Seu Webhook

Procure por um webhook com URL:
```
https://www.origoerp.com.br/api/webhook/stripe
```

Se não encontrar, você precisa criar um novo webhook (veja guia anterior).

---

## Passo 3: Enviar Evento de Teste

### 3.1 Abrir Webhook

1. Clique no webhook que você criou
2. Você verá detalhes do webhook
3. Procure por **"Testing your endpoint"** ou **"Send test event"**

### 3.2 Enviar Evento

1. Clique em **"Send test event"**
2. Você verá uma lista de eventos disponíveis:

```
✓ payment_intent.succeeded
✓ payment_intent.payment_failed
✓ customer.subscription.updated
✓ customer.subscription.deleted
✓ charge.refunded
✓ invoice.payment_succeeded
```

### 3.3 Selecionar Evento

1. Selecione **"payment_intent.succeeded"** (pagamento bem-sucedido)
2. Clique em **"Send event"**

---

## Passo 4: Verificar Resposta

### 4.1 Ver Status

Após enviar o evento, você verá:

```
✅ Sent
```

Isso significa que o Stripe enviou o evento para seu servidor.

### 4.2 Ver Detalhes

Clique em **"View details"** para ver:

```
Event ID: evt_1234567890
Status: ✅ Delivered
Timestamp: 2026-05-11 15:30:45
Response: 200 OK
```

---

## Passo 5: Verificar Logs no Vercel

### 5.1 Acessar Vercel

1. Acesse https://vercel.com
2. Clique no seu projeto **OrigoERP**
3. Clique em **"Deployments"**

### 5.2 Ver Logs

1. Clique na última deployment (a mais recente)
2. Clique em **"Logs"**
3. Procure por logs do webhook:

```
[WEBHOOK] Received payment_intent.succeeded
[WEBHOOK] Processing payment...
[WEBHOOK] Payment processed successfully
```

---

## Passo 6: Testar Todos os Eventos

Repita os passos 3-5 para cada evento:

| Evento | Descrição | Teste |
|--------|-----------|-------|
| `payment_intent.succeeded` | Pagamento bem-sucedido | ✅ |
| `payment_intent.payment_failed` | Pagamento falhou | ✅ |
| `customer.subscription.updated` | Assinatura atualizada | ✅ |
| `customer.subscription.deleted` | Assinatura cancelada | ✅ |

---

## Passo 7: Testar com Dados Reais (Opcional)

### 7.1 Usar Cartão de Teste

O Stripe fornece cartões de teste para simular pagamentos:

```
Cartão: 4242 4242 4242 4242
Expiração: 12/25
CVC: 123
```

### 7.2 Fazer Pagamento de Teste

1. Acesse seu app: https://www.origoerp.com.br
2. Vá para **Planos** ou **Assinatura**
3. Clique em **"Assinar"**
4. Use o cartão de teste acima
5. Conclua o pagamento

### 7.3 Verificar Webhook

1. Volte para Stripe Dashboard
2. Vá para **Webhooks**
3. Você verá eventos reais sendo enviados
4. Verifique se o status é ✅ Delivered

---

## Troubleshooting

### Webhook mostra erro ❌

**Problema**: Status mostra `Failed` ou `Error`

**Solução**:
1. Verifique se a URL está correta: `https://www.origoerp.com.br/api/webhook/stripe`
2. Verifique se o domínio está carregando: https://www.origoerp.com.br
3. Verifique os logs no Vercel
4. Verifique se o Signing Secret está configurado

### Webhook não aparece nos logs

**Problema**: Evento foi enviado mas não aparece nos logs

**Solução**:
1. Aguarde alguns segundos
2. Atualize a página de logs
3. Verifique se está vendo os logs corretos (Deployments → Logs)
4. Verifique se há erros de rede

### Erro 404 no webhook

**Problema**: Stripe retorna erro 404

**Solução**:
1. Verifique se a rota `/api/webhook/stripe` existe no seu servidor
2. Verifique se o método HTTP é POST
3. Verifique se há middleware que pode estar bloqueando

---

## Checklist de Testes

- [ ] Webhook criado no Stripe Dashboard
- [ ] URL do webhook está correta
- [ ] Signing Secret configurado no Vercel
- [ ] Evento `payment_intent.succeeded` enviado com sucesso
- [ ] Evento `payment_intent.payment_failed` enviado com sucesso
- [ ] Evento `customer.subscription.updated` enviado com sucesso
- [ ] Evento `customer.subscription.deleted` enviado com sucesso
- [ ] Logs aparecem no Vercel
- [ ] Status mostra ✅ Delivered
- [ ] Pronto para produção! 🚀

---

## Próximos Passos

Após testar os webhooks:

1. ✅ Gerar builds finais (iOS/Android)
2. ✅ Submeter nas lojas (App Store + Google Play)
3. ✅ Configurar analytics
4. ✅ Lançar marketing
5. ✅ Monitorar webhooks em produção

---

## Monitoramento em Produção

### Acessar Histórico de Webhooks

1. Stripe Dashboard → **Developers** → **Webhooks**
2. Clique no seu webhook
3. Você verá histórico de todos os eventos enviados
4. Clique em um evento para ver detalhes

### Alertas

Configure alertas para ser notificado quando:
- ❌ Webhook falha (erro 500)
- ⚠️ Webhook está lento (> 5s)
- 🔴 Taxa de falha alta (> 5%)

---

**Versão**: 1.0.0  
**Última atualização**: 11/05/2026  
**Desenvolvido por**: Manus AI

## Suporte

Se tiver dúvidas:
1. Consulte a documentação do Stripe: https://stripe.com/docs/webhooks
2. Consulte a documentação do Vercel: https://vercel.com/docs
3. Envie email para: support@origoerp.com.br
