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
      // ActionCable does not close a connection still being opened: it would stay open with the token of the user
      // who signed out. Read before `disconnect`, which forgets the connection.
      const socket = this.$cable._cable?.connection.webSocket
      this.$cable.connection.disconnect()
      if (socket?.readyState === WebSocket.CONNECTING) {
        socket.addEventListener('open', () => socket.close())
      }
    }
  }
}
