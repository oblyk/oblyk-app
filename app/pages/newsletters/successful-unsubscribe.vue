<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-16 mb-10 text-center">
        {{ $t('common.pages.newsletterUnsubscribe.successTitle') }}
      </h1>
      <p
        class="text-grey text-center mb-4"
        v-html="$t('common.pages.newsletterUnsubscribe.successParagraphe')"
      />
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
      title: this.$t('meta.newsletters.successfulUnsubscribe.title'),
      meta: [
        { name: 'description', content: this.$t('meta.newsletters.successfulUnsubscribe.description') },
        { property: 'og:title', content: this.$t('meta.newsletters.successfulUnsubscribe.title') },
        { property: 'og:description', content: this.$t('meta.newsletters.successfulUnsubscribe.description') },
        { property: 'og:url', content: `${AppEnv.appUrl}/newsletters/successful-unsubscribe` }
      ]
    }
  }
}
</script>
