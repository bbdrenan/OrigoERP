/** @type {const} */
const themeColors = {
  // NORMAL THEME - Grafite Escuro + Branco (Professional & Clean)
  normal: {
    primary: { light: '#1F2937', dark: '#1F2937' }, // Grafite Escuro (topo, botões)
    background: { light: '#FFFFFF', dark: '#FFFFFF' }, // Fundo Branco
    surface: { light: '#F9FAFB', dark: '#F9FAFB' }, // Superfície Cinza Claro
    foreground: { light: '#1F2937', dark: '#1F2937' }, // Texto Grafite
    muted: { light: '#6B7280', dark: '#6B7280' }, // Texto Secundário
    border: { light: '#E5E7EB', dark: '#E5E7EB' }, // Bordas Cinza Claro
    success: { light: '#10B981', dark: '#10B981' }, // Verde Vibrante
    warning: { light: '#F59E0B', dark: '#F59E0B' }, // Âmbar Vibrante
    error: { light: '#EF4444', dark: '#EF4444' }, // Vermelho Vibrante
    accent: { light: '#3B82F6', dark: '#3B82F6' }, // Azul Vibrante
    info: { light: '#8B5CF6', dark: '#8B5CF6' }, // Roxo Vibrante
  },

  // PREMIUM THEME - Grafite Escuro + Branco + Graffiti (Vibrant & Modern)
  premium: {
    primary: { light: '#1F2937', dark: '#1F2937' }, // Grafite Escuro
    background: { light: '#FFFFFF', dark: '#FFFFFF' }, // Fundo Branco
    surface: { light: '#F9FAFB', dark: '#F9FAFB' }, // Superfície Cinza Claro
    foreground: { light: '#1F2937', dark: '#1F2937' }, // Texto Grafite
    muted: { light: '#6B7280', dark: '#6B7280' }, // Texto Secundário
    border: { light: '#E5E7EB', dark: '#E5E7EB' }, // Bordas Cinza Claro
    success: { light: '#10B981', dark: '#10B981' }, // Verde Vibrante
    warning: { light: '#F59E0B', dark: '#F59E0B' }, // Âmbar Vibrante
    error: { light: '#EF4444', dark: '#EF4444' }, // Vermelho Vibrante
    // Cores Graffiti Vibrantes para Insights
    graffiti1: { light: '#FF006E', dark: '#FF006E' }, // Hot Pink
    graffiti2: { light: '#00D9FF', dark: '#00D9FF' }, // Cyan
    graffiti3: { light: '#7C3AED', dark: '#7C3AED' }, // Purple
    graffiti4: { light: '#00FF00', dark: '#00FF00' }, // Neon Green
    graffiti5: { light: '#FFD700', dark: '#FFD700' }, // Gold
  },
};

module.exports = { themeColors };
