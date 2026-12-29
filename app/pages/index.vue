<template>
  <dashboard v-if="$auth.loggedIn" />
  <home v-else />
</template>

<script>
import { AppEnv } from '~/services/app-env/AppEnv'
// Loaded separately: a visitor only downloads the presentation, a signed-in user the dashboard
const Dashboard = defineAsyncComponent(() => import('~/components/homes/Dashboard'))
const Home = defineAsyncComponent(() => import('~/components/homes/Home'))

export default {
  components: {
    Dashboard,
    Home
  },

  head () {
    if (this.$auth.loggedIn) {
      return { title: this.$t('meta.index.dashboard.title') }
    }
    return {
      title: this.$t('meta.index.title'),
      meta: [
        { name: 'description', content: this.$t('meta.index.description') },
        { property: 'og:title', content: this.$t('meta.index.title') },
        { property: 'og:description', content: this.$t('meta.index.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
