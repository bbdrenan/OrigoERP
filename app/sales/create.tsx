import { useState } from "react";
import { ScrollView, Text, View, TextInput, TouchableOpacity, Alert, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface SaleItem {
  id: string;
  productName: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  totalPrice: number;
}

interface SaleFormData {
  customerId: string;
  customerName: string;
  items: SaleItem[];
  paymentMethod: string;
  notes: string;
}

const PAYMENT_METHODS = ["Dinheiro", "Cartão Crédito", "Cartão Débito", "PIX", "Boleto"];

const MOCK_PRODUCTS = [
  { id: "1", name: "Farinha de Trigo", unit: "kg" },
  { id: "2", name: "Leite Integral", unit: "L" },
  { id: "3", name: "Ovos", unit: "un" },
  { id: "4", name: "Açúcar", unit: "kg" },
];

export default function CreateSaleScreen() {
  const colors = useColors();
  const [formData, setFormData] = useState<SaleFormData>({
    customerId: "",
    customerName: "",
    items: [],
    paymentMethod: "Dinheiro",
    notes: "",
  });

  const [currentItem, setCurrentItem] = useState({
    productId: "",
    quantity: "",
  });

  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);

  const selectedProduct = MOCK_PRODUCTS.find((p) => p.id === currentItem.productId);
  const totalSale = formData.items.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleAddItem = () => {
    if (!currentItem.productId || !currentItem.quantity) {
      Alert.alert("Erro", "Selecione um produto e quantidade");
      return;
    }

    const product = MOCK_PRODUCTS.find((p) => p.id === currentItem.productId);
    if (!product) return;

    const unitPrice = 10.0; // TODO: Buscar do banco
    const totalPrice = parseFloat(currentItem.quantity) * unitPrice;

    const newItem: SaleItem = {
      id: Date.now().toString(),
      productName: product.name,
      quantity: currentItem.quantity,
      unit: product.unit,
      unitPrice: unitPrice.toFixed(2),
      totalPrice,
    };

    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));

    setCurrentItem({ productId: "", quantity: "" });
    setShowProductPicker(false);
  };

  const handleRemoveItem = (itemId: string) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== itemId),
    }));
  };

  const handleSave = () => {
    if (!formData.customerName.trim()) {
      Alert.alert("Erro", "Nome do cliente é obrigatório");
      return;
    }
    if (formData.items.length === 0) {
      Alert.alert("Erro", "Adicione pelo menos um item à venda");
      return;
    }

    // TODO: Integrar com API TRPC
    console.log("Salvando venda:", formData);
    Alert.alert("Sucesso", "Venda registrada com sucesso!");
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Nova Venda</Text>
            <Text className="text-base text-muted">Registre uma nova venda com unidades de medida</Text>
          </View>

          {/* Cliente */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Cliente *</Text>
            <TextInput
              placeholder="Nome do cliente"
              value={formData.customerName}
              onChangeText={(value) =>
                setFormData((prev) => ({ ...prev, customerName: value }))
              }
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Adicionar Itens */}
          <View className="gap-4 border border-border rounded-lg p-4 bg-surface">
            <Text className="text-lg font-semibold text-foreground">Adicionar Itens</Text>

            {/* Seletor de Produto */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Produto</Text>
              <TouchableOpacity
                onPress={() => setShowProductPicker(!showProductPicker)}
                className="border border-border rounded-lg p-3 bg-background"
              >
                <Text className="text-foreground font-medium">
                  {selectedProduct?.name || "Selecionar produto"}
                </Text>
              </TouchableOpacity>

              {showProductPicker && (
                <View className="border border-border rounded-lg p-3 gap-2 bg-background">
                  {MOCK_PRODUCTS.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      onPress={() => {
                        setCurrentItem((prev) => ({
                          ...prev,
                          productId: product.id,
                        }));
                        setShowProductPicker(false);
                      }}
                      className={cn(
                        "p-3 rounded-lg",
                        currentItem.productId === product.id
                          ? "bg-primary"
                          : "bg-surface"
                      )}
                    >
                      <Text
                        className={cn(
                          "font-medium",
                          currentItem.productId === product.id
                            ? "text-background"
                            : "text-foreground"
                        )}
                      >
                        {product.name} ({product.unit})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Quantidade */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Quantidade ({selectedProduct?.unit || "un"})
              </Text>
              <TextInput
                placeholder="0.00"
                value={currentItem.quantity}
                onChangeText={(value) =>
                  setCurrentItem((prev) => ({ ...prev, quantity: value }))
                }
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Botão Adicionar */}
            <TouchableOpacity
              onPress={handleAddItem}
              className="bg-primary rounded-lg p-3"
            >
              <Text className="text-background font-semibold text-center">
                Adicionar Item
              </Text>
            </TouchableOpacity>
          </View>

          {/* Itens da Venda */}
          {formData.items.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">Itens da Venda</Text>
              {formData.items.map((item) => (
                <View
                  key={item.id}
                  className="border border-border rounded-lg p-3 bg-surface flex-row justify-between items-center"
                >
                  <View className="flex-1">
                    <Text className="font-semibold text-foreground">
                      {item.productName}
                    </Text>
                    <Text className="text-sm text-muted">
                      {item.quantity} {item.unit} × R$ {item.unitPrice}
                    </Text>
                    <Text className="text-sm font-semibold text-primary">
                      R$ {item.totalPrice.toFixed(2)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveItem(item.id)}
                    className="p-2"
                  >
                    <Text className="text-error font-bold">✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Método de Pagamento */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Método de Pagamento</Text>
            <TouchableOpacity
              onPress={() => setShowPaymentPicker(!showPaymentPicker)}
              className="border border-border rounded-lg p-3 bg-surface"
            >
              <Text className="text-foreground font-medium">{formData.paymentMethod}</Text>
            </TouchableOpacity>

            {showPaymentPicker && (
              <View className="border border-border rounded-lg p-3 gap-2 bg-surface">
                {PAYMENT_METHODS.map((method) => (
                  <TouchableOpacity
                    key={method}
                    onPress={() => {
                      setFormData((prev) => ({
                        ...prev,
                        paymentMethod: method,
                      }));
                      setShowPaymentPicker(false);
                    }}
                    className={cn(
                      "p-3 rounded-lg",
                      formData.paymentMethod === method ? "bg-primary" : "bg-background"
                    )}
                  >
                    <Text
                      className={cn(
                        "font-medium",
                        formData.paymentMethod === method
                          ? "text-background"
                          : "text-foreground"
                      )}
                    >
                      {method}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Observações */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Observações</Text>
            <TextInput
              placeholder="Adicione observações sobre a venda"
              value={formData.notes}
              onChangeText={(value) =>
                setFormData((prev) => ({ ...prev, notes: value }))
              }
              className="border border-border rounded-lg p-3 text-foreground h-20"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Total */}
          {formData.items.length > 0 && (
            <View className="bg-primary rounded-lg p-4 gap-2">
              <Text className="text-sm text-background opacity-80">Total da Venda</Text>
              <Text className="text-3xl font-bold text-background">
                R$ {totalSale.toFixed(2)}
              </Text>
            </View>
          )}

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
              <Text className="text-background font-semibold text-center">Salvar Venda</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
