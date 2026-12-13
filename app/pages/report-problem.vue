<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5">
        {{ $t('common.pages.reportProblem.title') }}
      </h1>
      <p class="mt-10 mb-4">
        {{ $t('components.report.aProblem') }}
      </p>
      <p class="mb-4">
        {{ $t('components.report.describeProblem') }}
      </p>
      <p class="mb-4">
        {{ $t('components.report.thanks') }}
      </p>
      <report-form
        submit-methode="post"
      />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import ReportForm from '@/components/reports/forms/ReportForm'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { ReportForm, AppFooter },

  head () {
    return {
      title: this.$t('meta.reportProblem.title'),
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.reportProblem.description') },
        { property: 'og:title', content: this.$t('meta.reportProblem.title') },
        { property: 'og:description', content: this.$t('meta.reportProblem.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
