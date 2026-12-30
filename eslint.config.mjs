import globals from 'globals';

export default [
  { ignores: ['dist/assets/**', 'dist/sw.js', 'dist/offline.js', 'dist-artifact/**', 'src/**'] },
  {
    // The app's files share one scope, so they are linted joined together.
    files: ['dist/bundle.lint.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
    rules: {
      'no-undef': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-const-assign': 'error',
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
    },
  },
  {
    files: ['scripts/**', 'tests/**', 'src/village/**', '*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-undef': 'error', 'no-unused-vars': 'error' },
  },
];
