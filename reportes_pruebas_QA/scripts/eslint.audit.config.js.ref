// Auditoría estática de accesibilidad (jsx-a11y) y seguridad (security).
// Uso:  npx eslint -c eslint.audit.config.js src
import tseslint from 'typescript-eslint'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import security from 'eslint-plugin-security'
import globals from 'globals'

export default [
  { ignores: ['dist', 'coverage', '**/*.test.{ts,tsx}', 'src/test/**'] },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser, globals: globals.browser },
    plugins: { 'jsx-a11y': jsxA11y, security },
    rules: { ...jsxA11y.flatConfigs.recommended.rules, ...security.configs.recommended.rules },
  },
]
