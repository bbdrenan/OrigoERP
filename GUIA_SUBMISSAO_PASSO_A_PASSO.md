# 🚀 Guia Passo a Passo: Submeter OrigoERP nas Lojas

Este guia fornece instruções detalhadas para submeter o OrigoERP na App Store (iOS) e Google Play (Android). Siga cada passo com atenção para garantir aprovação rápida.

---

## 📋 Pré-Requisitos (Antes de Começar)

### Contas Necessárias

Você precisará criar duas contas de desenvolvedor:

**Apple Developer Program** custa USD 99 por ano. Acesse [developer.apple.com](https://developer.apple.com) e clique em "Enroll". Você precisará de um Apple ID, número de cartão de crédito e informações da sua empresa ou pessoa física.

**Google Play Developer** custa USD 25 (pago uma única vez). Acesse [play.google.com/console](https://play.google.com/console) e clique em "Create account". Você precisará de uma conta Google e número de cartão de crédito.

### Documentos Necessários

Prepare os seguintes documentos antes de começar:

- **Política de Privacidade**: Documento explicando como você coleta e protege dados dos usuários. Recomendamos usar um gerador online como [termly.io](https://termly.io) ou [privacypolicygenerator.info](https://www.privacypolicygenerator.info).
- **Termos de Serviço**: Documento com as regras de uso do app. Também pode ser gerado online.
- **Descrição do App**: Texto de até 4000 caracteres descrevendo o OrigoERP.
- **Screenshots**: 5-6 imagens mostrando o app em ação (resoluções específicas para cada loja).
- **Ícone do App**: Imagem 1024x1024 PNG (já preparada em `assets/images/icon.png`).

---

## 🍎 Parte 1: Submissão na App Store (iOS)

### Passo 1: Preparar Certificados e Provisioning Profiles

A Apple exige certificados de assinatura para compilar o app. Acesse [developer.apple.com/account](https://developer.apple.com/account):

1. Clique em "Certificates, Identifiers & Profiles"
2. Selecione "Certificates" e clique em "+"
3. Escolha "Apple Distribution" e siga as instruções
4. Crie um "App ID" com o Bundle Identifier: `space.manus.origoerp.t20260509` (ou similar)
5. Crie um "Provisioning Profile" vinculado ao certificado e App ID

Salve o certificado e provisioning profile no seu computador.

### Passo 2: Atualizar Configuração do Projeto

Abra `app.config.ts` e atualize:

```typescript
const env = {
  appName: "OrigoERP",
  appSlug: "origoerp",
  logoUrl: "https://seu-bucket-s3.com/icon.png", // URL do logo no S3
  scheme: "manus20260509",
  iosBundleId: "space.manus.origoerp.t20260509",
  androidPackage: "space.manus.origoerp.t20260509",
};
```

Atualize também a versão em `package.json`:

```json
{
  "version": "1.0.0"
}
```

### Passo 3: Gerar Build para iOS

Execute o comando para gerar o build:

```bash
eas build --platform ios --auto-submit
```

Este comando irá:
1. Fazer upload do seu código para os servidores da Expo
2. Compilar o app para iOS
3. Assinar com seus certificados
4. Gerar um arquivo `.ipa` (app compilado)

**Tempo estimado**: 30-60 minutos. Você receberá um email quando o build estiver pronto.

### Passo 4: Acessar App Store Connect

Acesse [appstoreconnect.apple.com](https://appstoreconnect.apple.com) com sua conta Apple:

1. Clique em "My Apps"
2. Clique em "+" e selecione "New App"
3. Preencha os dados:
   - **Platform**: iOS
   - **Name**: OrigoERP
   - **Primary Language**: Portuguese (Brazil)
   - **Bundle ID**: Selecione o ID criado anteriormente
   - **SKU**: origoerp-001 (identificador único)

### Passo 5: Preencher Informações do App

Na tela do app, preencha cada seção:

**App Information:**
- **Subtitle**: "Gestão de Vendas e Estoque com IA"
- **Category**: Business
- **Privacy Policy URL**: https://origoerp.com.br/privacidade
- **Support URL**: https://origoerp.com.br/suporte

**Pricing and Availability:**
- **Pricing Tier**: Free (ou selecione um preço se for pago)
- **Countries/Regions**: Selecione Brasil e outros países desejados

**App Privacy:**
- Clique em "Manage" e responda o questionário de privacidade
- Confirme que não coleta dados sensíveis desnecessários

### Passo 6: Adicionar Screenshots e Preview

Na seção "Screenshots", adicione 5-6 imagens para cada tipo de dispositivo (iPhone 6.7", iPhone 6.1", iPad):

**Resolução para iPhone 6.7"**: 1284x2778 pixels
**Resolução para iPhone 6.1"**: 1170x2532 pixels

Recomendamos mostrar:
1. Dashboard com indicadores
2. Registro de vendas
3. Modo Consultor
4. Simulador de PE
5. Relatório em PDF

Para cada screenshot, adicione um texto descritivo (máx 170 caracteres) explicando o que o usuário vê.

### Passo 7: Preencher Descrição e Palavras-chave

**Description** (máx 4000 caracteres):

> OrigoERP é a solução completa para gestão de pequenos e médios negócios. Com um dashboard inteligente, você visualiza em tempo real: faturamento total, lucro líquido, ponto de equilíbrio e margem de lucro.
>
> **Modo Consultor IA**: Receba recomendações automáticas baseadas no seu histórico de vendas. O IA analisa seus dados e sugere o melhor rateio de produtos para atingir suas metas.
>
> **Recursos**: Dashboard em tempo real, Modo Consultor, Simulador de Ponto de Equilíbrio, Sincronização em nuvem, Relatórios em PDF, Segurança de dados.

**Keywords** (separadas por vírgula):

```
vendas, estoque, ERP, gestão, negócio, ponto de equilíbrio, consultor, IA, financeiro
```

### Passo 8: Selecionar Build e Submeter

Na seção "Build", selecione o build que você gerou no Passo 3. Clique em "Add" e escolha a versão mais recente.

Revise todas as informações e clique em "Submit for Review". A Apple levará 24-48 horas para revisar.

---

## 🤖 Parte 2: Submissão na Google Play (Android)

### Passo 1: Gerar Keystore para Assinatura

O Android exige um keystore (arquivo de chave) para assinar o app. Execute:

```bash
eas build --platform android --auto-submit
```

O Expo gerará automaticamente um keystore seguro e armazenará no servidor.

### Passo 2: Gerar Build para Android

Execute o comando:

```bash
eas build --platform android --auto-submit
```

Este comando irá:
1. Compilar o app para Android
2. Assinar com o keystore
3. Gerar um arquivo `.aab` (Android App Bundle)

**Tempo estimado**: 20-40 minutos.

### Passo 3: Acessar Google Play Console

Acesse [play.google.com/console](https://play.google.com/console) com sua conta Google:

1. Clique em "Create app"
2. Preencha os dados:
   - **App name**: OrigoERP
   - **Default language**: Portuguese (Brazil)
   - **App or game**: App
   - **Free or paid**: Free

### Passo 4: Preencher Informações do App

Na seção "App details", preencha:

**App name**: OrigoERP

**Short description**: Gestão de vendas e estoque com IA

**Full description**: (mesmo texto do iOS, máx 4000 caracteres)

**Category**: Business

**Contact email**: suporte@origoerp.com.br

**Privacy policy**: https://origoerp.com.br/privacidade

**Website**: https://origoerp.com.br

### Passo 5: Adicionar Screenshots e Imagens

Na seção "Screenshots", adicione 5-8 imagens:

**Resolução para Phone**: 1080x1920 pixels

Recomendamos as mesmas 5 imagens do iOS, redimensionadas para a resolução do Android.

Adicione também um **Feature Graphic** (1024x500 pixels) mostrando o app de forma atrativa.

### Passo 6: Classificação de Conteúdo

Na seção "Content rating", clique em "Manage" e responda o questionário IARC:

- **Violence**: No
- **Sexual content**: No
- **Profanity**: No
- **Alcohol/Tobacco**: No
- **Gambling**: No

Clique em "Save" e você receberá uma classificação automática.

### Passo 7: Configurar Preço e Distribuição

Na seção "Pricing and distribution":

- **Free or paid**: Free
- **Countries**: Selecione Brasil e outros países desejados
- **Targeted devices**: Selecione dispositivos Android (recomendamos Android 8.0+)

### Passo 8: Upload do Build

Na seção "Release", clique em "Create new release":

1. Selecione "Production"
2. Clique em "Upload" e selecione o arquivo `.aab` gerado no Passo 2
3. Revise as permissões e clique em "Review"
4. Clique em "Start rollout to Production"

O Google Play levará 2-4 horas para revisar (às vezes até 7 dias).

---

## ✅ Checklist de Submissão

Use este checklist para garantir que tudo está pronto:

| Item | App Store | Google Play |
|------|-----------|------------|
| Conta criada | ✓ | ✓ |
| Certificados/Keystore | ✓ | ✓ |
| Build gerado | ✓ | ✓ |
| Informações do app preenchidas | ✓ | ✓ |
| Screenshots adicionadas | ✓ | ✓ |
| Descrição e palavras-chave | ✓ | ✓ |
| Política de Privacidade | ✓ | ✓ |
| Termos de Serviço | ✓ | ✓ |
| Classificação de conteúdo | ✓ | ✓ |
| Build selecionado | ✓ | ✓ |
| Submetido para revisão | ✓ | ✓ |

---

## 📊 Timeline Esperado

| Etapa | Tempo |
|-------|-------|
| Preparação de contas | 1-2 dias |
| Geração de certificados | 1 hora |
| Build para iOS | 1-2 horas |
| Build para Android | 1-2 horas |
| Preenchimento de informações | 2-3 horas |
| Submissão na App Store | 24-48h para aprovação |
| Submissão na Google Play | 2-4h até 7 dias |
| **Total até lançamento** | **3-5 dias** |

---

## 🆘 Problemas Comuns e Soluções

**Problema**: "Certificate not found"
**Solução**: Certifique-se de que o certificado está válido e não expirou. Crie um novo se necessário.

**Problema**: "Build rejected due to privacy issues"
**Solução**: Revise sua Política de Privacidade e certifique-se de que está clara sobre coleta de dados.

**Problema**: "Screenshots don't meet requirements"
**Solução**: Verifique a resolução exata (não redimensione manualmente) e certifique-se de que mostram o app funcionando.

**Problema**: "App rejected for using private APIs"
**Solução**: Certifique-se de que está usando apenas APIs públicas do Expo e React Native.

---

## 🎉 Após Aprovação

Quando seu app for aprovado em ambas as lojas, você poderá:

1. **Compartilhar links de download**: Distribua os links da App Store e Google Play
2. **Monitorar downloads**: Use o dashboard de cada loja para acompanhar estatísticas
3. **Responder reviews**: Interaja com usuários que deixam avaliações
4. **Lançar atualizações**: Submeta novas versões com novas funcionalidades

---

**Versão**: 1.0.0  
**Última atualização**: 09/05/2026  
**Desenvolvido por**: Manus AI
