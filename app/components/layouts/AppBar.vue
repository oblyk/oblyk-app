<template>
  <v-app-bar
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
          variant="outlined"
        >
          <v-btn
            height="43"
            min-width="35"
            value="outdoor"
          >
            <v-icon :color="forceEnvironment === 'outdoor' ? 'outdoor' : 'primary'">
              {{ mdiTerrain }}
            </v-icon>
          </v-btn>
          <v-btn
            height="43"
            min-width="35"
            value="indoor"
          >
            <v-icon :color="forceEnvironment === 'indoor' ? 'indoor' : 'primary'">
              {{ oblykIndoor }}
            </v-icon>
          </v-btn>
          <v-btn
            height="43"
            min-width="35"
            value="community"
          >
            <v-icon :color="forceEnvironment === 'community' ? 'community' : 'primary'">
              {{ oblykPartner }}
            </v-icon>
          </v-btn>
        </v-btn-toggle>
        <div style="width: 370px; height: 45px; margin-left: 5px">
          <community-global-search
            v-if="forceEnvironment === 'community'"
            :short-cut-butons="false"
            mode="dialog"
          />
          <indoor-global-search
            v-else-if="forceEnvironment === 'indoor'"
            mode="dialog"
          />
          <outdoor-global-search
            v-else
            mode="dialog"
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
            rounded
            color="rgba(0,0,0,0)"
            elevation="0"
            :title="$t('components.layout.appBar.addCross')"
            v-bind="props"
          >
            <v-icon
              start
              size="33"
            >
              {{ mdiPlusBoxOutline }}
            </v-icon>
            {{ $t('actions.addAAscents') }} ...
          </v-btn>
        </template>
        <v-list>
          <v-list-item to="/ascents/outdoor/new">
            <template #prepend>
              <v-icon>
                {{ mdiTerrain }}
              </v-icon>
            </template>
            <v-list-item-title
            >
              <span v-html="$t('components.layout.appDrawer.user.ascents.addOutdoorAscents')" />
            </v-list-item-title>
          </v-list-item>
          <v-list-item to="/ascents/indoor/new">
            <template #prepend>
              <v-icon>
                {{ mdiOfficeBuildingMarker }}
              </v-icon>
            </template>
            <v-list-item-title
            >
              <span v-html="$t('components.layout.appDrawer.user.ascents.addIndoorAscents')" />
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </client-only>
    <v-spacer />
  </v-app-bar>
</template>

<script>
import { mdiPlusBoxOutline, mdiTerrain, mdiOfficeBuildingMarker } from '@mdi/js'
import { oblykPartner, oblykIndoor } from '~/assets/oblyk-icons'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const OutdoorGlobalSearch = defineAsyncComponent(() => import('~/components/outdoor/OutdoorGlobalSearch'))
const IndoorGlobalSearch = defineAsyncComponent(() => import('~/components/indoor/IndoorGlobalSearch'))
const CommunityGlobalSearch = defineAsyncComponent(() => import('~/components/community/CommunityGlobalSearch'))

export default {
  name: 'AppBar',
  components: {
    OutdoorGlobalSearch,
    IndoorGlobalSearch,
    CommunityGlobalSearch
  },

  props: {
    inverseDrawer: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiPlusBoxOutline,
      mdiTerrain,
      mdiOfficeBuildingMarker,
      oblykPartner,
      oblykIndoor
    }
  },

  data () {
    return {
      forceEnvironment: 'outdoor',
      searchIcons: {
        indoor: oblykIndoor,
        community: oblykPartner,
        outdoor: mdiTerrain
      }
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment
    }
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
  border-style: none;
  box-shadow: none !important;
  z-index: 6 !important;
}

.oblyk-app-title {
  font-size: 1.2rem !important;
}
</style>
