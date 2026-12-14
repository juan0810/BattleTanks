import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

const adr = 'rompe el determinismo de la simulación (ADR-0002).';
const restrictedGlobals = [
  'Date',
  'performance',
  'window',
  'document',
  'localStorage',
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
].map((name) => ({ name, message: `\`${name}\` no se puede usar en src/sim/: ${adr}` }));

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'coverage/'] },
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  { files: ['src/**'], languageOptions: { globals: globals.browser } },
  { files: ['tests/**', 'vite.config.ts'], languageOptions: { globals: globals.node } },
  {
    files: ['src/sim/**/*.ts'],
    rules: {
      'no-restricted-globals': ['error', ...restrictedGlobals],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Usa state.rng (ADR-0002)' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../render/*', '../audio/*', '../input/*', '../scenes/*', '../editor/*', '../app', '../main'],
              message: 'src/sim/ no puede importar capas de presentación ni de arranque (ADR-0002).',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
