const { themeColors } = require("./theme.config");
const plugin = require("tailwindcss/plugin");

const tailwindColors = Object.fromEntries(
  Object.entries(themeColors).map(([name, swatch]) => [
    name,
    {
      DEFAULT: `var(--color-${name})`,
      light: swatch.light,
      dark: swatch.dark,
    },
  ]),
);

// OrigoERP brand colors - Corporativo & Confiável (Azul Escuro + Cinza + Branco)
const origoColors = {
  'origo-primary': '#003D82', // Azul Escuro (Profissional)
  'origo-secondary': '#6B7280', // Cinza (Neutro)
  'origo-success': '#059669', // Verde Profissional
  'origo-warning': '#D97706', // Âmbar Profissional
  'origo-error': '#DC2626', // Vermelho Profissional
  'origo-info': '#2563EB', // Azul Info
  'origo-accent': '#0369A1', // Azul Claro (Acentos)
  'origo-light': '#F3F4F6', // Cinza Claro
  'origo-dark': '#1F2937', // Cinza Escuro
  'origo-white': '#FFFFFF', // Branco
};

// ReLuiz brand colors (legacy)
const reluizColors = {
  'reluiz-primary': '#0066CC',
  'reluiz-success': '#22C55E',
  'reluiz-warning': '#F59E0B',
  'reluiz-error': '#EF4444',
};

/** @type {import('tailwindcss').Config} */
// Export for use in other files
module.exports.origoColors = origoColors;
module.exports.reluizColors = reluizColors;

module.exports = {
  darkMode: "class",
  // Scan all component and app files for Tailwind classes
  content: ["./app/**/*.{js,ts,tsx}", "./components/**/*.{js,ts,tsx}", "./lib/**/*.{js,ts,tsx}", "./hooks/**/*.{js,ts,tsx}"],

  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...tailwindColors,
        ...origoColors,
        ...reluizColors,
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("light", ':root:not([data-theme="dark"]) &');
      addVariant("dark", ':root[data-theme="dark"] &');
    }),
  ],
};
