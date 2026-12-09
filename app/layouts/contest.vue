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
  // actioncable-vue 3.1.2 détecte les canaux dans les options fusionnées ($options.channels) mais les
  // lit sur la définition du composant seule ($.type.channels) : déclarés par un mixin, ils valent
  // undefined et le layout plante (« Cannot convert undefined or null to object »). Ils sont donc
  // déclarés ici, sur le composant.
  channels: Channels.channels,

  computed: {
    ...mapStores(useThemeStore)
  },

  watch: {
    // Remplace $vuetify.theme.current.dark = … (Vuetify 2) ; le thème enregistré est appliqué
    // après l'hydratation par plugins/05.persisted-state.client.js
    'themeStore.theme' (theme) {
      this.$vuetify.theme.change(theme === 'dark' ? 'dark' : 'light')
    }
  },

  created () {
    if (import.meta.client) {
      this.connectCable()
    }
  },

  mounted () {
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
