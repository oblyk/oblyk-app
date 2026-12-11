<template>
  <div>
    <outdoor-search-page-header :title="$t('components.cragRoute.searchRoute')" />
    <outdoor-search-crag-route-overview />
  </div>
</template>
<script>
import OutdoorSearchPageHeader from '~/components/outdoor/OutdoorSearchPageHeader'
import OutdoorSearchCragRouteOverview from '~/components/outdoor/OutdoorSearchCragRouteOverview'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { OutdoorSearchCragRouteOverview, OutdoorSearchPageHeader },

  head () {
    return {
      title: this.$t('meta.outdoor.search.cragRoutes.title'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.outdoor.search.cragRoutes.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.outdoor.search.cragRoutes.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.outdoor.search.cragRoutes.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
