import { AppEnv } from '~/services/app-env/AppEnv'

export const Cable = {
  watch: {
    'this.$auth.loggedIn' () {
      if (this.$auth.loggedIn) {
        this.connectCable()
      } else {
        this.disconnectCable()
      }
    }
  },

  methods: {
    connectCable () {
      if (this.$auth.loggedIn) {
        this.$cable.connection.connect(`${AppEnv.cableUrl}?token=${this.$auth.user.ws_token}`)
      }
    },

    disconnectCable () {
      this.$cable.connection.disconnect()
    }
  }
}
