<template>
  <v-form
    enctype="multipart/form-data"
    @submit.prevent="submit()"
  >
    <div
      class="thumbnail-crop-area mb-5"
      style="height: 650px; max-height: calc(100vh - 285px);"
    >
      <vue-cropper
        ref="cropper"
        :img="gymRoute.gym_route_cover.original_file_path"
        :output-size="1"
        output-type="jpeg"
        :auto-crop="true"
        :auto-crop-width="gymRoute.thumbnail_position ? gymRoute.thumbnail_position.thb_w : 150"
        :auto-crop-height="gymRoute.thumbnail_position ? gymRoute.thumbnail_position.thb_h : 150"
        :center-box="true"
        :fixed="true"
        :fixed-number="[1, 1]"
      />
    </div>
    <submit-form
      :go-back-btn="goBackBtn"
      :overlay="submitOverlay"
      :progressable="true"
      :progress-value="uploadPercentage"
    />
  </v-form>
</template>

<script>
import { VueCropper } from 'vue-cropper'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import GymRoute from '@/models/GymRoute'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymRouteThumbnailForm',
  components: { SubmitForm, VueCropper },
  mixins: [FormHelpers],
  props: {
    gymRoute: {
      type: Object,
      required: true
    },
    goBackBtn: {
      type: Boolean,
      default: true
    },
    callback: {
      type: Function,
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
      const imgPosition = this.$refs.cropper.getImgAxis()
      const thbPosition = this.$refs.cropper.getCropAxis()
      const cropData = {
        img_w: imgPosition.x2 - imgPosition.x1,
        img_h: imgPosition.y2 - imgPosition.y1,
        thb_h: this.$refs.cropper.cropH,
        thb_w: this.$refs.cropper.cropW,
        thb_x: thbPosition.x1 - imgPosition.x1,
        thb_y: thbPosition.y1 - imgPosition.y1
      }

      this.$refs.cropper.getCropBlob((data) => {
        new OblykApi(this.$axios, this.$auth)
          .post(
            `/gyms/${this.gymRoute.gym.id}/gym_routes/${this.gymRoute.id}/add_thumbnail`,
            { gym_route: { thumbnail: data, thumbnail_position: JSON.stringify(cropData) } },
            {
              multipart: true,
              onUploadProgress: (progressEvent) => {
                this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
              }
            }
          )
          .then((resp) => {
            const gymRoute = new GymRoute({ attributes: resp.data })
            this.$localforage.gymRoutes.removeItem(this.gymRoute.id)
            if (this.callback) {
              this.callback(gymRoute)
            } else {
              setTimeout(() => {
                this.$router.push(
                  {
                    path: gymRoute.gymSpacePath,
                    query: {
                      route: gymRoute.id
                    }
                  }
                )
              }, 500)
            }
          })
          .catch((err) => {
            this.$root.$emit('alertFromApiError', err, 'gymRoute')
          }).then(() => {
            this.submitOverlay = false
          })
      })
    }
  }
}
</script>
