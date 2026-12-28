<template>
  <v-form
    @submit.prevent="newPassword()"
  >
    <v-text-field
      v-model="oblyk_full_name"
      variant="outlined"
      required
      hide-details
      tabindex="-1"
      autocomplete="off"
      model-value=""
      :label="$t('models.oblyk_full_name')"
      class="mb-2 full-name-field-form"
    />

    <v-text-field
      v-model="password"
      variant="outlined"
      :label="$t('models.user.password')"
      :type="showPassword ? 'text' : 'password'"
      required
      :append-inner-icon="showPassword ? mdiEyeOff : mdiEye"
      class="required-field"
      :hint="$t('models.password.rules')"
      persistent-hint
      @click:append-inner="showPassword = !showPassword"
    />

    <v-text-field
      v-model="passwordConfirmation"
      variant="outlined"
      :label="$t('models.user.confirm_password')"
      :type="showPasswordConfirmation ? 'text' : 'password'"
      required
      :append-inner-icon="showPasswordConfirmation ? mdiEyeOff : mdiEye"
      class="required-field"
      @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
    />

    <required-explained class="mt-4" />

    <submit-form
      submit-local-key="actions.changeMyPassword"
      :overlay="overlay"
    />
  </v-form>
</template>

<script>
import { mdiEyeOff, mdiEye } from '@mdi/js'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import RequiredExplained from '~/components/forms/RequiredExplained'
import { mapStores } from 'pinia'
import { useLikesStore } from '~/stores/likes'

export default {
  name: 'NewPasswordForm',
  components: { RequiredExplained, SubmitForm },

  setup () {
    return {
      mdiEyeOff,
      mdiEye
    }
  },

  data () {
    return {
      overlay: false,
      rememberMe: true,
      password: null,
      oblyk_full_name: null,
      passwordConfirmation: null,
      showPassword: false,
      showPasswordConfirmation: false,
      token: null
    }
  },

  computed: {
    ...mapStores(useLikesStore)
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.token = urlParams.get('token')
  },

  methods: {
    newPassword () {
      this.overlay = true
      new OblykApi(this.$axios, this.$auth)
        .put(
          '/sessions/new_password',
          {
            token: this.token,
            password: this.password,
            password_confirmation: this.passwordConfirmation,
            oblyk_full_name: this.oblyk_full_name
          }
        ).then((resp) => {
          this.$auth
            .loginWith('local', {
              data: {
                email: resp.data.email,
                password: this.password
              }
            }).then(() => {
              // get likes
              new OblykApi(this.$axios, this.$auth)
                .get('/current_users/likes')
                .then((resp) => {
                  this.likesStore.storeLikes(resp.data)
                })

              this.$backStack.leaveForm('/')
            }).finally(() => {
              this.overlay = false
            })
        }).catch(() => {
          this.$bus.emit('alertSimpleError', this.$t('components.session.newPasswordError'))
          this.overlay = false
        })
    }
  }
}
</script>
