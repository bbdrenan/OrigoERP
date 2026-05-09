import { ScrollView, View, Text, Pressable, ActivityIndicator, TextInput, FlatList, Modal } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useState, useMemo } from 'react';
import { ExpenseCategory, ExpenseFrequency, Expense } from '@/shared/types';

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.RENT]: 'Aluguel',
  [ExpenseCategory.UTILITIES]: 'Utilidades',
  [ExpenseCategory.SALARIES]: 'Salários',
  [ExpenseCategory.MARKETING]: 'Marketing',
  [ExpenseCategory.SUPPLIES]: 'Suprimentos',
  [ExpenseCategory.TRANSPORT]: 'Transporte',
  [ExpenseCategory.INSURANCE]: 'Seguro',
  [ExpenseCategory.MAINTENANCE]: 'Manutenção',
  [ExpenseCategory.TAXES]: 'Impostos',
  [ExpenseCategory.OTHER]: 'Outros',
};

const FREQUENCY_LABELS: Record<ExpenseFrequency, string> = {
  [ExpenseFrequency.DAILY]: 'Diária',
  [ExpenseFrequency.WEEKLY]: 'Semanal',
  [ExpenseFrequency.MONTHLY]: 'Mensal',
  [ExpenseFrequency.QUARTERLY]: 'Trimestral',
  [ExpenseFrequency.ANNUAL]: 'Anual',
  [ExpenseFrequency.ONE_TIME]: 'Única',
};

// Categorias de custos fixos apenas
const FIXED_COST_CATEGORIES = [
  ExpenseCategory.RENT,
  ExpenseCategory.SALARIES,
  ExpenseCategory.INSURANCE,
  ExpenseCategory.MAINTENANCE,
  ExpenseCategory.TAXES,
  ExpenseCategory.UTILITIES,
];

export default function ExpensesScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Expense>>({
    name: '',
    category: ExpenseCategory.RENT,
    amount: 0,
    frequency: ExpenseFrequency.MONTHLY,
    description: '',
    isActive: true,
    dueDay: 1,
  });

  // Filtrar apenas despesas de custos fixos
  const expenses = (state.expenses || []).filter((e: Expense) =>
    FIXED_COST_CATEGORIES.includes(e.category)
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Calcular custos fixos mensais
  const fixedCostMonthly = useMemo(() => {
    return expenses
      .filter((e: Expense) => e.isActive)
      .reduce((sum: number, expense: Expense) => {
        let monthlyAmount = expense.amount;
        switch (expense.frequency) {
          case ExpenseFrequency.DAILY:
            monthlyAmount = expense.amount * 30;
            break;
          case ExpenseFrequency.WEEKLY:
            monthlyAmount = expense.amount * 4.33;
            break;
          case ExpenseFrequency.QUARTERLY:
            monthlyAmount = expense.amount / 3;
            break;
          case ExpenseFrequency.ANNUAL:
            monthlyAmount = expense.amount / 12;
            break;
          case ExpenseFrequency.ONE_TIME:
            monthlyAmount = 0;
            break;
        }
        return sum + monthlyAmount;
      }, 0);
  }, [expenses]);

  // Agrupar por categoria
  const expensesByCategory = useMemo(() => {
    const grouped: Record<string, Expense[]> = {};

    expenses.forEach((expense: Expense) => {
      const category = expense.category;
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(expense);
    });

    return Object.entries(grouped)
      .map(([category, items]: [string, Expense[]]) => ({
        category: category as ExpenseCategory,
        items,
        total: items.reduce((sum, e) => sum + e.amount, 0),
      }));
  }, [expenses]);

  const handleAddExpense = () => {
    if (!formData.name || formData.amount === 0) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const newExpense: Expense = {
      id: editingId || `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: formData.name || '',
      category: formData.category || ExpenseCategory.RENT,
      amount: formData.amount || 0,
      frequency: formData.frequency || ExpenseFrequency.MONTHLY,
      description: formData.description,
      isActive: formData.isActive ?? true,
      dueDay: formData.dueDay,
      createdAt: editingId ? expenses.find((e) => e.id === editingId)?.createdAt || new Date() : new Date(),
      updatedAt: new Date(),
    };

    if (editingId) {
      dispatch({
        type: 'UPDATE_EXPENSE',
        payload: newExpense,
      });
    } else {
      dispatch({
        type: 'ADD_EXPENSE',
        payload: newExpense,
      });
    }

    setFormData({
      name: '',
      category: ExpenseCategory.RENT,
      amount: 0,
      frequency: ExpenseFrequency.MONTHLY,
      description: '',
      isActive: true,
      dueDay: 1,
    });
    setEditingId(null);
    setShowModal(false);
  };

  const handleEditExpense = (expense: Expense) => {
    setFormData(expense);
    setEditingId(expense.id);
    setShowModal(true);
  };

  const handleDeleteExpense = (id: string) => {
    dispatch({
      type: 'DELETE_EXPENSE',
      payload: id,
    });
  };

  const handleToggleExpense = (expense: Expense) => {
    dispatch({
      type: 'UPDATE_EXPENSE',
      payload: {
        ...expense,
        isActive: !expense.isActive,
      },
    });
  };

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-origo-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Custos Fixos Mensais</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Gerencie seus custos fixos: aluguel, salários, utilidades, seguros, manutenção e impostos
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Card Destacado de Custos Fixos */}
          <View className="bg-red-50 border-2 border-red-300 rounded-lg p-4 gap-3">
            <View className="flex-row items-center gap-2 mb-2">
              <Text className="text-2xl">📌</Text>
              <Text className="text-base font-bold text-red-700">Total de Custos Fixos</Text>
            </View>
            <Text className="text-4xl font-bold text-red-600">
              {formatCurrency(fixedCostMonthly)}
            </Text>
            <Text className="text-xs text-red-600 mt-1">
              Custo fixo mensal (já convertido para valores mensais)
            </Text>
            <View className="mt-2 pt-2 border-t border-red-200">
              <Text className="text-xs text-red-600">
                💡 Use este valor no Ponto de Equilíbrio e Formação de Preço
              </Text>
            </View>
          </View>

          {/* Resumo */}
          <View className="bg-surface border border-border rounded-lg p-4 gap-3">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-sm text-muted">Número de Custos Fixos</Text>
                <Text className="text-xs text-muted mt-1">ativos</Text>
              </View>
              <Text className="text-2xl font-bold text-foreground">
                {expenses.filter((e: Expense) => e.isActive).length}
              </Text>
            </View>
          </View>

          {/* Botão Adicionar */}
          <Pressable
            onPress={() => {
              setFormData({
                name: '',
                category: ExpenseCategory.RENT,
                amount: 0,
                frequency: ExpenseFrequency.MONTHLY,
                description: '',
                isActive: true,
                dueDay: 1,
              });
              setEditingId(null);
              setShowModal(true);
            }}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <View className="bg-origo-primary rounded-lg p-4 flex-row items-center justify-center gap-2">
              <Text className="text-white font-bold text-base">+ Adicionar Custo Fixo</Text>
            </View>
          </Pressable>

          {/* Custos Fixos por Categoria */}
          {expensesByCategory.length > 0 ? (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Custos por Categoria</Text>

              <FlatList
                data={expensesByCategory}
                keyExtractor={(item) => item.category as string}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="gap-2 mb-4">
                    <View className="flex-row justify-between items-center">
                      <Text className="text-base font-bold text-foreground">
                        {CATEGORY_LABELS[item.category]}
                      </Text>
                      <Text className="text-base font-bold text-red-500">
                        {formatCurrency(item.total)}
                      </Text>
                    </View>

                    {item.items.map((expense) => (
                      <View
                        key={expense.id}
                        className={`bg-surface border rounded-lg p-3 flex-row items-center justify-between ${
                          expense.isActive ? 'border-border' : 'border-gray-300 opacity-60'
                        }`}
                      >
                        <View className="flex-1">
                          <Text
                            className={`font-semibold ${
                              expense.isActive ? 'text-foreground' : 'text-muted line-through'
                            }`}
                          >
                            {expense.name}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            {FREQUENCY_LABELS[expense.frequency]}
                            {expense.dueDay ? ` • Dia ${expense.dueDay}` : ''}
                          </Text>
                        </View>

                        <View className="items-end gap-2">
                          <Text className="text-base font-bold text-red-500">
                            {formatCurrency(expense.amount)}
                          </Text>

                          <View className="flex-row gap-1">
                            <Pressable
                              onPress={() => handleToggleExpense(expense)}
                              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                            >
                              <View className="px-2 py-1 bg-blue-100 rounded">
                                <Text className="text-xs font-bold text-origo-primary">
                                  {expense.isActive ? 'Ativo' : 'Inativo'}
                                </Text>
                              </View>
                            </Pressable>

                            <Pressable
                              onPress={() => handleEditExpense(expense)}
                              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                            >
                              <View className="px-2 py-1 bg-yellow-100 rounded">
                                <Text className="text-xs font-bold text-yellow-700">Editar</Text>
                              </View>
                            </Pressable>

                            <Pressable
                              onPress={() => handleDeleteExpense(expense.id)}
                              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                            >
                              <View className="px-2 py-1 bg-red-100 rounded">
                                <Text className="text-xs font-bold text-red-700">Deletar</Text>
                              </View>
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              />
            </View>
          ) : (
            <View className="items-center justify-center py-8">
              <Text className="text-muted text-center">
                Nenhum custo fixo cadastrado ainda.{'\n'}
                Clique em "Adicionar Custo Fixo" para começar.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal de Adicionar/Editar */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-background justify-end">
          <View className="bg-background rounded-t-2xl p-6 gap-4 flex-1">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-foreground">
                {editingId ? 'Editar Custo Fixo' : 'Adicionar Custo Fixo'}
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Nome */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Nome *</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="Ex: Aluguel, Salário, Energia"
                  placeholderTextColor={colors.muted}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>

              {/* Categoria */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Categoria *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
                  {FIXED_COST_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat}
                      onPress={() => setFormData({ ...formData, category: cat })}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View
                        className={`px-4 py-2 rounded-full border ${
                          formData.category === cat
                            ? 'bg-origo-primary border-origo-primary'
                            : 'bg-surface border-border'
                        }`}
                      >
                        <Text
                          className={`text-sm font-bold ${
                            formData.category === cat ? 'text-white' : 'text-foreground'
                          }`}
                        >
                          {CATEGORY_LABELS[cat]}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Valor */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Valor *</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="0,00"
                  placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad"
                  value={formData.amount?.toString()}
                  onChangeText={(text) =>
                    setFormData({ ...formData, amount: parseFloat(text) || 0 })
                  }
                />
              </View>

              {/* Frequência */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Frequência *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
                  {Object.entries(FREQUENCY_LABELS).map(([freq, label]) => (
                    <Pressable
                      key={freq}
                      onPress={() => setFormData({ ...formData, frequency: freq as ExpenseFrequency })}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View
                        className={`px-4 py-2 rounded-full border ${
                          formData.frequency === freq
                            ? 'bg-origo-primary border-origo-primary'
                            : 'bg-surface border-border'
                        }`}
                      >
                        <Text
                          className={`text-sm font-bold ${
                            formData.frequency === freq ? 'text-white' : 'text-foreground'
                          }`}
                        >
                          {label}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Dia de Vencimento */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Dia de Vencimento</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="Ex: 21"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  value={formData.dueDay && formData.dueDay > 0 ? formData.dueDay.toString() : ''}
                  onChangeText={(text) => {
                    if (text === '') {
                      setFormData({ ...formData, dueDay: 0 });
                    } else {
                      const day = parseInt(text);
                      if (day >= 1 && day <= 31) {
                        setFormData({ ...formData, dueDay: day });
                      }
                    }
                  }}
                  maxLength={2}
                />
                <Text className="text-xs text-muted">Digite um dia entre 1 e 31 (deixe vazio se nao aplicavel)</Text>
              </View>

              {/* Descrição */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-bold text-foreground">Descrição</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground h-20"
                  placeholder="Adicione uma descrição (opcional)"
                  placeholderTextColor={colors.muted}
                  multiline
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                />
              </View>

              {/* Botões */}
              <View className="gap-3 flex-row">
                <Pressable
                  onPress={() => setShowModal(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                >
                  <View className="bg-surface border border-border rounded-lg p-4 items-center">
                    <Text className="text-foreground font-bold">Cancelar</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleAddExpense}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                >
                  <View className="bg-origo-primary rounded-lg p-4 items-center">
                    <Text className="text-white font-bold">
                      {editingId ? 'Atualizar' : 'Adicionar'}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
