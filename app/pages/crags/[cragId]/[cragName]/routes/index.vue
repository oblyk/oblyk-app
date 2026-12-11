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

  data () {
    return {
      cragRoutesTitle: this.$t('meta.crags.crag.routes.title', {
        name: this.crag?.name,
        region: this.crag?.regions
      }),
      cragRoutesDescription: this.$t('meta.crags.crag.routes.description', {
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
