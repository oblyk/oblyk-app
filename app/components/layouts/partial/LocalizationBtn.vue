<template>
  <div class="d-inline-block">
    <v-btn
      aria-label="localization btn"
      icon
      variant="text"
      @click="showLocalizationPopup"
    >
      <v-icon v-if="!localizationActivated">
        {{ mdiMapMarkerOff }}
      </v-icon>
      <v-icon v-if="localizationActivated">
        {{ mdiMapMarker }}
      </v-icon>
    </v-btn>
  </div>
</template>

<script>
import { mdiMapMarkerOff, mdiMapMarker } from '@mdi/js'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'LocalizationBtn',

  setup () {
    return {
      mdiMapMarkerOff,
      mdiMapMarker
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    localizationActivated () {
      return this.geolocationStore.status === 'activate'
    }
  },

  methods: {
    showLocalizationPopup () {
      this.$bus.emit('ShowLocalizationPopup', true)
    }
  }
}
</script>
