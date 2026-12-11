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
        { hid: 'description', name: 'description', content: this.$t('meta.index.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.index.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.index.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  beforeCreate () {
    if (this.$auth.loggedIn) {
      // Les computed (dont mapStores) n'existent pas encore dans beforeCreate : store lu directement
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
