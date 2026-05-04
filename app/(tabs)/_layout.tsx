import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      {/* Aba 1: Dashboard */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />

      {/* Aba 2: Negócio (Estoque, Vendas, Clientes) */}
      <Tabs.Screen
        name="business"
        options={{
          title: "Negócio",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="briefcase.fill" color={color} />,
        }}
      />

      {/* Aba 3: Financeiro (DRE, Fluxo de Caixa, Despesas, Preço, Metas) */}
      <Tabs.Screen
        name="finance"
        options={{
          title: "Financeiro",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar.fill" color={color} />,
        }}
      />

      {/* Aba 4: Relatórios */}
      <Tabs.Screen
        name="reports"
        options={{
          title: "Relatórios",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.pie.fill" color={color} />,
        }}
      />

      {/* Aba 5: Mais */}
      <Tabs.Screen
        name="more"
        options={{
          title: "Mais",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chevron.right" color={color} />,
        }}
      />
      
      {/* Telas Ocultas */}
      <Tabs.Screen
        name="sync-backup"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="user-permissions"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="audit-log"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="help-support"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="nfe-management"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="open-banking"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="offline-mode"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="whatsapp-business"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="ai-reports"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="marketplace-integration"
        options={{
          href: null,
        }}
      />
      
      {/* Telas ocultas (acessadas via navegação interna) */}
      <Tabs.Screen
        name="stock"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="sales"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="customer-detail"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="financial"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="pricing"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="cashflow"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="stock-new"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="stock-edit"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="stock-history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="price-history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="product-profitability"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="product-goals"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="monthly-comparison"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="accounts-receivable"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="accounts-payable"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
