# Guia Completo: Gerar Builds Finais (iOS e Android)

## 📋 Pré-requisitos

### Para Ambos
- [ ] Conta Expo (https://expo.dev)
- [ ] EAS CLI instalado: `npm install -g eas-cli`
- [ ] Projeto OrigoERP pronto
- [ ] Git configurado

### Para iOS
- [ ] Conta Apple Developer ($99/ano)
- [ ] Mac com Xcode (ou usar EAS Build na nuvem)
- [ ] Certificados Apple

### Para Android
- [ ] Conta Google Play Developer ($25 único)
- [ ] Keystore gerado
- [ ] Credenciais Google Play

## 🚀 Passo 1: Preparar Projeto

### 1.1 Verificar `app.config.ts`
```typescript
// app.config.ts
export default {
  name: 'OrigoERP',
  slug: 'reluiz-business-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'manus...',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'space.manus.reluiz.business.app',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
    },
    package: 'space.manus.reluiz.business.app',
  },
};
```

### 1.2 Atualizar Versão
```bash
# Aumentar versão em app.config.ts
# Exemplo: 1.0.0 → 1.0.1
```

### 1.3 Verificar Assets
- [ ] `assets/images/icon.png` (1024x1024)
- [ ] `assets/images/splash-icon.png` (1024x1024)
- [ ] `assets/images/android-icon-foreground.png` (1080x1080)
- [ ] `assets/images/android-icon-background.png` (1080x1080)

## 🔑 Passo 2: Configurar EAS

### 2.1 Login no EAS
```bash
eas login
# Ou
eas login --email seu@email.com
```

### 2.2 Inicializar Projeto
```bash
cd /home/ubuntu/reluiz-business-app
eas init
# Selecione seu projeto Expo
```

### 2.3 Criar `eas.json`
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
        "appleTeamId": "SEU_TEAM_ID",
        "appleId": "seu@email.com",
        "appleIdPassword": "@keychain:OrigoERP_Apple_Password"
      },
      "android": {
        "serviceAccount": "path/to/service-account.json",
        "track": "internal"
      }
    }
  }
}
```

## 🤖 Passo 3: Gerar Build Android

### 3.1 Gerar Keystore (Primeira Vez)
```bash
eas build:configure
# Selecione Android
# Deixe EAS gerar o keystore automaticamente
```

### 3.2 Build para Google Play
```bash
eas build --platform android --auto-submit
# Ou sem auto-submit:
eas build --platform android
```

### 3.3 Monitorar Build
```bash
# Ver status
eas build:list

# Ver logs
eas build:view <build-id>
```

**Tempo estimado**: 15-30 minutos

### 3.4 Resultado
- Arquivo APK gerado
- Enviado para Google Play (se auto-submit)
- Link de download disponível

## 🍎 Passo 4: Gerar Build iOS

### 4.1 Configurar Certificados (Primeira Vez)
```bash
eas build:configure
# Selecione iOS
# Deixe EAS gerar certificados automaticamente
```

### 4.2 Build para App Store
```bash
eas build --platform ios --auto-submit
# Ou sem auto-submit:
eas build --platform ios
```

### 4.3 Monitorar Build
```bash
# Ver status
eas build:list

# Ver logs
eas build:view <build-id>
```

**Tempo estimado**: 20-40 minutos

### 4.4 Resultado
- Arquivo IPA gerado
- Enviado para App Store (se auto-submit)
- Link de download disponível

## 📱 Passo 5: Submeter no Google Play

### 5.1 Acessar Google Play Console
1. Acesse https://play.google.com/console
2. Selecione seu app
3. Vá para **Releases** → **Production**

### 5.2 Criar Release
1. Clique em **Create new release**
2. Selecione o APK/AAB gerado
3. Adicione **Release notes** em português
4. Clique em **Review**
5. Clique em **Confirm rollout to production**

### 5.3 Aguardar Aprovação
- **Tempo**: 2-4 horas (geralmente)
- Você receberá email de confirmação
- App aparecerá na Play Store

## 🍎 Passo 6: Submeter na App Store

### 6.1 Acessar App Store Connect
1. Acesse https://appstoreconnect.apple.com
2. Selecione seu app
3. Vá para **Testflight** → **Builds**

### 6.2 Submeter para Review
1. Clique em **Submit for Review**
2. Preencha informações:
   - Descrição
   - Palavras-chave
   - Screenshots
   - Notas de lançamento
3. Clique em **Submit**

### 6.3 Aguardar Aprovação
- **Tempo**: 24-48 horas (geralmente)
- Você receberá email de status
- App aparecerá na App Store

## 📊 Passo 7: Monitorar Lançamento

### 7.1 Google Play
```bash
# Ver estatísticas
# Acesse: https://play.google.com/console → Analytics
```

Métricas importantes:
- Downloads
- Ratings
- Crashes
- ANRs (Application Not Responding)

### 7.2 App Store
```bash
# Ver estatísticas
# Acesse: https://appstoreconnect.apple.com → Analytics
```

Métricas importantes:
- Impressões
- Conversões
- Downloads
- Ratings

## 🔄 Passo 8: Atualizar Versão

### 8.1 Novo Build
```bash
# Aumentar versão em app.config.ts
# Exemplo: 1.0.0 → 1.0.1

# Fazer commit
git add .
git commit -m "Bump version to 1.0.1"
git push

# Gerar novo build
eas build --platform android --auto-submit
eas build --platform ios --auto-submit
```

### 8.2 Submeter Novo Build
- Repetir passos 5 e 6
- Mesmo processo de aprovação

## ✅ Checklist: Build Android

- [ ] Keystore gerado
- [ ] `eas.json` configurado
- [ ] Build concluído
- [ ] APK/AAB disponível
- [ ] Submetido no Google Play
- [ ] Aprovado
- [ ] Publicado

## ✅ Checklist: Build iOS

- [ ] Certificados gerados
- [ ] `eas.json` configurado
- [ ] Build concluído
- [ ] IPA disponível
- [ ] Submetido na App Store
- [ ] Aprovado
- [ ] Publicado

## 🆘 Troubleshooting

### Build falha
```bash
# Limpar cache
rm -rf node_modules
npm install

# Verificar logs
eas build:view <build-id>
```

### Erro: "Invalid credentials"
- Verifique email/senha Apple
- Regenere credenciais
- Use app-specific password para Apple

### Erro: "Certificate expired"
- Regenere certificados
- Execute: `eas credentials`

### App rejeitado na App Store
- Leia feedback da Apple
- Corrija problemas
- Resubmeta

## 📞 Suporte

- EAS Build Docs: https://docs.expo.dev/build/introduction/
- Google Play Docs: https://developer.android.com/distribute/best-practices/launch
- App Store Docs: https://developer.apple.com/app-store/review/guidelines/

## 🎉 Sucesso!

Seu app está agora disponível em:
- 🤖 Google Play: https://play.google.com/store/apps/details?id=space.manus.reluiz.business.app
- 🍎 App Store: https://apps.apple.com/app/id...

Parabéns! 🚀
