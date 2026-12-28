<template>
  <div class="full-height d-flex flex-column">
    <div class="flex-shrink-0">
      <page-header
        :title="$t('components.layout.appDrawer.user.myMap')"
        back-to="/outdoor"
        fluid-container
      />
    </div>
    <div class="flex-grow-1">
      <client-only>
        <leaflet-map
          v-if="isMounted"
          map-style="outdoor"
          :geo-jsons="geoJsons"
          :track-location="false"
          :clustered="false"
        />
      </client-only>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import PageHeader from '~/components/layouts/PageHeader'
const LeafletMap = defineAsyncComponent(() => import('@/components/maps/LeafletMap'))

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, LeafletMap },
  mixins: [CurrentUserConcern],

  data () {
    return {
      isMounted: false,
      geoJsons: null
    }
  },

  head () {
    return {
      title: this.$t('meta.maps.myMap.title')
    }
  },

  mounted () {
    this.isMounted = true
    this.getGeoJson()
  },

  methods: {
    getGeoJson () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/ascended_crags_geo_json', {
          minimalistic: true
        })
        .then((resp) => {
          this.geoJsons = markRaw({ features: resp.data.features })
          if (resp.data.features.length > 0) {
            setTimeout(() => {
              this.$bus.emit('fitMapOnGeoJsonBounds')
            }, 1000)
          }
        })
    }
  }
}
</script>
