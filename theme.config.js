/** @type {const} */
const themeColors = {
  // NORMAL THEME - Azul Marinho (Professional & Trustworthy)
  normal: {
    primary: { light: '#001F3F', dark: '#001F3F' }, // Navy Blue
    background: { light: '#FFFFFF', dark: '#0D1B2A' }, // White / Dark Navy
    surface: { light: '#F0F4F8', dark: '#162A3F' }, // Light Gray / Navy Surface
    foreground: { light: '#001F3F', dark: '#E8F0F8' }, // Navy / Light
    muted: { light: '#4A6FA5', dark: '#8BA3C0' }, // Navy Muted
    border: { light: '#D1DFE8', dark: '#2A4A6F' }, // Light Border / Dark Border
    success: { light: '#10B981', dark: '#34D399' }, // Green
    warning: { light: '#F59E0B', dark: '#FBBF24' }, // Orange
    error: { light: '#EF4444', dark: '#F87171' }, // Red
    accent: { light: '#0066CC', dark: '#3B82F6' }, // Bright Blue
  },

  // PREMIUM THEME - Graffiti (Vibrant & Modern)
  premium: {
    primary: { light: '#FF006E', dark: '#FF006E' }, // Hot Pink
    background: { light: '#0A0E27', dark: '#0A0E27' }, // Dark Background
    surface: { light: '#1A1F3A', dark: '#1A1F3A' }, // Dark Surface
    foreground: { light: '#FFFFFF', dark: '#FFFFFF' }, // White Text
    muted: { light: '#A0AEC0', dark: '#CBD5E1' }, // Light Gray
    border: { light: '#FF006E', dark: '#00D9FF' }, // Pink / Cyan Border
    success: { light: '#00FF00', dark: '#00FF00' }, // Neon Green
    warning: { light: '#FFD700', dark: '#FFD700' }, // Gold
    error: { light: '#FF1744', dark: '#FF1744' }, // Neon Red
    accent: { light: '#00D9FF', dark: '#00D9FF' }, // Cyan
    graffiti1: { light: '#FF006E', dark: '#FF006E' }, // Hot Pink
    graffiti2: { light: '#00D9FF', dark: '#00D9FF' }, // Cyan
    graffiti3: { light: '#7C3AED', dark: '#7C3AED' }, // Purple
    graffiti4: { light: '#00FF00', dark: '#00FF00' }, // Neon Green
  },
};

module.exports = { themeColors };
