<template>
  <div class="leaflet-bar">
    <a @click="centerMap">
      <v-icon theme="light" size="small" :color="IAmGeolocated ? 'primary' : 'rgb(117, 117, 117)'">
        {{ mdiTarget }}
      </v-icon>
    </a>
  </div>
</template>

<script>
import { mdiTarget } from '@mdi/js'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'LeafletLocalizationCenter',

  props: {
    setMapView: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiTarget
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    IAmGeolocated () {
      return this.geolocationStore.IAmGeolocated
    }
  },

  methods: {
    centerMap () {
      if (this.IAmGeolocated) {
        this.setMapView({
          latitude: this.geolocationStore.latitude,
          longitude: this.geolocationStore.longitude,
          zoom: 15
        })
      } else {
        this.$bus.emit('ShowLocalizationPopup', true)
      }
    }
  }
}
</script>
