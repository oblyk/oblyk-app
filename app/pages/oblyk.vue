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
        { hid: 'description', name: 'description', content: this.$t('meta.oblyk.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.oblyk.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.oblyk.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
