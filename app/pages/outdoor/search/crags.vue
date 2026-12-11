<template>
  <div>
    <outdoor-search-page-header :title="$t('components.crag.searchCrag')" />
    <outdoor-search-crag-overview />
  </div>
</template>

<script>
import OutdoorSearchPageHeader from '~/components/outdoor/OutdoorSearchPageHeader'
import OutdoorSearchCragOverview from '~/components/outdoor/OutdoorSearchCragOverview'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { OutdoorSearchCragOverview, OutdoorSearchPageHeader },

  head () {
    return {
      title: this.$t('meta.outdoor.search.crags.title'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.outdoor.search.crags.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.outdoor.search.crags.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.outdoor.search.crags.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
