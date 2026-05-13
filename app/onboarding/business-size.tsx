import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import * as Haptics from "expo-haptics";

type BusinessSize = "mei" | "me" | "epp";

export default function BusinessSizeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selected, setSelected] = useState<BusinessSize | null>(null);

  const handleNext = async () => {
    if (!selected) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "./business-config",
      params: { businessSize: selected },
    });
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
            <Text className="text-2xl font-bold text-foreground">Qual é o porte do seu negócio?</Text>
            <Text className="text-sm text-muted">
              Isso nos ajuda a personalizar a experiência para você
            </Text>
          </View>

          {/* Options */}
          <View className="gap-4 my-8">
            <BusinessSizeOption
              title="MEI"
              subtitle="Microempreendedor Individual"
              description="Faturamento até R$ 81 mil/ano"
              selected={selected === "mei"}
              onPress={() => {
                setSelected("mei");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              colors={colors}
            />
            <BusinessSizeOption
              title="ME"
              subtitle="Microempresa"
              description="Faturamento até R$ 360 mil/ano"
              selected={selected === "me"}
              onPress={() => {
                setSelected("me");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              colors={colors}
            />
            <BusinessSizeOption
              title="EPP"
              subtitle="Empresa de Pequeno Porte"
              description="Faturamento até R$ 4,8 milhões/ano"
              selected={selected === "epp"}
              onPress={() => {
                setSelected("epp");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              colors={colors}
            />
          </View>

          {/* Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={handleNext}
              disabled={!selected}
              className={`rounded-full py-4 items-center ${
                selected ? "bg-primary" : "bg-border opacity-50"
              }`}
              activeOpacity={0.8}
            >
              <Text className={`font-semibold text-lg ${selected ? "text-white" : "text-muted"}`}>
                Continuar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBack}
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

interface BusinessSizeOptionProps {
  title: string;
  subtitle: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  colors: any;
}

function BusinessSizeOption({
  title,
  subtitle,
  description,
  selected,
  onPress,
  colors,
}: BusinessSizeOptionProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`p-4 rounded-lg border-2 transition-all ${
        selected
          ? "border-primary bg-primary bg-opacity-10"
          : "border-border bg-surface"
      }`}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-lg font-bold text-foreground">{title}</Text>
          <Text className="text-sm font-medium text-muted mt-1">{subtitle}</Text>
          <Text className="text-xs text-muted mt-2">{description}</Text>
        </View>
        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ml-4 ${
            selected
              ? "bg-primary border-primary"
              : "border-border"
          }`}
        >
          {selected && <Text className="text-white text-xs font-bold">✓</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
}
