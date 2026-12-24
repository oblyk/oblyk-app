<template>
  <v-form @submit.prevent="signUp">
    <v-stepper
      v-model="step"
      hide-actions
      elevation="0"
    >
      <v-stepper-header
        class="elevation-0 border-bottom mb-1 sign-up-step-header"
      >
        <v-stepper-item
          :complete="step > 1"
          :value="1"
          color="community"
        >
          <template #title>
            {{ $t('components.session.me') }}
          </template>
        </v-stepper-item>

        <v-divider />

        <v-stepper-item
          :complete="step > 2"
          :value="2"
          color="community"
        >
          <template #title>
            {{ $t('components.session.privacy') }}
          </template>
        </v-stepper-item>

        <v-divider />

        <v-stepper-item
          color="community"
          :value="3"
        >
          <template #title>
            {{ $t('components.session.guideBook') }}
          </template>
        </v-stepper-item>
      </v-stepper-header>

      <v-stepper-window>
        <!-- User information -->
        <v-stepper-window-item :value="1">
          <v-text-field
            v-model="data.oblyk_full_name"
            variant="outlined"
            required
            hide-details
            tabindex="-1"
            autocomplete="off"
            :label="$t('models.oblyk_full_name')"
            class="mb-2 full-name-field-form"
          />

          <!-- Language -->
          <v-select
            v-model="data.language"
            :items="locales"
            item-value="value"
            item-title="text"
            :label="$t('models.user.language')"
            variant="outlined"
            class="mt-1"
            @update:model-value="changeLanguage()"
          />

          <!-- Email -->
          <v-text-field
            v-model="data.email"
            variant="outlined"
            :label="$t('models.user.email')"
            type="email"
            required
            class="required-field"
          />

          <!-- Password -->
          <v-text-field
            v-model="data.password"
            variant="outlined"
            :label="$t('models.user.password')"
            :type="showPassword ? 'text' : 'password'"
            required
            class="required-field mb-6"
            :hint="$t('models.password.rules')"
            persistent-hint
            :append-inner-icon="showPassword ? mdiEyeOff : mdiEye"
            @click:append-inner="showPassword = !showPassword"
          />

          <!-- Password confirmation -->
          <v-text-field
            v-model="data.password_confirmation"
            variant="outlined"
            :label="$t('models.user.confirm_password')"
            :type="showPasswordConfirmation ? 'text' : 'password'"
            required
            class="required-field"
            :append-inner-icon="showPasswordConfirmation ? mdiEyeOff : mdiEye"
            @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
          />

          <!-- Name & Last name -->
          <v-row>
            <v-col>
              <v-text-field
                v-model="data.first_name"
                variant="outlined"
                :label="$t('models.user.first_name')"
                class="required-field"
                required
              />
            </v-col>
            <v-col>
              <v-text-field
                v-model="data.last_name"
                variant="outlined"
                :label="$t('models.user.last_name')"
              />
            </v-col>
          </v-row>

          <!-- Newsletter subscribe -->
          <v-checkbox
            v-model="data.newsletter_subscribe"
            class="mt-0"
            color="community"
            hide-details
            :label="$t('components.session.newsletterSubscribe')"
          >
            <template #description>
              {{ $t('components.session.newsletterFrequency') }}
            </template>
          </v-checkbox>

          <!-- Term of use -->
          <v-checkbox
            v-model="termsOfUse"
            color="community"
            class="required-field"
            hide-details
            :label="$t('components.session.termsOfUse')"
          >
            <template #description>
              <nuxt-link to="/fr/conditions-d-utilisation" target="_blank">
                {{ $t('components.session.termsOfUseTitle') }}
              </nuxt-link>
            </template>
          </v-checkbox>

          <required-explained class="mt-4" />

          <v-card>
            <v-card-actions>
              <v-btn
                variant="outlined"
                :to="signInRoute"
                class="float-right mt-1"
              >
                {{ $t('actions.signIn') }}
              </v-btn>
              <v-spacer />
              <v-btn
                variant="flat"
                color="community"
                :disabled="!stepInfoValid"
                @click="step = 2"
              >
                {{ $t('actions.continue') }}
                <v-icon end>
                  {{ mdiArrowRight }}
                </v-icon>
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-stepper-window-item>

        <!-- Privacy -->
        <v-stepper-window-item :value="2">
          <p class="font-weight-bold mb-4">
            {{ $t('components.session.publicOrPrivate') }}
          </p>
          <v-checkbox
            v-model="data.public_profile"
            color="community"
            :label="$t('models.user.public_profile')"
          >
            <template #description>
              <span v-if="data.public_profile" v-html="$t('components.user.public_explain.profile')" />
              <span v-if="!data.public_profile" v-html="$t('components.user.private_explain.profile')" />
            </template>
          </v-checkbox>

          <v-checkbox
            v-model="data.public_outdoor_ascents"
            color="community"
            :label="$t('models.user.public_outdoor_ascents')"
          >
            <template #description>
              <span v-if="data.public_outdoor_ascents" v-html="$t('components.user.public_explain.outdoor_ascents')" />
              <span v-if="!data.public_outdoor_ascents" v-html="$t('components.user.private_explain.outdoor_ascents')" />
            </template>
          </v-checkbox>

          <v-checkbox
            v-model="data.public_indoor_ascents"
            color="community"
            :label="$t('models.user.public_indoor_ascents')"
          >
            <template #description>
              <span v-if="data.public_indoor_ascents" v-html="$t('components.user.public_explain.indoor_ascents')" />
              <span v-if="!data.public_indoor_ascents" v-html="$t('components.user.private_explain.indoor_ascents')" />
            </template>
          </v-checkbox>
          <div class="d-flex align-center">
            <v-btn
              icon
              variant="text"
              @click="step = 1"
            >
              <v-icon>
                {{ mdiArrowLeft }}
              </v-icon>
            </v-btn>
            <v-spacer />
            <v-btn
              variant="flat"
              color="community"
              @click="step = 3"
            >
              {{ $t('actions.continue') }}
              <v-icon end>
                {{ mdiArrowRight }}
              </v-icon>
            </v-btn>
          </div>
        </v-stepper-window-item>

        <!-- Guide book -->
        <v-stepper-window-item :value="3">
          <p class="mb-4" v-html="$t('components.session.buyGuide.part1')" />
          <p class="mb-4" v-html="$t('components.session.buyGuide.part2')" />
          <p class="mb-4" v-html="$t('components.session.buyGuide.part3')" />
          <ol class="mb-3 pl-6">
            <li v-html="$t('components.session.buyGuide.reason1')" />
            <li v-html="$t('components.session.buyGuide.reason2')" />
            <li v-html="$t('components.session.buyGuide.reason3')" />
          </ol>
          <p class="mb-4" v-html="$t('components.session.buyGuide.part4')" />
          <p class="mb-4" v-html="$t('components.session.buyGuide.part5')" />
          <div class="d-flex align-center">
            <v-btn
              icon
              variant="text"
              @click="step = 2"
            >
              <v-icon>
                {{ mdiArrowLeft }}
              </v-icon>
            </v-btn>
            <v-spacer />
            <v-btn
              variant="flat"
              color="community"
              :loading="loading"
              @click="signUp()"
            >
              {{ $t('actions.createMyAccount') }}
            </v-btn>
          </div>
        </v-stepper-window-item>
      </v-stepper-window>
    </v-stepper>
  </v-form>
</template>

<script>
import { mdiEyeOff, mdiEye, mdiArrowRight, mdiArrowLeft } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { sessionPageRoute } from '~/services/session/session'
import RequiredExplained from '~/components/forms/RequiredExplained'

export default {
  name: 'SignUpForm',
  components: { RequiredExplained },
  mixins: [FormHelpers],
  props: {
    redirectTo: {
      type: String,
      default: null
    },
    preFilledEmail: {
      type: String,
      default: null
    }
  },

  setup () {
    return {
      mdiEyeOff,
      mdiEye,
      mdiArrowRight,
      mdiArrowLeft
    }
  },

  data () {
    return {
      step: 1,
      termsOfUse: false,
      showPassword: false,
      showPasswordConfirmation: false,
      loading: false,
      data: {
        email: null,
        password: null,
        password_confirmation: null,
        last_name: null,
        first_name: null,
        remember_me: null,
        language: this.$vuetify.locale.current,
        newsletter_subscribe: false,
        oblyk_full_name: null,
        public_profile: true,
        public_outdoor_ascents: true,
        public_indoor_ascents: true
      },
      locales: [
        { text: 'Français', value: 'fr' },
        { text: 'English', value: 'en' }
      ]
    }
  },

  computed: {
    signInRoute () {
      return sessionPageRoute('/sign-in', this.redirectTo)
    },

    stepInfoValid () {
      return this.termsOfUse === true &&
        this.data.email !== null &&
        this.data.password !== null &&
        this.data.password_confirmation !== null &&
        this.data.first_name !== null
    }
  },

  watch: {
    preFilledEmail () {
      this.data.email = this.preFilledEmail
    },

    step () {
      const element = document.querySelector('.sign-up-step-header')
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  },

  methods: {
    changeLanguage () {
      this.$vuetify.locale.current = this.language
      this.$i18n.setLocaleCookie(this.language)
      this.$i18n.setLocale(this.language)
    },

    signUp () {
      if (!this.termsOfUse) {
        this.$bus.emit('alertSimpleError', this.$t('components.session.youMustBeAgree'))
        this.step = 1
        return
      }

      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .post('/sessions/sign_up', this.data)
        .then(() => {
          this.$auth
            .loginWith('local', {
              data: {
                password: this.data.password,
                email: this.data.email
              }
            })
            .then(() => {
              if (this.redirectTo) {
                this.$router.replace(this.redirectTo)
              } else {
                this.$router.push('/home')
              }

              // Connect to Notification Channel
              this.$cable.subscribe({ channel: 'NotificationChannel' })
              this.$cable.subscribe({ channel: 'FetchUserChannel' })
            })
            .catch(() => {
              this.loading = false
            })
        })
        .catch((err) => {
          this.step = 1
          this.loading = false
          this.$bus.emit('alertFromApiError', err, 'user')
        })
    }
  }
}
</script>

<style lang="scss">
/* Keeps the step header below the sticky app bar and page header when scrolled into view */
.sign-up-step-header {
  scroll-margin-top: 140px;
}
@media only screen and (max-width: 839px) {
  .sign-up-step-header {
    scroll-margin-top: 74px;
  }
}
</style>
