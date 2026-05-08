# 📚 Exemplos de Uso: DigitalOcean Spaces no Origo

Agora que suas credenciais estão configuradas, veja como usar o DigitalOcean Spaces no app!

---

## 1️⃣ Testar Conexão

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

// Testar se está conectado
const isConnected = await digitalOceanSpaces.testConnection();
console.log(isConnected ? '✅ Conectado!' : '❌ Desconectado');
```

---

## 2️⃣ Fazer Upload de Arquivo

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

// Upload de imagem
const file = new File(['...'], 'foto.jpg', { type: 'image/jpeg' });
const url = await digitalOceanSpaces.upload(file, 'fotos/');

console.log('Arquivo disponível em:', url);
// Resultado: https://origo-backup.sfo3.digitaloceanspaces.com/fotos/1234567890-foto.jpg
```

---

## 3️⃣ Fazer Backup de Dados

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

// Dados do app
const appData = {
  vendas: [
    { id: 1, valor: 100, data: '2024-01-15' },
    { id: 2, valor: 250, data: '2024-01-16' },
  ],
  produtos: [
    { id: 1, nome: 'Produto A', estoque: 50 },
  ],
};

// Fazer backup
const backupUrl = await digitalOceanSpaces.backup(appData, 'dados-origo');

console.log('Backup criado em:', backupUrl);
// Resultado: https://origo-backup.sfo3.digitaloceanspaces.com/backups/dados-origo-2024-01-15.json
```

---

## 4️⃣ Restaurar Dados de Backup

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

// URL do backup
const backupUrl = 'https://origo-backup.sfo3.digitaloceanspaces.com/backups/dados-origo-2024-01-15.json';

// Restaurar dados
const restoredData = await digitalOceanSpaces.restore(backupUrl);

console.log('Dados restaurados:', restoredData);
// Resultado: { vendas: [...], produtos: [...] }
```

---

## 5️⃣ Verificar se Arquivo Existe

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

const exists = await digitalOceanSpaces.fileExists('fotos/1234567890-foto.jpg');

if (exists) {
  console.log('✅ Arquivo existe!');
} else {
  console.log('❌ Arquivo não encontrado');
}
```

---

## 6️⃣ Deletar Arquivo

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

// Deletar arquivo
await digitalOceanSpaces.delete('fotos/1234567890-foto.jpg');

console.log('✅ Arquivo deletado!');
```

---

## 7️⃣ Gerar URL Pública

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';

const url = digitalOceanSpaces.getPublicUrl('fotos/1234567890-foto.jpg');

console.log('URL pública:', url);
// Resultado: https://origo-backup.sfo3.digitaloceanspaces.com/fotos/1234567890-foto.jpg
```

---

## 🎯 Casos de Uso Práticos

### Caso 1: Backup Automático Diário

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

async function backupDailyData() {
  try {
    // Obter dados do app
    const vendas = JSON.parse(await AsyncStorage.getItem('vendas') || '[]');
    const produtos = JSON.parse(await AsyncStorage.getItem('produtos') || '[]');
    
    // Fazer backup
    const backupUrl = await digitalOceanSpaces.backup(
      { vendas, produtos },
      'backup-diario'
    );
    
    console.log('✅ Backup realizado:', backupUrl);
    
    // Salvar URL do backup
    await AsyncStorage.setItem('ultimo-backup', backupUrl);
  } catch (error) {
    console.error('❌ Erro ao fazer backup:', error);
  }
}

// Executar diariamente
setInterval(backupDailyData, 24 * 60 * 60 * 1000);
```

### Caso 2: Upload de Foto de Perfil

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';
import * as ImagePicker from 'expo-image-picker';

async function uploadProfilePhoto() {
  try {
    // Selecionar foto
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const photo = result.assets[0];
      
      // Fazer upload
      const photoUrl = await digitalOceanSpaces.upload(
        new File([photo.uri], 'profile.jpg', { type: 'image/jpeg' }),
        'profiles/'
      );

      console.log('✅ Foto enviada:', photoUrl);
      
      // Salvar URL no Supabase
      // await supabase
      //   .from('users')
      //   .update({ photo_url: photoUrl })
      //   .eq('id', userId);
    }
  } catch (error) {
    console.error('❌ Erro ao fazer upload:', error);
  }
}
```

### Caso 3: Sincronizar com Supabase

```typescript
import { digitalOceanSpaces } from '@/lib/digitalocean-spaces-client';
import { supabase } from '@/lib/supabase-client';

async function syncDataWithSupabase() {
  try {
    // Obter dados do app
    const appData = {
      vendas: [...],
      produtos: [...],
    };

    // Fazer backup no DigitalOcean
    const backupUrl = await digitalOceanSpaces.backup(appData, 'sync');

    // Salvar URL no Supabase
    await supabase
      .from('backups')
      .insert({
        user_id: userId,
        backup_url: backupUrl,
        created_at: new Date().toISOString(),
      });

    console.log('✅ Dados sincronizados!');
  } catch (error) {
    console.error('❌ Erro ao sincronizar:', error);
  }
}
```

---

## ✅ Checklist de Implementação

- [ ] Testar conexão com `testConnection()`
- [ ] Implementar upload de arquivos
- [ ] Implementar backup automático
- [ ] Implementar restauração de dados
- [ ] Sincronizar com Supabase
- [ ] Adicionar UI para gerenciar backups
- [ ] Implementar limpeza automática de arquivos antigos

---

## 🐛 Troubleshooting

### "DigitalOcean Spaces não está configurado"
- Verifique se `.env.local` tem todas as variáveis:
  - `EXPO_PUBLIC_DO_SPACES_NAME`
  - `EXPO_PUBLIC_DO_SPACES_REGION`
  - `EXPO_PUBLIC_DO_SPACES_TOKEN`
  - `EXPO_PUBLIC_DO_SPACES_ENDPOINT`
- Reinicie o app: `pnpm dev`

### "Falha ao fazer upload"
- Verifique se o token é válido
- Confirme que o Space existe no DigitalOcean
- Tente fazer upload de um arquivo menor

### "Arquivo não encontrado"
- Verifique o caminho exato do arquivo
- Confirme que o arquivo foi enviado com sucesso
- Use `fileExists()` para verificar

---

## 📊 Monitorar Uso

1. Acesse https://cloud.digitalocean.com
2. Clique em **"Spaces"**
3. Veja o uso de armazenamento
4. Clique no seu Space para ver os arquivos

---

## 🚀 Próximos Passos

1. ✅ Testar conexão
2. ✅ Implementar upload de arquivos
3. ✅ Implementar backup automático
4. 📍 **Você está aqui!**
5. Sincronizar com Supabase
6. Adicionar UI para gerenciar backups
7. Implementar limpeza automática

---

## 📞 Suporte

Se tiver dúvidas sobre como usar o DigitalOcean Spaces:
1. Verifique os exemplos acima
2. Consulte a documentação: https://docs.digitalocean.com/products/spaces/
3. Teste com `npm test`
