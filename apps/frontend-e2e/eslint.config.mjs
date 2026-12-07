import playwright from 'eslint-plugin-playwright';
import baseConfig from '../../eslint.config.mjs';

const eslintConfig = [
  playwright.configs['flat/recommended'],
  ...baseConfig,
  {
    files: ['**/*.ts', '**/*.js'],
    rules: {
      'playwright/no-skipped-test': ['warn', { allowConditional: true }],
      'playwright/expect-expect': [
        'warn',
        { assertFunctionNames: ['expectNoViolations'] },
      ],
    },
  },
];

export default eslintConfig;
