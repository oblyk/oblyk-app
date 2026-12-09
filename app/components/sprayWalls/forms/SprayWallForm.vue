<template>
  <v-sheet rounded class="px-2 pt-3 pb-1">
    <v-form
      enctype="multipart/form-data"
      @submit.prevent="submit()"
    >
      <v-text-field
        v-model="data.name"
        label="Nom (facultatif)"
        variant="outlined"
      />
      <v-file-input
        v-if="!isEditingForm()"
        v-model="file"
        variant="outlined"
        truncate-length="15"
        label="Photo du Spray Wall"
        class="required-field"
        :placeholder="$t('actions.browse')"
      />

      <gym-sector-select-input
        v-model="data.gym_sector_id"
        :gym="gym"
      />

      <submit-form
        :overlay="submitOverlay"
        :progressable="true"
        :progress-value="uploadPercentage"
      />
    </v-form>
  </v-sheet>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymSectorSelectInput from '~/components/forms/GymSectorSelectInput.vue'

export default {
  name: 'SprayWallForm',
  components: { GymSectorSelectInput, SubmitForm },
  mixins: [FormHelpers],

  props: {
    gym: {
      type: Object,
      default: null
    },
    sprayWall: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      file: null,
      uploadPercentage: 0,
      data: {
        id: this.sprayWall?.id,
        name: this.sprayWall?.name || this.defaultName(),
        gym_sector_id: this.sprayWall?.gym_sector_id
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true

      if (this.isEditingForm()) {
        new OblykApi(this.$axios, this.$auth)
          .put(
            `/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}`,
            { spray_wall: this.data }
          )
          .then(() => {
            this.$router.push(this.sprayWall.admin_app_path)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'sprayWall')
          }).then(() => {
            this.submitOverlay = false
          })
      } else {
        new OblykApi(this.$axios, this.$auth)
          .post(
            `/gyms/${this.$route.params.gymId}/spray_walls`,
            { spray_wall: { picture: this.file, name: this.data.name, gym_sector_id: this.data.gym_sector_id } },
            {
              multipart: true,
              onUploadProgress: (progressEvent) => {
                this.uploadPercentage = parseInt(Math.round((progressEvent.loaded / progressEvent.total) * 100))
              }
            }
          )
          .then((resp) => {
            this.$router.push(resp.data.admin_app_path)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'sprayWall')
          }).then(() => {
            this.submitOverlay = false
          })
      }
    },

    defaultName () {
      const date = new Date()
      return `${this.$t('common.indexMonthsName')[date.getMonth()]} ${date.getFullYear()}`
    }
  }
}
</script>
