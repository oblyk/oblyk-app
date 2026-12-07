<!-- Port Vuetify 4 de components/layouts/AppBar.vue. `app` n'existe plus : la barre se place seule dans v-app -->
<template>
  <v-app-bar
    flat
    class="custom-app-bar"
  >
    <v-app-bar-nav-icon
      aria-label="open app drawer"
      @click.stop="inverseDrawer"
    />

    <v-spacer />

    <!-- Search on Oblyk -->
    <client-only>
      <div class="d-flex">
        <v-btn-toggle
          v-model="forceEnvironment"
          rounded="xl"
          variant="text"
        >
          <v-btn
            height="43"
            value="outdoor"
          >
            <v-icon
              :icon="mdiTerrain"
              :color="forceEnvironment === 'outdoor' ? '#31994e' : 'primary'"
            />
          </v-btn>
          <v-btn
            height="43"
            value="indoor"
          >
            <v-icon
              :icon="oblykIndoor"
              :color="forceEnvironment === 'indoor' ? '#743ad5' : 'primary'"
            />
          </v-btn>
          <v-btn
            height="43"
            value="community"
          >
            <v-icon
              :icon="oblykPartner"
              :color="forceEnvironment === 'community' ? '#007b8b' : 'primary'"
            />
          </v-btn>
        </v-btn-toggle>
        <div style="width: 370px; height: 45px; margin-left: 5px">
          <!-- PoC : les composants de recherche (Outdoor/Indoor/CommunityGlobalSearch) ne sont pas portés -->
          <v-text-field
            :placeholder="`Recherche ${forceEnvironment} (non portée dans la preuve de concept)`"
            variant="outlined"
            density="compact"
            rounded="xl"
            hide-details
            disabled
          />
        </div>
      </div>

      <!-- Add cross -->
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            v-if="$auth.loggedIn"
            aria-label="Add cross"
            class="add-cross-btn ml-3"
            rounded="xl"
            variant="text"
            :title="$t('components.layout.appBar.addCross')"
            v-bind="props"
          >
            <v-icon
              :icon="mdiPlusBoxOutline"
              start
              size="33"
            />
            {{ $t('actions.addAAscents') }} ...
          </v-btn>
        </template>
        <v-list>
          <v-list-item
            to="/ascents/outdoor/new"
            :prepend-icon="mdiTerrain"
          >
            <v-list-item-title
              v-html="$t('components.layout.appDrawer.user.ascents.addOutdoorAscents')"
            />
          </v-list-item>
          <v-list-item
            to="/ascents/indoor/new"
            :prepend-icon="mdiOfficeBuildingMarker"
          >
            <v-list-item-title
              v-html="$t('components.layout.appDrawer.user.ascents.addIndoorAscents')"
            />
          </v-list-item>
        </v-list>
      </v-menu>
    </client-only>
    <v-spacer />
  </v-app-bar>
</template>

<script>
import { mapStores } from 'pinia'
import { mdiPlusBoxOutline, mdiTerrain, mdiOfficeBuildingMarker } from '@mdi/js'
import { oblykPartner, oblykIndoor } from '~/assets/oblyk-icons'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'AppBar',

  props: {
    inverseDrawer: {
      type: Function,
      required: true
    }
  },

  data () {
    return {
      forceEnvironment: 'outdoor',

      mdiPlusBoxOutline,
      mdiTerrain,
      mdiOfficeBuildingMarker,
      oblykPartner,
      oblykIndoor
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  watch: {
    '$route' () {
      this.forceEnvironment = this.oblykEnvironmentStore.getOblykEnvironment || 'outdoor'
    }
  },

  mounted () {
    this.forceEnvironment = this.oblykEnvironmentStore.getOblykEnvironment || 'outdoor'
  }
}
</script>

<style lang="scss">
.v-application {
  .add-cross-btn {
    padding-left: 7px !important;
    .v-icon {
      border-radius: 50%;
      padding: 4px;
      color: white;
    }
  }
  &.v-theme--dark {
    .custom-app-bar {
      background-color: #121212 !important;
      border-bottom-style: solid;
      border-color: rgb(50,50,50);
      border-width: 1px;
    }
  }
  &.v-theme--light {
    .custom-app-bar {
      background-color: white !important;
      border-bottom-style: solid;
      border-color: rgba(0, 0, 0, 0.12);
      border-width: 1px;
      .add-cross-btn {
        color: black;
        .v-icon {
          background-color: black;
        }
      }
      .v-app-bar-nav-icon {
        color: black;
      }
    }
  }
}

.custom-app-bar {
  box-shadow: none !important;
  z-index: 6 !important;
}
</style>
