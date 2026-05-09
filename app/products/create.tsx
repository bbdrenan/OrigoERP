import { useState } from "react";
import { ScrollView, Text, View, TextInput, TouchableOpacity, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { cn } from "@/lib/utils";

interface ProductFormData {
  name: string;
  sku: string;
  description: string;
  category: string;
  price: string;
  cost: string;
  quantity: string;
  unitId: string;
  minStock: string;
  maxStock: string;
  supplier: string;
  barcode: string;
}

const MEASUREMENT_UNITS = [
  { id: "1", name: "Quilograma", abbreviation: "kg", type: "weight" },
  { id: "2", name: "Grama", abbreviation: "g", type: "weight" },
  { id: "3", name: "Litro", abbreviation: "L", type: "volume" },
  { id: "4", name: "Mililitro", abbreviation: "ml", type: "volume" },
  { id: "5", name: "Caixa", abbreviation: "cx", type: "quantity" },
  { id: "6", name: "Unidade", abbreviation: "un", type: "quantity" },
  { id: "7", name: "Metro", abbreviation: "m", type: "length" },
  { id: "8", name: "Centímetro", abbreviation: "cm", type: "length" },
];

export default function CreateProductScreen() {
  const colors = useColors();
  const { sanitizeMoneyInput, parseMoneyBR, normalizeMoneyForAPI } = useCurrencyFormat();
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    sku: "",
    description: "",
    category: "",
    price: "",
    cost: "",
    quantity: "",
    unitId: "6", // Unidade por padrão
    minStock: "0",
    maxStock: "",
    supplier: "",
    barcode: "",
  });

  const [showUnitPicker, setShowUnitPicker] = useState(false);

  const selectedUnit = MEASUREMENT_UNITS.find((u) => u.id === formData.unitId);

  const handleInputChange = (field: keyof ProductFormData, value: string) => {
    let finalValue = value;
    
    // Aplicar sanitização para campos de moeda
    if (field === "price" || field === "cost") {
      finalValue = sanitizeMoneyInput(value);
    }
    
    setFormData((prev) => ({
      ...prev,
      [field]: finalValue,
    }));
  };

  const handleSelectUnit = (unitId: string) => {
    handleInputChange("unitId", unitId);
    setShowUnitPicker(false);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      Alert.alert("Erro", "Nome do produto é obrigatório");
      return;
    }
    if (!formData.price) {
      Alert.alert("Erro", "Preço é obrigatório");
      return;
    }
    if (!parseMoneyBR(formData.price)) {
      Alert.alert("Erro", "Preço inválido. Use formato: 4,50");
      return;
    }
    if (!formData.quantity) {
      Alert.alert("Erro", "Quantidade é obrigatória");
      return;
    }

    // Converter valores para API
    const productData = {
      ...formData,
      price: normalizeMoneyForAPI(formData.price),
      cost: formData.cost ? normalizeMoneyForAPI(formData.cost) : undefined,
    };

    // TODO: Integrar com API TRPC
    console.log("Salvando produto:", productData);
    Alert.alert("Sucesso", "Produto salvo com sucesso!");
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Novo Produto</Text>
            <Text className="text-base text-muted">Cadastre um novo produto com unidade de medida</Text>
          </View>

          {/* Nome */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Nome do Produto *</Text>
            <TextInput
              placeholder="Ex: Farinha de Trigo"
              value={formData.name}
              onChangeText={(value) => handleInputChange("name", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* SKU */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">SKU</Text>
            <TextInput
              placeholder="Ex: FAR-001"
              value={formData.sku}
              onChangeText={(value) => handleInputChange("sku", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Descrição */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Descrição</Text>
            <TextInput
              placeholder="Descrição do produto"
              value={formData.description}
              onChangeText={(value) => handleInputChange("description", value)}
              className="border border-border rounded-lg p-3 text-foreground h-24"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Categoria */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Categoria</Text>
            <TextInput
              placeholder="Ex: Alimentos"
              value={formData.category}
              onChangeText={(value) => handleInputChange("category", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Preço */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Preço (R$) *</Text>
            <TextInput
              placeholder="Ex: 4,50"
              value={formData.price}
              onChangeText={(value) => handleInputChange("price", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
            <Text className="text-xs text-muted">Use vírgula (,) para decimais. Ex: 4,50</Text>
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

          {/* Estoque Máximo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Máximo</Text>
            <TextInput
              placeholder="0.00"
              value={formData.maxStock}
              onChangeText={(value) => handleInputChange("maxStock", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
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

          {/* Código de Barras */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Código de Barras</Text>
            <TextInput
              placeholder="Ex: 1234567890"
              value={formData.barcode}
              onChangeText={(value) => handleInputChange("barcode", value)}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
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
              <Text className="text-background font-semibold text-center">Salvar Produto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
