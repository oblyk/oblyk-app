<template>
  <v-list-item class="oblyk-app-drawer-actions">
    <div
      class="d-flex pa-1 justify-space-between oblyk-app-drawer-actions-area"
      :class="`app-drawer-environment-${oblykEnvironment}`"
    >
      <v-chip
        to="/outdoor"
        size="small"
        variant="tonal"
        :color="chipColor('outdoor')"
        class="app-drawer-environment-outdoor-chip"
      >
        <v-icon
          size="small"
          start
        >
          {{ mdiTerrain }}
        </v-icon>
        Outdoor
      </v-chip>
      <v-chip
        to="/indoor"
        size="small"
        variant="tonal"
        :color="chipColor('indoor')"
        class="app-drawer-environment-indoor-chip"
      >
        <v-icon
          size="small"
          start
        >
          {{ oblykIndoor }}
        </v-icon>
        Indoor
      </v-chip>
      <v-chip
        to="/community"
        size="small"
        variant="tonal"
        :color="chipColor('community')"
        class="app-drawer-environment-community-chip"
      >
        <v-icon
          size="small"
          start
        >
          {{ oblykPartner }}
        </v-icon>
        Commu'
      </v-chip>
    </div>
  </v-list-item>
</template>

<script>
import { mdiTerrain } from '@mdi/js'
import { oblykIndoor, oblykPartner } from '~/assets/oblyk-icons'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

const ENVIRONMENT_COLORS = {
  outdoor: '#31994e',
  indoor: '#743ad5',
  community: '#007b8b'
}

export default {
  name: 'AppEnvironmentSwitch',

  setup () {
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
  },

  methods: {
    // Couleur de l'environnement sur la pastille active, neutre sur les autres
    chipColor (environment) {
      return environment === this.oblykEnvironment ? ENVIRONMENT_COLORS[environment] : undefined
    }
  }
}
</script>

<style lang="scss">
.oblyk-app-drawer-actions-area {
  &.app-drawer-environment-outdoor {
    .app-drawer-environment-outdoor-chip {
      path {
        fill: #31994e;
      }
    }
  }
  &.app-drawer-environment-indoor {
    .app-drawer-environment-indoor-chip {
      path {
        fill: #743ad5;
      }
    }
  }
  &.app-drawer-environment-community {
    .app-drawer-environment-community-chip {
      path {
        fill: #007b8b;
      }
    }
  }
}
</style>
