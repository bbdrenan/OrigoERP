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

export default function ExpensesScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Expense>>({
    name: '',
    category: ExpenseCategory.OTHER,
    amount: 0,
    frequency: ExpenseFrequency.MONTHLY,
    description: '',
    isActive: true,
    dueDay: 1,
  });

  const expenses = state.expenses || [];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Calcular despesas mensais
  const monthlyExpenses = useMemo(() => {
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

  // Calcular custos fixos (categorias: aluguel, salários, seguros, manutenção, impostos)
  const fixedCostCategories = [ExpenseCategory.RENT, ExpenseCategory.SALARIES, ExpenseCategory.INSURANCE, ExpenseCategory.MAINTENANCE, ExpenseCategory.TAXES];
  const fixedCosts = useMemo(() => {
    return expenses
      .filter((e: Expense) => e.isActive && fixedCostCategories.includes(e.category))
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

  // Calcular custos variáveis
  const variableCosts = useMemo(() => {
    return monthlyExpenses - fixedCosts;
  }, [monthlyExpenses, fixedCosts]);

  // Agrupar por categoria
  const expensesByCategory = useMemo(() => {
    const grouped: Record<ExpenseCategory, Expense[]> = {
      [ExpenseCategory.RENT]: [],
      [ExpenseCategory.UTILITIES]: [],
      [ExpenseCategory.SALARIES]: [],
      [ExpenseCategory.MARKETING]: [],
      [ExpenseCategory.SUPPLIES]: [],
      [ExpenseCategory.TRANSPORT]: [],
      [ExpenseCategory.INSURANCE]: [],
      [ExpenseCategory.MAINTENANCE]: [],
      [ExpenseCategory.TAXES]: [],
      [ExpenseCategory.OTHER]: [],
    };

    expenses.forEach((expense: Expense) => {
                  grouped[expense.category as ExpenseCategory].push(expense);
    });

    return Object.entries(grouped)
      .filter(([_, items]: [string, Expense[]]) => items.length > 0)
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
      category: formData.category || ExpenseCategory.OTHER,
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
      category: ExpenseCategory.OTHER,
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
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Despesas & Custos</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Gerencie seus custos fixos e variáveis
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo Mensal */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo Mensal</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Total de Despesas</Text>
                  <Text className="text-xs text-muted mt-1">custos fixos mensalizados</Text>
                </View>
                <Text className="text-2xl font-bold text-red-500">
                  {formatCurrency(monthlyExpenses)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Número de Despesas</Text>
                  <Text className="text-xs text-muted mt-1">ativas</Text>
                </View>
                <Text className="text-2xl font-bold text-foreground">
                  {expenses.filter((e: Expense) => e.isActive).length}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-sm text-muted">Maior Despesa</Text>
                  <Text className="text-xs text-muted mt-1">
                    {expenses.length > 0
                        ? CATEGORY_LABELS[expenses.reduce((max: Expense, e: Expense) => (e.amount > max.amount ? e : max), expenses[0] as Expense).category]
                      : 'N/A'}
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-primary">
                  {expenses.length > 0
                    ? formatCurrency(Math.max(...expenses.map((e: Expense) => e.amount)))
                    : 'R$ 0,00'}
                </Text>
              </View>
            </View>
          </View>

          {/* Card Destacado de Custos Fixos */}
          <View className="bg-red-50 border-2 border-red-300 rounded-lg p-4 gap-3">
            <View className="flex-row items-center gap-2 mb-2">
              <Text className="text-2xl">📌</Text>
              <Text className="text-base font-bold text-red-700">Custos Fixos Mensais</Text>
            </View>
            <Text className="text-3xl font-bold text-red-600">
              {formatCurrency(fixedCosts)}
            </Text>
            <Text className="text-xs text-red-600 mt-1">
              Aluguel, Salários, Seguros, Manutenção, Impostos
            </Text>
            <View className="mt-2 pt-2 border-t border-red-200">
              <Text className="text-xs text-red-600">
                💡 Use este valor no Ponto de Equilíbrio e Formação de Preço
              </Text>
            </View>
          </View>

          {/* Custos Variáveis */}
          <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 gap-2">
            <View className="flex-row items-center gap-2">
              <Text className="text-2xl">📊</Text>
              <Text className="text-base font-bold text-yellow-700">Custos Variáveis Mensais</Text>
            </View>
            <Text className="text-2xl font-bold text-yellow-600">
              {formatCurrency(variableCosts)}
            </Text>
            <Text className="text-xs text-yellow-600">
              Marketing, Suprimentos, Transporte, etc
            </Text>
          </View>

          {/* Botão Adicionar */}
          <Pressable
            onPress={() => {
              setFormData({
                name: '',
                category: ExpenseCategory.OTHER,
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
            <View className="bg-reluiz-primary rounded-lg p-4 flex-row items-center justify-center gap-2">
              <Text className="text-white font-bold text-base">+ Adicionar Despesa</Text>
            </View>
          </Pressable>

          {/* Despesas por Categoria */}
          {expensesByCategory.length > 0 ? (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Despesas por Categoria</Text>

              <FlatList
                data={expensesByCategory}
                keyExtractor={(item) => item.category as string}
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
                                <Text className="text-xs font-bold text-reluiz-primary">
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
                scrollEnabled={false}
              />
            </View>
          ) : (
            <View className="bg-surface border border-border rounded-lg p-6 items-center gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Nenhuma despesa registrada
              </Text>
              <Text className="text-sm text-muted text-center">
                Adicione suas despesas fixas para melhor controle financeiro.
              </Text>
            </View>
          )}

          {/* Dicas */}
          <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="font-semibold text-foreground">💡 Dicas de Gestão</Text>
            <View className="gap-2">
              <Text className="text-sm text-foreground">
                • Registre todas as despesas fixas para cálculos precisos
              </Text>
              <Text className="text-sm text-foreground">
                • Use a frequência correta para projeções acuradas
              </Text>
              <Text className="text-sm text-foreground">
                • Desative despesas sazonais quando não aplicáveis
              </Text>
              <Text className="text-sm text-foreground">
                • Acompanhe o impacto das despesas na margem de lucro
              </Text>
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>

      {/* Modal de Adicionar/Editar */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 gap-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-foreground">
                {editingId ? 'Editar Despesa' : 'Nova Despesa'}
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Nome */}
              <View className="gap-2 mb-4">
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm font-semibold text-foreground">Nome da Despesa *</Text>
                  <Text className="text-xs text-muted">{(formData.name || '').length}/50</Text>
                </View>
                <TextInput
                  placeholder="Ex: Aluguel, Salário, etc"
                  value={formData.name || ''}
                  onChangeText={(text) => setFormData({ ...formData, name: text.slice(0, 50) })}
                  maxLength={50}
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Categoria */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-semibold text-foreground">Categoria</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <Pressable
                      key={key}
                      onPress={() => setFormData({ ...formData, category: key as ExpenseCategory })}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View
                        className={`px-3 py-2 rounded-full ${
                          formData.category === key
                            ? 'bg-reluiz-primary'
                            : 'bg-surface border border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            formData.category === key ? 'text-white' : 'text-foreground'
                          }`}
                        >
                          {label}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Valor */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-semibold text-foreground">Valor (R$) *</Text>
                <TextInput
                  placeholder="0,00"
                  value={formData.amount?.toString() || ''}
                  onChangeText={(text) => setFormData({ ...formData, amount: parseFloat(text) || 0 })}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Frequência */}
              <View className="gap-2 mb-4">
                <Text className="text-sm font-semibold text-foreground">Frequência</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
                  {Object.entries(FREQUENCY_LABELS).map(([key, label]) => (
                    <Pressable
                      key={key}
                      onPress={() => setFormData({ ...formData, frequency: key as ExpenseFrequency })}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View
                        className={`px-3 py-2 rounded-full ${
                          formData.frequency === key
                            ? 'bg-reluiz-primary'
                            : 'bg-surface border border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            formData.frequency === key ? 'text-white' : 'text-foreground'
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
              {formData.frequency === ExpenseFrequency.MONTHLY && (
                <View className="gap-2 mb-4">
                  <Text className="text-sm font-semibold text-foreground">Dia do Vencimento</Text>
                  <TextInput
                    placeholder="1-31"
                    value={formData.dueDay?.toString() || ''}
                    onChangeText={(text) => setFormData({ ...formData, dueDay: parseInt(text) || 1 })}
                    keyboardType="number-pad"
                    className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
              )}

                            {/* Descrição */}
              <View className="gap-2 mb-4">
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm font-semibold text-foreground">Descrição (opcional)</Text>
                  <Text className="text-xs text-muted">{(formData.description || '').length}/200</Text>
                </View>
                <TextInput
                  placeholder="Ex: Aluguel do espaço comercial"
                  value={formData.description || ''}
                  onChangeText={(text) => setFormData({ ...formData, description: text.slice(0, 200) })}
                  maxLength={200}
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                  multiline             />
              </View>

              {/* Botões */}
              <View className="flex-row gap-3 mt-6">
                <Pressable
                  onPress={() => setShowModal(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                >
                  <View className="bg-gray-200 rounded-lg p-3">
                    <Text className="text-center font-bold text-foreground">Cancelar</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleAddExpense}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg p-3">
                    <Text className="text-center font-bold text-white">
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
