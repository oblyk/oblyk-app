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
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import GymChain from '~/models/GymChain'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymChainImageForm',
  components: { CloseForm, SubmitForm },
  props: {
    gymChain: {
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
          `/gym_chains/${this.gymChain.slug_name}/add_${imageType}`,
          { gym_chain: { [imageType]: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then((resp) => {
          const gymChain = new GymChain({ attributes: this.gymChain })
          this.$router.push(gymChain.path)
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
