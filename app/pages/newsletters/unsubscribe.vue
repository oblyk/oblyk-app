<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5 mb-10 text-center">
        {{ $t('common.pages.newsletterUnsubscribe.title') }}
      </h1>
      <v-row>
        <v-col cols="12" md="6" class="order-md-last">
          <p class="mb-4" v-html="$t('common.pages.newsletterUnsubscribe.paragraphe')" />
          <newsletter-unsubscribe-form
            v-if="mounted"
            :email="email"
          />
          <div
            v-else
            class="text-center text-disabled"
          >
            {{ $t('common.loading') }}
          </div>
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
import NewsletterUnsubscribeForm from '@/components/newsletters/forms/NewsletterUnsubscribeForm'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { AppFooter, NewsletterUnsubscribeForm },

  data () {
    return {
      mounted: false,
      email: null
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Se désinscrire de la newsletter',
        metaDescription: "Vous ne voulez plus recevoir notre newsletter, c'est ici que ça se passe"
      },
      en: {
        metaTitle: 'Unsubscribe from the newsletter',
        metaDescription: "You don't want to receive our newsletter anymore, this is where it happens"
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/newsletters/unsubscribe` }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.email = urlParams.get('email')
    this.mounted = true
  }
}
</script>
