import { useNotificationStore } from '~/stores/notification'

export const Channels = {
  channels: {
    // Listen to new notifications
    NotificationChannel: {
      connected () { },
      received (data) {
        useNotificationStore().changeNotificationStatus(data)
      },
      disconnected () { }
    },

    // Channel for Oblyk messenger
    ConversationChannel: {
      connected () { },
      received (data) {
        this.$bus.emit('receivedConversationMessage', data)
      },
      disconnected () { }
    },

    // Channel for Re Fetch User when something change
    FetchUserChannel: {
      connected () { },
      received (data) {
        this.$auth.fetchUser()
      },
      disconnected () { }
    }
  }
}
