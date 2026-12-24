<template>
  <div>
    <page-header
      :title="$t('actions.signIn')"
      back-to="/"
    />
    <v-container class="common-page-container">
      <v-row class="justify-center">
        <v-col class="global-form-width align-self-center">
          <div v-if="!$auth.loggedIn">
            <v-alert
              v-if="redirectTo !== null && alert"
              variant="outlined"
              type="warning"
            >
              {{ $t('components.session.connectAlert') }}
            </v-alert>

            <sign-in-form :redirect-to="redirectTo" />
          </div>

          <client-only>
            <div v-if="$auth.loggedIn" class="mb-4">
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
import SignInForm from '@/components/sessions/SignInForm'
import AppFooter from '@/components/layouts/AppFooter'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'
import { internalPath } from '~/services/session/session'

export default {
  components: { PageHeader, AppFooter, SignInForm },

  data () {
    return {
      redirectTo: null,
      alert: true
    }
  },

  head () {
    return {
      title: this.$t('meta.signIn.title'),
      meta: [
        { name: 'description', content: this.$t('meta.signIn.description') },
        { property: 'og:title', content: this.$t('meta.signIn.title') },
        { property: 'og:description', content: this.$t('meta.signIn.description') },
        { property: 'og:url', content: `${AppEnv.appUrl}/sign-in` }
      ]
    }
  },

  async mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = internalPath(urlParams.get('redirect_to'))

    const alertParams = urlParams.get('alert')
    this.alert = !(alertParams === 'false')

    await this.$auth.restoreSession()
    if (this.$auth.loggedIn && this.redirectTo) {
      // Going back must not reopen this page, which would redirect again
      this.$router.replace(this.redirectTo)
    }
  }
}
</script>
