/** @type {const} */
const themeColors = {
  // STARTER THEME - Azul Escuro + Cinza + Branco (Corporativo & Confiável)
  starter: {
    primary: { light: '#003D82', dark: '#003D82' }, // Azul Escuro (botões, topo)
    background: { light: '#FFFFFF', dark: '#F8F9FA' }, // Fundo Branco/Cinza Claro
    surface: { light: '#F3F4F6', dark: '#1F2937' }, // Superfície Cinza Claro
    foreground: { light: '#1F2937', dark: '#F3F4F6' }, // Texto Escuro/Claro
    muted: { light: '#6B7280', dark: '#9CA3AF' }, // Texto Secundário
    border: { light: '#D1D5DB', dark: '#374151' }, // Bordas
    success: { light: '#059669', dark: '#10B981' }, // Verde Profissional
    warning: { light: '#D97706', dark: '#F59E0B' }, // Âmbar Profissional
    error: { light: '#DC2626', dark: '#EF4444' }, // Vermelho Profissional
    accent: { light: '#0369A1', dark: '#0EA5E9' }, // Azul Claro
    info: { light: '#2563EB', dark: '#3B82F6' }, // Azul Info
  },

  // PRO THEME - Azul Escuro + Cinza + Branco + Acentos Vibrantes
  pro: {
    primary: { light: '#003D82', dark: '#003D82' }, // Azul Escuro
    background: { light: '#FFFFFF', dark: '#0F172A' }, // Fundo Branco/Preto Profundo
    surface: { light: '#F3F4F6', dark: '#1E293B' }, // Superfície
    foreground: { light: '#1F2937', dark: '#F1F5F9' }, // Texto
    muted: { light: '#6B7280', dark: '#CBD5E1' }, // Texto Secundário
    border: { light: '#D1D5DB', dark: '#334155' }, // Bordas
    success: { light: '#059669', dark: '#10B981' }, // Verde
    warning: { light: '#D97706', dark: '#F59E0B' }, // Âmbar
    error: { light: '#DC2626', dark: '#EF4444' }, // Vermelho
    accent: { light: '#0369A1', dark: '#0EA5E9' }, // Azul Claro
    info: { light: '#2563EB', dark: '#3B82F6' }, // Azul Info
    // Cores Vibrantes para Gráficos e Insights
    chart1: { light: '#0369A1', dark: '#0EA5E9' }, // Azul Claro
    chart2: { light: '#7C3AED', dark: '#A78BFA' }, // Roxo
    chart3: { light: '#DC2626', dark: '#EF4444' }, // Vermelho
    chart4: { light: '#059669', dark: '#10B981' }, // Verde
    chart5: { light: '#D97706', dark: '#F59E0B' }, // Âmbar
  },

  // ENTERPRISE THEME - Azul Escuro + Cinza + Branco + Premium
  enterprise: {
    primary: { light: '#003D82', dark: '#003D82' }, // Azul Escuro
    background: { light: '#FFFFFF', dark: '#0F172A' }, // Fundo Premium
    surface: { light: '#F3F4F6', dark: '#1E293B' }, // Superfície Premium
    foreground: { light: '#1F2937', dark: '#F1F5F9' }, // Texto Premium
    muted: { light: '#6B7280', dark: '#CBD5E1' }, // Texto Secundário
    border: { light: '#D1D5DB', dark: '#334155' }, // Bordas
    success: { light: '#059669', dark: '#10B981' }, // Verde
    warning: { light: '#D97706', dark: '#F59E0B' }, // Âmbar
    error: { light: '#DC2626', dark: '#EF4444' }, // Vermelho
    accent: { light: '#0369A1', dark: '#0EA5E9' }, // Azul Claro
    info: { light: '#2563EB', dark: '#3B82F6' }, // Azul Info
    // Cores Premium para Gráficos
    chart1: { light: '#0369A1', dark: '#0EA5E9' }, // Azul Claro
    chart2: { light: '#7C3AED', dark: '#A78BFA' }, // Roxo
    chart3: { light: '#DC2626', dark: '#EF4444' }, // Vermelho
    chart4: { light: '#059669', dark: '#10B981' }, // Verde
    chart5: { light: '#D97706', dark: '#F59E0B' }, // Âmbar
    chart6: { light: '#0891B2', dark: '#06B6D4' }, // Ciano
    chart7: { light: '#6366F1', dark: '#818CF8' }, // Indigo
  },

  // Alias para compatibilidade com código antigo
  normal: { light: '#003D82', dark: '#003D82' },
  premium: { light: '#003D82', dark: '#003D82' },
};

module.exports = { themeColors };
