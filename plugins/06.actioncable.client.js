// ActionCable (actioncable-vue 3, compatible Vue 3) : même configuration qu'en Nuxt 2.
// Les composants gardent l'option `channels: {}` et this.$cable (subscribe, unsubscribe, connection…).
import ActionCableVue from 'actioncable-vue'
import { AppEnv } from '~/services/app-env/AppEnv'

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(ActionCableVue, {
    debug: true,
    debugLevel: 'all',
    connectionUrl: AppEnv.cableUrl,
    connectImmediately: false
  })
})
