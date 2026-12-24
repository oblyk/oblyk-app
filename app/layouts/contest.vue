<template>
  <v-app>
    <v-main>
      <slot />
    </v-main>

    <!-- Display alert -->
    <client-only>
      <app-alert />
    </client-only>
  </v-app>
</template>

<script>
import { mapStores } from 'pinia'
import { Cable } from '~/channels/Cable'
import { Channels } from '~/channels/Channels'
import { ThemeColorMixin } from '~/mixins/ThemeColorMixin'
import AppAlert from '~/components/layouts/AppAlert'
import { useThemeStore } from '~/stores/theme'

export default {
  components: { AppAlert },
  mixins: [
    Cable,
    ThemeColorMixin
  ],
  // actioncable-vue detects channels in the merged options ($options.channels) but reads them from the
  // component definition only ($.type.channels): declared by a mixin, they are undefined and the layout
  // crashes ("Cannot convert undefined or null to object"). So they are declared here, on the component.
  channels: Channels.channels,

  computed: {
    ...mapStores(useThemeStore)
  },

  watch: {
    // The saved theme is applied after hydration by plugins/05.persisted-state.client.js
    'themeStore.theme' (theme) {
      this.$vuetify.theme.change(theme === 'dark' ? 'dark' : 'light')
    }
  },

  created () {
    if (import.meta.client) {
      this.connectCable()
    }
  },

  async mounted () {
    await this.$auth.restoreSession()
    if (this.$auth.loggedIn) {
      this.$auth.fetchUser().then(() => {
        this.connectChannel()
      })
    }
  },

  beforeUnmount () {
    this.disconnectChannel()
  },

  methods: {
    connectChannel () {
      this.$cable.subscribe({ channel: 'NotificationChannel' })
      this.$cable.subscribe({ channel: 'FetchUserChannel' })
    },

    disconnectChannel () {
      this.$cable.unsubscribe('NotificationChannel')
      this.$cable.unsubscribe('FetchUserChannel')
    }
  }
}
</script>
