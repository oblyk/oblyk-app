<template>
  <v-app>
    <!-- Top app bar -->
    <app-bar
      v-if="!$vuetify.display.mobile"
      :inverse-drawer="inverseDrawer"
    />

    <v-navigation-drawer
      v-model="drawer"
      class="oblyk-navigation-drawer"
      :order="-1"
      :touchless="!drawer"
      width="300"
    >
      <app-drawer :hydrate-when="drawer" />
    </v-navigation-drawer>

    <v-main>
      <slot />
    </v-main>

    <client-only>
      <app-bottom-navigation
        v-if="$vuetify.display.mobile"
        :inverse-drawer="inverseDrawer"
      />

      <!-- Display alert -->
      <app-alert />

      <!-- Control my geolocation -->
      <localization-popup />

      <!-- Resource preview (?preview_dialog=<type>:<id>) -->
      <preview-dialog />
    </client-only>

    <!-- Global app SnackBar -->
    <v-snackbar
      v-model="showAppSnackbar"
      variant="tonal"
      :color="appSnackbar.color"
    >
      {{ appSnackbar.message }}
      <template #actions>
        <v-btn
          v-if="appSnackbar.to"
          variant="outlined"
          @click="goToAppSnackbarTo"
        >
          {{ appSnackbar.to.text }}
        </v-btn>
        <v-btn
          v-else
          variant="outlined"
          @click="showAppSnackbar = false"
        >
          {{ $t('actions.close') }}
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import { mapStores } from 'pinia'
import { Cable } from '~/channels/Cable'
import { Channels } from '~/channels/Channels'
import { ThemeColorMixin } from '~/mixins/ThemeColorMixin'
import AppBar from '~/components/layouts/AppBar'
import AppAlert from '~/components/layouts/AppAlert'
import AppBottomNavigation from '~/components/layouts/AppBottomNavigation'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { useGeolocationStore } from '~/stores/geolocation'
import { useAppSnackbarPusherStore } from '~/stores/appSnackbarPusher'
import { useThemeStore } from '~/stores/theme'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
import { useNotificationStore } from '~/stores/notification'
import { useLikesStore } from '~/stores/likes'
const AppDrawer = defineLazyHydrationComponent('if', () => import('~/components/layouts/AppDrawer'))
const LocalizationPopup = defineAsyncComponent(() => import('~/components/maps/LocalizationPopup'))
const PreviewDialog = defineAsyncComponent(() => import('~/components/previews/PreviewDialog'))

export default {
  components: {
    AppBottomNavigation,
    AppDrawer,
    LocalizationPopup,
    PreviewDialog,
    AppAlert,
    AppBar
  },
  mixins: [
    Cable,
    ThemeColorMixin
  ],
  channels: Channels.channels,

  data () {
    return {
      drawer: false,
      showAppSnackbar: false,

      watchLocationId: null,
      globalSnackbar: {
        color: 'success',
        text: ''
      }
    }
  },

  computed: {
    ...mapStores(
      useGeolocationStore,
      useAppSnackbarPusherStore,
      useThemeStore,
      useOblykEnvironmentStore,
      useNotificationStore,
      useLikesStore
    ),

    localizationActivated () {
      return this.geolocationStore.localizationActivated
    },

    appSnackbar () {
      return this.appSnackbarPusherStore.appSnackbar
    }
  },

  watch: {
    'geolocationStore.status' () {
      if (this.localizationActivated) {
        this.activateWatchGeolocation()
      } else if (this.watchLocationId !== null) {
        this.deactivateWatchGeolocation()
      }
    },

    'appSnackbarPusherStore.pushKey' () {
      this.showAppSnackbar = true
    },

    '$router.currentRoute.value.path' () {
      this.setEnvironnement()
    },

    'themeStore.theme' (theme) {
      this.$vuetify.theme.change(theme === 'dark' ? 'dark' : 'light')
    }
  },

  created () {
    this.drawer = !this.$vuetify.display.mobile
    this.setEnvironnement()
    if (import.meta.client) {
      this.oblykEnvironmentStore.clearHubs()
      this.connectCable()
    }
  },

  async mounted () {
    if (this.geolocationStore.status === 'activate') {
      this.activateWatchGeolocation()
    }
    await this.$auth.restoreSession()
    if (this.$auth.loggedIn) {
      this.$auth.fetchUser().then(() => {
        this.connectChannel()
        this.getUnreadNotification()
        this.getLikes()
      })
    }
  },

  beforeUnmount () {
    this.disconnectChannel()
  },

  methods: {
    inverseDrawer () {
      this.drawer = !this.drawer
    },

    connectChannel () {
      this.$cable.subscribe({ channel: 'NotificationChannel' })
      this.$cable.subscribe({ channel: 'FetchUserChannel' })
    },

    getUnreadNotification () {
      new OblykApi(this.$axios, this.$auth)
        .get('/notifications/unread_count')
        .then((resp) => {
          if (resp?.data) {
            this.notificationStore.changeNotificationStatus(resp.data > 0)
          }
        })
    },

    getLikes () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/likes')
        .then((resp) => {
          if (resp?.data) {
            this.likesStore.storeLikes(resp.data)
          }
        })
    },

    disconnectChannel () {
      this.$cable.unsubscribe('NotificationChannel')
      this.$cable.unsubscribe('FetchUserChannel')
    },

    activateWatchGeolocation () {
      if (navigator.geolocation) {
        if (this.watchLocationId !== null) { return }
        this.watchLocationId = navigator.geolocation.watchPosition(
          (position) => {
            this.geolocationStore.setLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            })
          },
          (err) => {
            if (err.code !== 3) {
              this.geolocationStore.deactivateLocation()
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 0
          }
        )
      }
    },

    deactivateWatchGeolocation () {
      if (navigator.geolocation) {
        if (this.watchLocationId !== null) {
          navigator.geolocation.clearWatch(this.watchLocationId)
          this.watchLocationId = null
          this.geolocationStore.deactivateLocation()
        }
      }
    },

    setEnvironnement () {
      const route = this.$router.currentRoute.value.path
      const indoorPaths = [
        '/about/indoor',
        '/ascents/indoor',
        '/contests',
        '/find/gyms',
        '/gr',
        '/gym',
        '/home/ascents/indoor',
        '/home/favorites/gyms',
        '/indoor',
        '/maps/gyms'
      ]
      const outdoorPaths = [
        '/areas',
        '/ascents/outdoor',
        '/crag',
        '/escalade',
        '/find/crags',
        '/find/guide-books',
        '/guide-book',
        '/home/ascents/outdoor',
        '/home/favorites/crags',
        '/home/guide-books',
        '/maps/crags',
        '/maps/my-map',
        '/maps/guide-book-papers',
        '/outdoor',
        '/library'
      ]
      const communityPaths = [
        '/about/partner-search',
        '/community',
        '/find/climbers',
        '/home/messenger',
        '/maps/climbers',
        '/climbers',
        '/home/search-climbers'
      ]
      const indoorRegex = new RegExp(`^(${indoorPaths.join('|')})`)
      const outdoorRegex = new RegExp(`^(${outdoorPaths.join('|')})`)
      const communityRegex = new RegExp(`^(${communityPaths.join('|')})`)
      let environnement = null
      if (route.match(indoorRegex)) {
        environnement = 'indoor'
      } else if (route.match(communityRegex)) {
        environnement = 'community'
      } else if (route.match(outdoorRegex)) {
        environnement = 'outdoor'
      } else {
        environnement = null
      }
      this.oblykEnvironmentStore.changeOblykEnvironment(environnement)
    },

    goToAppSnackbarTo () {
      this.$router.push(this.appSnackbar.to.path)
      this.showAppSnackbar = false
    }
  }
}
</script>

<style lang="scss">
.v-theme--dark {
  .oblyk-navigation-drawer {
    .v-navigation-drawer__content {
      background-color: #121212;
    }
  }
}

/* The server guesses the screen width from the user-agent (plugins/00.vuetify-display.js). When it wrongly guesses
   a desktop (iPad reporting itself as a Mac, narrow window), hide the drawer and the app bar and remove the space
   they reserve until Vuetify measures the real width: it then adds the --mobile class and these rules stop applying.
   Same threshold as display.mobileBreakpoint in nuxt.config.ts (md, 840 px). */
@media (max-width: 839.98px) {
  .oblyk-navigation-drawer:not(.v-navigation-drawer--mobile),
  .v-layout:has(> .oblyk-navigation-drawer:not(.v-navigation-drawer--mobile)) > .v-app-bar {
    display: none !important;
  }

  /* !important: Vuetify sets these variables in the style attribute */
  .oblyk-navigation-drawer:not(.v-navigation-drawer--mobile) ~ .v-main {
    --v-layout-left: 0px !important;
    --v-layout-top: 0px !important;
  }
}
</style>
