<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.ffme_licence_number"
      label="Votre numéro de licence FFME"
      type="number"
      hide-details
      variant="outlined"
    />
    <div class="text-right mt-2">
      <v-btn
        variant="outlined"
        href="https://www.myffme.fr/licences-hors-club"
        target="_blank"
      >
        Je n'ai pas de licence ?
      </v-btn>
      <v-btn
        elevation="0"
        type="submit"
        color="primary"
        :loading="submitForm"
        :disabled="data.ffme_licence_number === null"
      >
        {{ $t('actions.associate') }}
      </v-btn>
    </div>
  </v-form>
</template>

<script>
import { FormHelpers } from '~/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'UserApplicationMyCompetForm',
  mixins: [FormHelpers],
  props: {
    userApplication: {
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
      submitForm: false,

      data: {
        id: this.userApplication?.id,
        ffme_licence_number: this.userApplication?.ffme_licence_number
      }
    }
  },

  methods: {
    submit () {
      this.submitForm = true
      const promise = new OblykApi(this.$axios, this.$auth).post('/current_users/user_application_my_compets', { application: this.data })
      promise
        .then((resp) => {
          if (this.callback) {
            this.callback(resp.data)
          } else {
            this.$backStack.leaveForm('/home/settings/applications')
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'UserApplication')
        })
        .then(() => {
          this.submitForm = false
        })
    }
  }
}
</script>
