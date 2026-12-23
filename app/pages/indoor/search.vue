<template>
  <div>
    <page-header :title="$t('components.gym.searchGym')" back-to="/indoor" />
    <indoor-search-overview />
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import IndoorSearchOverview from '~/components/indoor/IndoorSearchOverview'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { IndoorSearchOverview, PageHeader },

  head () {
    return {
      title: this.$t('meta.indoor.search.title'),
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.indoor.search.description') },
        { property: 'og:title', content: this.$t('meta.indoor.search.title') },
        { property: 'og:description', content: this.$t('meta.indoor.search.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
