<template>
  <div>
    <page-header
      :title="$t('common.pages.supportUs.title')"
      back-to="/oblyk"
    />
    <v-container class="common-page-container">
      <v-row>
        <v-col cols="12" md="6">
          <v-img src="/svg/support-us.svg" />
        </v-col>
        <v-col cols="12" md="6">
          <p class="mt-2 mb-4" v-html="$t('common.pages.supportUs.noLimite')" />
          <p class="mt-2 font-weight-bold mb-4" v-html="$t('common.pages.supportUs.freeBut')" />
          <p class="mt-2 mb-4" v-html="$t('common.pages.supportUs.unfortunately')" />
        </v-col>
      </v-row>
      <p class="mt-2 mb-4" v-html="$t('common.pages.supportUs.extraEuro')" />
      <pay-pal-form class="mt-10 mb-10" />
      <p class="text-center text-disabled mb-4">
        {{ $t('common.pages.supportUs.thanks') }}
      </p>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import PayPalForm from '@/components/forms/PayPalForm'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, PayPalForm, AppFooter },

  head () {
    return {
      title: this.$t('meta.supportUs.title'),
      meta: [
        { name: 'description', content: this.$t('meta.supportUs.description') },
        { property: 'og:title', content: this.$t('meta.supportUs.title') },
        { property: 'og:description', content: this.$t('meta.supportUs.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
