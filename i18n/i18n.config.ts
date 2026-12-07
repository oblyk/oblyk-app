// vue-i18n 11 (installé par @nuxtjs/i18n 10) en mode legacy :
// garde $t / $tc et les blocs `i18n: { messages }` des composants (décision du 06/12/2026).
export default defineI18nConfig(() => ({
  legacy: true,
  locale: 'fr',
  fallbackLocale: 'fr',
  silentFallbackWarn: true,
  // 97 messages contiennent du HTML (affichés en v-html) : pas d'avertissement
  warnHtmlMessage: false
}))
