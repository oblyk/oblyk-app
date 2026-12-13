<template>
  <div>
    <outdoor-search-page-header :title="$t('components.guideBookPaper.searchGuideBookPaper')" />
    <outdoor-search-guide-book-overview />
  </div>
</template>

<script>
import OutdoorSearchPageHeader from '~/components/outdoor/OutdoorSearchPageHeader'
import OutdoorSearchGuideBookOverview from '~/components/outdoor/OutdoorSearchGuideBookOverview'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { OutdoorSearchGuideBookOverview, OutdoorSearchPageHeader },

  head () {
    return {
      title: this.$t('meta.outdoor.search.guideBooks.title'),
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.outdoor.search.guideBooks.description') },
        { property: 'og:title', content: this.$t('meta.outdoor.search.guideBooks.title') },
        { property: 'og:description', content: this.$t('meta.outdoor.search.guideBooks.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
