# 🚀 GUIA COMPLETO: ORIGO 100% COMERCIAL - DE A A Z

**Objetivo:** Transformar Origo de 95% para 100% comercial e lançar nas lojas

**Tempo total:** 7-10 dias

**Status atual:** 95% pronto

---

## 📊 STATUS ATUAL DO ORIGO

| Componente | Status | % |
|-----------|--------|---|
| Backend Stripe | ✅ Completo | 100% |
| Frontend Stripe | ✅ Completo | 100% |
| Entitlements | ✅ Completo | 100% |
| Compliance LGPD/GDPR | ✅ Completo | 100% |
| Testes | ✅ 404/404 | 100% |
| Logo | ✅ Customizada | 100% |
| Chaves Stripe Produção | ✅ Configuradas | 100% |
| **TOTAL** | **✅ PRONTO** | **95%** |

### O que falta para 100%:
- Domínio próprio
- Webhook Stripe configurado
- Termos/Privacidade publicados
- Builds gerados
- Contas nas lojas criadas
- Screenshots prontos
- Submissão nas lojas

---

## 🎯 ROTEIRO COMPLETO (7-10 DIAS)

### DIA 1: DOMÍNIO E HOSPEDAGEM
- [ ] Comprar domínio
- [ ] Configurar DNS
- [ ] Hospedar website
- [ ] Publicar Termos e Privacidade

### DIA 2: WEBHOOK STRIPE
- [ ] Configurar webhook no Stripe
- [ ] Testar webhook localmente
- [ ] Validar eventos

### DIA 3: CONTAS NAS LOJAS
- [ ] Criar conta Apple Developer ($99)
- [ ] Criar conta Google Play Developer ($25)
- [ ] Configurar informações básicas

### DIA 4: SCREENSHOTS E ASSETS
- [ ] Tirar 5 screenshots
- [ ] Editar com textos
- [ ] Preparar descrição
- [ ] Preparar ícones

### DIA 5: GERAR BUILDS
- [ ] Build iOS (EAS)
- [ ] Build Android (EAS)
- [ ] Testar builds

### DIA 6: SUBMISSÃO APP STORE
- [ ] Upload build iOS
- [ ] Preencher informações
- [ ] Submeter para revisão
- [ ] Aguardar aprovação

### DIA 7: SUBMISSÃO GOOGLE PLAY
- [ ] Upload build Android
- [ ] Preencher informações
- [ ] Submeter para revisão
- [ ] Aguardar aprovação

### DIA 8-10: APROVAÇÃO E LANÇAMENTO
- [ ] Acompanhar status
- [ ] Responder perguntas das lojas
- [ ] Fazer correções se necessário
- [ ] Lançar oficialmente

---

## 📋 PASSO A PASSO DETALHADO

---

## ETAPA 1: DOMÍNIO E HOSPEDAGEM (DIA 1)

### Passo 1.1: Comprar Domínio

**Onde comprar:**
- Namecheap (namecheap.com)
- GoDaddy (godaddy.com)
- Registro.br (registro.br) - Recomendado para .br
- Google Domains (domains.google.com)

**Qual domínio escolher:**
- Opção 1: `origo.app` (mais curto, moderno)
- Opção 2: `origo.com.br` (local, confiável)
- Opção 3: `meusnegocios.app` (descritivo)
- Opção 4: `seu-nome.app` (pessoal)

**Custo:**
- .app: R$ 50-100/ano
- .com.br: R$ 40-60/ano
- .com: R$ 80-150/ano

**Como comprar (Namecheap):**
1. Vá para namecheap.com
2. Procure o domínio desejado
3. Clique em "Add to cart"
4. Preencha dados pessoais
5. Escolha período (1 ano)
6. Pague com cartão
7. Pronto! Domínio é seu

### Passo 1.2: Configurar DNS

**Se usar Namecheap:**
1. Vá para "Dashboard"
2. Clique em "Manage" do domínio
3. Vá para "Advanced DNS"
4. Adicione registros:

```
Type: A
Host: @
Value: 1.2.3.4 (seu IP do servidor)
TTL: 3600

Type: CNAME
Host: www
Value: seu-dominio.app
TTL: 3600
```

**Se usar Registro.br:**
1. Vá para https://registro.br
2. Acesse sua conta
3. Vá para "Meus domínios"
4. Clique em "Editar"
5. Adicione nameservers

### Passo 1.3: Hospedar Website

**Opção 1: Vercel (Recomendado - Grátis)**
- Vá para vercel.com
- Conecte seu GitHub
- Deploy automático
- Domínio customizado grátis

**Opção 2: Netlify (Grátis)**
- Vá para netlify.com
- Conecte seu GitHub
- Deploy automático
- Domínio customizado grátis

**Opção 3: Heroku (Pago)**
- Vá para heroku.com
- Deploy fácil
- Domínio customizado ($7/mês)

**Opção 4: AWS (Complexo)**
- Vá para aws.amazon.com
- Configure EC2, RDS, etc
- Domínio customizado ($0.50/mês)

**Recomendação:** Use Vercel ou Netlify (grátis e fácil)

### Passo 1.4: Publicar Termos e Privacidade

**Criar arquivo HTML simples:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Origo - Termos e Privacidade</title>
  <style>
    body { font-family: Arial; max-width: 800px; margin: 50px auto; }
    h1 { color: #0a7ea4; }
  </style>
</head>
<body>
  <h1>Termos de Serviço - Origo</h1>
  <p>Ao usar o Origo, você concorda com estes termos...</p>
  
  <h1>Política de Privacidade - Origo</h1>
  <p>Seus dados são protegidos em conformidade com LGPD...</p>
</body>
</html>
```

**URLs finais:**
- https://origo.app/terms
- https://origo.app/privacy

---

## ETAPA 2: WEBHOOK STRIPE (DIA 2)

### Passo 2.1: Configurar Webhook no Stripe

1. Vá para https://dashboard.stripe.com
2. Clique em "Developers" → "Webhooks"
3. Clique em "Add endpoint"
4. Preencha:
   - **Endpoint URL:** `https://origo.app/api/webhooks/stripe`
   - **Events:** Selecione todos os eventos

5. Clique em "Add endpoint"
6. Copie o **Signing secret** (começa com `whsec_...`)
7. Adicione ao `.env.local`:

```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Passo 2.2: Testar Webhook

**Localmente (sem domínio):**
1. Use ngrok para expor seu servidor local
2. Instale ngrok: `npm install -g ngrok`
3. Execute: `ngrok http 3000`
4. Use URL gerada no webhook

**Em produção:**
1. Webhook já está configurado
2. Teste enviando evento no dashboard Stripe
3. Verifique se recebeu no servidor

---

## ETAPA 3: CONTAS NAS LOJAS (DIA 3)

### Passo 3.1: Criar Conta Apple Developer

**Custo:** $99/ano

**Passos:**
1. Vá para https://developer.apple.com
2. Clique em "Account"
3. Faça login com Apple ID (ou crie)
4. Clique em "Enroll"
5. Selecione "Individual"
6. Pague $99
7. Aguarde aprovação (24-48h)

**Depois de aprovado:**
1. Vá para https://appstoreconnect.apple.com
2. Clique em "Apps"
3. Clique em "+" (Create new app)
4. Preencha:
   - Name: Origo
   - Bundle ID: space.manus.origo
   - SKU: origo-001

### Passo 3.2: Criar Conta Google Play Developer

**Custo:** $25 (único)

**Passos:**
1. Vá para https://play.google.com/console
2. Clique em "Create account"
3. Preencha dados
4. Pague $25
5. Pronto! Conta criada

**Depois de criada:**
1. Clique em "Create app"
2. Preencha:
   - App name: Origo
   - Category: Business
   - Free or paid: Free

---

## ETAPA 4: SCREENSHOTS E ASSETS (DIA 4)

### Passo 4.1: Tirar Screenshots

**Tamanho correto:**
- iOS: 1242 x 2208 pixels (5.5")
- Android: 1080 x 1920 pixels

**Como tirar:**
1. Abra app no Expo Go
2. Navegue para cada tela
3. Tire screenshot (Power + Volume Down)
4. Edite com Canva (canva.com)

**5 Screenshots Recomendados:**
1. Onboarding - "Gerencie seu negócio"
2. Dashboard - "Veja seus números"
3. Produtos - "Organize com filtros"
4. Vendas - "Acompanhe vendas"
5. Planos - "Escolha seu plano"

### Passo 4.2: Preparar Descrição

**Descrição Curta (máx 170 caracteres):**
```
Origo: Gerencie vendas, produtos, clientes e financeiro 
do seu negócio em um só lugar. Dashboard inteligente.
```

**Descrição Completa (máx 4000 caracteres):**
```
ORIGO - Seu Negócio Simplificado

Origo é a solução completa para gerenciar seu negócio. 
Se você vende produtos, precisa controlar estoque, 
acompanhar vendas e entender seus números, o Origo 
é para você.

PRINCIPAIS FUNCIONALIDADES:
✓ Dashboard com KPIs em tempo real
✓ Gerenciamento de produtos com filtros avançados
✓ Histórico completo de vendas
✓ Controle de clientes
✓ Análise financeira
✓ Sincronização automática com nuvem

PLANOS:
• Starter (Gratuito): Até 100 produtos
• Pro (R$ 79/mês): Até 10.000 produtos + insights
• Enterprise (R$ 199/mês): Ilimitado + suporte 24/7

SUPORTE:
Dúvidas? Contate: suporte@origo.app
```

### Passo 4.3: Preparar Ícones

**Tamanhos necessários:**
- iOS: 1024 x 1024 pixels
- Android: 512 x 512 pixels
- Favicon: 256 x 256 pixels

**Já temos:** Logo do Origo (anel com 3 nodes)
**Usar:** assets/images/icon.png

---

## ETAPA 5: GERAR BUILDS (DIA 5)

### Passo 5.1: Instalar EAS CLI

```bash
npm install -g eas-cli
```

### Passo 5.2: Login na Expo

```bash
eas login
```

Use suas credenciais da Expo (crie em expo.dev se não tiver)

### Passo 5.3: Gerar Build iOS

```bash
cd /home/ubuntu/reluiz-business-app
eas build --platform ios --type release
```

**Tempo:** 15-20 minutos
**Resultado:** Link para download do IPA

### Passo 5.4: Gerar Build Android

```bash
eas build --platform android --type release
```

**Tempo:** 15-20 minutos
**Resultado:** Link para download do APK/AAB

### Passo 5.5: Testar Builds

**iOS:**
1. Download do IPA
2. Abra no Xcode
3. Teste no simulador

**Android:**
1. Download do APK
2. Instale em dispositivo Android
3. Teste funcionalidades

---

## ETAPA 6: SUBMISSÃO APP STORE (DIA 6)

### Passo 6.1: Upload Build

1. Vá para https://appstoreconnect.apple.com
2. Selecione seu app
3. Vá para "Build"
4. Clique em "+" para adicionar build
5. Selecione o build gerado com EAS

### Passo 6.2: Preencher Informações

1. **Descrição:** [Descrição completa]
2. **Palavras-chave:** vendas, produtos, negócio, estoque
3. **Categoria:** Business
4. **Screenshots:** Adicione 5 screenshots
5. **Privacy Policy:** https://origo.app/privacy
6. **Support URL:** suporte@origo.app

### Passo 6.3: Submeter para Revisão

1. Clique em "Submit for Review"
2. Responda questões sobre conteúdo
3. Clique em "Submit"

**Tempo de aprovação:** 1-2 dias

---

## ETAPA 7: SUBMISSÃO GOOGLE PLAY (DIA 7)

### Passo 7.1: Upload Build

1. Vá para https://play.google.com/console
2. Selecione seu app
3. Vá para "Release" → "Production"
4. Clique em "Create new release"
5. Clique em "Upload"
6. Selecione arquivo AAB

### Passo 7.2: Preencher Informações

1. **Descrição:** [Descrição completa]
2. **Descrição Curta:** [Máx 80 caracteres]
3. **Palavras-chave:** vendas, produtos, negócio
4. **Categoria:** Business
5. **Screenshots:** Adicione 5-8 screenshots
6. **Privacy Policy:** https://origo.app/privacy

### Passo 7.3: Submeter para Revisão

1. Clique em "Review release"
2. Clique em "Start rollout to Production"

**Tempo de aprovação:** 2-4 horas

---

## ETAPA 8-10: APROVAÇÃO E LANÇAMENTO (DIA 8-10)

### Passo 8.1: Acompanhar Status

**App Store:**
- Vá para https://appstoreconnect.apple.com
- Veja status do build
- Email quando aprovado

**Google Play:**
- Vá para https://play.google.com/console
- Veja status do release
- Email quando aprovado

### Passo 8.2: Se Recusado

**Causas comuns:**
- App não funciona
- Descrição enganosa
- Falta de privacy policy
- Bugs ao abrir

**Como corrigir:**
1. Leia feedback detalhado
2. Corrija o problema
3. Gere novo build
4. Resubmeta

### Passo 8.3: Lançamento Oficial

Quando ambas as lojas aprovarem:
1. Clique em "Release" (App Store)
2. Clique em "Release" (Google Play)
3. Pronto! App está ao vivo 🎉

---

## 📊 PROGRESSO POR ETAPA

| Etapa | Dia | Tempo | Status |
|-------|-----|-------|--------|
| 1. Domínio | 1 | 30 min | ⏳ Você faz |
| 2. Webhook | 2 | 30 min | ⏳ Você faz |
| 3. Contas Lojas | 3 | 1 h | ⏳ Você faz |
| 4. Screenshots | 4 | 2 h | ⏳ Você faz |
| 5. Gerar Builds | 5 | 1 h | ⏳ Você faz |
| 6. Submissão iOS | 6 | 30 min | ⏳ Você faz |
| 7. Submissão Android | 7 | 30 min | ⏳ Você faz |
| 8-10. Aprovação | 8-10 | Espera | ⏳ Automático |

---

## 💰 CUSTOS TOTAIS

| Item | Custo | Obrigatório |
|------|-------|------------|
| Domínio (.app) | R$ 80/ano | ✅ Sim |
| Apple Developer | $99/ano | ✅ Sim (iOS) |
| Google Play | $25 (único) | ✅ Sim (Android) |
| Hospedagem | Grátis (Vercel) | ✅ Sim |
| Stripe | 2.9% + R$0.30 | ✅ Por transação |
| **TOTAL INICIAL** | **~R$ 500** | |
| **POR MÊS** | **~R$ 40** | |

---

## ✅ CHECKLIST FINAL

- [ ] Domínio comprado
- [ ] DNS configurado
- [ ] Website hospedado
- [ ] Termos/Privacidade publicados
- [ ] Webhook Stripe configurado
- [ ] Conta Apple Developer criada
- [ ] Conta Google Play criada
- [ ] 5 screenshots prontos
- [ ] Descrição escrita
- [ ] Ícones prontos
- [ ] Build iOS gerado
- [ ] Build Android gerado
- [ ] Builds testados
- [ ] App Store: Build uploadado
- [ ] App Store: Informações preenchidas
- [ ] App Store: Submetido
- [ ] Google Play: Build uploadado
- [ ] Google Play: Informações preenchidas
- [ ] Google Play: Submetido
- [ ] Aguardando aprovação
- [ ] Lançado oficialmente 🎉

---

## 📈 RESULTADO FINAL

### Quando Completar Todas as Etapas:

**Status de Comercialização:** 100% ✅

**App disponível em:**
- ✅ App Store (iOS)
- ✅ Google Play (Android)
- ✅ Website (https://origo.app)

**Funcionalidades ativas:**
- ✅ Pagamentos Stripe (Pro/Enterprise)
- ✅ Entitlements (Features por plano)
- ✅ Compliance LGPD/GDPR
- ✅ Webhook de eventos
- ✅ 404 testes passando

**Pronto para:**
- ✅ Receber usuários
- ✅ Processar pagamentos
- ✅ Crescer organicamente
- ✅ Expandir funcionalidades

---

## 🚀 PRÓXIMOS PASSOS

1. **Hoje:** Compre domínio
2. **Amanhã:** Configure webhook
3. **Dia 3:** Crie contas nas lojas
4. **Dia 4:** Prepare screenshots
5. **Dia 5:** Gere builds
6. **Dia 6-7:** Submeta nas lojas
7. **Dia 8-10:** Aguarde aprovação
8. **Dia 11:** Lançe oficialmente! 🎉

---

**Quer que eu ajude em alguma etapa específica? Me avise qual e vou detalhar mais!**
