<template>
  <div>
    <v-form @submit.prevent="submit()">
      <v-text-field
        v-model="data.email"
        variant="outlined"
        required
        :label="$t('models.user.email')"
      />
      <v-text-field
        v-model="data.password"
        variant="outlined"
        :label="$t('models.user.password')"
        :type="showPassword ? 'text' : 'password'"
        required
        :append-inner-icon="showPassword ? mdiEyeOff : mdiEye"
        class="required-field mb-4"
        :hint="$t('models.password.rules')"
        persistent-hint
        @click:append-inner="showPassword = !showPassword"
      />
      <v-text-field
        v-model="data.password_confirmation"
        variant="outlined"
        :label="$t('models.user.confirm_password')"
        :type="showPasswordConfirmation ? 'text' : 'password'"
        required
        :append-inner-icon="showPasswordConfirmation ? mdiEyeOff : mdiEye"
        class="required-field"
        @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
      />
      <submit-form
        :overlay="submitOverlay"
        :go-back-btn="false"
        submit-local-key="actions.change"
      />
    </v-form>
  </div>
</template>

<script>
import { mdiEye, mdiEyeOff } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ConnectionForm',
  components: { SubmitForm },
  mixins: [FormHelpers],
  props: {
    user: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiEye,
      mdiEyeOff
    }
  },

  data () {
    return {
      showPassword: false,
      showPasswordConfirmation: false,
      data: {
        email: (this.user || {}).email,
        password: null,
        password_confirmation: null
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true

      new OblykApi(this.$axios, this.$auth)
        .put('/current_users/update_password', {
          user: this.data
        })
        .then(() => {
          this.$auth.fetchUser().then(() => {
            this.$backStack.leaveForm('/')
          })
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'password')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
