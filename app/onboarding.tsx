/**
 * Onboarding Flow - OrigoERP
 * 
 * Fluxo interativo de 5 passos para novos usuários:
 * 1. Boas-vindas
 * 2. Informações da empresa
 * 3. Criar primeiro produto
 * 4. Registrar primeira venda
 * 5. Explorar dashboard
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Animated } from 'react-native';

type OnboardingStep = 1 | 2 | 3 | 4 | 5;

interface FormData {
  businessName: string;
  businessType: string;
  businessSize: string;
  productName: string;
  productQuantity: string;
  productCostPrice: string;
  productSalePrice: string;
  customerName: string;
  paymentMethod: string;
}

export default function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>(1);
  const [formData, setFormData] = useState<FormData>({
    businessName: '',
    businessType: '',
    businessSize: '',
    productName: '',
    productQuantity: '',
    productCostPrice: '',
    productSalePrice: '',
    customerName: '',
    paymentMethod: 'Dinheiro',
  });

  const handleNext = () => {
    if (step < 5) {
      setStep((step + 1) as OnboardingStep);
    } else {
      // Finalizar onboarding
      router.push('/(tabs)');
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as OnboardingStep);
    }
  };

  const updateFormData = (key: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const progressPercentage = (step / 5) * 100;

  return (
    <ScrollView className="flex-1 bg-white">
      {/* ============================================
          PROGRESS BAR
          ============================================ */}
      <View className="px-6 pt-6 pb-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-sm font-bold text-gray-600">
            Passo {step} de 5
          </Text>
          <Text className="text-sm font-bold text-blue-600">
            {Math.round(progressPercentage)}%
          </Text>
        </View>
        <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <View
            className="h-full bg-blue-600 rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </View>
      </View>

      {/* ============================================
          STEP 1: BOAS-VINDAS
          ============================================ */}
      {step === 1 && (
        <View className="flex-1 px-6 py-12 items-center justify-center">
          <Text className="text-5xl mb-6">👋</Text>
          <Text className="text-3xl font-bold text-gray-900 mb-4 text-center">
            Bem-vindo ao OrigoERP!
          </Text>
          <Text className="text-base text-gray-600 text-center mb-12">
            Vamos configurar seu negócio em 2 minutos para você começar a usar todas as funcionalidades.
          </Text>

          <View className="w-full gap-4">
            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Rápido e Fácil</Text>
                <Text className="text-sm text-gray-600">Apenas 5 passos simples</Text>
              </View>
            </View>

            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Sem Compromisso</Text>
                <Text className="text-sm text-gray-600">Você pode pular a qualquer momento</Text>
              </View>
            </View>

            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Dados Seguros</Text>
                <Text className="text-sm text-gray-600">Seus dados são criptografados</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ============================================
          STEP 2: INFORMAÇÕES DA EMPRESA
          ============================================ */}
      {step === 2 && (
        <View className="flex-1 px-6 py-12">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Informações da Empresa
          </Text>
          <Text className="text-base text-gray-600 mb-8">
            Nos conte um pouco sobre seu negócio
          </Text>

          <View className="gap-6">
            {/* Nome do Negócio */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Nome do Negócio
              </Text>
              <TextInput
                placeholder="Ex: Loja de Roupas Silva"
                value={formData.businessName}
                onChangeText={(value) => updateFormData('businessName', value)}
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            {/* Tipo de Negócio */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Tipo de Negócio
              </Text>
              <View className="gap-2">
                {['Loja Física', 'Loja Online', 'Serviços', 'Restaurante', 'Outro'].map(type => (
                  <Pressable
                    key={type}
                    onPress={() => updateFormData('businessType', type)}
                    className={`border rounded-lg px-4 py-3 ${
                      formData.businessType === type
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <Text className={formData.businessType === type ? 'text-blue-600 font-bold' : 'text-gray-700'}>
                      {type}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Tamanho da Empresa */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Tamanho da Empresa
              </Text>
              <View className="gap-2">
                {['MEI', 'ME', 'EPP'].map(size => (
                  <Pressable
                    key={size}
                    onPress={() => updateFormData('businessSize', size)}
                    className={`border rounded-lg px-4 py-3 ${
                      formData.businessSize === size
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <Text className={formData.businessSize === size ? 'text-blue-600 font-bold' : 'text-gray-700'}>
                      {size}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ============================================
          STEP 3: CRIAR PRIMEIRO PRODUTO
          ============================================ */}
      {step === 3 && (
        <View className="flex-1 px-6 py-12">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Criar Primeiro Produto
          </Text>
          <Text className="text-base text-gray-600 mb-8">
            Vamos criar um produto para começar
          </Text>

          <View className="gap-6">
            {/* Nome do Produto */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Nome do Produto
              </Text>
              <TextInput
                placeholder="Ex: Camiseta Azul"
                value={formData.productName}
                onChangeText={(value) => updateFormData('productName', value)}
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            {/* Quantidade */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Quantidade em Estoque
              </Text>
              <TextInput
                placeholder="Ex: 50"
                value={formData.productQuantity}
                onChangeText={(value) => updateFormData('productQuantity', value)}
                keyboardType="numeric"
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            {/* Preço de Custo */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Preço de Custo (R$)
              </Text>
              <TextInput
                placeholder="Ex: 20,00"
                value={formData.productCostPrice}
                onChangeText={(value) => updateFormData('productCostPrice', value)}
                keyboardType="decimal-pad"
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            {/* Preço de Venda */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Preço de Venda (R$)
              </Text>
              <TextInput
                placeholder="Ex: 50,00"
                value={formData.productSalePrice}
                onChangeText={(value) => updateFormData('productSalePrice', value)}
                keyboardType="decimal-pad"
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>
          </View>
        </View>
      )}

      {/* ============================================
          STEP 4: REGISTRAR PRIMEIRA VENDA
          ============================================ */}
      {step === 4 && (
        <View className="flex-1 px-6 py-12">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Registrar Primeira Venda
          </Text>
          <Text className="text-base text-gray-600 mb-8">
            Vamos registrar uma venda para testar
          </Text>

          <View className="gap-6">
            {/* Nome do Cliente */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Nome do Cliente
              </Text>
              <TextInput
                placeholder="Ex: João Silva"
                value={formData.customerName}
                onChangeText={(value) => updateFormData('customerName', value)}
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              />
            </View>

            {/* Modo de Pagamento */}
            <View>
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Modo de Pagamento
              </Text>
              <View className="gap-2">
                {['Dinheiro', 'Cartão de Crédito', 'Cartão de Débito', 'PIX', 'Boleto'].map(method => (
                  <Pressable
                    key={method}
                    onPress={() => updateFormData('paymentMethod', method)}
                    className={`border rounded-lg px-4 py-3 ${
                      formData.paymentMethod === method
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <Text className={formData.paymentMethod === method ? 'text-blue-600 font-bold' : 'text-gray-700'}>
                      {method}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Resumo */}
            <View className="bg-blue-50 rounded-lg p-4 mt-4">
              <Text className="text-sm font-bold text-gray-700 mb-2">
                Resumo da Venda
              </Text>
              <View className="gap-2">
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Produto:</Text>
                  <Text className="text-sm font-bold text-gray-900">
                    {formData.productName || 'Não informado'}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Preço:</Text>
                  <Text className="text-sm font-bold text-gray-900">
                    R$ {formData.productSalePrice || '0,00'}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Lucro:</Text>
                  <Text className="text-sm font-bold text-green-600">
                    R$ {(parseFloat(formData.productSalePrice || '0') - parseFloat(formData.productCostPrice || '0')).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ============================================
          STEP 5: EXPLORAR DASHBOARD
          ============================================ */}
      {step === 5 && (
        <View className="flex-1 px-6 py-12 items-center justify-center">
          <Text className="text-5xl mb-6">🎉</Text>
          <Text className="text-3xl font-bold text-gray-900 mb-4 text-center">
            Parabéns!
          </Text>
          <Text className="text-base text-gray-600 text-center mb-12">
            Você completou o onboarding e está pronto para começar a usar o OrigoERP.
          </Text>

          <View className="w-full gap-4 mb-12">
            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Empresa Criada</Text>
                <Text className="text-sm text-gray-600">{formData.businessName}</Text>
              </View>
            </View>

            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Produto Adicionado</Text>
                <Text className="text-sm text-gray-600">{formData.productName}</Text>
              </View>
            </View>

            <View className="flex-row items-start gap-3">
              <Text className="text-2xl">✓</Text>
              <View className="flex-1">
                <Text className="font-bold text-gray-900">Venda Registrada</Text>
                <Text className="text-sm text-gray-600">De {formData.customerName}</Text>
              </View>
            </View>
          </View>

          <View className="bg-blue-50 rounded-lg p-6 w-full mb-8">
            <Text className="text-sm font-bold text-gray-700 mb-2">
              Próximos Passos
            </Text>
            <Text className="text-sm text-gray-600 mb-3">
              1. Explore o Dashboard para ver seus KPIs
            </Text>
            <Text className="text-sm text-gray-600 mb-3">
              2. Adicione mais produtos ao seu estoque
            </Text>
            <Text className="text-sm text-gray-600">
              3. Registre mais vendas e acompanhe seu negócio
            </Text>
          </View>
        </View>
      )}

      {/* ============================================
          BOTÕES DE NAVEGAÇÃO
          ============================================ */}
      <View className="px-6 py-6 gap-4 flex-row">
        <TouchableOpacity
          onPress={handleBack}
          disabled={step === 1}
          className={`flex-1 rounded-lg py-4 px-6 items-center border ${
            step === 1
              ? 'border-gray-300 opacity-50'
              : 'border-gray-300'
          }`}
        >
          <Text className={step === 1 ? 'text-gray-400 font-bold' : 'text-gray-700 font-bold'}>
            Voltar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNext}
          className="flex-1 rounded-lg py-4 px-6 items-center bg-blue-600"
        >
          <Text className="text-white font-bold">
            {step === 5 ? 'Começar a Usar' : 'Próximo'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
