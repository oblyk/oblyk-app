<template>
  <div
    class="oblyk-app-drawer"
    :class="`oblyk-app-drawer-${oblykEnvironment}`"
  >
    <div class="oblyk-community-drawer-item border-bottom">
      <v-list-item
        to="/"
        :active="false"
        @click="startAnimation()"
      >
        <div class="oblyk-app-drawer-header">
          <animate-oblyk-logo
            :animate="loading"
            :color="environmentColor"
          />
          <div class="d-inline-block oblyk-app-drawer-title">
            <p class="mb-4">
              Oblyk
            </p>
            <small>
              Climbing Community
            </small>
          </div>
        </div>
      </v-list-item>
    </div>

    <!-- If user is connected -->
    <client-only>
      <app-tool-bar />

      <app-environment-switch />

      <app-drawer-user />

      <!-- Administered gym list -->
      <my-gyms v-if="$auth.loggedIn" />

      <!-- Organizations -->
      <my-organizations v-if="$auth.loggedIn" />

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
        class="enrich-subheader"
      >
        {{ $t('components.layout.appDrawer.subHeaders.enrich') }}
        <v-spacer />
        <v-btn
          to="/new"
          class="enrich-oblyk-btn"
          icon
          variant="text"
        >
          <v-icon>
            {{ mdiPlus }}
          </v-icon>
        </v-btn>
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
import { mdiPlus } from '@mdi/js'
import AppDrawerUser from '~/components/layouts/AppDrawerPartial/AppDrawerUser'
import AppDrawerAccount from '~/components/layouts/AppDrawerPartial/AppDrawerAccount'
import AppToolBar from '~/components/layouts/AppDrawerPartial/AppToolBar'
import AppDrawerFind from '~/components/layouts/AppDrawerPartial/AppDrawerFind'
import AppDrawerAbout from '~/components/layouts/AppDrawerPartial/AppDrawerAbout'
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo.vue'
import AppEnvironmentSwitch from '~/components/layouts/AppDrawerPartial/AppEnvironmentSwitch.vue'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const MyGyms = defineAsyncComponent(() => import('@/components/layouts/partial/MyGyms'))
const MyOrganizations = defineAsyncComponent(() => import('@/components/layouts/partial/MyOrganizations'))

export default {
  name: 'AppDrawer',
  components: {
    AppEnvironmentSwitch,
    AnimateOblykLogo,
    AppDrawerAbout,
    AppDrawerFind,
    AppToolBar,
    AppDrawerAccount,
    AppDrawerUser,
    MyOrganizations,
    MyGyms
  },

  setup () {
    return {
      mdiPlus
    }
  },

  data () {
    return {
      loading: false
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment
    },

    environmentColor () {
      return ['indoor', 'community'].includes(this.oblykEnvironment) ? this.oblykEnvironment : 'outdoor'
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
    z-index: 1;
    position: sticky;
    top: 0;
    margin-bottom: 2px;
    .v-list-item {
      background-color: transparent !important;
      padding-bottom: 3px;
    }
  }
  .oblyk-app-drawer-header {
    padding-top: 2px;
    padding-bottom: 2px;
    .oblyk-app-drawer-title {
      font-size: 1.5em;
      p {
        line-height: 1em;
        margin-bottom: -13px;
      }
      small {
        font-size: 0.5em;
        opacity: 0.6;
      }
    }
    .oblyk-langage-col {
      max-width: 80px;
    }
  }
  /* Section titles outside a v-list (the first one is in a nav v-list: 8 px + 8 px): same 16 px indent */
  > .v-list-subheader,
  > div:not(.v-list) > .v-list-subheader {
    padding-left: 16px;
  }
  /* (+) button to the right of the "Enrich Oblyk" title: the subheader text is in a span */
  .v-list-subheader.enrich-subheader {
    height: 56px;
    margin-top: 0.5em;
  }
  .enrich-subheader .v-list-subheader__text {
    display: flex;
    align-items: center;
    width: 100%;
    padding-right: 8px;
  }
  .v-list-subheader {
    height: 30px;
    margin-top: 1em;
    text-transform: uppercase;
    font-weight: bold;
    font-size: 0.8rem;
  }
  /* Prepend icons without Vuetify's transparency (opacity 0.6 / 0.7): black in light theme, white in dark */
  .v-list-item__prepend > .v-icon {
    opacity: 1;
  }
  .enrich-oblyk-btn {
    background-color: #262626;
    color: white !important;
  }
  &.oblyk-app-drawer-outdoor {
    .v-list-item--active {
      &:not(.v-list-group__header) {
        .v-list-item__prepend .v-icon__svg {
          fill: rgb(var(--v-theme-outdoor));
        }
      }
    }
  }
  &.oblyk-app-drawer-indoor {
    .v-list-item--active {
      &:not(.v-list-group__header) {
        .v-list-item__prepend .v-icon__svg {
          fill: rgb(var(--v-theme-indoor));
        }
      }
    }
  }
  &.oblyk-app-drawer-community {
    .v-list-item--active {
      &:not(.v-list-group__header) {
        .v-list-item__prepend .v-icon__svg {
          fill: rgb(var(--v-theme-community));
        }
      }
    }
  }
}

.oblyk-title.v-list-item--active > .v-list-item__overlay {
  opacity: 0;
}
.v-theme--light {
  .select-oblyk-language {
    color: black !important;
  }
  .oblyk-app-drawer {
    .oblyk-community-drawer-item {
      background-color: white;
    }
    .v-list-item--active {
      &:not(.v-list-group__header) {
        background-color: rgb(240, 240, 245);
        .v-list-item-title {
          color: #000000;
        }
      }
    }
  }
  .v-list-item-title {
    color: black;
  }
  .v-list-item__prepend .v-icon__svg {
    color: black;
  }
}
.v-theme--dark {
  .oblyk-app-drawer {
    .oblyk-community-drawer-item {
      background-color: #121212;
    }
    .v-list-item--active {
      &:not(.v-list-group__header) {
        background-color: rgb(37, 37, 37);
        .v-list-item__prepend .v-icon {
          color: white;
        }
        .v-list-item-title {
          color: white;
        }
      }
    }
    .v-list-item-title {
      color: white;
    }
    .v-list-item__prepend .v-icon__svg {
      color: white;
    }
  }
}
</style>
