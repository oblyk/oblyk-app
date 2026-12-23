<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-file-upload
      v-if="!isEditingForm()"
      v-model="file"
      inset-file-list
      filter-by-type="image/*"
      :title="$t('actions.dragAndDropPicture')"
      :placeholder="$t('actions.browse')"
    />

    <markdown-input
      v-model="data.description"
      :label="$t('models.photo.description')"
    />

    <v-text-field
      v-model="data.source"
      variant="outlined"
      :label="$t('models.photo.source')"
    />

    <p class="mb-0 mt-1 font-weight-medium">
      {{ $t('models.photo.licence') }}
    </p>
    <v-checkbox
      v-model="data.copyright_by"
      hide-details
      color="outdoor"
      :label="$t('models.photo.copyright_by')"
    />

    <v-checkbox
      v-model="data.copyright_nc"
      hide-details
      color="outdoor"
      :label="$t('models.photo.copyright_nc')"
    />

    <v-checkbox
      v-model="data.copyright_nd"
      hide-details
      color="outdoor"
      :label="$t('models.photo.copyright_nd')"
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
import MarkdownInput from '@/components/forms/MarkdownInput'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'PhotoForm',
  components: { MarkdownInput, CloseForm, SubmitForm },
  mixins: [FormHelpers],

  props: {
    photo: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      file: null,
      redirectTo: '/',
      uploadPercentage: 0,
      data: {
        id: this.photo?.id,
        description: this.photo?.description,
        source: this.photo?.source,
        copyright_by: this.photo?.copyright_by === undefined ? true : this.photo?.copyright_by,
        copyright_nc: this.photo?.copyright_nc === undefined ? true : this.photo?.copyright_nc,
        copyright_nd: this.photo?.copyright_nd === undefined ? true : this.photo?.copyright_nd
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
          .put(`/photos/${this.data.id}`, { photo: this.data })
          .then(() => {
            this.$router.push(this.redirectTo)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'photo')
          }).then(() => {
            this.submitOverlay = false
          })
      } else {
        new OblykApi(this.$axios, this.$auth)
          .post(
            '/photos',
            {
              photo: {
                illustrable_id: this.$route.params.illustrableId,
                illustrable_type: this.$route.params.illustrableType,
                description: this.data.description || '',
                source: this.data.source || '',
                copyright_by: this.data.copyright_by,
                copyright_nc: this.data.copyright_nc,
                copyright_nd: this.data.copyright_nd,
                picture: this.file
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
            this.$bus.emit('alertFromApiError', err, 'photo')
          }).then(() => {
            this.submitOverlay = false
          })
      }
    }
  }
}
</script>
