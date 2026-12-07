<!-- Port de components/maps/leafletControls/LeafletLocalizationCenter.vue (Pinia, Vuetify 4) -->
<template>
  <div class="leaflet-bar">
    <a @click="centerMap">
      <v-icon
        :icon="mdiTarget"
        size="small"
        :color="geolocationStore.IAmGeolocated ? 'primary' : 'rgb(117, 117, 117)'"
      />
    </a>
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import { mdiTarget } from '@mdi/js'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'LeafletLocalizationCenter',
  props: {
    setMapView: {
      type: Function,
      required: true
    }
  },

  data () {
    return {
      mdiTarget
    }
  },

  computed: {
    ...mapStores(useGeolocationStore)
  },

  methods: {
    centerMap () {
      if (this.geolocationStore.IAmGeolocated) {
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
