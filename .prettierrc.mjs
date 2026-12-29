/** @type {import("prettier").Config} */
export default {
  singleQuote: true,
  printWidth: 100,
  tailwindStylesheet: './src/styles/global.css',
  plugins: ['prettier-plugin-astro', 'prettier-plugin-tailwindcss'],
  overrides: [
    {
      files: '*.astro',
      options: {
        parser: 'astro',
      },
    },
  ],
};
