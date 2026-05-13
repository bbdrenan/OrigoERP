import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useColors();

  const handleGetStarted = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("./business-size");
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={["top", "left", "right", "bottom"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between px-6 py-8">
          {/* Logo & Header */}
          <View className="items-center pt-12 gap-6">
            <View
              className="w-20 h-20 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-4xl font-bold text-white">📊</Text>
            </View>

            <View className="items-center gap-3">
              <Text className="text-3xl font-bold text-foreground text-center">
                Bem-vindo ao OrigoERP
              </Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                Gerencie seu negócio com inteligência e simplicidade
              </Text>
            </View>
          </View>

          {/* Features */}
          <View className="gap-4 my-8">
            <FeatureItem
              icon="📈"
              title="Controle Total"
              description="Acompanhe vendas, estoque e financeiro em tempo real"
              colors={colors}
            />
            <FeatureItem
              icon="💡"
              title="Inteligência Artificial"
              description="Receba recomendações automáticas para melhorar seus lucros"
              colors={colors}
            />
            <FeatureItem
              icon="📱"
              title="100% Mobile"
              description="Acesse seu negócio de qualquer lugar, a qualquer hora"
              colors={colors}
            />
            <FeatureItem
              icon="🔒"
              title="Seguro & Confiável"
              description="Seus dados estão protegidos com a melhor segurança"
              colors={colors}
            />
          </View>

          {/* CTA Button */}
          <TouchableOpacity
            onPress={handleGetStarted}
            className="bg-primary rounded-full py-4 items-center mb-4"
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-lg">Começar Agora</Text>
          </TouchableOpacity>

          {/* Footer Text */}
          <Text className="text-xs text-muted text-center">
            Você pode alterar suas configurações a qualquer momento
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
  colors: any;
}

function FeatureItem({ icon, title, description, colors }: FeatureItemProps) {
  return (
    <View className="flex-row gap-4 p-4 rounded-lg bg-surface border border-border">
      <Text className="text-3xl">{icon}</Text>
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground">{title}</Text>
        <Text className="text-sm text-muted leading-relaxed">{description}</Text>
      </View>
    </View>
  );
}
