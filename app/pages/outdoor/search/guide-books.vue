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
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.outdoor.search.guideBooks.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.outdoor.search.guideBooks.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.outdoor.search.guideBooks.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
