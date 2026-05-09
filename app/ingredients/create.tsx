import { useState } from "react";
import { ScrollView, Text, View, TextInput, TouchableOpacity, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface IngredientFormData {
  name: string;
  description: string;
  quantity: string;
  unitId: string;
  cost: string;
  supplier: string;
  minStock: string;
}

const MEASUREMENT_UNITS = [
  { id: "1", name: "Quilograma", abbreviation: "kg", type: "weight" },
  { id: "2", name: "Grama", abbreviation: "g", type: "weight" },
  { id: "3", name: "Litro", abbreviation: "L", type: "volume" },
  { id: "4", name: "Mililitro", abbreviation: "ml", type: "volume" },
  { id: "5", name: "Caixa", abbreviation: "cx", type: "quantity" },
  { id: "6", name: "Unidade", abbreviation: "un", type: "quantity" },
];

export default function CreateIngredientScreen() {
  const colors = useColors();
  const [formData, setFormData] = useState<IngredientFormData>({
    name: "",
    description: "",
    quantity: "",
    unitId: "6", // Unidade por padrão
    cost: "",
    supplier: "",
    minStock: "0",
  });

  const [showUnitPicker, setShowUnitPicker] = useState(false);

  const selectedUnit = MEASUREMENT_UNITS.find((u) => u.id === formData.unitId);

  const handleInputChange = (field: keyof IngredientFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSelectUnit = (unitId: string) => {
    handleInputChange("unitId", unitId);
    setShowUnitPicker(false);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      Alert.alert("Erro", "Nome do insumo é obrigatório");
      return;
    }
    if (!formData.quantity) {
      Alert.alert("Erro", "Quantidade é obrigatória");
      return;
    }

    // TODO: Integrar com API TRPC
    console.log("Salvando insumo:", formData);
    Alert.alert("Sucesso", "Insumo salvo com sucesso!");
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Novo Insumo</Text>
            <Text className="text-base text-muted">Cadastre um novo insumo com unidade de medida</Text>
          </View>

          {/* Nome */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Nome do Insumo *</Text>
            <TextInput
              placeholder="Ex: Farinha de Trigo Premium"
              value={formData.name}
              onChangeText={(value) => handleInputChange("name", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Descrição */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Descrição</Text>
            <TextInput
              placeholder="Descrição do insumo"
              value={formData.description}
              onChangeText={(value) => handleInputChange("description", value)}
              className="border border-border rounded-lg p-3 text-foreground h-20"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Quantidade + Unidade */}
          <View className="gap-4">
            <View className="flex-row gap-4">
              {/* Quantidade */}
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">Quantidade *</Text>
                <TextInput
                  placeholder="0.00"
                  value={formData.quantity}
                  onChangeText={(value) => handleInputChange("quantity", value)}
                  className="border border-border rounded-lg p-3 text-foreground"
                  placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad"
                />
              </View>

              {/* Unidade */}
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">Unidade *</Text>
                <TouchableOpacity
                  onPress={() => setShowUnitPicker(!showUnitPicker)}
                  className="border border-border rounded-lg p-3 bg-surface"
                >
                  <Text className="text-foreground font-medium">
                    {selectedUnit?.abbreviation || "Selecionar"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Unit Picker */}
            {showUnitPicker && (
              <View className="border border-border rounded-lg p-3 gap-2 bg-surface">
                {MEASUREMENT_UNITS.map((unit) => (
                  <TouchableOpacity
                    key={unit.id}
                    onPress={() => handleSelectUnit(unit.id)}
                    className={cn(
                      "p-3 rounded-lg",
                      formData.unitId === unit.id ? "bg-primary" : "bg-background"
                    )}
                  >
                    <Text
                      className={cn(
                        "font-medium",
                        formData.unitId === unit.id ? "text-background" : "text-foreground"
                      )}
                    >
                      {unit.name} ({unit.abbreviation})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Custo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Custo (R$)</Text>
            <TextInput
              placeholder="Ex: 2,75"
              value={formData.cost}
              onChangeText={(value) => handleInputChange("cost", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
            <Text className="text-xs text-muted">Use vírgula (,) para decimais. Ex: 2,75</Text>
          </View>

          {/* Fornecedor */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Fornecedor</Text>
            <TextInput
              placeholder="Nome do fornecedor"
              value={formData.supplier}
              onChangeText={(value) => handleInputChange("supplier", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Estoque Mínimo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Mínimo</Text>
            <TextInput
              placeholder="0.00"
              value={formData.minStock}
              onChangeText={(value) => handleInputChange("minStock", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
          </View>

          {/* Info Box */}
          <View className="bg-primary bg-opacity-10 border border-primary rounded-lg p-4">
            <Text className="text-sm text-foreground">
              <Text className="font-semibold">💡 Dica:</Text> Insumos são ingredientes utilizados na produção. Configure a quantidade e unidade para melhor controlar seu estoque.
            </Text>
          </View>

          {/* Botões */}
          <View className="flex-row gap-3 mt-6">
            <TouchableOpacity
              onPress={() => {
                // TODO: Navegar para trás
              }}
              className="flex-1 border border-primary rounded-lg p-4"
            >
              <Text className="text-primary font-semibold text-center">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="flex-1 bg-primary rounded-lg p-4"
            >
              <Text className="text-background font-semibold text-center">Salvar Insumo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
