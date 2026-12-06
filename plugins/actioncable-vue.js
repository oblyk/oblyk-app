import Vue from 'vue'
import ActionCableVue from 'actioncable-vue'
import { AppEnv } from '~/services/app-env/AppEnv'

if (process.client) {
  Vue.use(ActionCableVue, {
    debug: true,
    debugLevel: 'all',
    connectionUrl: AppEnv.cableUrl,
    connectImmediately: false
  })
}
