// vuetify-nuxt-module branche automatiquement Vuetify sur @nuxtjs/i18n, mais son adaptateur
// suppose vue-i18n en mode composition (`i18n.locale.value`) : avec le mode legacy, la locale est
// une chaîne, l'adaptateur reçoit undefined et createVuetify plante (weekInfo).
// On remplace donc l'adaptateur par les traductions de Vuetify, comme en Nuxt 2 (vuetify.options.js).
import { fr, en } from 'vuetify/locale'

export default defineNuxtPlugin({
  name: 'oblyk:vuetify-locale',
  // Avant le plugin Vuetify du module (order: 25), qui appelle les hooks
  order: 20,
  setup (nuxtApp) {
    nuxtApp.hook('vuetify:before-create', ({ vuetifyOptions }) => {
      const current = nuxtApp.$i18n?.locale || 'fr'
      vuetifyOptions.locale = { locale: typeof current === 'string' ? current : 'fr', fallback: 'fr', messages: { fr, en } }
    })
  }
})
