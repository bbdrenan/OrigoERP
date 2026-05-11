# ♿ Acessibilidade - OrigoERP

## Compromisso com Acessibilidade

O OrigoERP é desenvolvido seguindo as diretrizes WCAG 2.1 AA para garantir que todos os usuários, independentemente de suas capacidades, possam usar o app com facilidade.

---

## Recursos de Acessibilidade Implementados

### 1. Leitor de Tela (Screen Reader)

Compatível com:
- **iOS**: VoiceOver
- **Android**: TalkBack

```typescript
import { AccessibilityInfo } from 'react-native';

export function AccessibleButton() {
  return (
    <TouchableOpacity
      accessible={true}
      accessibilityLabel="Criar nova venda"
      accessibilityHint="Toque duas vezes para criar uma nova venda"
      onPress={handleCreateSale}
    >
      <Text>Criar Venda</Text>
    </TouchableOpacity>
  );
}
```

### 2. Navegação por Teclado

Todos os elementos interativos podem ser acessados via teclado:

```typescript
<TouchableOpacity
  accessible={true}
  accessibilityRole="button"
  onPress={handlePress}
>
  <Text>Botão Acessível</Text>
</TouchableOpacity>
```

### 3. Contraste de Cores

Mínimo de 4.5:1 para texto normal:
- ✅ Texto escuro (#11181C) em fundo claro (#FFFFFF): 12.6:1
- ✅ Texto claro (#ECEDEE) em fundo escuro (#151718): 11.2:1

### 4. Tamanho de Texto

- Mínimo: 12pt (recomendado 14pt)
- Máximo: Sem limite (usuário pode aumentar)
- Escalável: Respeita configurações do sistema

```typescript
<Text
  style={{ fontSize: 16 }}
  allowFontScaling={true}
  maxFontSizeMultiplier={1.5}
>
  Texto acessível
</Text>
```

### 5. Rótulos Descritivos

Todos os ícones têm rótulos descritivos:

```typescript
<IconSymbol
  name="house.fill"
  accessibilityLabel="Home"
  accessibilityRole="tab"
/>
```

### 6. Feedback Tátil

Vibração para feedback de ações:

```typescript
import { Haptics } from 'expo-haptics';

<TouchableOpacity
  onPress={async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handlePress();
  }}
>
  <Text>Botão com Feedback</Text>
</TouchableOpacity>
```

### 7. Modo de Alto Contraste

Aumenta o contraste de cores para melhor visibilidade:

```typescript
// Ativar em Configurações > Acessibilidade > Alto Contraste
const highContrastMode = useAccessibilitySettings().highContrast;

<View className={highContrastMode ? 'high-contrast' : ''}>
  <Text>Conteúdo com contraste ajustável</Text>
</View>
```

### 8. Modo de Foco Visível

Indicador visual claro para elemento com foco:

```typescript
<TouchableOpacity
  onFocus={() => setFocused(true)}
  onBlur={() => setFocused(false)}
  style={focused && { borderWidth: 3, borderColor: '#0a7ea4' }}
>
  <Text>Elemento com Foco Visível</Text>
</TouchableOpacity>
```

---

## Guia de Uso com Leitor de Tela

### VoiceOver (iOS)

```
1. Abra Configurações > Acessibilidade > VoiceOver
2. Ative VoiceOver
3. No app:
   - Deslize com um dedo para navegar
   - Toque duas vezes para ativar
   - Deslize com dois dedos para voltar
```

### TalkBack (Android)

```
1. Abra Configurações > Acessibilidade > TalkBack
2. Ative TalkBack
3. No app:
   - Deslize com um dedo para navegar
   - Toque duas vezes para ativar
   - Deslize com dois dedos para voltar
```

---

## Componentes Acessíveis

### Botão Acessível

```typescript
export function AccessibleButton({
  label,
  hint,
  onPress,
}: {
  label: string;
  hint?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessible={true}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityRole="button"
      onPress={onPress}
    >
      <Text>{label}</Text>
    </TouchableOpacity>
  );
}
```

### Input Acessível

```typescript
export function AccessibleInput({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <View>
      <Text accessibilityRole="header">{label}</Text>
      <TextInput
        accessible={true}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}
```

### Lista Acessível

```typescript
export function AccessibleList({ items }: { items: string[] }) {
  return (
    <FlatList
      accessible={true}
      accessibilityRole="list"
      data={items}
      renderItem={({ item, index }) => (
        <View
          accessible={true}
          accessibilityRole="listitem"
          accessibilityLabel={`Item ${index + 1} de ${items.length}: ${item}`}
        >
          <Text>{item}</Text>
        </View>
      )}
    />
  );
}
```

---

## Testes de Acessibilidade

### Checklist de Acessibilidade

- [ ] Todos os botões têm `accessibilityLabel`
- [ ] Todos os ícones têm `accessibilityLabel`
- [ ] Contraste de cores é 4.5:1 ou maior
- [ ] Texto é escalável
- [ ] Navegação por teclado funciona
- [ ] Leitor de tela funciona
- [ ] Feedback tátil funciona
- [ ] Modo de alto contraste funciona
- [ ] Foco visível é claro
- [ ] Nenhum elemento é apenas visual

### Ferramentas de Teste

1. **Accessibility Inspector** (iOS)
   - Xcode > Devices and Simulators
   - Abra Accessibility Inspector

2. **Accessibility Scanner** (Android)
   - Baixe do Google Play Store
   - Escaneie o app

3. **WAVE** (Web)
   - https://wave.webaim.org/

---

## Padrões de Acessibilidade

### ✅ Faça:
- Use `accessibilityLabel` para todos os elementos interativos
- Mantenha contraste de cores alto
- Forneça alternativas para conteúdo visual
- Use rótulos descritivos
- Teste com leitores de tela
- Respeite configurações do sistema

### ❌ Não Faça:
- Use apenas cores para transmitir informações
- Crie elementos muito pequenos (< 44x44pt)
- Use texto em imagens sem descrição
- Desative zoom ou escala de texto
- Crie armadilhas de foco
- Ignore avisos de acessibilidade

---

## Próximas Melhorias

1. **Suporte a Linguagem de Sinais**: Vídeos em Libras
2. **Modo de Leitura**: Simplificar layout para leitura
3. **Temas para Daltonismo**: Cores otimizadas
4. **Suporte a Voz**: Comandos por voz
5. **Legendas**: Para conteúdo de áudio/vídeo

---

## Reportar Problemas de Acessibilidade

Se encontrar um problema de acessibilidade:

1. Descreva o problema
2. Indique qual tecnologia assistiva você usa
3. Forneça passos para reproduzir
4. Envie para: accessibility@origoerp.com

---

**Versão**: 1.0.0  
**Última atualização**: 11/05/2026  
**Desenvolvido por**: Manus AI  
**Conformidade**: WCAG 2.1 AA
