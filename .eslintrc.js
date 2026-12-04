module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: ['next', 'next/core-web-vitals', 'eslint:recommended', 'plugin:react/recommended', 'plugin:@typescript-eslint/recommended'],
  plugins: ['react', 'unused-imports', '@typescript-eslint'],
  parser: '@typescript-eslint/parser',
  overrides: [
    {
      // the specs are typed by their own tsconfig (the root one excludes cypress/)
      files: ['cypress/**/*.ts', 'cypress/**/*.tsx'],
      parserOptions: { project: './cypress/tsconfig.json' },
      rules: {
        'react/no-children-prop': 'off', // specs pass `children=` as a prop on purpose, to exercise the prop API
        // the spec tsconfig is not strict, so this rule cannot tell an optional prop from a required one; its autofix
        // removed `?.` from optional callbacks in two specs and broke 14 tests
        '@typescript-eslint/no-unnecessary-condition': 'off',
      },
    },
    {
      // Cypress adds its commands by augmenting the `Cypress` namespace: a namespace is the only way to type them
      files: ['cypress/support/**/*.ts'],
      rules: { '@typescript-eslint/no-namespace': 'off' },
    },
    {
      // Node scripts are plain CommonJS outside every tsconfig: parse without type information
      files: ['scripts/**/*.cjs', 'scripts/**/*.js'],
      parserOptions: { project: null, sourceType: 'script' },
      env: { node: true },
      rules: {
        '@typescript-eslint/no-unnecessary-condition': 'off', // needs type information, which these files have none of
        '@typescript-eslint/no-var-requires': 'off', // require() is the module system of a .cjs file
        'import/order': 'off', // an inline require() is not an import
      },
    },
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: './tsconfig.json',
  },
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'react-hooks/rules-of-hooks': 'warn',
    'react-hooks/exhaustive-deps': 'error',
    'unused-imports/no-unused-imports': 'error',
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': ['warn', { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_' }],
    '@next/next/no-img-element': 'off',
    '@next/next/no-html-link-for-pages': 'off',
    '@typescript-eslint/no-unnecessary-condition': 'warn',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/consistent-type-imports': ['warn', { prefer: 'type-imports' }],
    'no-underscore-dangle': 'warn',
    'react/self-closing-comp': ['error', { component: true, html: true }],
    'react/react-in-jsx-scope': 'off',
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'parent', 'sibling', 'index', 'object', 'type'],
        pathGroups: [
          {
            pattern: '@/**/**',
            group: 'parent',
            position: 'before',
          },
        ],
        alphabetize: { order: 'asc' },
      },
    ],
    '@typescript-eslint/naming-convention': [
      'warn',
      {
        selector: 'interface',
        format: ['PascalCase'],
        custom: {
          regex: '^I[A-Z]',
          match: true,
        },
      },
    ],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          // this is to prevent importing from src/ folder
          'src/*',
        ],
      },
    ],
  },
};
