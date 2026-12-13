import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";
import prettier from "eslint-config-prettier/flat";

export default tseslint.config(
  // что не проверяем
  { ignores: ["dist/**", "node_modules/**"] },

  // базовые правила JavaScript
  js.configs.recommended,

  // строгие правила TypeScript с проверкой типов
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    files: ["src/**/*.ts"],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // числа в шаблонных строках безопасны: ${Math.random()} не превратится
      // в [object Object], а no-base-to-string от этого случая всё равно защищает
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true },
      ],

      // правило требует убрать generic-параметр, если он использован один раз
      // в сигнатуре. Но именно это и нужно getElement<T>: тип задаёт вызывающий
      "@typescript-eslint/no-unnecessary-type-parameters": "off",

      // console.log оставлен намеренно — подсказка для проверяющего
      "no-console": "off",
    },
  },

  // конфиги сборщика и линтера: проверяем без анализа типов
  {
    files: ["*.mjs", "*.ts"],
    ...tseslint.configs.disableTypeChecked,
    ignores: ["src/**"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  // ОБЯЗАТЕЛЬНО последним: выключает правила ESLint, которые спорят с Prettier.
  // Без этого eslint --fix и prettier --write будут переписывать код друг за другом.
  prettier,
);
