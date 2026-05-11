# 🎨 Temas Adicionais - OrigoERP

## Temas Disponíveis

O OrigoERP suporta múltiplos temas para personalizar a aparência do app.

### 1. Light (Padrão)
- Fundo branco
- Texto escuro
- Ideal para ambientes bem iluminados
- Menos cansaço visual em luz solar

### 2. Dark
- Fundo escuro
- Texto claro
- Ideal para ambientes com pouca luz
- Reduz fadiga ocular à noite
- Economiza bateria em telas OLED

### 3. Tema Corporativo
- Cores azuis profissionais
- Branding do OrigoERP
- Ideal para ambientes empresariais

### 4. Tema Eco
- Cores verdes naturais
- Foco em sustentabilidade
- Ideal para empresas eco-friendly

### 5. Tema Energético
- Cores vibrantes (laranja, amarelo)
- Ideal para startups e empresas dinâmicas

### 6. Tema Minimalista
- Cores neutras (cinza, branco)
- Design limpo e simples
- Ideal para usuários que preferem simplicidade

---

## Como Mudar de Tema

### Via Settings

```
1. Abra o app
2. Vá para ⚙️ Configurações
3. Selecione "Tema"
4. Escolha o tema desejado
5. Clique em "Aplicar"
```

### Via Código

```typescript
import { useTheme } from '@/lib/theme-provider';

export function MyComponent() {
  const { theme, setTheme } = useTheme();

  return (
    <TouchableOpacity onPress={() => setTheme('dark')}>
      <Text>Mudar para Tema Escuro</Text>
    </TouchableOpacity>
  );
}
```

---

## Paleta de Cores por Tema

### Light
```
Primary: #0a7ea4 (Azul)
Background: #ffffff (Branco)
Surface: #f5f5f5 (Cinza claro)
Foreground: #11181C (Preto)
Muted: #687076 (Cinza)
```

### Dark
```
Primary: #0a7ea4 (Azul)
Background: #151718 (Preto)
Surface: #1e2022 (Cinza escuro)
Foreground: #ECEDEE (Branco)
Muted: #9BA1A6 (Cinza claro)
```

### Corporativo
```
Primary: #003D82 (Azul corporativo)
Background: #ffffff (Branco)
Surface: #f0f4f8 (Azul claro)
Foreground: #1a1a1a (Preto)
Muted: #666666 (Cinza)
```

### Eco
```
Primary: #22C55E (Verde)
Background: #ffffff (Branco)
Surface: #f0fdf4 (Verde claro)
Foreground: #1a1a1a (Preto)
Muted: #666666 (Cinza)
```

### Energético
```
Primary: #FF6B35 (Laranja)
Background: #ffffff (Branco)
Surface: #fff5f0 (Laranja claro)
Foreground: #1a1a1a (Preto)
Muted: #666666 (Cinza)
```

### Minimalista
```
Primary: #666666 (Cinza)
Background: #ffffff (Branco)
Surface: #f5f5f5 (Cinza claro)
Foreground: #1a1a1a (Preto)
Muted: #999999 (Cinza médio)
```

---

## Personalizar Temas

### Criar Novo Tema

```typescript
// theme.config.js
const themeColors = {
  // ... temas existentes
  
  // Novo tema
  custom: {
    primary: { light: '#FF0000', dark: '#FF0000' },
    background: { light: '#FFFFFF', dark: '#000000' },
    surface: { light: '#F0F0F0', dark: '#1A1A1A' },
    foreground: { light: '#000000', dark: '#FFFFFF' },
    muted: { light: '#999999', dark: '#666666' },
    border: { light: '#CCCCCC', dark: '#333333' },
    success: { light: '#00AA00', dark: '#00FF00' },
    warning: { light: '#FFAA00', dark: '#FFFF00' },
    error: { light: '#AA0000', dark: '#FF0000' },
  },
};
```

### Aplicar Tema Personalizado

```typescript
import { useTheme } from '@/lib/theme-provider';

export function MyComponent() {
  const { setTheme } = useTheme();

  return (
    <TouchableOpacity onPress={() => setTheme('custom')}>
      <Text>Aplicar Tema Personalizado</Text>
    </TouchableOpacity>
  );
}
```

---

## Detecção Automática de Tema

O app pode detectar automaticamente a preferência do sistema:

```typescript
import { useColorScheme } from 'react-native';

export function MyComponent() {
  const colorScheme = useColorScheme(); // 'light' ou 'dark'

  return (
    <View className={colorScheme === 'dark' ? 'bg-black' : 'bg-white'}>
      <Text>Tema automático: {colorScheme}</Text>
    </View>
  );
}
```

---

## Temas por Horário

Mudar automaticamente de tema baseado na hora do dia:

```typescript
export function useTimeBasedTheme() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const hour = new Date().getHours();
    
    if (hour >= 18 || hour < 6) {
      setTheme('dark'); // Noite
    } else {
      setTheme('light'); // Dia
    }
  }, []);

  return theme;
}
```

---

## Acessibilidade em Temas

### Alto Contraste

Para usuários com deficiência visual:

```typescript
// Tema com alto contraste
const highContrastTheme = {
  primary: '#000000',
  background: '#FFFFFF',
  foreground: '#000000',
  muted: '#333333',
};
```

### Modo Seguro para Daltonismo

Para usuários com daltonismo:

```typescript
// Usar cores que funcionam para daltonismo
// Evitar: Vermelho + Verde
// Usar: Azul + Amarelo
```

---

## Próximas Melhorias

1. **Temas Dinâmicos**: Criar temas baseados em cores do logo
2. **Temas Sazonais**: Temas especiais para datas (Natal, Ano Novo)
3. **Temas por Indústria**: Temas específicos para diferentes tipos de negócios
4. **Sincronização de Tema**: Sincronizar tema entre dispositivos
5. **Temas Comunitários**: Permitir que usuários criem e compartilhem temas

---

**Versão**: 1.0.0  
**Última atualização**: 11/05/2026  
**Desenvolvido por**: Manus AI
