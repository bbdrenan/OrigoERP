import { View, Text, TextInput, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { Customer } from '@/shared/types';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

interface CustomerFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (customer: Omit<Customer, 'id' | 'createdAt' | 'totalSpent' | 'totalPurchases' | 'averageTicket'>) => void;
  initialCustomer?: Customer;
  isEditing?: boolean;
}

export function CustomerFormModal({
  visible,
  onClose,
  onSubmit,
  initialCustomer,
  isEditing = false,
}: CustomerFormModalProps) {
  const colors = useColors();
  const [name, setName] = useState(initialCustomer?.name || '');
  const [email, setEmail] = useState(initialCustomer?.email || '');
  const [phone, setPhone] = useState(initialCustomer?.phone || '');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Nome do cliente é obrigatório');
      return;
    }

    onSubmit({
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      lastPurchaseAt: initialCustomer?.lastPurchaseAt,
    });

    // Reset form
    setName('');
    setEmail('');
    setPhone('');
    setCpfCnpj('');
    setAddress('');
    setCity('');
    setState('');
    setZipCode('');
    onClose();
  };

  const formatPhoneNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 7) return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`;
  };

  const formatCPFCNPJ = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 11) {
      // CPF format: XXX.XXX.XXX-XX
      if (cleaned.length <= 3) return cleaned;
      if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
      if (cleaned.length <= 9) return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
      return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9)}`;
    } else {
      // CNPJ format: XX.XXX.XXX/XXXX-XX
      if (cleaned.length <= 2) return cleaned;
      if (cleaned.length <= 5) return `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
      if (cleaned.length <= 8) return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5)}`;
      if (cleaned.length <= 12) return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8)}`;
      return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8, 12)}-${cleaned.slice(12)}`;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-4 flex-row items-center justify-between">
          <Text className="text-white text-2xl font-bold">
            {isEditing ? 'Editar Cliente' : 'Novo Cliente'}
          </Text>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <Text className="text-white text-2xl font-bold">✕</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          className="px-4 py-6"
        >
          <View className="gap-6 pb-6">
            {/* Nome */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Nome Completo *</Text>
              <TextInput
                placeholder="Ex: João Silva"
                value={name}
                onChangeText={setName}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Email */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Email</Text>
              <TextInput
                placeholder="Ex: joao@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Telefone */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Telefone</Text>
              <TextInput
                placeholder="(11) 99999-9999"
                value={phone}
                onChangeText={(text) => setPhone(formatPhoneNumber(text))}
                keyboardType="phone-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* CPF/CNPJ */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">CPF/CNPJ</Text>
              <TextInput
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                value={cpfCnpj}
                onChangeText={(text) => setCpfCnpj(formatCPFCNPJ(text))}
                keyboardType="number-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Endereço */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Endereço</Text>
              <TextInput
                placeholder="Ex: Rua das Flores, 123"
                value={address}
                onChangeText={setAddress}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Cidade e Estado */}
            <View className="gap-3">
              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-sm font-semibold text-foreground">Cidade</Text>
                  <TextInput
                    placeholder="Ex: São Paulo"
                    value={city}
                    onChangeText={setCity}
                    className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Estado</Text>
                  <TextInput
                    placeholder="SP"
                    value={state}
                    onChangeText={(text) => setState(text.toUpperCase().slice(0, 2))}
                    maxLength={2}
                    className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground w-16"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>
            </View>

            {/* CEP */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">CEP</Text>
              <TextInput
                placeholder="00000-000"
                value={zipCode}
                onChangeText={(text) => {
                  const cleaned = text.replace(/\D/g, '');
                  if (cleaned.length <= 5) {
                    setZipCode(cleaned);
                  } else {
                    setZipCode(`${cleaned.slice(0, 5)}-${cleaned.slice(5, 8)}`);
                  }
                }}
                keyboardType="number-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Botões */}
            <View className="gap-3 mt-6">
              <Pressable
                onPress={handleSubmit}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-reluiz-primary rounded-lg py-4 items-center"
              >
                <Text className="text-white font-bold text-lg">
                  {isEditing ? 'Atualizar Cliente' : 'Criar Cliente'}
                </Text>
              </Pressable>

              <Pressable
                onPress={onClose}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-surface border border-border rounded-lg py-4 items-center"
              >
                <Text className="text-foreground font-bold text-lg">Cancelar</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
