<template>
  <v-form @submit.prevent="submit()">
    <markdown-input
      v-model="data.description"
      :label="$t('models.gymChain.description')"
    />

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { mdiAlert } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import MarkdownInput from '@/components/forms/MarkdownInput'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymChainForm',
  components: {
    MarkdownInput,
    SubmitForm
  },
  mixins: [FormHelpers],
  props: {
    gymChain: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiAlert
    }
  },

  data () {
    return {
      data: {
        id: (this.gymChain || {}).id,
        slug_name: (this.gymChain || {}).slug_name,
        name: (this.gymChain || {}).name,
        description: (this.gymChain || {}).description
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = new OblykApi(this.$axios, this.$auth).put(`/gym_chains/${this.data.slug_name}`, {
        gym_chain: this.data
      })

      promise
        .then((resp) => {
          const gymChain = resp.data
          this.$backStack.leaveForm(gymChain.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gym')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
