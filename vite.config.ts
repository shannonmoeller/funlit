import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    plugins: ['oxc', 'typescript', 'unicorn'],
    env: {
      builtin: true,
      node: true,
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
    rules: {
      'typescript/no-array-delete': 'off',
      'typescript/no-floating-promises': 'off',
      'typescript/unbound-method': 'off',
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vite-plus/vitest-matcher-types': 'error',
    },
  },
  fmt: {
    printWidth: 120,
    singleQuote: true,
    sortPackageJson: true,
    tabWidth: 2,
    ignorePatterns: [],
  },
});
