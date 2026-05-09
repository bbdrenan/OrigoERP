# 📱 Checklist de Submissão nas Lojas - OrigoERP

## ✅ Pré-Requisitos

### Contas Necessárias
- [ ] Conta Apple Developer ($99/ano)
- [ ] Conta Google Play Developer ($25 única vez)
- [ ] Conta Stripe (para pagamentos)
- [ ] Domínio .com.br registrado (origoerp.com.br)

### Documentos Necessários
- [ ] Política de Privacidade (em português)
- [ ] Termos de Serviço (em português)
- [ ] Descrição do app (máx 4000 caracteres)
- [ ] Changelog (histórico de versões)

---

## 🍎 Submissão na App Store (iOS)

### 1. Preparação do Projeto
- [ ] Atualizar versão em `app.config.ts` (ex: 1.0.0)
- [ ] Atualizar `bundleIdentifier` em `app.config.ts`
- [ ] Verificar `iosBundleId` está correto
- [ ] Gerar certificados e provisioning profiles no Apple Developer

### 2. Build para iOS
```bash
eas build --platform ios --auto-submit
```
- [ ] Executar comando de build
- [ ] Esperar build completar (30-60 min)
- [ ] Verificar se build foi bem-sucedido

### 3. Submissão na App Store Connect
- [ ] Acessar App Store Connect
- [ ] Criar novo app (se necessário)
- [ ] Preencher informações:
  - [ ] Nome do app: "OrigoERP"
  - [ ] Descrição: "Gestão completa de vendas e estoque com IA"
  - [ ] Categoria: Business
  - [ ] Palavras-chave: vendas, estoque, ERP, gestão
  - [ ] Suporte: https://origoerp.com.br/suporte
  - [ ] Política de Privacidade: https://origoerp.com.br/privacidade
  - [ ] Termos de Serviço: https://origoerp.com.br/termos

### 4. Informações de Classificação
- [ ] Preencher questionário de classificação
- [ ] Selecionar idade mínima (4+)
- [ ] Confirmar sem conteúdo inapropriado

### 5. Screenshots e Preview
- [ ] Preparar 5-6 screenshots por idioma
- [ ] Resolução: 1242x2208 (iPhone)
- [ ] Mostrar: Dashboard, Vendas, Indicadores, Modo Consultor
- [ ] Adicionar textos descritivos em cada screenshot

### 6. Ícone e Splash Screen
- [ ] Ícone: 1024x1024 PNG (sem cantos arredondados)
- [ ] Splash screen: 1242x2208 PNG
- [ ] Ambos já configurados em `assets/images/`

### 7. Submissão Final
- [ ] Revisar todas as informações
- [ ] Aceitar termos e condições
- [ ] Enviar para revisão
- [ ] Aguardar aprovação (24-48h)

---

## 🤖 Submissão na Google Play

### 1. Preparação do Projeto
- [ ] Atualizar versão em `app.config.ts`
- [ ] Verificar `androidPackage` está correto
- [ ] Gerar keystore para assinatura

### 2. Build para Android
```bash
eas build --platform android --auto-submit
```
- [ ] Executar comando de build
- [ ] Esperar build completar (20-40 min)
- [ ] Verificar se build foi bem-sucedido

### 3. Submissão no Google Play Console
- [ ] Acessar Google Play Console
- [ ] Criar novo app
- [ ] Preencher informações:
  - [ ] Nome do app: "OrigoERP"
  - [ ] Descrição curta: "Gestão de vendas e estoque com IA"
  - [ ] Descrição completa: (máx 4000 caracteres)
  - [ ] Categoria: Business
  - [ ] Classificação de conteúdo: Completa
  - [ ] Email de contato: suporte@origoerp.com.br

### 4. Conteúdo do App
- [ ] Idioma padrão: Português (Brasil)
- [ ] País de origem: Brasil
- [ ] Endereço de privacidade: https://origoerp.com.br/privacidade
- [ ] Endereço de website: https://origoerp.com.br

### 5. Screenshots e Imagens
- [ ] Preparar 5-8 screenshots
- [ ] Resolução: 1080x1920 (Android)
- [ ] Ícone do app: 512x512 PNG
- [ ] Banner de feature: 1024x500 PNG

### 6. Classificação de Conteúdo
- [ ] Preencher questionário IARC
- [ ] Responder sobre conteúdo violento, sexual, etc.
- [ ] Confirmar classificação

### 7. Preço e Distribuição
- [ ] Selecionar "Gratuito" (ou Premium depois)
- [ ] Selecionar países onde distribuir
- [ ] Aceitar termos de desenvolvedor

### 8. Submissão Final
- [ ] Revisar todas as informações
- [ ] Enviar para revisão
- [ ] Aguardar aprovação (2-4h até 7 dias)

---

## 📋 Informações Adicionais

### Descrição do App (para ambas as lojas)

**Título:** OrigoERP - Gestão de Vendas e Estoque

**Descrição Curta:**
Gerencie seu negócio com inteligência artificial. Dashboard em tempo real, Modo Consultor IA e Ponto de Equilíbrio.

**Descrição Completa:**
OrigoERP é a solução completa para gestão de pequenos e médios negócios. Com um dashboard inteligente, você visualiza em tempo real:

✓ Faturamento total
✓ Lucro líquido
✓ Ponto de Equilíbrio
✓ Margem de Lucro
✓ Ticket Médio

**Modo Consultor IA:**
Receba recomendações automáticas baseadas no seu histórico de vendas. O IA analisa seus dados e sugere:
- Melhor rateio de produtos para atingir metas
- Cenários de simulação (E se aumentar custos?)
- Estratégias para aumentar lucro

**Recursos:**
- 📊 Dashboard com indicadores em tempo real
- 🧠 Modo Consultor com IA
- 🎯 Simulador de Ponto de Equilíbrio
- 📱 Sincronização entre dispositivos
- 💾 Backup automático em nuvem
- 📈 Relatórios em PDF
- 🔒 Segurança de dados com criptografia

Ideal para:
- Donos de pequenos negócios
- Consultores de vendas
- Gerentes de loja
- Empreendedores

---

## 🔐 Segurança e Conformidade

- [ ] Política de Privacidade LGPD compliant
- [ ] Termos de Serviço atualizados
- [ ] Dados criptografados em trânsito (HTTPS)
- [ ] Dados criptografados em repouso
- [ ] Sem coleta de dados pessoais desnecessários
- [ ] Opção de deletar conta

---

## 📊 Métricas de Sucesso Pós-Lançamento

Após lançamento, monitorar:
- [ ] Downloads por dia
- [ ] Taxa de retenção (7 dias, 30 dias)
- [ ] Avaliações e reviews
- [ ] Crashes e erros
- [ ] Performance do app
- [ ] Feedback dos usuários

---

## 🚀 Timeline Estimado

| Etapa | Tempo |
|-------|-------|
| Preparação de contas | 1-2 dias |
| Build para iOS | 1-2 horas |
| Build para Android | 1-2 horas |
| Submissão na App Store | 24-48h para aprovação |
| Submissão na Google Play | 2-4h até 7 dias |
| **Total** | **3-5 dias** |

---

## 📞 Suporte

Para dúvidas sobre submissão:
- Apple: https://developer.apple.com/support/
- Google: https://support.google.com/googleplay/
- Expo: https://docs.expo.dev/submit/

---

**Status:** ✅ Pronto para submissão
**Última atualização:** 09/05/2026
