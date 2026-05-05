import { useContext, createContext, useState, useCallback } from 'react';

type Language = 'pt' | 'en' | 'es';

interface Translations {
  [key: string]: {
    [key: string]: string;
  };
}

const translations: Translations = {
  pt: {
    'app.title': 'ReLuiz Business',
    'app.subtitle': 'Seu Negócio',
    'nav.dashboard': 'Dashboard',
    'nav.business': 'Negócio',
    'nav.financial': 'Financeiro',
    'nav.reports': 'Relatórios',
    'nav.more': 'Mais',
    'common.save': 'Salvar',
    'common.cancel': 'Cancelar',
    'common.delete': 'Deletar',
    'common.edit': 'Editar',
    'common.add': 'Adicionar',
    'common.search': 'Buscar',
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.success': 'Sucesso',
    'auth.login': 'Entrar',
    'auth.logout': 'Sair',
    'auth.email': 'Email',
    'auth.password': 'Senha',
    'auth.2fa': 'Autenticação de Dois Fatores',
    'stock.title': 'Estoque',
    'stock.products': 'Produtos',
    'stock.materials': 'Insumos/Matéria Prima',
    'stock.newProduct': 'Novo Produto',
    'sales.title': 'Vendas',
    'sales.newSale': 'Nova Venda',
    'customers.title': 'Clientes',
    'customers.newCustomer': 'Novo Cliente',
    'financial.title': 'Financeiro',
    'financial.revenue': 'Receita',
    'financial.expenses': 'Despesas',
    'financial.profit': 'Lucro',
    'reports.title': 'Relatórios',
    'reports.monthly': 'Relatório Mensal',
    'reports.annual': 'Relatório Anual',
    'settings.language': 'Idioma',
    'settings.theme': 'Tema',
    'settings.notifications': 'Notificações',
    'settings.security': 'Segurança',
  },
  en: {
    'app.title': 'ReLuiz Business',
    'app.subtitle': 'Your Business',
    'nav.dashboard': 'Dashboard',
    'nav.business': 'Business',
    'nav.financial': 'Financial',
    'nav.reports': 'Reports',
    'nav.more': 'More',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.search': 'Search',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'auth.login': 'Login',
    'auth.logout': 'Logout',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.2fa': 'Two-Factor Authentication',
    'stock.title': 'Stock',
    'stock.products': 'Products',
    'stock.materials': 'Materials/Raw Materials',
    'stock.newProduct': 'New Product',
    'sales.title': 'Sales',
    'sales.newSale': 'New Sale',
    'customers.title': 'Customers',
    'customers.newCustomer': 'New Customer',
    'financial.title': 'Financial',
    'financial.revenue': 'Revenue',
    'financial.expenses': 'Expenses',
    'financial.profit': 'Profit',
    'reports.title': 'Reports',
    'reports.monthly': 'Monthly Report',
    'reports.annual': 'Annual Report',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.notifications': 'Notifications',
    'settings.security': 'Security',
  },
  es: {
    'app.title': 'ReLuiz Business',
    'app.subtitle': 'Tu Negocio',
    'nav.dashboard': 'Panel de Control',
    'nav.business': 'Negocio',
    'nav.financial': 'Financiero',
    'nav.reports': 'Reportes',
    'nav.more': 'Más',
    'common.save': 'Guardar',
    'common.cancel': 'Cancelar',
    'common.delete': 'Eliminar',
    'common.edit': 'Editar',
    'common.add': 'Añadir',
    'common.search': 'Buscar',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
    'auth.login': 'Iniciar Sesión',
    'auth.logout': 'Cerrar Sesión',
    'auth.email': 'Correo Electrónico',
    'auth.password': 'Contraseña',
    'auth.2fa': 'Autenticación de Dos Factores',
    'stock.title': 'Inventario',
    'stock.products': 'Productos',
    'stock.materials': 'Materiales/Materias Primas',
    'stock.newProduct': 'Nuevo Producto',
    'sales.title': 'Ventas',
    'sales.newSale': 'Nueva Venta',
    'customers.title': 'Clientes',
    'customers.newCustomer': 'Nuevo Cliente',
    'financial.title': 'Financiero',
    'financial.revenue': 'Ingresos',
    'financial.expenses': 'Gastos',
    'financial.profit': 'Ganancia',
    'reports.title': 'Reportes',
    'reports.monthly': 'Reporte Mensual',
    'reports.annual': 'Reporte Anual',
    'settings.language': 'Idioma',
    'settings.theme': 'Tema',
    'settings.notifications': 'Notificaciones',
    'settings.security': 'Seguridad',
  },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}

export function useI18nProvider() {
  const [language, setLanguage] = useState<Language>('pt');

  const t = useCallback((key: string): string => {
    return translations[language]?.[key] || key;
  }, [language]);

  return {
    language,
    setLanguage,
    t,
  };
}

export { I18nContext };
export type { Language };
