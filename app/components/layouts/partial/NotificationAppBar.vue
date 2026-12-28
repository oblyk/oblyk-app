<template>
  <v-badge
    :model-value="haveNewNotification"
    color="red"
    dot
    offset-x="18"
    offset-y="18"
  >
    <v-btn
      aria-label="go to my notifications"
      icon
      variant="text"
      to="/notifications"
    >
      <v-icon>{{ mdiBellOutline }}</v-icon>
    </v-btn>
  </v-badge>
</template>

<script>
import { mdiBellOutline } from '@mdi/js'
import { mapStores } from 'pinia'
import { useNotificationStore } from '~/stores/notification'

export default {
  name: 'NotificationAppBar',

  setup () {
    return {
      mdiBellOutline
    }
  },

  computed: {
    ...mapStores(useNotificationStore),

    haveNewNotification () {
      return this.notificationStore.newNotification
    }
  }
}
</script>
