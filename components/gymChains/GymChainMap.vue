<template>
  <v-card class="full-height">
    <v-card-title>
      <v-icon left>
        {{ mdiMap }}
      </v-icon>
      {{ $t('components.gymChain.map') }}
    </v-card-title>
    <v-card-text>
      <client-only>
        <leaflet-map
          v-if="isMounted"
          class="gym-chain-map"
          :track-location="false"
          :geo-jsons="geoJsons"
          :zoom-force="10"
          map-style="outdoor"
          :clustered="false"
        />
      </client-only>
    </v-card-text>
  </v-card>
</template>

<script>
import { mdiMap } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
const LeafletMap = defineAsyncComponent(() => import('@/components/maps/LeafletMap'))

export default {
  name: 'GymChainMap',
  components: { LeafletMap },
  props: {
    gymChain: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      geoJsons: null,
      isMounted: false,

      mdiMap
    }
  },

  mounted () {
    this.isMounted = true
    this.getGeoJson()
  },

  methods: {
    getGeoJson () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gym_chains/${this.gymChain.slug_name}/gyms_geo_json`)
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
          setTimeout(() => {
            this.$bus.emit('fitMapOnGeoJsonBounds')
          }, 1000)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.gym-chain-map {
  height: calc(100vh - 250px);
}
</style>
