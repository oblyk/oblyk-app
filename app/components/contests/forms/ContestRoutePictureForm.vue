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
      :overlay="overlay"
      :progressable="true"
      :progress-value="uploadPercentage"
      :go-back-btn="false"
    />
  </v-form>
</template>

<script>
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ContestRoutePictureForm',
  components: { CloseForm, SubmitForm },
  props: {
    contest: {
      type: Object,
      default: null
    },
    contestRoute: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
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
      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.contest.gym.id}/contests/${this.contest.id}/contest_routes/${this.contestRoute.id}/add_picture`,
          { contest_route: { picture: this.file } },
          {
            multipart: true,
            onUploadProgress: (progressEvent) => {
              this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
            }
          }
        )
        .then(() => {
          if (this.callback) {
            this.callback()
          } else {
            this.$router.push(this.contest.app_admin_path)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gym')
        }).then(() => {
          this.overlay = false
        })
    }
  }
}
</script>
