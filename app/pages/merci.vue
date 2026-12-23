<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5 mb-10 text-center">
        {{ $t('common.pages.thanks.title') }}
      </h1>
      <v-row>
        <v-col cols="12" md="6">
          <v-img src="/svg/thanks.svg" />
        </v-col>
        <v-col cols="12" md="6">
          <p class="mt-2 mb-4" v-html="$t('common.pages.thanks.body')" />
          <p class="mt-2 text-center font-weight-bold mt-10 mb-4" v-html="$t('common.pages.thanks.end')" />
          <div class="text-center">
            <v-btn to="/" variant="text" color="primary">
              {{ $t('common.pages.thanks.action') }}
            </v-btn>
          </div>
        </v-col>
      </v-row>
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
      title: this.$t('meta.merci.title'),
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.merci.description') },
        { property: 'og:title', content: this.$t('meta.merci.title') },
        { property: 'og:description', content: this.$t('meta.merci.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
