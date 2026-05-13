# 🔨 Guia de Build com EAS - OrigoERP

## 📋 Pré-requisitos

### 1. Conta Expo
- Criar conta em [expo.dev](https://expo.dev)
- Confirmar email
- Fazer login

### 2. EAS CLI
```bash
# Instalar globalmente
npm install -g eas-cli

# Ou com yarn
yarn global add eas-cli

# Verificar instalação
eas --version
```

### 3. Contas de Desenvolvedor
- **Apple Developer**: https://developer.apple.com ($99/ano)
- **Google Play**: https://play.google.com/console ($25 único)

---

## 🔧 Configuração Inicial

### Passo 1: Login no EAS
```bash
eas login
# Será aberto navegador para autenticação
# Confirme com suas credenciais Expo
```

### Passo 2: Configurar Projeto
```bash
cd /home/ubuntu/reluiz-business-app

# Inicializar EAS
eas build:configure

# Será criado arquivo eas.json
```

### Passo 3: Verificar eas.json
```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "distribution": "store"
    }
  },
  "submit": {
    "production": {
      "ios": {
        "ascAppId": "YOUR_APP_ID"
      },
      "android": {
        "serviceAccount": "path/to/service-account.json"
      }
    }
  }
}
```

---

## 🍎 Build para iOS (App Store)

### Passo 1: Preparar Certificados

#### Opção A: Deixar EAS Gerenciar (Recomendado)
```bash
# EAS criará certificados automaticamente
# Nenhuma ação necessária
```

#### Opção B: Usar Certificados Existentes
```bash
# Se você já tem certificados
eas credentials

# Selecione iOS
# Escolha "Use existing credentials"
# Forneça certificado e provisioning profile
```

### Passo 2: Build para Produção
```bash
# Build para App Store
eas build --platform ios --auto-submit

# Ou sem auto-submit (para revisar antes)
eas build --platform ios
```

### Passo 3: Monitorar Build
```bash
# Ver status do build
eas build:list

# Ver detalhes de um build específico
eas build:view <BUILD_ID>

# Ver logs
eas build:logs <BUILD_ID>
```

### Passo 4: Submeter para App Store (se não auto-submit)
```bash
# Submeter build para review
eas submit --platform ios --latest

# Ou especificar build ID
eas submit --platform ios --id <BUILD_ID>
```

### Passo 5: Acompanhar Review
1. Acesse [App Store Connect](https://appstoreconnect.apple.com)
2. Vá para seu app
3. Selecione "App Store" → "Versões"
4. Veja status do review (24-48 horas)

---

## 🤖 Build para Android (Google Play)

### Passo 1: Preparar Chave de Assinatura

#### Opção A: Deixar EAS Gerenciar (Recomendado)
```bash
# EAS criará chave automaticamente
# Nenhuma ação necessária
```

#### Opção B: Usar Chave Existente
```bash
# Se você já tem chave de assinatura
eas credentials

# Selecione Android
# Escolha "Use existing credentials"
# Forneça keystore file
```

### Passo 2: Build para Produção
```bash
# Build para Google Play
eas build --platform android --auto-submit

# Ou sem auto-submit (para revisar antes)
eas build --platform android
```

### Passo 3: Monitorar Build
```bash
# Ver status do build
eas build:list

# Ver detalhes de um build específico
eas build:view <BUILD_ID>

# Ver logs
eas build:logs <BUILD_ID>
```

### Passo 4: Submeter para Google Play (se não auto-submit)
```bash
# Configurar Google Play Service Account
# 1. Acesse Google Cloud Console
# 2. Crie novo projeto
# 3. Ative Google Play API
# 4. Crie Service Account
# 5. Baixe JSON key

# Submeter build
eas submit --platform android --latest

# Ou especificar build ID
eas submit --platform android --id <BUILD_ID>
```

### Passo 5: Acompanhar Review
1. Acesse [Google Play Console](https://play.google.com/console)
2. Vá para seu app
3. Selecione "Release" → "Production"
4. Veja status do review (2-3 horas)

---

## 📱 Build para Ambas as Plataformas

### Opção 1: Sequential (Uma por vez)
```bash
# iOS
eas build --platform ios --auto-submit

# Aguarde conclusão (10-15 min)

# Android
eas build --platform android --auto-submit
```

### Opção 2: Paralelo (Simultâneo)
```bash
# Ambas ao mesmo tempo
eas build --platform all --auto-submit

# Tempo total: ~15-20 minutos
```

---

## 🧪 Build para Testing (TestFlight/Google Play Beta)

### iOS - TestFlight
```bash
# Build para TestFlight
eas build --platform ios --profile preview

# Será enviado automaticamente para TestFlight
# Disponível em 24-48 horas
```

### Android - Google Play Beta
```bash
# Build para Google Play Beta
eas build --platform android --profile preview

# Será enviado automaticamente para Google Play
# Disponível em 2-3 horas
```

---

## 🐛 Troubleshooting

### Erro: "Build failed"
```bash
# Ver logs detalhados
eas build:logs <BUILD_ID>

# Verificar erros TypeScript
pnpm tsc --noEmit

# Verificar erros de lint
pnpm lint

# Limpar cache
rm -rf node_modules
pnpm install
```

### Erro: "Certificado expirado"
```bash
# Renovar certificados
eas credentials

# Selecione plataforma
# Escolha "Revoke credentials"
# EAS criará novos certificados
```

### Erro: "Versão já existe"
```bash
# Incrementar versão em app.config.ts
# Exemplo: 1.0.0 → 1.0.1

# Fazer novo build
eas build --platform ios --auto-submit
```

### Build muito lento
```bash
# Verificar fila de builds
eas build:list

# Aguardar outros builds terminarem
# Ou usar máquina mais potente
```

---

## 📊 Monitorar Builds

### Ver Todos os Builds
```bash
eas build:list

# Filtrar por plataforma
eas build:list --platform ios
eas build:list --platform android

# Filtrar por status
eas build:list --status finished
eas build:list --status in-queue
```

### Ver Detalhes de Um Build
```bash
eas build:view <BUILD_ID>

# Mostra:
# - Status
# - Plataforma
# - Versão
# - Tempo de build
# - URL do artefato
```

### Baixar Artefato
```bash
# iOS (IPA)
eas build:download <BUILD_ID> --path ./

# Android (AAB/APK)
eas build:download <BUILD_ID> --path ./
```

---

## ✅ Checklist Pré-Build

- [ ] Versão atualizada em `app.config.ts`
- [ ] Todos os testes passando (`pnpm test`)
- [ ] Sem erros TypeScript (`pnpm tsc --noEmit`)
- [ ] Sem erros de lint (`pnpm lint`)
- [ ] Logo e ícones corretos
- [ ] Splash screen configurado
- [ ] Descrição do app atualizada
- [ ] Privacy Policy URL configurada
- [ ] Support URL configurada
- [ ] Certificados/Chaves válidas
- [ ] Credenciais EAS configuradas
- [ ] eas.json atualizado

---

## 📈 Timeline Estimado

| Etapa | Tempo |
|-------|-------|
| Configuração inicial | 5-10 min |
| Build iOS | 10-15 min |
| Build Android | 10-15 min |
| App Store Review | 24-48 horas |
| Google Play Review | 2-3 horas |
| **Total** | **2-3 dias** |

---

## 🎯 Próximos Passos

1. ✅ Configurar EAS
2. ✅ Fazer build iOS
3. ✅ Fazer build Android
4. ✅ Submeter para App Store
5. ✅ Submeter para Google Play
6. ✅ Monitorar reviews
7. ✅ Lançamento oficial

---

## 📞 Suporte

- **Documentação EAS**: https://docs.expo.dev/eas/
- **Documentação Expo**: https://docs.expo.dev/
- **Community**: https://forums.expo.dev/
- **Discord**: https://discord.gg/expo

---

**Boa sorte com seu build! 🚀**
