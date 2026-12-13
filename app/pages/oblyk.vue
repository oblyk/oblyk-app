<template>
  <div>
    <home />
  </div>
</template>

<script>
import Home from '@/components/homes/Home'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  name: 'OblykView',
  components: {
    Home
  },

  head () {
    return {
      title: this.$t('meta.oblyk.title'),
      meta: [
        { name: 'description', content: this.$t('meta.oblyk.description') },
        { property: 'og:title', content: this.$t('meta.oblyk.title') },
        { property: 'og:description', content: this.$t('meta.oblyk.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
