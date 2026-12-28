<template>
  <v-form @submit.prevent="submit()">
    <v-textarea
      v-model="data.body"
      variant="outlined"
      required
      :label="$t('models.report.body')"
    />

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-local-key="actions.send"
    />
  </v-form>
</template>
<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ReportForm',
  components: { SubmitForm },
  mixins: [FormHelpers],

  data () {
    return {
      redirectTo: null,
      data: {
        body: null,
        report_from_url: null,
        reportable_type: this.$route.params.reportableType,
        reportable_id: this.$route.params.reportableId
      }
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit () {
      this.submitOverlay = true
      this.data.report_from_url = this.redirectTo

      new OblykApi(this.$axios, this.$auth)
        .post('/reports', { report: this.data })
        .then(() => {
          this.$bus.emit('alertSimpleSuccess', this.$t('components.report.success'))
          this.$backStack.leaveForm(this.redirectTo)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'report')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
