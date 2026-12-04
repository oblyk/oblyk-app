<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-file-input
      v-model="file"
      outlined
      truncate-length="15"
      :placeholder="$t('actions.browse')"
    />

    <close-form />
    <submit-form
      :overlay="overlay"
      :progressable="true"
      :progress-value="uploadPercentage"
    />
  </v-form>
</template>

<script>
import Gym from '@/models/Gym'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymImageForm',
  components: { CloseForm, SubmitForm },
  props: {
    gym: {
      type: Object,
      default: null
    },
    uploadType: {
      type: String,
      required: true
    }
  },

  data () {
    return {
      uploadPercentage: 0,
      overlay: false,
      file: null
    }
  },

  methods: {
    submit () {
      this.overlay = true
      const imageType = this.uploadType === 'logo' ? 'logo' : 'banner'

      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.gym.id}/add_${imageType}`,
          { gym: { [imageType]: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then((resp) => {
          const gym = new Gym({ attributes: this.gym })
          this.$router.push(gym.path)
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'gym')
        }).then(() => {
          this.overlay = false
        })
    }
  }
}
</script>
