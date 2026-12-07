// ESLint 10 (configuration « flat ») générée par le module @nuxt/eslint, qui connaît les auto-imports de Nuxt.
// Remplace .eslintrc.js (@nuxtjs/eslint-config). Les règles de style seront ajustées au lot 2.7.
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['poc-nuxt4/**', 'dist/**', '.output/**']
  },
  {
    rules: {
      // Utilisé pour le Markdown rendu
      'vue/no-v-html': 'off'
    }
  }
)
