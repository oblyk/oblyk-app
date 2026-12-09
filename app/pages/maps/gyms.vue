<template>
  <div class="full-height d-flex flex-column">
    <div class="flex-shrink-0">
      <page-header
        :title="gym ? gym.name : $t('components.layout.appDrawer.mapGyms')"
        :back-to=" gym ? gym.app_path : '/indoor'"
        fluid-container
      />
    </div>
    <div class="flex-grow-1">
      <client-only>
        <leaflet-map
          v-if="isMounted"
          map-style="indoor"
          :geo-jsons="geoJsons"
          :latitude-force="latitude"
          :longitude-force="longitude"
          :zoom-force="zoom"
          :gym-map-filter="true"
          :clustered="true"
          :filter-callback="getGeoJson"
        />
      </client-only>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const LeafletMap = defineAsyncComponent(() => import('@/components/maps/LeafletMap'))

export default {
  name: 'GymMapView',
  components: { PageHeader, LeafletMap },

  data () {
    return {
      isMounted: false,
      geoJsons: null,
      latitude: null,
      longitude: null,
      gymId: null,
      gym: null,
      zoom: null
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Carte des salle d'escalade en France et ailleurs",
        metaDescription: 'Voir la carte interactive des salle de grimpe sur Oblyk, que ce soit en France, ou dans le Monde, et voir leurs informations détaillées'
      },
      en: {
        metaTitle: 'Map of climbing gyms in France and elsewhere',
        metaDescription: 'See the interactive map of climbing gyms on Oblyk, either in France, or in the World, and see their detailed information'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/maps/gyms` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  mounted () {
    this.isMounted = true
    this.oblykEnvironmentStore.clearHubs()
    this.oblykEnvironmentStore.pushHubs({ hub: this.$route.path, page: this.$route.path })
    const urlParams = new URLSearchParams(window.location.search)
    this.latitude = urlParams.get('lat')
    this.longitude = urlParams.get('lng')
    this.gymId = urlParams.get('gym_id')
    this.zoom = this.latitude !== null ? 15 : null
    if (this.gymId) {
      this.getGym()
    }
  },

  methods: {
    getGeoJson (params = null) {
      new OblykApi(this.$axios, this.$auth)
        .get('/gyms/geo_json', params)
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
        })
        .finally(() => {})
    },

    getGym () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymId}`)
        .then((resp) => {
          this.gym = resp.data
        })
    }
  }
}
</script>
