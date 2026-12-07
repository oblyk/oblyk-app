<!-- Port de pages/maps/crags.vue : const X = () => import() → defineAsyncComponent, $store → Pinia -->
<template>
  <div class="full-height d-flex flex-column">
    <div class="flex-shrink-0">
      <page-header
        :title="crag ? crag.name : $t('components.layout.appDrawer.mapCrags')"
        :back-to="crag ? crag.app_path : '/outdoor'"
        fluid-container
      />
    </div>
    <div class="flex-grow-1">
      <client-only>
        <leaflet-map
          v-if="isMounted"
          map-style="outdoor"
          :geo-jsons="geoJsons"
          :latitude-force="latitude"
          :longitude-force="longitude"
          :zoom-force="zoom"
          :magic-card="true"
          :crag-add-fetching="true"
          :load-add-features="loadAddFeatures"
          :crag-map-filter="true"
          :filter-callback="getGeoJson"
        />
      </client-only>
    </div>
  </div>
</template>

<script>
import { defineAsyncComponent } from 'vue'
import { mapStores } from 'pinia'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const LeafletMap = defineAsyncComponent(() => import('~/components/maps/LeafletMap'))

export default {
  name: 'CragMapView',
  components: { PageHeader, LeafletMap },

  data () {
    return {
      isMounted: false,
      geoJsons: null,
      latitude: null,
      longitude: null,
      zoom: null,
      loadAddFeatures: false,
      cragId: null,
      crag: null,
      loadingCrag: false
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Carte des sites d'escalade en France et ailleurs",
        metaDescription: 'Voir la carte interactive des sites naturels de grimpe sur Oblyk, que ce soit en France, ou dans le Monde, et voir leurs informations détaillées'
      },
      en: {
        metaTitle: 'Map of climbing sites in France and elsewhere',
        metaDescription: 'See the interactive map of natural climbing sites on Oblyk, either in France, or in the World, and see their detailed information'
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
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/maps/crags` }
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
    this.cragId = urlParams.get('crag_id')
    if (urlParams.get('lat')) { this.zoom = parseInt(urlParams.get('zoom')) }
    if (this.cragId) {
      this.getCrag()
    }
  },

  methods: {
    getGeoJson (params = null) {
      new OblykApi(this.$axios, this.$auth)
        .get('/public/crags/geo_json', {
          minimalistic: true,
          ...params
        })
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
          setTimeout(() => { this.loadAddFeatures = true }, 1000)
        })
        .finally(() => {})
    },

    getCrag () {
      this.loadingCrag = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.cragId}`)
        .then((resp) => {
          this.crag = resp.data
        })
        .finally(() => {
          this.loadingCrag = false
        })
    }
  }
}
</script>
