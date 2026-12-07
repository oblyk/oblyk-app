<!-- Port Vuetify 4 de layouts/default.vue.
     Non portés (PoC) : ActionCable (phase 5), mise à jour PWA, géolocalisation et LocalizationPopup -->
<template>
  <v-app>
    <!-- Top app bar -->
    <app-bar
      v-if="!$vuetify.display.mobile"
      :inverse-drawer="inverseDrawer"
    />

    <!-- Left slide app menu -->
    <v-navigation-drawer
      v-model="drawer"
      class="oblyk-navigation-drawer"
      :touchless="!drawer"
      width="300"
    >
      <!-- Remplace <lazy-hydrate never :trigger-hydration="drawer"> (vue-lazy-hydration) :
           hydratation différée native de Nuxt, déclenchée à la première ouverture du menu -->
      <lazy-app-drawer :hydrate-when="drawer" />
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
import { ThemeColorMixin } from '~/poc/ThemeColorMixin'
import AppBar from '~/components/layouts/AppBar'
import AppAlert from '~/components/layouts/AppAlert'
import AppBottomNavigation from '~/components/layouts/AppBottomNavigation'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
import { useAppSnackbarPusherStore } from '~/stores/appSnackbarPusher'
import { useNotificationStore } from '~/stores/notification'
import { useLikesStore } from '~/stores/likes'

// Macro Nuxt (transformée au build) : fonctionne aussi dans un <script> classique
const LazyAppDrawer = defineLazyHydrationComponent('if', () => import('~/components/layouts/AppDrawer'))

export default {
  components: {
    AppBottomNavigation,
    LazyAppDrawer,
    AppAlert,
    AppBar
  },
  mixins: [
    ThemeColorMixin
  ],

  data () {
    return {
      drawer: false,
      showAppSnackbar: false
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore, useAppSnackbarPusherStore, useNotificationStore, useLikesStore),

    appSnackbar () {
      return this.appSnackbarPusherStore.appSnackbar
    }
  },

  watch: {
    'appSnackbarPusherStore.pushKey' () {
      this.showAppSnackbar = true
    },

    // Remplace $vuetify.theme.dark = … (Vuetify 2). Le thème enregistré est appliqué après
    // l'hydratation par plugins/05.persisted-state.client.js
    'themeStore.theme' (theme) {
      this.$vuetify.theme.change(theme === 'dark' ? 'dark' : 'light')
    },

    '$route' () {
      this.setEnvironnement()
    }
  },

  created () {
    if (import.meta.client) {
      this.oblykEnvironmentStore.clearHubs()
      this.setEnvironnement()
    }
  },

  mounted () {
    if (this.$auth.loggedIn) {
      this.$auth.fetchUser().then(() => {
        this.getUnreadNotification()
        this.getLikes()
      })
    }
  },

  methods: {
    inverseDrawer () {
      this.drawer = !this.drawer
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

    setEnvironnement () {
      const route = this.$route.path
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
