<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-file-input
      v-model="plan"
      variant="outlined"
      truncate-length="15"
      :placeholder="$t('actions.browse')"
    />

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :progressable="true"
      :progress-value="uploadPercentage"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymSpacePlanForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    gymSpace: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      plan: null,
      uploadPercentage: 0
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/add_plan`,
          { gym_space: { plan: this.plan } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then((resp) => {
          const gymSpace = resp.data
          this.$router.push(gymSpace.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymSpace')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
