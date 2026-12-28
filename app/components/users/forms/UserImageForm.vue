<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <v-file-upload
      v-model="file"
      inset-file-list
      filter-by-type="image/*"
      :title="$t('actions.dragAndDropPicture')"
      :placeholder="$t('actions.browse')"
    />

    <submit-form
      :overlay="submitOverlay"
      :progressable="true"
      :go-back-btn="false"
      :progress-value="uploadPercentage"
      submit-local-key="actions.upload"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'UserImageForm',
  components: { SubmitForm },
  mixins: [FormHelpers],
  props: {
    user: {
      type: Object,
      default: null
    },
    uploadType: {
      type: String,
      default: null
    }
  },

  data () {
    return {
      uploadPercentage: 0,
      file: null
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const imageType = this.uploadType === 'avatar' ? 'avatar' : 'banner'

      new OblykApi(this.$axios, this.$auth)
        .post(
          `/current_users/${imageType}`,
          { user: { [imageType]: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then(() => {
          this.$auth
            .fetchUser()
            .then(() => {
              this.$backStack.leaveForm('/')
            })
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
