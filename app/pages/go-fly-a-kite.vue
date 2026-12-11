<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5">
        {{ $t('common.pages.goFlyAKite.title') }}
      </h1>

      <p class="mb-4">
        {{ $t('common.pages.goFlyAKite.strangeBehavior') }}
      </p>
      <p class="mb-4">
        {{ $t('common.pages.goFlyAKite.actHuman') }}
      </p>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { AppFooter },

  head () {
    return {
      title: this.$t('meta.goFlyAKite.title'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.goFlyAKite.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.goFlyAKite.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.goFlyAKite.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
