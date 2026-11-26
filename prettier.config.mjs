/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
const config = {
  singleQuote: true,
  plugins: ['prettier-plugin-tailwindcss'],
  // Tailwind v4 has no JS config: the plugin reads the theme from the CSS entry point.
  tailwindStylesheet: './apps/web/src/app/globals.css',
};

export default config;
