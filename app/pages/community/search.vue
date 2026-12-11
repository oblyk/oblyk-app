<template>
  <div>
    <page-header :title="$t('components.community.search')" back-to="/community" />
    <community-search-overview />
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import CommunitySearchOverview from '~/components/community/CommunitySearchOverview'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { CommunitySearchOverview, PageHeader },
  head () {
    return {
      title: this.$t('meta.community.search.title'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.community.search.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.community.search.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.community.search.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
