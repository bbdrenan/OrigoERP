# 🧪 GUIA: CONFIGURAR STRIPE EM MODO TESTE

**Objetivo:** Testar pagamentos sem gastar dinheiro real

**Tempo estimado:** 10 minutos

---

## POR QUE USAR MODO TESTE?

- ✅ Testar pagamentos sem gastar dinheiro
- ✅ Validar fluxo completo
- ✅ Identificar bugs antes de produção
- ✅ Simular diferentes cenários (sucesso, falha, etc)

---

## PASSO 1: OBTER CHAVES DE TESTE

### 1.1 Acessar Dashboard Stripe
- Vá para: https://dashboard.stripe.com
- Faça login com sua conta

### 1.2 Ativar Modo de Teste
- No topo do dashboard, veja o toggle: **"Modo de teste"**
- Certifique-se de que está **ATIVADO** (azul)

### 1.3 Copiar Chaves de Teste
- Clique em **"Developers"** no menu esquerdo
- Clique em **"API keys"**
- Você verá:
  - **Publishable key** (começando com `pk_test_...`)
  - **Secret key** (começando com `sk_test_...`)

### 1.4 Guardar as Chaves
```
STRIPE_PUBLISHABLE_KEY_TEST = pk_test_...
STRIPE_SECRET_KEY_TEST = sk_test_...
```

---

## PASSO 2: CONFIGURAR NO ORIGO

### 2.1 Atualizar .env.local
Abra o arquivo `.env.local` e adicione as chaves de teste:

```env
# ========== STRIPE (TESTE) ==========
STRIPE_SECRET_KEY_TEST=sk_test_...
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST=pk_test_...

# ========== STRIPE (PRODUÇÃO) ==========
STRIPE_SECRET_KEY=sk_live_...
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### 2.2 Atualizar Código (Opcional)
Se quiser usar chaves de teste por padrão:

Edite `server/stripe-router.ts`:
```typescript
const stripe = new Stripe(
  process.env.NODE_ENV === 'development' 
    ? process.env.STRIPE_SECRET_KEY_TEST 
    : process.env.STRIPE_SECRET_KEY
);
```

---

## PASSO 3: USAR CARTÕES DE TESTE

### Cartões Disponíveis:

**✅ Pagamento bem-sucedido:**
- Número: `4242 4242 4242 4242`
- Validade: `12/25` (qualquer data futura)
- CVC: `123` (qualquer 3 dígitos)
- Nome: Qualquer nome

**❌ Pagamento recusado:**
- Número: `4000 0000 0000 0002`
- Validade: `12/25`
- CVC: `123`

**⚠️ Cartão expirado:**
- Número: `4000 0000 0000 0069`
- Validade: `12/20` (data passada)
- CVC: `123`

**🔐 Requer autenticação (3D Secure):**
- Número: `4000 0025 0000 3155`
- Validade: `12/25`
- CVC: `123`

---

## PASSO 4: TESTAR NO APP

### 4.1 Abrir App no Expo Go
- Abra Expo Go no seu celular
- Escaneie o QR code do Origo

### 4.2 Ir para Tela de Pricing
- Clique em "Mais" (More)
- Clique em "Planos"

### 4.3 Clicar em "Upgrade"
- Clique em "Assinar Pro" ou "Assinar Enterprise"
- Clique em "Continuar"

### 4.4 Preencher Cartão de Teste
- Número do cartão: `4242 4242 4242 4242`
- Validade: `12/25`
- CVC: `123`
- Nome: Seu nome

### 4.5 Confirmar Pagamento
- Clique em "Pagar"
- Você deve ver mensagem de sucesso
- A assinatura deve ser ativada

---

## PASSO 5: VERIFICAR NO DASHBOARD STRIPE

### 5.1 Acessar Payments
- No dashboard Stripe, clique em **"Payments"**
- Você verá todas as transações de teste

### 5.2 Verificar Detalhes
- Clique em uma transação
- Veja os detalhes: valor, status, cartão, etc

### 5.3 Verificar Subscriptions
- Clique em **"Subscriptions"**
- Você verá todas as assinaturas de teste

---

## 🧪 CENÁRIOS DE TESTE

### Teste 1: Pagamento Bem-sucedido
1. Use cartão `4242 4242 4242 4242`
2. Preencha dados corretos
3. Clique em "Pagar"
4. Deve aparecer "Pagamento bem-sucedido"

### Teste 2: Pagamento Recusado
1. Use cartão `4000 0000 0000 0002`
2. Preencha dados corretos
3. Clique em "Pagar"
4. Deve aparecer "Cartão recusado"

### Teste 3: Cancelar Assinatura
1. Faça um pagamento bem-sucedido
2. Vá para "Configurações"
3. Clique em "Cancelar assinatura"
4. Confirme cancelamento
5. Deve aparecer "Assinatura cancelada"

### Teste 4: Upgrade de Plano
1. Faça upgrade para Pro
2. Depois faça upgrade para Enterprise
3. Verifique se o plano foi atualizado
4. Verifique se o valor foi cobrado corretamente

---

## 📊 CHECKLIST DE TESTES

- [ ] Pagamento bem-sucedido funciona
- [ ] Pagamento recusado mostra erro
- [ ] Assinatura é criada após pagamento
- [ ] Cancelamento de assinatura funciona
- [ ] Upgrade de plano funciona
- [ ] Webhook recebe eventos
- [ ] Dashboard mostra transações
- [ ] Entitlements funcionam (features desbloqueadas)

---

## 🚨 TROUBLESHOOTING

### "Erro ao processar pagamento"
- Verifique se as chaves estão corretas
- Verifique se está em modo teste
- Tente com outro cartão de teste

### "Webhook não recebe eventos"
- Verifique se a URL do webhook está correta
- Verifique se o servidor está rodando
- Tente reenviar evento no dashboard

### "Assinatura não aparece"
- Aguarde alguns segundos
- Recarregue o app
- Verifique no dashboard Stripe

### "Cartão recusado mesmo sendo válido"
- Verifique se está usando cartão de teste
- Verifique se a validade está correta
- Tente outro cartão de teste

---

## 📞 PRÓXIMOS PASSOS

1. ✅ Configurar chaves de teste
2. ✅ Testar pagamentos no app
3. ✅ Validar fluxo completo
4. ✅ Gerar builds para iOS/Android
5. ✅ Submeter para lojas

---

**Quando terminar os testes, me avise e vamos para o próximo passo! 🚀**
