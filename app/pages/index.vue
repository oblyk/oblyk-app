<template>
  <home />
</template>

<script>
import Home from '~/components/homes/Home'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  components: {
    Home
  },

  head () {
    return {
      title: this.$t('meta.index.title'),
      meta: [
        { name: 'description', content: this.$t('meta.index.description') },
        { property: 'og:title', content: this.$t('meta.index.title') },
        { property: 'og:description', content: this.$t('meta.index.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  beforeCreate () {
    if (this.$auth.loggedIn) {
      // Computed properties (including mapStores) do not exist yet in beforeCreate: store read directly
      const environment = useOblykEnvironmentStore().getOblykEnvironment
      if (environment === 'outdoor') {
        this.$router.replace('/outdoor')
      } else if (environment === 'indoor') {
        this.$router.replace('/indoor')
      } else if (environment === 'community') {
        this.$router.replace('/community')
      } else {
        this.$router.replace('/home')
      }
    }
  },

  mounted () {
    this.oblykEnvironmentStore.clearHubs()
  },
}
</script>
