import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import nx from '@nx/eslint-plugin';
import baseConfig from '../../eslint.config.mjs';

const appDir = join(import.meta.dirname, 'src/app');
const featuresDir = join(appDir, 'features');
const experimentsDir = join(featuresDir, 'experiments');

const folders = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];

const features = folders(featuresDir);
const techniques = folders(experimentsDir).filter((name) =>
  existsSync(join(experimentsDir, name, `${name}.definition.ts`)),
);

const restrict = (files, group, message) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
  },
});

const boundaries = [
  {
    files: ['src/app/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              // Relative paths only, so that @angular/core stays allowed.
              regex: '^\\.{1,2}/(.*/)?(core|features)/',
              message: 'shared/ must not import from features/ or core/.',
            },
          ],
        },
      ],
    },
  },
  restrict(
    ['src/app/core/**/*.ts'],
    ['**/features/**'],
    'core/ must not import from features/.',
  ),
  ...features.map((feature) =>
    restrict(
      [`src/app/features/${feature}/**/*.ts`],
      features
        .filter((other) => other !== feature)
        .map((other) => `**/features/${other}/**`),
      'A feature must not import from another feature.',
    ),
  ),
  ...techniques.map((technique) =>
    restrict(
      [`src/app/features/experiments/${technique}/**/*.ts`],
      techniques
        .filter((other) => other !== technique)
        .flatMap((other) => [`../${other}/**`, `**/experiments/${other}/**`]),
      'A technique must not import from another technique.',
    ),
  ),
].filter(
  (config) =>
    config.rules['no-restricted-imports'][1].patterns[0].group?.length !== 0,
);

const eslintConfig = [
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...baseConfig,
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  ...boundaries,
];

export default eslintConfig;
