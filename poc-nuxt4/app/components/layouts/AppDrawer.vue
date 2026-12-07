<!-- Port Vuetify 4 de components/layouts/AppDrawer.vue.
     Non portés (PoC) : AppToolBar (notifications, profil, connexion, localisation), MyGyms, MyOrganizations -->
<template>
  <div
    class="oblyk-app-drawer"
    :class="`oblyk-app-drawer-${oblykEnvironment}`"
  >
    <v-list-item
      to="/"
      class="oblyk-community-drawer-item"
      @click="startAnimation()"
    >
      <div class="oblyk-app-drawer-header">
        <animate-oblyk-logo
          :animate="loading"
          :color="environmentColor"
        />
        <div class="d-inline-block oblyk-app-drawer-title">
          <p>
            Oblyk
          </p>
          <small>
            Climbing Community
          </small>
        </div>
      </div>
    </v-list-item>

    <!-- If user is connected -->
    <client-only>
      <app-environment-switch />

      <app-drawer-user />

      <!-- If no user connected -->
      <app-drawer-account />
    </client-only>

    <!-- Find a crags, gyms, climbers, etc. -->
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.find') }}
    </v-list-subheader>
    <app-drawer-find />

    <!-- Enrich -->
    <client-only>
      <v-list-subheader
        v-if="$auth.loggedIn"
        class="mb-6"
      >
        <div class="d-flex align-center">
          {{ $t('components.layout.appDrawer.subHeaders.enrich') }}
          <v-spacer />
          <v-btn
            to="/new"
            class="enrich-oblyk-btn"
            :icon="mdiPlus"
            size="large"
          />
        </div>
      </v-list-subheader>
    </client-only>

    <!-- About Oblyk -->
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.about') }}
    </v-list-subheader>

    <app-drawer-about />
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import { mdiPlus } from '@mdi/js'
import AppDrawerUser from '~/components/layouts/AppDrawerPartial/AppDrawerUser'
import AppDrawerAccount from '~/components/layouts/AppDrawerPartial/AppDrawerAccount'
import AppDrawerFind from '~/components/layouts/AppDrawerPartial/AppDrawerFind'
import AppDrawerAbout from '~/components/layouts/AppDrawerPartial/AppDrawerAbout'
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo.vue'
import AppEnvironmentSwitch from '~/components/layouts/AppDrawerPartial/AppEnvironmentSwitch.vue'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'AppDrawer',
  components: {
    AppEnvironmentSwitch,
    AnimateOblykLogo,
    AppDrawerAbout,
    AppDrawerFind,
    AppDrawerAccount,
    AppDrawerUser
  },

  data () {
    return {
      loading: false,

      mdiPlus
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment
    },

    environmentColor () {
      if (this.oblykEnvironment === 'indoor') {
        return '#743ad5'
      } else if (this.oblykEnvironment === 'community') {
        return '#007b8b'
      } else {
        return '#31994e'
      }
    }
  },

  methods: {
    startAnimation () {
      this.loading = true
      setTimeout(() => { this.loading = false }, 1500)
    }
  }
}
</script>
<style lang="scss">
.oblyk-navigation-drawer {
  .v-navigation-drawer__content {
    scrollbar-width: none;
  }
}
.oblyk-app-drawer {
  padding-bottom: 50px;
  .oblyk-community-drawer-item {
    background-color: transparent !important;
  }
  .oblyk-app-drawer-header {
    padding-top: 5px;
    padding-bottom: 6px;
    display: flex;
    align-items: center;
    .oblyk-app-drawer-title {
      font-size: 1.5em;
      p {
        line-height: 1em;
        margin-bottom: -6px;
      }
      small {
        font-size: 0.5em;
        opacity: 0.6;
      }
    }
  }
  .v-list-subheader {
    margin-top: 1em;
    text-transform: uppercase;
    font-weight: bold;
    font-size: 0.8rem;
    padding-inline-start: 16px !important;
  }
  .enrich-oblyk-btn {
    background-color: #262626;
    color: white !important;
  }
  &.oblyk-app-drawer-outdoor .v-list-item--active .v-list-item__prepend .v-icon {
    color: #31994e;
  }
  &.oblyk-app-drawer-indoor .v-list-item--active .v-list-item__prepend .v-icon {
    color: #743ad5;
  }
  &.oblyk-app-drawer-community .v-list-item--active .v-list-item__prepend .v-icon {
    color: #007b8b;
  }
}
.v-theme--dark .oblyk-navigation-drawer {
  background-color: #121212;
}
</style>
