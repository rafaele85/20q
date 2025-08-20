import js from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';

const baseConfig = [
  js.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        project: './tsconfig.json'
      },
      globals: {
        console: 'readonly',
        process: 'readonly',
        setTimeout: 'readonly',
        setInterval: 'readonly',
        clearTimeout: 'readonly',
        clearInterval: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        module: 'readonly',
        require: 'readonly'
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin
    },
    rules: {
      'no-console': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq': 'error',
      'semi': ['error', 'never'],
      'comma-dangle': ['error', 'always-multiline'],
      'quotes': ['error', 'single'],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      'curly': ['error', 'all'],
      'prefer-template': 'error',
      'max-params': ['error', 2],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      'no-restricted-imports': [
        'error',
        {
          'patterns': [
            {
              'group': ['**/dist/**', '*/dist/*'],
              'message': 'Do not import from dist directories. Import from source files instead.'
            }
          ]
        }
      ],
      'no-restricted-syntax': [
        'error',
        {
          'selector': 'ImportExpression',
          'message': 'Dynamic imports are not allowed. Use static imports at the top level instead.'
        }
      ],
      // Custom rules as requested
      'no-underscore-dangle': ['error', { 'allow': [], 'allowAfterThis': false, 'allowAfterSuper': false, 'enforceInMethodNames': true, 'allowFunctionParams': false }],
      '@typescript-eslint/consistent-type-assertions': ['error', { 'assertionStyle': 'never' }],
      'prefer-arrow-callback': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-promise-executor-return': 'error'
    }
  }
];

export default [
  ...baseConfig,
  {
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
];