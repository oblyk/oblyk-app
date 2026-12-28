<template>
  <div>
    <page-header :title="$t('actions.reportProblem')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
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
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import ReportForm from '~/components/reports/forms/ReportForm'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, ReportForm },

  head () {
    return {
      title: this.$t('meta.reports.reportable.new.title'),
      meta: [
        { name: 'description', content: this.$t('meta.reports.reportable.new.description') },
        { property: 'og:title', content: this.$t('meta.reports.reportable.new.title') },
        { property: 'og:description', content: this.$t('meta.reports.reportable.new.description') }
      ]
    }
  }
}
</script>
