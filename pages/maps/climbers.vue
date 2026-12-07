<template>
  <div class="full-height d-flex flex-column">
    <div class="flex-shrink-0">
      <page-header
        :title="$t('common.pages.find.climbers.map.title')"
        back-to="/community"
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
          :clustered="true"
          :locality-users="localityUsers"
        />
        <locality-user-drawer />
        <partner-modal />
      </client-only>
    </div>
  </div>
</template>

<script>
import PartnerModal from '@/components/partners/PartnerModal'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AddLocalityUserToMap } from '~/mixins/AddLocalityUserToMap'
import LocalityUserDrawer from '~/components/localityUsers/LocalityUsersDrawer'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const LeafletMap = defineAsyncComponent(() => import('@/components/maps/LeafletMap'))

export default {
  name: 'PartnerMapView',
  components: {
    PageHeader,
    LocalityUserDrawer,
    PartnerModal,
    LeafletMap
  },
  mixins: [AddLocalityUserToMap],

  data () {
    return {
      isMounted: false,
      geoJsons: null,
      latitude: null,
      longitude: null,
      zoom: null
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "La carte des grimpeur·euse·s d'Oblyk",
        metaDescription: "La carte des grimpeur·euse·s te permet de trouver un·e partenaire d'escalade près de chez toi. localise toi, trouve un·e grimpeur·euse, contact le·la et allez grimper ensemble !"
      },
      en: {
        metaTitle: 'Map of Oblyk climbers',
        metaDescription: 'The climber map allows you to find a climbing partner near you. Locate yourself, find a climber, contact him and go climbing together!'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'o:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'o:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'o:url', property: 'og:url', content: `${AppEnv.appUrl}/maps/climbers` }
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
    if (urlParams.get('zoom')) {
      this.zoom = urlParams.get('zoom')
    } else {
      this.zoom = this.latitude !== null ? 15 : null
    }
    this.getGeoJson()
  },

  methods: {
    getGeoJson () {
      new OblykApi(this.$axios, this.$auth)
        .get('/localities/geo_json')
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
        })
        .finally(() => {})
    }
  }
}
</script>
