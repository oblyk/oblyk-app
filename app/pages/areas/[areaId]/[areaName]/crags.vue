<template>
  <div v-if="area">
    <v-skeleton-loader
      v-if="loadingCrags"
      class="mb-3"
      type="text, text, text"
    />
    <area-crags
      v-if="!loadingCrags"
      :crags-data="crags"
      :area="area"
    />
  </div>
</template>

<script>
import AreaCrags from '@/components/areas/AreaCrags'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

definePageMeta({ scrollToTop: true })

export default {
  components: { AreaCrags },
  props: {
    area: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      crags: [],
      loadingCrags: true,
      areaCragsMetaTitle: this.$t('metaTitle', {
        name: this.area?.name,
        region: this.area?.region
      }),
      areaCragsMetaDescription: this.$t('metaDescription', {
        name: this.area?.name,
        region: this.area?.region,
        city: this.area?.city
      })
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Les falaises de {name}, Groupe de sites d'escalade",
        metaDescription: "Voir les falaises du groupe de sites d'escalade de {name}, quels spots de grimpe il présente ou encore quelle variété de cotations on y trouve"
      },
      en: {
        metaTitle: 'Crags of {name}, climbing crags group',
        metaDescription: 'See the crags of the group of climbing sites of {name}, what kind of climbing spots it offers or what variety of grades can be found there'
      }
    }
  },

  head () {
    return {
      titleTemplate: this.areaCragsMetaTitle,
      meta: [
        { hid: 'og:title', property: 'og:title', content: this.areaCragsMetaTitle },
        { hid: 'description', name: 'description', content: this.areaCragsMetaDescription },
        { hid: 'og:description', property: 'og:description', content: this.areaCragsMetaDescription },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}${this.area?.app_path}/crags` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.area.app_path, page: this.$route.path })
  },

  mounted () {
    this.getCrags()
  },

  methods: {
    getCrags () {
      this.crags = []
      this.loadingCrags = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/areas/${this.$route.params.areaId}/crags_figures`)
        .then((resp) => {
          this.crags = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'area')
        })
        .finally(() => {
          this.loadingCrags = false
        })
    }
  }
}
</script>
