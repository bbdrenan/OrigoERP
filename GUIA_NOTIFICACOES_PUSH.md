# 🔔 Guia: Notificações Push para Alertas de Ponto de Equilíbrio

Este guia explica como usar as notificações push do OrigoERP para alertar usuários quando o faturamento se aproxima do Ponto de Equilíbrio.

---

## 📌 O que São Notificações Push?

Notificações push são mensagens que aparecem na tela do dispositivo mesmo quando o app não está aberto. Elas aumentam o engajamento dos usuários ao avisar sobre eventos importantes.

No OrigoERP, usamos notificações push para:
- Alertar quando faturamento está abaixo do PE (CRÍTICO)
- Avisar quando faturamento está próximo ao PE (AVISO)
- Celebrar quando PE é atingido (SUCESSO)

---

## 🚀 Como Funciona

### Três Níveis de Alerta

**SAFE (Verde)**: Faturamento > 80% do PE
- Usuário está confortável, sem risco imediato
- Notificação enviada apenas se transitou de WARNING/CRITICAL

**WARNING (Amarelo)**: Faturamento entre 60-80% do PE
- Usuário está próximo ao PE, precisa aumentar vendas
- Notificação enviada diariamente (configurável)

**CRITICAL (Vermelho)**: Faturamento < 60% do PE
- Usuário está abaixo do PE, situação urgente
- Notificação enviada imediatamente

### Frequência de Notificações

Você pode configurar com que frequência o app verifica e envia notificações:

- **daily**: Verifica uma vez por dia (padrão)
- **weekly**: Verifica uma vez por semana
- **on-change**: Verifica sempre que o status muda

---

## 🔧 Implementação

### Passo 1: Adicionar Hook de Notificações

O hook `usePENotifications` já está criado em `hooks/use-pe-notifications.ts`. Ele gerencia:
- Verificação do status do PE
- Envio de notificações
- Controle de frequência

### Passo 2: Integrar no App

Adicione o componente `PENotificationSetup` no `app/_layout.tsx`:

```typescript
import { PENotificationSetup } from '@/components/pe-notification-setup';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <BusinessProvider>
          <PENotificationSetup /> {/* Adicionar aqui */}
          <Stack />
        </BusinessProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
```

### Passo 3: Configurar Permissões

O app solicita permissão automaticamente na primeira execução. Usuários podem ativar/desativar em "Configurações" > "Notificações".

---

## 🎯 Exemplos de Notificações

### Alerta Crítico
```
🚨 Alerta Crítico - Ponto de Equilíbrio
Você está abaixo do PE! Faturamento: R$ 3.500,00 / PE: R$ 5.000,00
```

### Aviso
```
⚠️ Aviso - Próximo ao Ponto de Equilíbrio
Você está em 72% do PE. Faturamento: R$ 3.600,00
```

### Sucesso
```
✅ Parabéns - Ponto de Equilíbrio Atingido
Você atingiu 85% do PE! Continue assim.
```

---

## ⚙️ Personalizar Notificações

### Mudar Frequência

No componente onde usa o hook:

```typescript
const { sendManualNotification } = usePENotifications({
  enabled: true,
  frequency: 'weekly', // Mudar para semanal
});
```

### Mudar Limiares

```typescript
const { sendManualNotification } = usePENotifications({
  enabled: true,
  thresholds: {
    safe: 90,      // > 90% (em vez de 80%)
    warning: 70,   // 70-90% (em vez de 60-80%)
    critical: 50,  // < 50% (em vez de < 60%)
  },
});
```

### Enviar Notificação Manual

```typescript
const { sendManualNotification } = usePENotifications();

// Enviar notificação customizada
sendManualNotification(
  'Título da Notificação',
  'Corpo da notificação com detalhes'
);
```

---

## 📱 Testar Notificações

### Em Desenvolvimento

Descomente a linha no `components/pe-notification-setup.tsx`:

```typescript
if (__DEV__) {
  sendManualNotification(
    '🧪 Teste de Notificação',
    'Esta é uma notificação de teste do OrigoERP'
  );
}
```

### No Expo Go

1. Abra o app no Expo Go
2. Saia do app (pressione home)
3. Aguarde a notificação aparecer
4. Clique na notificação para voltar ao app

### No Dispositivo Real

1. Instale o app via App Store ou Google Play
2. Vá para "Configurações" > "Notificações" > "OrigoERP"
3. Certifique-se de que notificações estão ativadas
4. Aguarde a notificação aparecer

---

## 🔐 Boas Práticas

**Não sobrecarregue com notificações**: Envie apenas quando realmente necessário. Muitas notificações causam desinstalação.

**Respeite a hora do usuário**: Evite notificações à noite. Considere usar horários comerciais (8h-18h).

**Personalize por usuário**: Alguns usuários podem querer notificações diárias, outros semanais. Adicione opção em Configurações.

**Teste em produção**: Sempre teste com dados reais antes de lançar.

---

## 🆘 Troubleshooting

**Problema**: Notificações não aparecem
**Solução**: Verifique se o usuário ativou notificações em "Configurações" > "Notificações" > "OrigoERP".

**Problema**: Notificações aparecem mas não fazem nada ao clicar
**Solução**: Verifique se o `PENotificationSetup` está adicionado no `_layout.tsx`.

**Problema**: Muitas notificações sendo enviadas
**Solução**: Aumente a frequência para `weekly` ou `on-change` em vez de `daily`.

---

## 📊 Monitorar Engajamento

Após lançar notificações, monitore:

- **Taxa de abertura**: Quantos usuários clicam na notificação
- **Taxa de retenção**: Usuários continuam usando o app
- **Feedback**: Usuários reclamam de muitas notificações?

Use o dashboard do app para coletar estas métricas.

---

## 🎯 Próximos Passos

1. **Integrar no app**: Adicione `PENotificationSetup` no `_layout.tsx`
2. **Testar localmente**: Descomente o teste em `pe-notification-setup.tsx`
3. **Testar em dispositivo**: Instale no celular e aguarde notificação
4. **Monitorar**: Acompanhe engajamento após lançamento

---

**Versão**: 1.0.0  
**Última atualização**: 09/05/2026  
**Desenvolvido por**: Manus AI
