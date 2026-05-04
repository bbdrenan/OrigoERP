/**
 * Funções de validação para formulários
 */

export interface ValidationError {
  field: string;
  message: string;
}

export function validateProductForm(data: {
  name?: string;
  category?: string;
  costPrice?: number | string;
  salePrice?: number | string;
  minStock?: number | string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validar nome
  if (!data.name || data.name.trim() === '') {
    errors.push({ field: 'name', message: 'Nome do produto é obrigatório' });
  } else if (data.name.length > 50) {
    errors.push({ field: 'name', message: 'Nome não pode ter mais de 50 caracteres' });
  }

  // Validar categoria
  if (!data.category || data.category.trim() === '') {
    errors.push({ field: 'category', message: 'Categoria é obrigatória' });
  }

  // Validar preço de custo
  const costPrice = typeof data.costPrice === 'string' ? parseFloat(data.costPrice) : data.costPrice;
  if (costPrice === undefined || costPrice === null || isNaN(costPrice)) {
    errors.push({ field: 'costPrice', message: 'Preço de custo é obrigatório' });
  } else if (costPrice < 0) {
    errors.push({ field: 'costPrice', message: 'Preço de custo não pode ser negativo' });
  }

  // Validar preço de venda
  const salePrice = typeof data.salePrice === 'string' ? parseFloat(data.salePrice) : data.salePrice;
  if (salePrice === undefined || salePrice === null || isNaN(salePrice)) {
    errors.push({ field: 'salePrice', message: 'Preço de venda é obrigatório' });
  } else if (salePrice < 0) {
    errors.push({ field: 'salePrice', message: 'Preço de venda não pode ser negativo' });
  }

  // Validar estoque mínimo
  const minStock = typeof data.minStock === 'string' ? parseInt(data.minStock, 10) : data.minStock;
  if (minStock === undefined || minStock === null || isNaN(minStock)) {
    errors.push({ field: 'minStock', message: 'Estoque mínimo é obrigatório' });
  } else if (minStock < 0) {
    errors.push({ field: 'minStock', message: 'Estoque mínimo não pode ser negativo' });
  }

  return errors;
}

export function validateExpenseForm(data: {
  name?: string;
  category?: string;
  amount?: number | string;
  frequency?: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validar nome
  if (!data.name || data.name.trim() === '') {
    errors.push({ field: 'name', message: 'Nome da despesa é obrigatório' });
  } else if (data.name.length > 50) {
    errors.push({ field: 'name', message: 'Nome não pode ter mais de 50 caracteres' });
  }

  // Validar categoria
  if (!data.category || data.category.trim() === '') {
    errors.push({ field: 'category', message: 'Categoria é obrigatória' });
  }

  // Validar valor
  const amount = typeof data.amount === 'string' ? parseFloat(data.amount) : data.amount;
  if (amount === undefined || amount === null || isNaN(amount)) {
    errors.push({ field: 'amount', message: 'Valor é obrigatório' });
  } else if (amount <= 0) {
    errors.push({ field: 'amount', message: 'Valor deve ser maior que zero' });
  }

  // Validar frequência
  if (!data.frequency || data.frequency.trim() === '') {
    errors.push({ field: 'frequency', message: 'Frequência é obrigatória' });
  }

  return errors;
}

export function validateSaleForm(data: {
  items?: Array<{ productId: string; quantity: number; price: number }>;
  customerName?: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validar itens
  if (!data.items || data.items.length === 0) {
    errors.push({ field: 'items', message: 'Adicione pelo menos um produto' });
  } else {
    data.items.forEach((item, index) => {
      if (item.quantity <= 0) {
        errors.push({ field: `items[${index}].quantity`, message: 'Quantidade deve ser maior que zero' });
      }
      if (item.price < 0) {
        errors.push({ field: `items[${index}].price`, message: 'Preço não pode ser negativo' });
      }
    });
  }

  // Validar nome do cliente (opcional, mas se preenchido, validar)
  if (data.customerName && data.customerName.length > 50) {
    errors.push({ field: 'customerName', message: 'Nome do cliente não pode ter mais de 50 caracteres' });
  }

  return errors;
}

export function validatePricingForm(data: {
  costPrice?: number | string;
  fixedCosts?: number | string;
  desiredMargin?: number | string;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validar preço de custo
  const costPrice = typeof data.costPrice === 'string' ? parseFloat(data.costPrice) : data.costPrice;
  if (costPrice === undefined || costPrice === null || isNaN(costPrice)) {
    errors.push({ field: 'costPrice', message: 'Preço de custo é obrigatório' });
  } else if (costPrice < 0) {
    errors.push({ field: 'costPrice', message: 'Preço de custo não pode ser negativo' });
  }

  // Validar custos fixos
  const fixedCosts = typeof data.fixedCosts === 'string' ? parseFloat(data.fixedCosts) : data.fixedCosts;
  if (fixedCosts === undefined || fixedCosts === null || isNaN(fixedCosts)) {
    errors.push({ field: 'fixedCosts', message: 'Custos fixos é obrigatório' });
  } else if (fixedCosts < 0) {
    errors.push({ field: 'fixedCosts', message: 'Custos fixos não pode ser negativo' });
  }

  // Validar margem desejada
  const desiredMargin = typeof data.desiredMargin === 'string' ? parseFloat(data.desiredMargin) : data.desiredMargin;
  if (desiredMargin === undefined || desiredMargin === null || isNaN(desiredMargin)) {
    errors.push({ field: 'desiredMargin', message: 'Margem desejada é obrigatória' });
  } else if (desiredMargin < 0 || desiredMargin > 100) {
    errors.push({ field: 'desiredMargin', message: 'Margem deve estar entre 0% e 100%' });
  }

  return errors;
}

/**
 * Formata valor em moeda brasileira
 */
export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) {
    return 'R$ 0,00';
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Formata percentual
 */
export function formatPercentage(value: number, decimals = 1): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '0,0%';
  }

  return `${value.toFixed(decimals)}%`;
}

/**
 * Formata número inteiro
 */
export function formatNumber(value: number): string {
  if (isNaN(value) || value === null || value === undefined) {
    return '0';
  }

  return new Intl.NumberFormat('pt-BR').format(value);
}
