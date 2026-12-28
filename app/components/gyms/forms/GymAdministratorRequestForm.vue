<template>
  <div>
    <div v-if="submitted">
      <v-alert
        type="success"
        class="mt-7"
      >
        <div v-html="$t('components.gymAdministrationRequest.requestIsSent')" />
      </v-alert>
      <p class="text-center my-4">
        <v-btn
          variant="outlined"
          @click="$backStack.leaveForm(gym.app_path)"
        >
          <v-icon start>
            {{ mdiArrowLeft }}
          </v-icon>
          {{ $t('actions.backToName', { name: gym.name }) }}
        </v-btn>
      </p>
    </div>

    <v-form
      v-if="!submitted && $auth.loggedIn"
      class="mt-7"
      @submit.prevent="submit()"
    >
      <v-text-field
        v-model="data.first_name"
        variant="outlined"
        :label="$t('models.gymAdministratorRequest.first_name')"
        required
      />

      <v-text-field
        v-model="data.last_name"
        variant="outlined"
        :label="$t('models.gymAdministratorRequest.last_name')"
        required
      />

      <v-text-field
        v-model="data.email"
        variant="outlined"
        type="email"
        :label="$t('models.gymAdministratorRequest.email')"
        required
      />

      <v-textarea
        v-model="data.justification"
        variant="outlined"
        :label="$t('models.gymAdministratorRequest.justification')"
      />

      <div class="text-right">
        <v-btn
          variant="tonal"
          color="indoor"
          :loading="loading"
          @click="submit"
        >
          {{ $t('actions.submit') }}
        </v-btn>
      </div>
    </v-form>
  </div>
</template>
<script>
import { mdiArrowLeft } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymAdministratorRequestForm',
  mixins: [FormHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiArrowLeft
    }
  },

  data () {
    return {
      submitted: false,
      loading: false,
      data: {
        last_name: this.$auth.loggedIn ? this.$auth.user.last_name : null,
        first_name: this.$auth.loggedIn ? this.$auth.user.first_name : null,
        justification: null,
        email: this.$auth.loggedIn ? this.$auth.user.email : null,
        gym_id: this.gym.id
      }
    }
  },

  methods: {
    submit () {
      this.loading = true

      new OblykApi(this.$axios, this.$auth)
        .post(`/gyms/${this.data.gym_id}/gym_administration_requests`, {
          gym_administration_request: this.data
        })
        .then(() => {
          this.submitted = true
          if (this.callback) {
            this.callback()
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymAdministratorRequest')
        }).then(() => {
          this.loading = false
        })
    }
  }
}
</script>
