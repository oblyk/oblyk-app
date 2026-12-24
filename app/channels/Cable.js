import { AppEnv } from '~/services/app-env/AppEnv'

export const Cable = {
  watch: {
    '$auth.loggedIn': {
      // Immediately, before any subscription: subscribing first would open a connection without the user's token,
      // reused afterwards
      flush: 'sync',
      handler (loggedIn) {
        if (loggedIn) {
          this.connectCable()
        } else {
          this.disconnectCable()
        }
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
