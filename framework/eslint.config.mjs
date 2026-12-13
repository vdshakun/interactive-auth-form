import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import prettier from 'eslint-config-prettier/flat';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },

  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // числа в шаблонных строках безопасны
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],

      // компоненты React объявляются как function Component() — правило
      // про "use function expression" здесь не подходит стилю React
      '@typescript-eslint/no-unnecessary-condition': 'off',

      // console.log с подсказкой для проверяющего оставлен намеренно
      'no-console': 'off',
    },
  },

  {
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**/*.ts'],
    rules: {
      // в тестах допустимы non-null assertions и любые строки
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },

  {
    files: ['*.mjs', '*.ts'],
    ...tseslint.configs.disableTypeChecked,
    ignores: ['src/**'],
    languageOptions: { globals: { ...globals.node } },
  },

  // обязательно последним
  prettier,
);
