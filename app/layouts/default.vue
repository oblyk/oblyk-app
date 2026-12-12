<template>
  <v-app>
    <!-- Top app bar -->
    <app-bar
      v-if="!$vuetify.display.mobile"
      :inverse-drawer="inverseDrawer"
    />

    <!-- Left slide app menu : order -1 = placé avant la barre du haut, le menu va jusqu'en haut de la page (Vuetify 2 : barre du haut sur le menu) -->
    <v-navigation-drawer
      v-model="drawer"
      class="oblyk-navigation-drawer"
      :order="-1"
      :touchless="!drawer"
      width="300"
    >
      <!-- Hydratation différée native de Nuxt (remplace <lazy-hydrate never :trigger-hydration="drawer">) -->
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

      <!-- Aperçu d'une ressource (?preview_dialog=<type>:<id>) -->
      <preview-dialog />
    </client-only>

    <!-- Update Pwa-->
    <v-snackbar
      v-model="readyToUpdatePwa"
      timeout="-1"
      vertical
    >
      <p class="font-weight-bold mb-2">
        <v-icon
          start
          class="mt-n1"
          color="primary"
        >
          {{ mdiGift }}
        </v-icon>
        {{ $t('common.pages.newVersion') }}
      </p>
      <p class="mb-n1" v-html="$t('common.pages.clicToUpdate')" />
      <template #actions>
        <v-btn
          color="white"
          variant="outlined"
          @click="reloadApp()"
        >
          {{ $t('actions.update') }}
        </v-btn>
      </template>
    </v-snackbar>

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
import { mdiGift } from '@mdi/js'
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
  // actioncable-vue 3.1.2 détecte les canaux dans les options fusionnées ($options.channels) mais les
  // lit sur la définition du composant seule ($.type.channels) : déclarés par un mixin, ils valent
  // undefined et le layout plante (« Cannot convert undefined or null to object »). Ils sont donc
  // déclarés ici, sur le composant.
  channels: Channels.channels,

  setup () {
    return {
      mdiGift
    }
  },

  data () {
    return {
      drawer: false,
      readyToUpdatePwa: false,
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

    // $router.currentRoute (et non $route) : dans un layout, $route garde l'ancienne page pendant la transition,
    // l'environnement (couleurs) avait donc une navigation de retard
    '$router.currentRoute.value.path' () {
      this.setEnvironnement()
    },

    // Remplace $vuetify.theme.current.dark = … (Vuetify 2, beforeCreate et setTimeout dans mounted) :
    // le thème enregistré est appliqué après l'hydratation par plugins/05.persisted-state.client.js
    'themeStore.theme' (theme) {
      this.$vuetify.theme.change(theme === 'dark' ? 'dark' : 'light')
    }
  },

  created () {
    // L'environnement (indoor, outdoor, communauté) ne dépend que de l'URL : calculé aussi côté serveur,
    // sinon les couleurs et classes qui en dépendent diffèrent à l'hydratation (Vue 3 le signale)
    this.setEnvironnement()
    if (import.meta.client) {
      this.oblykEnvironmentStore.clearHubs()
      this.connectCable()
    }
  },

  mounted () {
    this.updateWorkbox()
    if (this.geolocationStore.status === 'activate') {
      this.activateWatchGeolocation()
    }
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

    // Nouvelle version du service worker prête (module PWA : $pwa.needRefresh, mode « sur demande »)
    updateWorkbox () {
      this.$watch(() => this.$pwa?.needRefresh, (needRefresh) => {
        if (needRefresh) { this.readyToUpdatePwa = true }
      }, { immediate: true })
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

    reloadApp () {
      if (this.$pwa?.needRefresh) {
        // Active le nouveau service worker puis recharge la page
        this.$pwa.updateServiceWorker(true)
      } else {
        window.location.reload()
      }
    },

    activateWatchGeolocation () {
      if (navigator.geolocation) {
        // Déjà en cours (état restauré après le montage + montage) : un seul suivi à la fois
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
              // Disable localization if the error is not a timeout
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
</style>
