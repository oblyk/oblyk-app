// vue-i18n 11 (installé par @nuxtjs/i18n 10) en mode composition (passage du mode legacy le 13/12/2026) :
// $t, $tm, $rt et this.$i18n restent disponibles dans les composants Options API grâce à `globalInjection`
// (activé par défaut). Pas de blocs `i18n: { messages }` dans les composants : tout est dans i18n/locales/.
export default defineI18nConfig(() => ({
  locale: 'fr',
  fallbackLocale: 'fr',
  // Équivalent de `silentFallbackWarn: true` du mode legacy
  fallbackWarn: false,
  // 97 messages contiennent du HTML (affichés en v-html) : pas d'avertissement
  warnHtmlMessage: false
}))
