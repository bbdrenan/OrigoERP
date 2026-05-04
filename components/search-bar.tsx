import { View, TextInput } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface SearchBarProps {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  className?: string;
}

export function SearchBar({ placeholder = 'Buscar...', value, onChangeText, className }: SearchBarProps) {
  const colors = useColors();

  return (
    <View className={`bg-surface border border-border rounded-lg px-4 py-3 flex-row items-center gap-2 ${className || ''}`}>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#999"
        className="flex-1 text-foreground"
      />
      {value && (
        <TextInput
          editable={false}
          value="✕"
          onPress={() => onChangeText('')}
          className="text-muted text-lg"
        />
      )}
    </View>
  );
}
