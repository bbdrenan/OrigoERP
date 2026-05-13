import { View, Text, TouchableOpacity, ScrollView, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { useOnboarding } from "@/lib/onboarding-context";

type BusinessSize = "mei" | "me" | "epp";

export default function BusinessConfigScreen() {
  const router = useRouter();
  const colors = useColors();
  const { businessSize } = useLocalSearchParams<{ businessSize: string }>();
  const { saveConfig, completeOnboarding } = useOnboarding();

  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [currency, setCurrency] = useState("BRL");
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    if (!businessName.trim() || !businessType.trim()) {
      alert("Por favor, preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await saveConfig({
        businessName: businessName.trim(),
        businessSize: (businessSize || "mei") as BusinessSize,
        businessType: businessType.trim(),
        setupCompleted: true,
        createdAt: new Date().toISOString(),
      });

      await completeOnboarding();

      // Redirect to main app
      router.replace("../(tabs)");
    } catch (error) {
      console.error("Erro ao salvar configuração:", error);
      alert("Erro ao salvar configuração. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={["top", "left", "right", "bottom"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between px-6 py-8">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">Configure seu negócio</Text>
            <Text className="text-sm text-muted">
              Essas informações podem ser alteradas depois
            </Text>
          </View>

          {/* Form */}
          <View className="gap-6 my-8">
            {/* Business Name */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Nome do Negócio</Text>
              <TextInput
                placeholder="Ex: Padaria do João"
                placeholderTextColor={colors.muted}
                value={businessName}
                onChangeText={setBusinessName}
                className="px-4 py-3 rounded-lg bg-surface border border-border text-foreground"
                editable={!loading}
              />
            </View>

            {/* Business Type */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Tipo de Negócio</Text>
              <TextInput
                placeholder="Ex: Comércio, Serviços, Produção"
                placeholderTextColor={colors.muted}
                value={businessType}
                onChangeText={setBusinessType}
                className="px-4 py-3 rounded-lg bg-surface border border-border text-foreground"
                editable={!loading}
              />
            </View>

            {/* Currency */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Moeda</Text>
              <View className="px-4 py-3 rounded-lg bg-surface border border-border justify-center">
                <Text className="text-foreground font-medium">Real Brasileiro (R$)</Text>
              </View>
            </View>

            {/* Business Size Info */}
            <View className="p-4 rounded-lg bg-primary bg-opacity-10 border border-primary border-opacity-30">
              <Text className="text-xs font-semibold text-primary mb-1">Porte do Negócio</Text>
              <Text className="text-sm text-foreground font-medium capitalize">
                {businessSize === "mei" && "MEI - Microempreendedor Individual"}
                {businessSize === "me" && "ME - Microempresa"}
                {businessSize === "epp" && "EPP - Empresa de Pequeno Porte"}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={handleFinish}
              disabled={loading || !businessName.trim() || !businessType.trim()}
              className={`rounded-full py-4 items-center ${
                loading || !businessName.trim() || !businessType.trim()
                  ? "bg-border opacity-50"
                  : "bg-primary"
              }`}
              activeOpacity={0.8}
            >
              <Text className={`font-semibold text-lg ${
                loading || !businessName.trim() || !businessType.trim()
                  ? "text-muted"
                  : "text-white"
              }`}>
                {loading ? "Salvando..." : "Começar a Usar"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBack}
              disabled={loading}
              className="rounded-full py-3 items-center border border-border"
              activeOpacity={0.8}
            >
              <Text className="text-foreground font-semibold">Voltar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
