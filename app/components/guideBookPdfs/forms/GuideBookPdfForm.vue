<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.name"
      variant="outlined"
      required
      :label="$t('models.guideBookPdf.name')"
    />

    <v-text-field
      v-model="data.author"
      variant="outlined"
      :label="$t('models.guideBookPdf.author')"
    />

    <v-text-field
      v-model="data.publication_year"
      variant="outlined"
      type="number"
      :label="$t('models.guideBookPdf.publication_year')"
    />

    <v-textarea
      v-model="data.description"
      variant="outlined"
      :label="$t('models.guideBookPdf.description')"
    />

    <v-file-input
      v-if="!isEditingForm()"
      v-model="file"
      variant="outlined"
      truncate-length="15"
      accept="application/pdf"
      :placeholder="$t('actions.browse')"
    />

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :progressable="!isEditingForm()"
      :progress-value="uploadPercentage"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GuideBookPdfForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    guideBookPdf: {
      type: Object,
      default: null
    },
    cragId: {
      type: [String, Number],
      default: null
    }
  },

  data () {
    return {
      redirectTo: null,
      file: null,
      uploadPercentage: 0,
      data: {
        id: this.guideBookPdf?.id,
        crag_id: this.guideBookPdf?.crag?.id || this.cragId,
        name: this.guideBookPdf?.name || null,
        publication_year: this.guideBookPdf?.publication_year || null,
        author: this.guideBookPdf?.author || null,
        description: this.guideBookPdf?.description || null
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

      if (this.isEditingForm()) {
        new OblykApi(this.$axios, this.$auth)
          .put(`/public/guide_book_pdfs/${this.data.id}`, { guide_book_pdf: this.data })
          .then(() => {
            this.$router.push(this.redirectTo)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'guideBookPdf')
          })
          .then(() => {
            this.submitOverlay = false
          })
      } else {
        new OblykApi(this.$axios, this.$auth)
          .post(
            '/public/guide_book_pdfs',
            {
              guide_book_pdf: {
                description: this.data.description ?? '',
                name: this.data.name ?? '',
                author: this.data.author ?? '',
                publication_year: this.data.publication_year ?? '',
                crag_id: this.data.crag_id,
                pdf_file: this.file
              }
            },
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
            this.$bus.emit('alertFromApiError', err, 'guideBookPdf')
          })
          .then(() => {
            this.submitOverlay = false
          })
      }
    }
  }
}
</script>
