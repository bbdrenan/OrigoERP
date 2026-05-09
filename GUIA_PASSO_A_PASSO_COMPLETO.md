# 🚀 GUIA PASSO A PASSO COMPLETO: COMERCIALIZAR O ORIGO EM 100%

**Status Atual:** 95% pronto | **Tempo Estimado:** 7-10 dias | **Custo:** ~R$ 500-800

---

## 📋 FASE 1: DOMÍNIO (DIA 1 - 30-45 minutos)

### Passo 1.1: Registrar Domínio no Registro.br

1. Acesse **https://registro.br**
2. Clique em **"Buscar domínio"**
3. Digite seu domínio desejado:
   - Opção 1: **origo.com.br** (mais direto)
   - Opção 2: **seu-nome-origo.com.br** (mais pessoal)
   - Opção 3: **consultoria-origo.com.br** (mais descritivo)
4. Clique em **"Buscar"**
5. Se disponível, clique em **"Registrar"**
6. Crie conta com seu email pessoal
7. Preencha seus dados (CPF/CNPJ)
8. Escolha 1 ano de registro (R$ 40-60)
9. Escolha forma de pagamento:
   - Cartão de crédito (imediato)
   - Boleto (1-2 dias)
   - PIX (imediato)
10. Confirme e finalize

**Resultado:** Você recebe email de confirmação com acesso ao domínio

---

## 📋 FASE 2: CONFIGURAR DNS (DIA 1-2 - 15 minutos)

### Passo 2.1: Acessar Painel do Registro.br

1. Vá para **https://registro.br** → **"Meus Domínios"**
2. Localize seu domínio (ex: origo.com.br)
3. Clique em **"Gerenciar"**
4. Procure por **"Configurar DNS"** ou **"Nameservers"**

### Passo 2.2: Escolher Opção de DNS

**Opção A: Usar DNS do Registro.br (Mais Fácil)**
- Deixe como está (padrão)
- Pule para Fase 3

**Opção B: Usar DNS Externo (Vercel - Recomendado)**
- Você vai usar Vercel para hospedar website
- Vercel fornecerá nameservers
- Substitua os nameservers do Registro.br pelos de Vercel
- Aguarde 24-48h para propagar

---

## 📋 FASE 3: HOSPEDAR WEBSITE (DIA 2 - 30 minutos)

### Passo 3.1: Criar Conta Vercel (Grátis)

1. Acesse **https://vercel.com**
2. Clique em **"Sign Up"** (canto superior direito)
3. Escolha **"Continue with GitHub"** (mais fácil)
4. Autorize Vercel a acessar sua conta GitHub
5. Pronto! Conta criada

### Passo 3.2: Criar Website Simples

**Opção A: Usar Template Pronto (Mais Rápido)**
1. No dashboard Vercel, clique em **"New Project"**
2. Clique em **"Clone Template"**
3. Procure por **"Next.js"** ou **"React"**
4. Clique em **"Deploy"**
5. Vercel faz o deploy automaticamente

**Opção B: Criar do Zero (Mais Customizado)**
1. Crie pasta: `mkdir origo-website && cd origo-website`
2. Crie arquivo `index.html`:
```html
<!DOCTYPE html>
<html>
<head>
  <title>Origo - Consultoria para MEI, ME e EPP</title>
  <style>
    body { font-family: Arial; margin: 0; padding: 20px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; }
    h1 { color: #0a7ea4; }
    .cta { background: #0a7ea4; color: white; padding: 15px 30px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; }
    .cta:hover { background: #085a7f; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎯 Origo</h1>
    <h2>Consultoria Inteligente para MEI, ME e EPP</h2>
    <p>Gerencie seu negócio com dados, insights e estratégias personalizadas.</p>
    <button class="cta">Baixar App</button>
    <hr>
    <h3>Termos de Serviço</h3>
    <p><a href="/termos.html">Leia nossos Termos de Serviço</a></p>
    <h3>Política de Privacidade</h3>
    <p><a href="/privacidade.html">Leia nossa Política de Privacidade</a></p>
  </div>
</body>
</html>
```
3. Crie arquivo `termos.html` (copie de GUIA_COMPLETO_COMERCIALIZACAO_A_Z.md)
4. Crie arquivo `privacidade.html` (copie de GUIA_COMPLETO_COMERCIALIZACAO_A_Z.md)
5. Faça push para GitHub
6. Deploy no Vercel

### Passo 3.3: Conectar Domínio ao Vercel

1. No dashboard Vercel, vá para **Settings** → **Domains**
2. Clique em **"Add Domain"**
3. Digite seu domínio (ex: origo.com.br)
4. Vercel fornecerá nameservers
5. Copie os nameservers
6. Volte ao Registro.br e substitua os nameservers
7. Aguarde 24-48h para propagar

**Resultado:** Seu site está em https://origo.com.br

---

## 📋 FASE 4: PUBLICAR TERMOS & PRIVACIDADE (DIA 2 - 15 minutos)

### Passo 4.1: Copiar Termos de Serviço

1. Abra arquivo `GUIA_COMPLETO_COMERCIALIZACAO_A_Z.md`
2. Copie seção **"Termos de Serviço"**
3. Crie arquivo `termos.html` no seu website
4. Cole o conteúdo formatado em HTML
5. Publique

### Passo 4.2: Copiar Política de Privacidade

1. Abra arquivo `GUIA_COMPLETO_COMERCIALIZACAO_A_Z.md`
2. Copie seção **"Política de Privacidade"**
3. Crie arquivo `privacidade.html` no seu website
4. Cole o conteúdo formatado em HTML
5. Publique

**Resultado:** Termos e Privacidade acessíveis em:
- https://origo.com.br/termos.html
- https://origo.com.br/privacidade.html

---

## 📋 FASE 5: ABRIR ME (DIA 3 - 30 minutos)

### Passo 5.1: Acessar Portal de Abertura de ME

1. Acesse **https://www.gov.br/empresas-e-negocios/pt-br/empreendedor**
2. Clique em **"Abrir Empresa"**
3. Clique em **"Abrir ME"** (ou "Abrir Microempresa")

### Passo 5.2: Preencher Formulário

1. **Dados Pessoais:**
   - Nome completo
   - CPF
   - Data de nascimento
   - Email
   - Telefone

2. **Endereço:**
   - Rua, número, complemento
   - Cidade, estado, CEP

3. **Dados da Empresa:**
   - Nome: **"Origo"** (ou "Seu Nome - Origo")
   - CNAE: **7020-4/00** (Consultoria em gestão empresarial)
   - Atividade principal: Consultoria para MEI, ME e EPP

4. **Informações Adicionais:**
   - Regime tributário: **Simples Nacional** (mais barato)
   - Faturamento estimado: R$ 100 mil/ano

### Passo 5.3: Confirmar e Receber CNPJ

1. Revise todos os dados
2. Clique em **"Confirmar"**
3. Pronto! CNPJ recebido na hora
4. Salve o comprovante (PDF)
5. Você receberá email com CNPJ

**Resultado:** CNPJ da sua ME (ex: 12.345.678/0001-90)

---

## 📋 FASE 6: REGISTRAR NO STRIPE (DIA 3 - 30 minutos)

### Passo 6.1: Acessar Dashboard Stripe

1. Acesse **https://dashboard.stripe.com**
2. Faça login com sua conta
3. Vá para **Settings** → **Account Details**

### Passo 6.2: Adicionar CNPJ

1. Clique em **"Add Business Details"**
2. Preencha:
   - **Business Name:** Origo
   - **Business Type:** Sole Proprietorship (ME)
   - **CNPJ:** Seu CNPJ (ex: 12.345.678/0001-90)
   - **Address:** Seu endereço
   - **Phone:** Seu telefone

3. Clique em **"Save"**

### Passo 6.3: Ativar Pagamentos

1. Vá para **Payments** → **Payment Methods**
2. Certifique-se que **Card Payments** está ativado
3. Vá para **Billing** e preencha dados bancários
4. Stripe vai fazer 2 pequenos depósitos para verificação
5. Confirme os valores (aparecem em 1-2 dias)

**Resultado:** Stripe pronto para receber pagamentos reais

---

## 📋 FASE 7: CONFIGURAR WEBHOOK STRIPE (DIA 3-4 - 30 minutos)

### Passo 7.1: Acessar Webhooks

1. No dashboard Stripe, vá para **Developers** → **Webhooks**
2. Clique em **"Add an endpoint"**

### Passo 7.2: Configurar Endpoint

1. **Endpoint URL:** `https://origo.com.br/api/webhooks/stripe`
2. **Events to send:**
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

3. Clique em **"Add endpoint"**
4. Stripe fornecerá **Signing Secret** (começa com `whsec_`)
5. Copie o Signing Secret

### Passo 7.3: Adicionar Secret ao App

1. Me envie o Signing Secret
2. Vou adicionar ao app via `webdev_request_secrets`
3. Webhook estará pronto

**Resultado:** Webhook configurado e testado

---

## 📋 FASE 8: TESTAR PAGAMENTOS (DIA 4 - 1 hora)

### Passo 8.1: Testar em Modo Teste

1. No app, vá para **Pricing** → **Upgrade para Pro**
2. Use cartão de teste: **4242 4242 4242 4242**
3. Validade: **12/25**
4. CVC: **123**
5. Clique em **"Pagar"**

**Resultado:** Pagamento processado com sucesso (modo teste)

### Passo 8.2: Testar em Modo Produção

1. Quando tiver confiança, use cartão real
2. Faça pequena transação (ex: R$ 1)
3. Confirme que chegou na sua conta Stripe
4. Pronto! Pagamentos reais funcionando

---

## 📋 FASE 9: GERAR BUILDS (DIA 5 - 2 horas)

### Passo 9.1: Preparar para Build

1. Abra terminal no projeto
2. Execute: `cd /home/ubuntu/reluiz-business-app`
3. Execute: `pnpm build`
4. Aguarde conclusão

### Passo 9.2: Gerar Build iOS (EAS)

1. Execute: `eas build --platform ios`
2. Escolha **"Release"** (para App Store)
3. Aguarde ~10-15 minutos
4. Você receberá link para download do .ipa

### Passo 9.3: Gerar Build Android (EAS)

1. Execute: `eas build --platform android`
2. Escolha **"Release"** (para Google Play)
3. Aguarde ~10-15 minutos
4. Você receberá link para download do .aab

**Resultado:** Builds prontos para submissão

---

## 📋 FASE 10: CRIAR CONTAS NAS LOJAS (DIA 5-6 - 2-3 horas)

### Passo 10.1: Criar Conta Apple Developer

1. Acesse **https://developer.apple.com**
2. Clique em **"Account"** (canto superior direito)
3. Clique em **"Create Apple ID"**
4. Preencha dados pessoais
5. Confirme email
6. Vá para **App Store Connect** (https://appstoreconnect.apple.com)
7. Clique em **"Agreements, Tax, and Banking"**
8. Preencha informações de pagamento
9. Pague taxa de $99/ano

**Resultado:** Conta Apple Developer ativa

### Passo 10.2: Criar Conta Google Play Developer

1. Acesse **https://play.google.com/console**
2. Clique em **"Create account"**
3. Preencha dados pessoais
4. Pague taxa de $25 (única)
5. Preencha informações de pagamento

**Resultado:** Conta Google Play Developer ativa

---

## 📋 FASE 11: PREPARAR ASSETS (DIA 6 - 2-3 horas)

### Passo 11.1: Tirar Screenshots

**iOS (1080x1920px):**
1. Abra app no simulador iOS
2. Tire 5 screenshots das principais telas:
   - Tela de login
   - Dashboard
   - Pricing
   - Filtros de produtos
   - Modo premium

**Android (1080x1920px):**
1. Abra app no simulador Android
2. Tire 8 screenshots (mesmas telas + mais detalhes)

### Passo 11.2: Escrever Descrição Curta

**Máximo 170 caracteres:**
```
Origo: Consultoria inteligente para MEI, ME e EPP. Gerencie seu negócio com dados, insights e estratégias personalizadas. Baixe agora!
```

### Passo 11.3: Escrever Descrição Completa

**Máximo 4000 caracteres:**
```
🎯 ORIGO - Consultoria Inteligente para Seu Negócio

Você é MEI, ME ou EPP? Origo é seu assistente de consultoria em tempo real.

✨ PRINCIPAIS FUNCIONALIDADES:

📊 Dashboard Inteligente
- KPIs em tempo real
- Análise de vendas
- Previsões de faturamento
- Modo consultor com insights

🛍️ Gerenciamento de Produtos
- Cadastro ilimitado (plano Pro)
- Filtros avançados
- Controle de estoque
- Análise de performance

💰 Controle Financeiro
- Fluxo de caixa
- Relatórios de vendas
- Análise de lucro
- Projeções

👥 Gestão de Clientes
- Base de dados centralizada
- Histórico de compras
- Segmentação
- Comunicação

🔒 Segurança & Privacidade
- Criptografia de dados
- Backup automático
- Conformidade LGPD
- Suporte dedicado

💳 PLANOS:

📱 Starter (Grátis)
- Dashboard básico
- 100 produtos
- Suporte por email

💼 Pro (R$ 79/mês)
- Dashboard completo
- Produtos ilimitados
- Modo consultor
- Backup automático
- Notificações push

🏢 Enterprise (R$ 199/mês)
- Tudo do Pro
- Suporte 24/7
- API customizada
- Integração NF-e

🚀 COMECE AGORA GRÁTIS!

Baixe Origo e transforme seu negócio com dados e inteligência.

Termos: https://origo.com.br/termos.html
Privacidade: https://origo.com.br/privacidade.html
```

### Passo 11.4: Palavras-Chave

**Máximo 100 caracteres:**
```
consultoria, MEI, ME, EPP, negócios, vendas, gestão, dashboard, financeiro
```

---

## 📋 FASE 12: SUBMETER NO APP STORE (DIA 7 - 1-2 horas)

### Passo 12.1: Acessar App Store Connect

1. Vá para **https://appstoreconnect.apple.com**
2. Clique em **"Apps"**
3. Clique em **"Create an App"** (botão azul)

### Passo 12.2: Preencher Informações

1. **App Name:** Origo
2. **Primary Language:** Portuguese (Brazil)
3. **Bundle ID:** space.manus.origo (ou seu bundle ID)
4. **SKU:** origo-001
5. **User Access:** Full Access

### Passo 12.3: Adicionar Informações do App

1. Vá para **App Information**
2. Preencha:
   - **Category:** Business
   - **Subcategory:** Finance
   - **Content Rights:** Sim, você tem direitos
   - **Age Rating:** 4+

### Passo 12.4: Adicionar Screenshots

1. Vá para **Screenshots**
2. Clique em **"Add Screenshots"**
3. Faça upload dos 5 screenshots (1080x1920px)
4. Adicione descrição para cada screenshot

### Passo 12.5: Adicionar Descrição

1. Vá para **Description**
2. **Description:** Cole descrição completa (4000 caracteres)
3. **Keywords:** Cole palavras-chave
4. **Support URL:** https://origo.com.br
5. **Privacy Policy URL:** https://origo.com.br/privacidade.html

### Passo 12.6: Adicionar Build

1. Vá para **Build**
2. Clique em **"Select a build"**
3. Selecione seu build iOS
4. Clique em **"Add"**

### Passo 12.7: Adicionar Informações de Preço

1. Vá para **Pricing and Availability**
2. **Price Tier:** Free (grátis)
3. **Availability:** Todos os países
4. Clique em **"Save"**

### Passo 12.8: Submeter para Revisão

1. Vá para **App Review Information**
2. Preencha:
   - **Contact Information:** Seu email
   - **Demo Account:** (opcional)
   - **Notes for Reviewer:** Deixe em branco
3. Clique em **"Submit for Review"**

**Resultado:** App submetido para revisão Apple (leva 1-2 dias)

---

## 📋 FASE 13: SUBMETER NO GOOGLE PLAY (DIA 7-8 - 1-2 horas)

### Passo 13.1: Acessar Google Play Console

1. Vá para **https://play.google.com/console**
2. Clique em **"Create App"**

### Passo 13.2: Preencher Informações

1. **App Name:** Origo
2. **Default Language:** Portuguese (Brazil)
3. **App or Game:** App
4. **Free or Paid:** Free

### Passo 13.3: Adicionar Informações do App

1. Vá para **App Details**
2. Preencha:
   - **Category:** Business
   - **Content Rating:** Everyone
   - **Contact Email:** Seu email
   - **Website:** https://origo.com.br
   - **Privacy Policy:** https://origo.com.br/privacidade.html

### Passo 13.4: Adicionar Screenshots

1. Vá para **Screenshots**
2. Faça upload de 8 screenshots (1080x1920px)
3. Adicione descrição para cada

### Passo 13.5: Adicionar Descrição

1. Vá para **Store Listing**
2. **Short Description:** Cole descrição curta (170 caracteres)
3. **Full Description:** Cole descrição completa (4000 caracteres)
4. **Graphic Assets:** Faça upload da logo (512x512px)

### Passo 13.6: Adicionar Build

1. Vá para **Release** → **Production**
2. Clique em **"Create Release"**
3. Faça upload do arquivo .aab (seu build Android)
4. Clique em **"Review Release"**

### Passo 13.7: Submeter para Revisão

1. Clique em **"Submit Release"**
2. Confirme informações
3. Clique em **"Confirm Release"**

**Resultado:** App submetido para revisão Google (leva 2-4 horas)

---

## 📋 FASE 14: AGUARDAR APROVAÇÃO & LANÇAR (DIA 8-10)

### Passo 14.1: Monitorar Status

**App Store:**
1. Vá para **App Store Connect** → **Activity**
2. Monitore status da revisão
3. Você receberá email quando aprovado

**Google Play:**
1. Vá para **Google Play Console** → **Release**
2. Monitore status
3. Você receberá email quando aprovado

### Passo 14.2: Quando Aprovado

1. App aparecerá automaticamente nas lojas
2. Você pode definir data de lançamento
3. Clique em **"Release to Production"** (se não for automático)

### Passo 14.3: Lançar Oficialmente

1. Prepare comunicado de imprensa
2. Compartilhe links:
   - App Store: https://apps.apple.com/...
   - Google Play: https://play.google.com/store/apps/details?id=...
3. Divulgue em redes sociais
4. Envie para contatos

**Resultado:** 🎉 Origo está LANÇADO!

---

## 📊 CHECKLIST FINAL

- [ ] Domínio registrado (.com.br)
- [ ] DNS configurado
- [ ] Website hospedado (Vercel)
- [ ] Termos & Privacidade publicados
- [ ] ME aberta com CNPJ
- [ ] Stripe registrado com CNPJ
- [ ] Webhook Stripe configurado
- [ ] Pagamentos testados
- [ ] Builds gerados (iOS + Android)
- [ ] Conta Apple Developer criada
- [ ] Conta Google Play Developer criada
- [ ] Screenshots tiradas
- [ ] Descrição escrita
- [ ] App Store submetido
- [ ] Google Play submetido
- [ ] Aprovação recebida
- [ ] Lançamento oficial 🚀

---

## 🎯 TEMPO TOTAL

- **Domínio:** 30-45 min
- **DNS:** 15 min
- **Website:** 30 min
- **Termos:** 15 min
- **ME:** 30 min
- **Stripe:** 30 min
- **Webhook:** 30 min
- **Testes:** 1 hora
- **Builds:** 2 horas
- **Contas Lojas:** 2-3 horas
- **Assets:** 2-3 horas
- **Submissão:** 2-3 horas
- **Aguardar Aprovação:** 2-4 dias

**TOTAL: 7-10 dias de trabalho**

---

## 💡 DICAS IMPORTANTES

1. **Não tenha pressa:** Cada etapa é importante
2. **Teste tudo:** Antes de submeter, teste em dispositivos reais
3. **Leia as políticas:** App Store e Google Play têm regras estritas
4. **Guarde documentos:** Salve CNPJ, chaves Stripe, certificados
5. **Monitore emails:** Você receberá muitos emails das lojas
6. **Responda rápido:** Se as lojas pedirem informações, responda em 24h
7. **Não desista:** Primeira submissão pode ser rejeitada, mas é normal

---

**Boa sorte! 🚀 Você consegue!**
