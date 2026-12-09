// ESLint 10 (configuration « flat ») générée par le module @nuxt/eslint, qui connaît les auto-imports de Nuxt.
// Remplace .eslintrc.js (@nuxtjs/eslint-config). Règles ajustées au lot 2.7.
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['poc-nuxt4/**', 'dist/**', '.output/**']
  },
  {
    rules: {
      // Utilisé pour le Markdown rendu
      'vue/no-v-html': 'off',
      // Arguments de callbacks inutilisés (`.then((resp) => …)`, `catch (err)`) : tolérés, comme avec @nuxtjs/eslint-config
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      '@typescript-eslint/no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      // Noms de composants historiques d'un seul mot (Home, Note, Compass…) : renommage hors périmètre
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-dynamic-delete': 'off'
    }
  }
)
