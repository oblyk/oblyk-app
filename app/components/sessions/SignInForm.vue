<template>
  <v-form @submit.prevent="userLogin">
    <v-text-field
      v-model="oblyk_full_name"
      variant="outlined"
      required
      hide-details
      tabindex="-1"
      autocomplete="off"
      :label="$t('models.oblyk_full_name')"
      class="mb-2 full-name-field-form"
    />

    <v-text-field
      v-model="email"
      variant="outlined"
      :label="$t('models.user.email')"
      type="email"
      required
      class="required-field"
    />

    <v-text-field
      v-model="password"
      variant="outlined"
      :label="$t('models.user.password')"
      :type="showPassword ? 'text' : 'password'"
      required
      class="required-field"
      hide-details
      :append-inner-icon="showPassword ? mdiEyeOff : mdiEye"
      @click:append-inner="showPassword = !showPassword"
    />

    <required-explained class="mt-4" />

    <submit-form
      submit-local-key="actions.signIn"
      :overlay="overlay"
      :go-back-btn="false"
    >
      <v-btn
        variant="text"
        size="small"
        :to="signUpRoute"
        color="primary"
        class="mt-1 float-right"
      >
        {{ $t('actions.signUp') }}
      </v-btn>
    </submit-form>
    <p class="text-right mt-2 mb-4">
      <nuxt-link to="/reset-password">
        {{ $t('components.session.forgottenPassword') }}
      </nuxt-link>
    </p>
  </v-form>
</template>

<script>
import { mdiEyeOff, mdiEye } from '@mdi/js'
import SubmitForm from '@/components/forms/SubmitForm'
import RequiredExplained from '~/components/forms/RequiredExplained'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { sessionPageRoute } from '~/services/session/session'
import { mapStores } from 'pinia'
import { useLikesStore } from '~/stores/likes'
import { useNotificationStore } from '~/stores/notification'

export default {
  name: 'SignInForm',
  components: { RequiredExplained, SubmitForm },
  props: {
    redirectTo: {
      type: String,
      default: null
    },
    callback: {
      type: Function,
      default: null
    },
    suggestEmail: {
      type: String,
      default: null
    },
    suggestPassword: {
      type: String,
      default: null
    },
    goBackBtn: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiEyeOff,
      mdiEye
    }
  },

  data () {
    return {
      overlay: false,
      oblyk_full_name: null,
      email: this.suggestEmail,
      password: this.suggestPassword,
      showPassword: false,
      rememberMe: true
    }
  },

  computed: {
    signUpRoute () {
      return sessionPageRoute('/sign-up', this.redirectTo)
    },

    ...mapStores(useLikesStore, useNotificationStore)
  },

  methods: {
    async userLogin () {
      this.overlay = true
      try {
        await this.$auth.loginWith('local', {
          data: {
            email: this.email,
            password: this.password,
            oblyk_full_name: this.oblyk_full_name
          }
        })

        // Connect to notification channel
        this.$cable.subscribe({ channel: 'NotificationChannel' })
        this.$cable.subscribe({ channel: 'FetchUserChannel' })

        // Get unread notification
        await new OblykApi(this.$axios, this.$auth)
          .get('/notifications/unread_count')
          .then((resp) => {
            this.notificationStore.changeNotificationStatus(resp.data > 0)
          })

        // Get likes
        await new OblykApi(this.$axios, this.$auth)
          .get('/current_users/likes')
          .then((resp) => {
            this.likesStore.storeLikes(resp.data)
          })

        if (this.callback) {
          this.callback(true)
        } else if (this.redirectTo) {
          await this.$router.replace(this.redirectTo)
        } else {
          await this.$router.push('/home')
        }
      } catch (err) {
        this.$bus.emit('alertFromApiError', err, 'user')
      }
      this.overlay = false
    }
  }
}
</script>
