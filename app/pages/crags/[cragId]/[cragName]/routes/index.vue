<template>
  <div>
    <crag-routes :crag="crag" />
    <client-only>
      <crag-route-drawer />
    </client-only>
  </div>
</template>

<script>
import CragRoutes from '~/components/cragRoutes/CragRoutes'
import { AppEnv } from '~/services/app-env/AppEnv'
const CragRouteDrawer = defineAsyncComponent(() => import('~/components/cragRoutes/CragRouteDrawer'))

definePageMeta({ scrollToTop: true })

export default {
  components: { CragRouteDrawer, CragRoutes },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Les voies de {name}, site d'escalade en {region}",
        metaDescription: "Retrouvez toutes les voies et blocs du site d'escalade de {name}, les cotations et les avis des grimpeurs"
      },
      en: {
        metaTitle: 'The routes of {name}, climbing site in {region}',
        metaDescription: "Find all the routes and boulders of the {name} climbing site, the quotations and the climbers' opinions"
      }
    }
  },

  data () {
    return {
      cragRoutesTitle: this.$t('metaTitle', {
        name: this.crag?.name,
        region: this.crag?.regions
      }),
      cragRoutesDescription: this.$t('metaDescription', {
        name: this.crag?.name
      })
    }
  },

  head () {
    return {
      titleTemplate: this.cragRoutesTitle,
      meta: [
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragRoutesTitle
        },
        {
          hid: 'description',
          name: 'description',
          content: this.cragRoutesDescription
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragRoutesDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.crag.app_path}/routes`
        }
      ]
    }
  }
}
</script>
