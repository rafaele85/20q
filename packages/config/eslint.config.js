import js from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';

export const baseConfig = [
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
      // Console usage
      'no-console': 'warn',
      
      // Variable declarations
      'prefer-const': 'error',
      'no-var': 'error',
      
      // Equality
      'eqeqeq': 'error',
      
      // Semicolons and commas
      'semi': ['error', 'always'],
      'comma-dangle': ['error', 'always-multiline'],
      
      // Quotes and spacing
      'quotes': ['error', 'single'],
      'indent': 'off',
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      
      // Unused variables
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      
      // Control flow
      'curly': ['error', 'all'],
      'no-fallthrough': 'error',
      
      // Arrow functions
      'arrow-parens': ['error', 'always'],
      'arrow-spacing': 'error',
      
      // Brace style
      'brace-style': ['error', '1tbs'],
      
      // Spacing rules
      'comma-spacing': ['error', { 'before': false, 'after': true }],
      'dot-notation': 'off', // Disabled: conflicts with TypeScript index signature requirements
      'func-call-spacing': ['error', 'never'],
      'key-spacing': ['error', { 'beforeColon': false, 'afterColon': true }],
      'keyword-spacing': 'error',
      'new-parens': 'error',
      'semi-spacing': ['error', { 'before': false, 'after': true }],
      'space-infix-ops': 'error',
      'space-before-blocks': 'error',
      'space-before-function-paren': ['error', {
        'anonymous': 'always',
        'named': 'never',
        'asyncArrow': 'always'
      }],
      'space-in-parens': ['error', 'never'],
      'space-unary-ops': 'error',
      
      // Multiline formatting
      'array-bracket-newline': ['error', { 'multiline': true, 'minItems': 3 }],
      'array-element-newline': ['error', { 'multiline': true, 'minItems': 3 }],
      'object-property-newline': ['error', { 'allowAllPropertiesOnSameLine': false }],
      'object-curly-newline': ['error', { 'minProperties': 3, 'multiline': true }],
      'function-call-argument-newline': ['error', 'consistent'],
      'function-paren-newline': ['error', 'multiline-arguments'],
      'newline-per-chained-call': ['error', { 'ignoreChainWithDepth': 2 }],
      
      // Disallowed patterns
      'no-bitwise': 'error',
      'no-caller': 'error',
      'no-confusing-arrow': 'error',
      'no-empty': 'error',
      'no-eq-null': 'error',
      'no-extend-native': 'warn',
      'no-lonely-if': 'error',
      'no-new-object': 'error',
      'no-new-wrappers': 'error',
      'no-process-exit': 'error',
      'no-prototype-builtins': 'error',
      'no-return-assign': 'error',
      'no-shadow': 'error',
      'no-undef': 'error',
      'no-useless-computed-key': 'error',
      'strict': ['error', 'global'],
      'yoda': 'error',
      'no-debugger': 'error',
      'no-underscore-dangle': 'error',
      'no-alert': 'error',
      'no-lone-blocks': 'error',
      'no-await-in-loop': 'error',
      'no-case-declarations': 'error',
      'no-class-assign': 'error',
      'no-compare-neg-zero': 'error',
      'no-cond-assign': 'error',
      'no-constant-condition': 'error',
      'no-multi-assign': 'error',
      'no-process-env': 'error',
      
      // Preferences
      'prefer-arrow-callback': 'error',
      'prefer-destructuring': 'error',
      'prefer-numeric-literals': 'error',
      'prefer-promise-reject-errors': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'prefer-template': 'error',
      
      // Line formatting
      'no-multiple-empty-lines': ['error', { 'max': 1, 'maxEOF': 0 }],
      'eol-last': ['error', 'always'],
      'padded-blocks': ['error', 'never'],
      'padding-line-between-statements': [
        'error',
        { 'blankLine': 'always', 'prev': '*', 'next': 'return' },
        { 'blankLine': 'always', 'prev': '*', 'next': 'throw' },
        { 'blankLine': 'always', 'prev': '*', 'next': 'break' },
        { 'blankLine': 'always', 'prev': ['const', 'let', 'var'], 'next': '*' },
        { 'blankLine': 'any', 'prev': ['const', 'let', 'var'], 'next': ['const', 'let', 'var'] },
        { 'blankLine': 'always', 'prev': 'if', 'next': '*' },
        { 'blankLine': 'never', 'prev': 'case', 'next': 'case' }
      ],
      
      // Magic numbers
      'no-magic-numbers': ['error', { 
        'ignore': [0, 1, -1, 2],
        'ignoreArrayIndexes': true,
        'enforceConst': true
      }],
      
      // Project-specific rules (following MANUAL_REVIEW.md)
      'no-warning-comments': ['error', { 'terms': ['todo', 'fixme'], 'location': 'anywhere' }],
      'max-params': ['error', 2],
      
      // TypeScript specific
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      
      // Import restrictions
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
          'selector': 'TSTypeReference[typeName.type="TSQualifiedName"][typeName.left.type="ImportExpression"]',
          'message': 'Do not use import() expressions in type annotations. Import the type at the top level instead.'
        },
        {
          'selector': 'ImportExpression',
          'message': 'Dynamic imports are not allowed. Use static imports at the top level instead.'
        }
      ]
    }
  }
];

export default baseConfig;