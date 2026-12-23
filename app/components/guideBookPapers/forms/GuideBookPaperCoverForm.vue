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
  name: 'GuideBookPaperCoverForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],

  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      file: null,
      uploadPercentage: 0
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      new OblykApi(this.$axios, this.$auth)
        .post(
          `/public/guide_book_papers/${this.guideBookPaper.id}/add_cover`,
          { guide_book_paper: { cover: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then(() => {
          this.$router.push(this.guideBookPaper.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'guide_book_paper')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
