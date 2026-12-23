// vuetify-nuxt-module automatically plugs Vuetify into @nuxtjs/i18n: its adapter would look for Vuetify texts
// in our translation files (`$vuetify.*` keys), which do not contain them.
// It is replaced by the translations shipped with Vuetify.
// `nuxtApp.$i18n` is the global composer (composition mode): its locale is a ref.
import { fr, en } from 'vuetify/locale'

export default defineNuxtPlugin({
  name: 'oblyk:vuetify-locale',
  // Before the module's Vuetify plugin (order: 25), which calls the hooks
  order: 20,
  setup (nuxtApp) {
    nuxtApp.hook('vuetify:before-create', ({ vuetifyOptions }) => {
      const current = unref(nuxtApp.$i18n?.locale) || 'fr'
      vuetifyOptions.locale = { locale: current, fallback: 'fr', messages: { fr, en } }
    })
  }
})
