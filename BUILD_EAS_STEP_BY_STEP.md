# 🏗️ Guia Passo a Passo - Build com EAS

## 📋 Pré-requisitos

### 1. Instalar EAS CLI
```bash
npm install -g eas-cli
# ou
pnpm add -g eas-cli
```

### 2. Fazer Login no Expo
```bash
eas login
```
Isso vai abrir seu navegador para autenticar.

### 3. Verificar Credenciais
```bash
# Verificar se está logado
eas whoami

# Deve mostrar seu email/usuário
```

---

## 🚀 Passo 1: Preparar o Projeto

### 1.1 Verificar Configurações
```bash
cd /home/ubuntu/reluiz-business-app

# Verificar se app.config.ts está correto
cat app.config.ts | grep -A 5 "name:"

# Verificar se eas.json existe
cat eas.json
```

### 1.2 Instalar Dependências
```bash
pnpm install
```

### 1.3 Verificar Erros
```bash
pnpm tsc --noEmit
pnpm lint
```

---

## 📱 Passo 2: Build para iOS (App Store)

### 2.1 Executar Build
```bash
eas build --platform ios --profile production
```

### 2.2 Monitorar Build
- Você verá um link para monitorar o progresso
- Tempo estimado: 10-15 minutos
- Você receberá um email quando terminar

### 2.3 Resultado
- ✅ Arquivo `.ipa` gerado
- ✅ Pronto para submissão na App Store

### 2.4 Submeter para App Store (Opcional)
```bash
eas submit --platform ios --latest
```

---

## 🤖 Passo 3: Build para Android (Google Play)

### 3.1 Executar Build
```bash
eas build --platform android --profile production
```

### 3.2 Monitorar Build
- Você verá um link para monitorar o progresso
- Tempo estimado: 10-15 minutos
- Você receberá um email quando terminar

### 3.3 Resultado
- ✅ Arquivo `.aab` (Android App Bundle) gerado
- ✅ Pronto para submissão no Google Play

### 3.4 Submeter para Google Play (Opcional)
```bash
eas submit --platform android --latest
```

---

## ⚡ Passo 4: Build para Ambas as Plataformas (Recomendado)

### 4.1 Executar Build Simultâneo
```bash
eas build --platform all --profile production
```

### 4.2 Monitorar Builds
- Você receberá links para monitorar ambos
- Tempo total: 15-20 minutos
- Você receberá emails quando terminarem

### 4.3 Resultado
- ✅ Arquivo `.ipa` para iOS
- ✅ Arquivo `.aab` para Android
- ✅ Ambos prontos para submissão

---

## 📋 Passo 5: Verificar Builds

### 5.1 Listar Builds
```bash
eas build:list
```

### 5.2 Detalhes de um Build
```bash
eas build:view <BUILD_ID>
```

### 5.3 Baixar Artefatos
```bash
# iOS
eas build:download <BUILD_ID> --platform ios

# Android
eas build:download <BUILD_ID> --platform android
```

---

## 🧪 Passo 6: Testar Antes de Submeter

### 6.1 Testar no iOS
```bash
# Instalar em dispositivo conectado
eas build --platform ios --profile preview --local

# Ou usar TestFlight (depois de submeter)
eas submit --platform ios
```

### 6.2 Testar no Android
```bash
# Instalar em dispositivo conectado
eas build --platform android --profile preview --local

# Ou usar Google Play Beta
eas submit --platform android
```

---

## 🎯 Passo 7: Submeter para Lojas

### 7.1 App Store (iOS)

#### Pré-requisitos
- Conta Apple Developer ($99/ano)
- Certificado de assinatura
- Provisioning profile

#### Submeter
```bash
eas submit --platform ios --latest
```

#### Informações Necessárias
- App Name
- Bundle ID
- Version
- Build Number
- Screenshots
- Description
- Keywords
- Support URL

### 7.2 Google Play (Android)

#### Pré-requisitos
- Conta Google Play ($25 uma vez)
- Keystore (chave de assinatura)

#### Submeter
```bash
eas submit --platform android --latest
```

#### Informações Necessárias
- App Name
- Package Name
- Version
- Build Number
- Screenshots
- Description
- Category
- Content Rating

---

## 📊 Passo 8: Monitorar Submissão

### 8.1 App Store
1. Acesse: https://appstoreconnect.apple.com
2. Vá para "My Apps"
3. Selecione seu app
4. Veja status da submissão
5. Tempo de aprovação: 24-48 horas

### 8.2 Google Play
1. Acesse: https://play.google.com/console
2. Vá para seu app
3. Veja status da submissão
4. Tempo de aprovação: 2-4 horas

---

## ✅ Checklist de Build

- [ ] Credenciais de Mixpanel configuradas
- [ ] Chaves Stripe configuradas
- [ ] `app.config.ts` atualizado com app name
- [ ] `eas.json` configurado corretamente
- [ ] Dependências instaladas (`pnpm install`)
- [ ] Sem erros TypeScript (`pnpm tsc --noEmit`)
- [ ] Sem erros de lint (`pnpm lint`)
- [ ] Versão incrementada em `app.config.ts`
- [ ] Build number incrementado
- [ ] Changelog atualizado
- [ ] Screenshots preparadas
- [ ] Descrição do app pronta
- [ ] Ícones do app prontos
- [ ] Splash screen pronto

---

## 🆘 Troubleshooting

### Build falhou
```bash
# Ver logs detalhados
eas build:view <BUILD_ID>

# Tentar novamente
eas build --platform ios --profile production --clear-cache
```

### Erro: "Credentials not found"
```bash
# Configurar credenciais
eas credentials

# Selecionar plataforma e configurar
```

### Erro: "Invalid app.config.ts"
```bash
# Validar configuração
eas build --platform ios --profile production --dry-run
```

### Build muito lento
- Aumentar `resourceClass` em `eas.json`
- Remover arquivos desnecessários
- Limpar cache: `eas build --clear-cache`

---

## 📞 Suporte

- **EAS Documentation**: https://docs.expo.dev/eas/
- **Build Guide**: https://docs.expo.dev/eas-update/getting-started/
- **Submit Guide**: https://docs.expo.dev/eas-submit/
- **Troubleshooting**: https://docs.expo.dev/eas/troubleshooting/

---

**Seu app está pronto para o mundo! 🌍**
