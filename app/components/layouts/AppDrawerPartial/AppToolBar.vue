<template>
  <v-list-item class="oblyk-app-drawer-actions">
    <div class="d-flex justify-space-between oblyk-app-drawer-actions-area">
      <div>
        <v-menu
          location="bottom left"
        >
          <template #activator="{ props }">
            <v-btn
              icon
              variant="text"
              aria-label="open user menu"
              :title="$t('components.layout.appDrawer.toolBar.account')"
              v-bind="props"
            >
              <v-icon>
                {{ mdiAccountCircleOutline }}
              </v-icon>
            </v-btn>
          </template>

          <v-list>
            <!-- Hydratation différée native de Nuxt (remplace <lazy-hydrate on-interaction>) -->
            <app-bar-profil hydrate-on-interaction />
            <login-logout-btn />
          </v-list>
        </v-menu>
      </div>

      <notification-app-bar v-if="$auth.loggedIn" />

      <div>
        <v-btn
          aria-label="select light or dark theme"
          icon
          variant="text"
          :title="$t('components.layout.appDrawer.toolBar.theme')"
          @click="dark = !dark"
        >
          <v-icon v-if="dark">
            {{ mdiWeatherSunny }}
          </v-icon>
          <v-icon v-if="!dark">
            {{ mdiWeatherNight }}
          </v-icon>
        </v-btn>
      </div>

      <div>
        <localization-btn />
      </div>

      <v-menu
        location="bottom left"
      >
        <template #activator="{ props }">
          <v-btn
            icon
            variant="text"
            aria-label="select language"
            class="select-oblyk-language"
            v-bind="props"
          >
            <v-avatar size="24">
              <v-img :src="`/images/flags/${lang}-circle.png`" cover alt="langage flag" />
            </v-avatar>
          </v-btn>
        </template>
        <v-list>
          <v-list-item
            v-for="language in languages"
            :key="language.value"
            @click="changeLocale(language.value)"
          >
            <template #prepend>
              <v-avatar size="24">
                <v-img :src="`/images/flags/${language.value}-circle.png`" cover alt="langage flag" />
              </v-avatar>
            </template>
              {{ language.text }}
          </v-list-item>
        </v-list>
      </v-menu>
    </div>
  </v-list-item>
</template>

<script>
import {
  mdiWeatherSunny,
  mdiWeatherNight,
  mdiAccountCircleOutline
} from '@mdi/js'
import NotificationAppBar from '~/components/layouts/partial/NotificationAppBar'
import LoginLogoutBtn from '~/components/layouts/partial/LoginLogoutBtn'
import LocalizationBtn from '~/components/layouts/partial/LocalizationBtn'
import { mapStores } from 'pinia'
import { useThemeStore } from '~/stores/theme'
const AppBarProfil = defineLazyHydrationComponent('interaction', () => import('~/components/layouts/partial/AppBarProfile'))

export default {
  name: 'AppToolBar',
  components: {
    LocalizationBtn,
    LoginLogoutBtn,
    AppBarProfil,
    NotificationAppBar
  },
  setup () {
    return {
      mdiWeatherSunny,
      mdiWeatherNight,
      mdiAccountCircleOutline
    }
  },

  data () {
    return {
      dark: false,
      lang: null,
      languages: [
        {
          value: 'fr',
          text: 'Français'
        },
        {
          value: 'en',
          text: 'English'
        }
      ]
    }
  },

  computed: {
    ...mapStores(useThemeStore)
  },

  watch: {
    dark () {
      this.$vuetify.theme.change(this.dark ? 'dark' : 'light')
      this.themeStore.changeTheme(this.dark ? 'dark' : 'light')
    }
  },

  mounted () {
    this.dark = this.themeStore.getTheme === 'dark'
    this.lang = this.$i18n.locale
  },

  methods: {
    changeLocale (lang) {
      this.lang = lang
      this.$vuetify.locale.current = this.lang
      this.$i18n.setLocaleCookie(this.lang)
      this.$i18n.setLocale(this.lang)
    }
  }
}
</script>

<style lang="scss">
.oblyk-app-drawer-actions {
  text-align: center;
  .oblyk-app-drawer-actions-area {
    border-radius: 50px;
    padding: 0.5em;
    width: 100%;
  }
}
.v-theme--light {
  .oblyk-app-drawer-actions .oblyk-app-drawer-actions-area{
    background-color: rgb(240, 240, 245);
    .v-icon:not(.text-primary) {
      .v-icon__svg {
        fill: black;
      }
    }
  }
}
.v-theme--dark {
  .oblyk-app-drawer-actions .oblyk-app-drawer-actions-area {
    background-color: rgb(37, 37, 37);
    .v-icon:not(.text-primary) {
      .v-icon__svg {
        fill: white;
      }
    }
  }
}
</style>
