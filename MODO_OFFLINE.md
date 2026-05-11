# 📡 Modo Offline - OrigoERP

## O que é Modo Offline?

O Modo Offline permite que o OrigoERP funcione completamente sem conexão com a internet. Todos os dados são armazenados localmente no dispositivo e sincronizados automaticamente quando a conexão retorna.

---

## Funcionalidades Disponíveis Offline

### ✅ Totalmente Funcional Offline:
- Criar vendas
- Editar produtos
- Registrar custos
- Visualizar dashboard
- Gerar relatórios
- Simular Ponto de Equilíbrio
- Acessar histórico de simulações
- Consultar backups

### 🔄 Sincronização Automática:
- Quando a conexão retorna, os dados são sincronizados automaticamente
- Conflitos são resolvidos automaticamente (última versão vence)
- Notificação visual de sincronização em progresso

### ❌ Requer Conexão:
- Login/Logout (primeira vez)
- Atualizar dados do servidor
- Enviar notificações WhatsApp
- Fazer backup na nuvem

---

## Como Funciona

### 1. Armazenamento Local

Todos os dados são armazenados em `AsyncStorage`:

```typescript
// Dados armazenados localmente
- sales (vendas)
- products (produtos)
- costs (custos)
- settings (configurações)
- backups (backups locais)
- simulations (simulações)
```

### 2. Detecção de Conexão

O app monitora a conexão em tempo real:

```typescript
import { useNetInfo } from '@react-native-community/netinfo';

const { isConnected } = useNetInfo();

if (!isConnected) {
  // Modo offline ativado
}
```

### 3. Sincronização Automática

Quando a conexão retorna:

```typescript
useEffect(() => {
  if (isConnected && hasOfflineChanges) {
    syncWithServer();
  }
}, [isConnected]);
```

---

## Implementação Técnica

### Hook de Sincronização

```typescript
export function useSyncManager() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [pendingChanges, setPendingChanges] = useState(0);

  const syncWithServer = async () => {
    setIsSyncing(true);
    try {
      // Enviar dados locais para servidor
      await uploadLocalData();
      // Baixar dados do servidor
      await downloadServerData();
      // Marcar como sincronizado
      setLastSync(new Date());
      setPendingChanges(0);
    } finally {
      setIsSyncing(false);
    }
  };

  return { isSyncing, lastSync, pendingChanges, syncWithServer };
}
```

### Indicador de Status Offline

```typescript
export function OfflineIndicator() {
  const { isConnected } = useNetInfo();

  if (isConnected) return null;

  return (
    <View className="bg-yellow-100 p-2">
      <Text className="text-yellow-900 text-center font-semibold">
        📡 Modo Offline - Dados sincronizarão quando a conexão retornar
      </Text>
    </View>
  );
}
```

---

## Estratégia de Sincronização

### Conflitos

Quando há conflitos entre dados locais e do servidor:

1. **Última modificação vence**: O dado mais recente é mantido
2. **Timestamp**: Cada dado tem um `updatedAt` para comparação
3. **Merge inteligente**: Dados diferentes são mesclados

### Exemplo:

```typescript
// Dados locais
{ id: 1, name: 'Produto A', price: 100, updatedAt: '2026-05-11T10:00:00' }

// Dados do servidor
{ id: 1, name: 'Produto A', price: 120, updatedAt: '2026-05-11T11:00:00' }

// Resultado (servidor vence por ser mais recente)
{ id: 1, name: 'Produto A', price: 120, updatedAt: '2026-05-11T11:00:00' }
```

---

## Testes de Modo Offline

### Testar Localmente

```bash
# Simular perda de conexão (Chrome DevTools)
1. Abra DevTools (F12)
2. Vá para Network
3. Mude "Throttling" para "Offline"
4. Teste as funcionalidades
5. Mude de volta para "Online"
6. Verifique se a sincronização acontece
```

### Checklist de Testes

- [ ] Criar venda offline
- [ ] Editar produto offline
- [ ] Registrar custo offline
- [ ] Visualizar dashboard offline
- [ ] Gerar relatório offline
- [ ] Voltar online e verificar sincronização
- [ ] Verificar se não há dados duplicados
- [ ] Verificar se conflitos foram resolvidos

---

## Limitações Conhecidas

1. **Primeira sincronização**: Pode levar mais tempo (sincronização completa)
2. **Conflitos complexos**: Alguns conflitos podem exigir ação manual
3. **Dados muito grandes**: Sincronização de muitos dados pode ser lenta
4. **Espaço em disco**: Dispositivos com pouco espaço podem ter problemas

---

## Melhores Práticas

### ✅ Faça:
- Verificar conexão antes de operações críticas
- Mostrar indicador de sincronização
- Permitir que o usuário force sincronização manual
- Manter backups locais regulares
- Testar modo offline regularmente

### ❌ Não Faça:
- Assumir que há sempre conexão
- Perder dados locais sem sincronizar
- Mostrar muitos alertas de sincronização
- Forçar o usuário a ir online
- Ignorar conflitos de dados

---

## Troubleshooting

### Dados não sincronizam

```typescript
// Verificar se há dados pendentes
const pendingChanges = await AsyncStorage.getItem('pending_changes');
console.log('Mudanças pendentes:', pendingChanges);

// Forçar sincronização manual
await syncWithServer();
```

### Conflitos não resolvem

```typescript
// Limpar dados locais e fazer download completo
await AsyncStorage.removeItem('sales');
await downloadServerData();
```

### Modo offline não ativa

```typescript
// Verificar conexão
import { useNetInfo } from '@react-native-community/netinfo';
const { isConnected, isInternetReachable } = useNetInfo();
console.log('Conectado:', isConnected, 'Internet:', isInternetReachable);
```

---

## Próximas Melhorias

1. **Sincronização Seletiva**: Escolher quais dados sincronizar
2. **Histórico de Sincronização**: Ver quando cada dado foi sincronizado
3. **Resolução Manual de Conflitos**: Interface para resolver conflitos complexos
4. **Compressão de Dados**: Reduzir tamanho dos dados offline
5. **Criptografia Local**: Proteger dados sensíveis offline

---

**Versão**: 1.0.0  
**Última atualização**: 11/05/2026  
**Desenvolvido por**: Manus AI
