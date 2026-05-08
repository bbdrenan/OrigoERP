# 🔑 GUIA PASSO A PASSO: CONFIGURAR STRIPE

**Objetivo:** Obter as chaves Stripe necessárias para processar pagamentos no Origo

**Tempo estimado:** 15-20 minutos

**Nível de dificuldade:** Fácil

---

## PASSO 1: Criar Conta Stripe

### 1.1 Acessar o site da Stripe
- Abra seu navegador e vá para: **https://dashboard.stripe.com/register**

### 1.2 Preencher formulário de registro
Você vai ver uma tela com os campos:
- **Email:** Use seu email pessoal ou da empresa
- **Senha:** Crie uma senha forte (mínimo 8 caracteres)
- **País:** Selecione **Brasil**
- **Tipo de conta:** Selecione **Pessoa Jurídica** (se tiver CNPJ) ou **Pessoa Física**

### 1.3 Clicar em "Criar conta"
- Clique no botão azul "Criar conta"
- Você receberá um email de confirmação

### 1.4 Confirmar email
- Abra seu email
- Clique no link de confirmação
- Você será redirecionado para o dashboard da Stripe

---

## PASSO 2: Completar Informações da Conta

### 2.1 Preencher dados da empresa
Na primeira vez que entrar, a Stripe pedirá:
- **Nome da empresa:** "Origo" ou seu nome de negócio
- **CNPJ:** Seu CNPJ (se tiver)
- **Endereço:** Endereço completo
- **Telefone:** Seu telefone
- **Tipo de negócio:** "Software" ou "Aplicativo de negócios"

### 2.2 Ativar modo de teste
- No topo do dashboard, você verá um toggle: **"Modo de teste"**
- Certifique-se de que está **ATIVADO** (azul)
- Isso permite testar pagamentos sem usar dinheiro real

---

## PASSO 3: Obter as Chaves de Teste

### 3.1 Acessar seção de API Keys
- No menu esquerdo, clique em **"Developers"**
- Depois clique em **"API keys"**

### 3.2 Você verá duas seções:
1. **Publishable key** (começando com `pk_test_...`)
2. **Secret key** (começando com `sk_test_...`)

### 3.3 Copiar as chaves
- **Publishable Key:**
  - Clique no ícone de copiar (à direita da chave)
  - Guarde em um arquivo de texto seguro
  - Exemplo: `pk_test_51234567890abcdefghijklmnop`

- **Secret Key:**
  - Clique no ícone de copiar (à direita da chave)
  - **⚠️ IMPORTANTE:** Nunca compartilhe essa chave com ninguém
  - Guarde em um arquivo de texto seguro
  - Exemplo: `sk_test_51234567890abcdefghijklmnopqrstuvwxyz`

---

## PASSO 4: Testar as Chaves (Opcional)

### 4.1 Usar cartão de teste
A Stripe fornece cartões de teste para você testar pagamentos:

**Cartão de sucesso:**
- Número: `4242 4242 4242 4242`
- Validade: `12/25` (qualquer data futura)
- CVC: `123` (qualquer 3 dígitos)

**Cartão de falha:**
- Número: `4000 0000 0000 0002`
- Validade: `12/25`
- CVC: `123`

### 4.2 Testar no Origo
- Quando o app estiver configurado com as chaves
- Vá para a tela de upgrade
- Clique em "Assinar"
- Use um dos cartões de teste acima
- Você verá se o pagamento foi processado

---

## PASSO 5: Configurar Webhook (Importante!)

### 5.1 Acessar Webhooks
- No menu esquerdo, clique em **"Developers"**
- Depois clique em **"Webhooks"**

### 5.2 Clicar em "Add endpoint"
- Clique no botão azul "Add endpoint"

### 5.3 Preencher URL do webhook
- **Endpoint URL:** `https://seu-dominio.com/api/webhooks/stripe`
- Substitua `seu-dominio.com` pelo domínio real do seu servidor
- **Exemplo:** `https://api.origo.app/api/webhooks/stripe`

### 5.4 Selecionar eventos
Clique em "Select events" e escolha:
- ✅ `checkout.session.completed`
- ✅ `customer.subscription.created`
- ✅ `customer.subscription.updated`
- ✅ `customer.subscription.deleted`
- ✅ `invoice.payment_succeeded`
- ✅ `invoice.payment_failed`

### 5.5 Clicar em "Add endpoint"
- Clique no botão azul
- Você receberá uma **Signing secret**
- Copie e guarde: `whsec_...`

---

## PASSO 6: Ativar Modo de Produção

### 6.1 Completar informações de pagamento
- Vá para **"Settings"** (engrenagem no topo)
- Clique em **"Billing details"**
- Adicione um cartão de crédito válido
- Isso ativa sua conta para processar pagamentos reais

### 6.2 Desativar modo de teste
- No topo do dashboard, clique no toggle **"Modo de teste"**
- Desative-o (ficará cinza)
- Agora você está em modo de produção

### 6.3 Obter chaves de produção
- Vá para **"Developers"** → **"API keys"**
- Agora você verá as chaves de produção:
  - **Publishable key** (começando com `pk_live_...`)
  - **Secret key** (começando com `sk_live_...`)

### 6.4 Copiar chaves de produção
- Copie ambas as chaves
- Guarde em um local seguro
- **⚠️ NUNCA compartilhe a Secret key**

---

## PASSO 7: Compartilhar Chaves Comigo

### 7.1 Preparar as informações
Você vai precisar me passar:

**Para TESTE (opcional, mas recomendado):**
```
STRIPE_PUBLISHABLE_KEY_TEST = pk_test_...
STRIPE_SECRET_KEY_TEST = sk_test_...
```

**Para PRODUÇÃO (obrigatório):**
```
STRIPE_PUBLISHABLE_KEY = pk_live_...
STRIPE_SECRET_KEY = sk_live_...
```

**Webhook (obrigatório):**
```
STRIPE_WEBHOOK_SECRET = whsec_...
```

### 7.2 Como compartilhar comigo
- **Opção 1:** Envie via mensagem direta (seguro)
- **Opção 2:** Eu vou criar um formulário seguro para você preencher
- **Opção 3:** Use a função `webdev_request_secrets` que eu vou chamar

### 7.3 Avisar quando estiver pronto
- Quando tiver as chaves, me avise
- Eu vou configurar no app
- Aí a gente testa os pagamentos

---

## 📋 CHECKLIST FINAL

Antes de me enviar as chaves, certifique-se de:

- [ ] Conta Stripe criada
- [ ] Email confirmado
- [ ] Dados da empresa preenchidos
- [ ] Modo de teste ativado
- [ ] Chaves de teste copiadas
- [ ] Webhook configurado
- [ ] Cartão de crédito adicionado
- [ ] Modo de produção ativado
- [ ] Chaves de produção copiadas
- [ ] Todas as chaves guardadas em local seguro

---

## 🚨 DICAS IMPORTANTES

### Segurança
- **Nunca compartilhe a Secret Key** em público ou em chats não seguros
- Guarde as chaves em um gerenciador de senhas (1Password, LastPass, etc)
- Regenere as chaves se achar que foram comprometidas

### Testes
- Sempre teste com as chaves de **teste** primeiro
- Use os cartões de teste fornecidos pela Stripe
- Verifique se os webhooks estão funcionando

### Produção
- Só ative modo de produção quando tiver certeza
- Teste tudo com chaves de teste antes
- Monitore as transações no dashboard da Stripe

### Suporte
- Se tiver dúvidas, acesse: https://support.stripe.com
- Chat ao vivo disponível 24/7
- Documentação: https://stripe.com/docs

---

## ❓ PERGUNTAS FREQUENTES

**P: Preciso de CNPJ para criar conta Stripe?**
R: Não, você pode usar como Pessoa Física. Mas é recomendado ter CNPJ para negócios.

**P: Quanto custa a Stripe?**
R: Você paga apenas por transação bem-sucedida (2.9% + R$0.30 por transação no Brasil).

**P: Posso testar sem cartão real?**
R: Sim! Use os cartões de teste fornecidos. Nenhum dinheiro será debitado.

**P: Quanto tempo leva para ativar?**
R: Geralmente 5-10 minutos. Às vezes pode levar algumas horas.

**P: Posso mudar as chaves depois?**
R: Sim, você pode regenerar as chaves a qualquer momento no dashboard.

---

## 📞 PRÓXIMOS PASSOS

1. ✅ Siga este guia para criar conta e obter chaves
2. 📧 Me envie as chaves quando estiver pronto
3. ⚙️ Eu vou configurar no app
4. 🧪 Vamos testar pagamentos
5. 🚀 Lançar em produção

---

**Quando terminar, me avise e vamos para o próximo passo! 🎉**
