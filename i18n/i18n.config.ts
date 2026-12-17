// vue-i18n in composition mode: $t, $tm, $rt and this.$i18n stay available in Options API components
// through `globalInjection` (enabled by default). No `i18n: { messages }` blocks in components: every
// message lives in i18n/locales/.
export default defineI18nConfig(() => ({
  locale: 'fr',
  fallbackLocale: 'fr',
    fallbackWarn: false,
  // Some messages contain HTML (rendered with v-html): no warning
  warnHtmlMessage: false
}))
