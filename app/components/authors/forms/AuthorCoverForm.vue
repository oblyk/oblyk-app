<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-file-input
      v-model="file"
      variant="outlined"
      truncate-length="15"
      :placeholder="$t('actions.browse')"
    />
    <close-form />
    <submit-form
      :progressable="true"
      :progress-value="uploadPercentage"
      :overlay="submitOverlay"
    />
  </v-form>
</template>
<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'AuthorCoverForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],

  props: {
    author: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      uploadPercentage: 0,
      redirectTo: null,
      file: null
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit () {
      this.submitOverlay = true
      new OblykApi(this.$axios, this.$auth)
        .post(
          `/authors/${this.author.id}/add_cover`,
          { author: { cover: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then(() => {
          this.$router.push(this.redirectTo)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'author')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
