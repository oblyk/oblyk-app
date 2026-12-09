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

export default {
  components: { PageHeader, AppFooter, SignInForm },

  data () {
    return {
      redirectTo: null,
      alert: true
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Me connecter',
        metaDescription: 'Me connecter à mon compte Oblyk et retrouver toutes les infos de la grimpes autour de chez moi'
      },
      en: {
        metaTitle: 'Connect me',
        metaDescription: 'Connect me to my Oblyk account and find all informations about the climbing around me'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:url', property: 'og:url', content: `${AppEnv.appUrl}/sign-in` }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')

    const alertParams = urlParams.get('alert')
    this.alert = !(alertParams === 'false')

    if (this.$auth.loggedIn && this.redirectTo && this.redirectTo !== '') {
      this.$router.push(this.redirectTo)
    }
  }
}
</script>
