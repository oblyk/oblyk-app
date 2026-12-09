<template>
  <div class="guide-book-paper-map">
    <client-only>
      <leaflet-map
        v-if="isMounted"
        map-style="outdoor"
        :geo-jsons="geoJsons"
        :clustered="false"
        :track-location="false"
        :options="{ rounded: true }"
      />
    </client-only>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const LeafletMap = defineAsyncComponent(() => import('@/components/maps/LeafletMap'))

definePageMeta({ scrollToTop: true })

export default {
  name: 'GuideBookPaperMapView',
  components: { LeafletMap },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      isMounted: false,
      geoJsons: null,
      guideBookPaperMetaTitle: this.$t('metaTitle', {
        name: this.guideBookPaper?.name
      }),
      guideBookPaperMetaDescription: this.$t('metaDescription', {
        name: this.guideBookPaper?.name
      })
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "La carte de {name}, topo d'escalade",
        metaDescription: "Voir la carte du topo d'escalade {name}."
      },
      en: {
        metaTitle: 'Map of {name}, climbing guide book',
        metaDescription: 'See the map of {name} climbing guide book'
      }
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/map`
        }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.guideBookPaper.app_path, page: this.$route.path })
  },

  mounted () {
    this.isMounted = true
    this.getGeoJson()
  },

  methods: {
    getGeoJson () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/guide_book_papers/${this.guideBookPaper.id}/geo_json`, {
          minimalistic: true
        })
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

<style scoped>
.guide-book-paper-map {
  height: calc(100vh - 160px);
  width: 100%;
}
</style>
