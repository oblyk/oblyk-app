<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.email"
      variant="outlined"
      required
      hide-details
      :label="$t('models.subscribe.email')"
      class="mb-2"
    />

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-local-key="actions.subscribeMe"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'NewsletterSubscribeForm',
  components: { SubmitForm },
  mixins: [FormHelpers],

  data () {
    return {
      redirectTo: null,
      data: {
        email: null
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const data = {
        subscribe: this.data
      }

      new OblykApi(this.$axios, this.$auth)
        .post('/subscribes', data)
        .then(() => {
          this.$backStack.leaveForm({
            path: '/newsletters/successful-subscribe',
            params: { email: this.data.email }
          })
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'subscribe')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
