// ActionCable: components declare a `channels: {}` option and use this.$cable (subscribe, unsubscribe, connection…).
// Debug logs (every websocket message in the console) in dev only.
import ActionCableVue from 'actioncable-vue'
import { AppEnv } from '~/services/app-env/AppEnv'

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(ActionCableVue, {
    debug: import.meta.dev,
    debugLevel: import.meta.dev ? 'all' : 'error',
    connectionUrl: AppEnv.cableUrl,
    connectImmediately: false
  })
})
