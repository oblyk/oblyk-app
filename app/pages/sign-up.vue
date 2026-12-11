<template>
  <div>
    <page-header
      :title="$t('actions.signUp')"
      back-to="/"
    />
    <v-container class="common-page-container">
      <v-row class="justify-center">
        <v-col class="global-form-width align-self-center">
          <sign-up-form
            v-if="!$auth.loggedIn"
            :redirect-to="redirectTo"
            :pre-filled-email="preFilledEmail"
          />

          <client-only>
            <div v-if="$auth.loggedIn">
              <v-alert
                variant="outlined"
                type="info"
              >
                {{ $t('components.session.alreadyConnected') }}
              </v-alert>
            </div>
          </client-only>
        </v-col>
      </v-row>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import SignUpForm from '@/components/sessions/SignUpForm'
import AppFooter from '@/components/layouts/AppFooter'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, AppFooter, SignUpForm },

  data () {
    return {
      redirectTo: null,
      preFilledEmail: null
    }
  },

  head () {
    return {
      title: this.$t('meta.signUp.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.signUp.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.signUp.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.signUp.description') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/sign-in` }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
    this.preFilledEmail = urlParams.get('email')
  }
}
</script>
