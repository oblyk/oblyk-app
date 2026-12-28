<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.name"
      variant="outlined"
      :label="$t('models.gymOpener.name')"
      class="required-field"
      required
    />

    <v-text-field
      v-model="data.first_name"
      variant="outlined"
      :label="$t('models.gymOpener.first_name')"
    />

    <v-text-field
      v-model="data.last_name"
      variant="outlined"
      :label="$t('models.gymOpener.last_name')"
    />

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-btn-color="indoor"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { mdiAlert } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubmitForm from '@/components/forms/SubmitForm'

export default {
  name: 'GymOpenerForm',
  components: {
    SubmitForm
  },
  mixins: [FormHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    gymOpener: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiAlert
    }
  },

  data () {
    return {
      data: {
        id: this.gymOpener?.id,
        name: this.gymOpener?.name,
        last_name: this.gymOpener?.last_name,
        first_name: this.gymOpener?.first_name,
        email: this.gymOpener?.email,
        gym_id: this.gym.id
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/gyms/${this.data.gym_id}/gym_openers/${this.data.id}`, {
          gym_opener: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post(`/gyms/${this.data.gym_id}/gym_openers`, {
          gym_opener: this.data
        })

      promise
        .then((resp) => {
          if (this.callback) {
            this.callback(resp.data)
          } else {
            this.$backStack.leaveForm(`${this.gym.app_path}/admins/openers`)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'GymOpener')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
