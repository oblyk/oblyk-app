<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5 mb-10 text-center">
        {{ $t('common.pages.newsletterSubscribe.successTitle') }}
      </h1>
      <v-row>
        <v-col cols="12" md="6" class="order-md-last">
          <p class="mb-4" v-html="$t('common.pages.newsletterSubscribe.successParagraphe')" />
          <p
            class="mt-4 mb-4"
            v-html="$t('common.pages.newsletterSubscribe.successUnsubscribeParagraphe')"
          />
          <p class="text-center mb-4">
            <v-btn
              variant="text"
              color="primary"
              to="/newsletters/unsubscribe"
            >
              <v-icon start>
                {{ mdiEmailOff }}
              </v-icon>
              {{ $t('actions.unsubscribeMe') }}
            </v-btn>
          </p>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/contact.svg" />
        </v-col>
      </v-row>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiEmailOff } from '@mdi/js'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { AppFooter },

  setup () {
    return {
      mdiEmailOff
    }
  },

  head () {
    return {
      title: this.$t('meta.newsletters.successfulSubscribe.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.newsletters.successfulSubscribe.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.newsletters.successfulSubscribe.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.newsletters.successfulSubscribe.description') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/newsletters/successful-subscribe` }
      ]
    }
  }
}
</script>
