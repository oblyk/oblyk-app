<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.reportProblem') }}
        </h2>
        <p class="mb-4">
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
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import ReportForm from '~/components/reports/forms/ReportForm'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { ReportForm },

  head () {
    return {
      title: this.$t('meta.reports.reportable.new.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.reports.reportable.new.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.reports.reportable.new.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.reports.reportable.new.description') }
      ]
    }
  }
}
</script>
