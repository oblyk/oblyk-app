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
const LeafletMap = () => import('@/components/maps/LeafletMap')

export default {
  components: { PageHeader, LeafletMap },
  mixins: [CurrentUserConcern],
  middleware: ['auth'],

  data () {
    return {
      isMounted: false,
      geoJsons: null
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ma carte'
      },
      en: {
        metaTitle: 'My map'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  mounted () {
    this.isMounted = true
    this.$store.dispatch('oblykEnvironment/clearHubs')
    this.$store.dispatch('oblykEnvironment/pushHubs', { hub: this.$route.path, page: this.$route.path })
    this.getGeoJson()
  },

  methods: {
    getGeoJson () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/ascended_crags_geo_json', {
          minimalistic: true
        })
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
          if (resp.data.features.length > 0) {
            setTimeout(() => {
              this.$root.$emit('fitMapOnGeoJsonBounds')
            }, 1000)
          }
        })
    }
  }
}
</script>
