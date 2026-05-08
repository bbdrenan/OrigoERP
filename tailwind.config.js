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

// Origo brand colors
const origoColors = {
  'origo-primary': '#1F2937', // Grafite Escuro
  'origo-success': '#10B981', // Verde Vibrante
  'origo-warning': '#F59E0B', // Âmbar Vibrante
  'origo-error': '#EF4444',   // Vermelho Vibrante
  'origo-info': '#3B82F6',    // Azul Vibrante
  'origo-accent': '#8B5CF6',  // Roxo Vibrante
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
