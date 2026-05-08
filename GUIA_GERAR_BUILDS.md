# 📱 GUIA: GERAR BUILDS PARA iOS E ANDROID

**Objetivo:** Criar versões compiladas do Origo para testar e lançar nas lojas

**Tempo estimado:** 30-60 minutos (primeira vez)

---

## OPÇÃO 1: TESTAR NO EXPO GO (MAIS RÁPIDO)

### O que é Expo Go?
É um app que permite testar seu app React Native no celular em tempo real, sem precisar compilar.

### Como usar:

**1. Instalar Expo Go no seu celular:**
- iOS: Abra App Store, procure "Expo Go", instale
- Android: Abra Google Play, procure "Expo Go", instale

**2. Gerar QR Code:**
```bash
cd /home/ubuntu/reluiz-business-app
pnpm qr
```

**3. Escanear QR Code:**
- Abra Expo Go no celular
- Clique em "Scan QR code"
- Aponte para o QR code no seu computador
- O app vai carregar em segundos

**Vantagens:**
- ✅ Rápido (segundos)
- ✅ Sem compilação
- ✅ Perfeito para testes
- ✅ Hot reload (atualiza em tempo real)

**Desvantagens:**
- ❌ Não pode submeter nas lojas
- ❌ Requer Expo Go instalado
- ❌ Algumas features nativas podem não funcionar

---

## OPÇÃO 2: BUILD PARA APP STORE (iOS)

### Pré-requisitos:
- Mac com Xcode instalado
- Conta Apple Developer ($99/ano)
- Certificado de distribuição
- Provisioning profile

### Passos:

**1. Instalar EAS CLI:**
```bash
npm install -g eas-cli
```

**2. Login na Expo:**
```bash
eas login
```
- Use suas credenciais da Expo (crie em expo.dev se não tiver)

**3. Gerar Build:**
```bash
cd /home/ubuntu/reluiz-business-app
eas build --platform ios --type release
```

**4. Aguardar compilação:**
- Pode levar 10-20 minutos
- Você receberá um link para download do IPA

**5. Fazer upload no App Store Connect:**
- Abra App Store Connect
- Vá para "Builds"
- Clique em "Upload build"
- Selecione o arquivo IPA

**6. Preencher informações:**
- Descrição
- Screenshots
- Palavras-chave
- Categoria
- Classificação etária

**7. Submeter para revisão:**
- Clique em "Submit for Review"
- Apple revisa em 1-2 dias

---

## OPÇÃO 3: BUILD PARA GOOGLE PLAY (Android)

### Pré-requisitos:
- Conta Google Play Developer ($25 único)
- Keystore assinado (vou criar para você)

### Passos:

**1. Instalar EAS CLI (se não tiver):**
```bash
npm install -g eas-cli
```

**2. Login na Expo:**
```bash
eas login
```

**3. Gerar Build:**
```bash
cd /home/ubuntu/reluiz-business-app
eas build --platform android --type release
```

**4. Aguardar compilação:**
- Pode levar 10-20 minutos
- Você receberá um link para download do APK/AAB

**5. Fazer upload no Google Play Console:**
- Abra Google Play Console
- Vá para "Release" → "Production"
- Clique em "Create new release"
- Selecione o arquivo AAB

**6. Preencher informações:**
- Descrição
- Screenshots
- Palavras-chave
- Categoria
- Classificação de conteúdo

**7. Submeter para revisão:**
- Clique em "Review"
- Google revisa em 2-4 horas

---

## OPÇÃO 4: BUILD COMPLETO (iOS + Android)

Se você quer gerar os dois ao mesmo tempo:

```bash
cd /home/ubuntu/reluiz-business-app
eas build --platform all --type release
```

Isso vai gerar:
- IPA para iOS (App Store)
- AAB para Android (Google Play)

---

## 📋 CHECKLIST PRÉ-BUILD

Antes de gerar o build, certifique-se de:

- [ ] Todas as chaves Stripe configuradas
- [ ] Versão do app atualizada (1.0.0)
- [ ] Logo customizada (Origo - anel com 3 nodes)
- [ ] Termos de Serviço e Privacidade prontos
- [ ] Testes passando (404/404)
- [ ] Sem erros de compilação
- [ ] App testado no Expo Go

---

## 🚨 TROUBLESHOOTING

### "Build falhou"
- Verifique se todas as dependências estão instaladas
- Execute `pnpm install`
- Tente novamente

### "Erro de certificado iOS"
- Verifique se o certificado está válido
- Regenere o certificado no Apple Developer

### "Erro de assinatura Android"
- Verifique se o keystore está correto
- Regenere o keystore se necessário

### "App não abre no Expo Go"
- Verifique se está na mesma rede WiFi
- Tente reabrir o Expo Go
- Gere um novo QR code

---

## 📊 COMPARAÇÃO DE OPÇÕES

| Opção | Tempo | Custo | Funcionalidade | Para Lançar |
|-------|-------|-------|----------------|------------|
| Expo Go | 1 min | Grátis | 95% | ❌ Não |
| Build iOS | 20 min | $99/ano | 100% | ✅ Sim |
| Build Android | 20 min | $25 | 100% | ✅ Sim |
| Build Completo | 40 min | $124/ano | 100% | ✅ Sim |

---

## 🎯 RECOMENDAÇÃO

1. **Primeiro:** Teste no Expo Go (rápido e fácil)
2. **Depois:** Gere builds para as lojas
3. **Finalmente:** Submeta para revisão

---

## 📞 PRÓXIMOS PASSOS

Quando você tiver os builds prontos:
1. Me avise
2. Vamos configurar as contas nas lojas
3. Vamos submeter para revisão
4. Aguardamos aprovação (3-7 dias)
5. Lançamos oficialmente! 🚀

---

**Quer que eu gere os builds para você agora?**
