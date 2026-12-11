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
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.indoor.search.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.indoor.search.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.indoor.search.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
