<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5 mb-10 text-center">
        {{ $t('common.pages.newsletterSubscribe.title') }}
      </h1>
      <v-row>
        <v-col cols="12" md="6" class="order-md-last">
          <p class="mb-4" v-html="$t('common.pages.newsletterSubscribe.paragraphe')" />
          <p class="mb-4" v-html="$t('common.pages.newsletterSubscribe.stayInformed')" />
          <newsletter-subscribe-form />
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
import NewsletterSubscribeForm from '~/components/newsletters/forms/NewsletterSubscribeForm'
import AppFooter from '~/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { AppFooter, NewsletterSubscribeForm },

  head () {
    return {
      title: this.$t('meta.newsletters.subscribe.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.newsletters.subscribe.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.newsletters.subscribe.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.newsletters.subscribe.description') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/newsletters/subscribe` }
      ]
    }
  }
}
</script>
