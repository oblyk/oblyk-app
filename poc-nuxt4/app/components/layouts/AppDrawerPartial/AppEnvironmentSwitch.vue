<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppEnvironmentSwitch.vue -->
<template>
  <div
    class="d-flex justify-space-between pa-1 mx-2 oblyk-app-drawer-actions-area"
    :class="`app-drawer-environment-${oblykEnvironment}`"
  >
    <v-chip
      to="/outdoor"
      size="small"
      variant="outlined"
      class="app-drawer-environment-outdoor-chip"
      :prepend-icon="mdiTerrain"
    >
      Outdoor
    </v-chip>
    <v-chip
      to="/indoor"
      size="small"
      variant="outlined"
      class="app-drawer-environment-indoor-chip"
      :prepend-icon="oblykIndoor"
    >
      Indoor
    </v-chip>
    <v-chip
      to="/community"
      size="small"
      variant="outlined"
      class="app-drawer-environment-community-chip"
      :prepend-icon="oblykPartner"
    >
      Commu'
    </v-chip>
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import { mdiTerrain } from '@mdi/js'
import { oblykIndoor, oblykPartner } from '~/assets/oblyk-icons'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'AppEnvironmentSwitch',

  data () {
    return {
      oblykIndoor,
      oblykPartner,
      mdiTerrain
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment
    }
  }
}
</script>

<style lang="scss">
.oblyk-app-drawer-actions-area {
  &.app-drawer-environment-outdoor .app-drawer-environment-outdoor-chip {
    border-color: #31994e;
    color: #31994e;
  }
  &.app-drawer-environment-indoor .app-drawer-environment-indoor-chip {
    border-color: #743ad5;
    color: #743ad5;
  }
  &.app-drawer-environment-community .app-drawer-environment-community-chip {
    border-color: #007b8b;
    color: #007b8b;
  }
}
</style>
