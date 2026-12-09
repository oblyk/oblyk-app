<template>
  <v-form @submit.prevent="submit()">
    <v-expansion-panels
      v-model="panelIndex"
      class="mb-4"
    >
      <v-expansion-panel
        v-if="!isEditingForm() || video.video_service !== 'oblyk_video'"
      >
        <v-expansion-panel-title class="font-weight-bold">
          <div>
            <v-icon start>
              {{ mdiWeb }}
            </v-icon>
            {{ $t('components.video.addFromWeb') }}
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-text-field
            v-model="data.url"
            variant="outlined"
            required
            hide-details
            :label="$t('models.video.url')"
          />

          <p class="mt-3 mb-4">
            {{ $t('models.video.explainUrl') }} :
            <a target="_blank" class="font-weight-bold" href="https://www.youtube.com/">Youtube</a>,
            <a target="_blank" class="font-weight-bold" href="https://www.dailymotion.com/">Dailymotion</a>,
            <a target="_blank" class="font-weight-bold" href="https://vimeo.com">Vimeo</a>,
            <a target="_blank" class="font-weight-bold" href="https://www.instagram.com/">Instagram</a>
            ou <a target="_blank" class="font-weight-bold" href="https://www.tiktok.com">Tiktok</a>.
          </p>
        </v-expansion-panel-text>
      </v-expansion-panel>
      <v-expansion-panel
        v-if="!isEditingForm() && enableOblykVideo"
      >
        <v-expansion-panel-title class="font-weight-bold">
          <div>
            <v-icon start>
              {{ mdiUpload }}
            </v-icon>
            <span v-html="$vuetify.display.mobile ? $t('components.video.addFromMobile') : $t('components.video.addFromComputer')" />
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-file-input
            v-model="file"
            variant="outlined"
            hide-details
            accept="video/*"
            truncate-length="15"
            :placeholder="$t('actions.browse')"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-textarea
      v-if="showDescription"
      v-model="data.description"
      variant="outlined"
      required
      :label="$t('models.video.description')"
    />

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :submit-local-key="isEditingForm() ? 'actions.edit' : 'actions.add'"
      :go-back-btn="false"
      :progressable="true"
      :progress-value="uploadPercentage"
    />
  </v-form>
</template>

<script>
import { mdiWeb, mdiUpload } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'

export default {
  name: 'VideoForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    video: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    },
    enableOblykVideo: {
      type: Boolean,
      default: false
    },
    showDescription: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiWeb,
      mdiUpload
    }
  },

  data () {
    return {
      redirectTo: null,
      uploadPercentage: 0,
      file: null,
      panelIndex: 0,
      data: {
        id: this.video?.id,
        url: this.video?.url,
        description: this.video?.description,
        viewable_type: this.video?.viewable_type || this.$route.params.viewableType,
        viewable_id: this.video?.viewable_id || this.$route.params.viewableId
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
          .put(`/videos/${this.data.id}`, { video: this.data })
          .then(() => {
            this.$router.push(this.redirectTo)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'video')
          }).then(() => {
            this.submitOverlay = false
          })
      } else {
        const video = {
          viewable_id: this.data.viewable_id,
          viewable_type: this.data.viewable_type,
          description: this.data.description || ''
        }
        if (this.data.url) {
          video.url = this.data.url
        } else {
          video.video_file = this.file
        }

        new OblykApi(this.$axios, this.$auth)
          .post(
            '/videos',
            { video },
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
              this.$router.push(this.redirectTo)
            }
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'video')
          }).then(() => {
            this.submitOverlay = false
          })
      }
    }
  }
}
</script>
