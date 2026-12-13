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
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.outdoor.search.cragRoutes.description') },
        { property: 'og:title', content: this.$t('meta.outdoor.search.cragRoutes.title') },
        { property: 'og:description', content: this.$t('meta.outdoor.search.cragRoutes.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
