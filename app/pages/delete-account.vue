<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="mt-5 mb-10 text-center">
        {{ $t('components.deleteAccount.title') }}
      </h1>
      <v-row>
        <v-col cols="12" md="6" class="order-md-last">
          <p class="mb-4" v-html="$t('components.deleteAccount.paragraph1')" />
          <p class="mb-4" v-html="$t('components.deleteAccount.paragraph2')" />
          <client-only>
            <div v-if="$auth.loggedIn">
              <p class="mb-4" v-html="$t('components.deleteAccount.unlock')" />
              <v-text-field
                v-model="unlockWord"
                variant="outlined"
                :label="$t('components.deleteAccount.label')"
              />
              <div class="text-center">
                <v-btn
                  class="text-white"
                  color="red"
                  elevation="0"
                  :disabled="unlockWord === null || unlockWord.toLowerCase() !== $t('actions.delete').toLowerCase()"
                  :loading="deletingAccount"
                  @click="deleteMyAccount()"
                >
                  {{ $t('components.deleteAccount.title') }}
                </v-btn>
              </div>

              <p class="mt-5 mb-2">
                <strong>(1)</strong> {{ $t('components.deleteAccount.tips') }}
              </p>
              <p class="mb-4">
                <v-btn
                  variant="outlined"
                  size="small"
                  to="/home/settings/others"
                >
                  {{ $t('components.user.exportAscents') }}
                </v-btn>
              </p>
            </div>
            <div v-else>
              {{ $t('components.deleteAccount.connectToDelete') }}
              <div class="text-center">
                <v-btn
                  :to="`/sign-in?redirect_to=${$route.fullPath}`"
                  color="primary"
                  variant="outlined"
                >
                  {{ $t('actions.signIn') }}
                </v-btn>
              </div>
            </div>
          </client-only>
        </v-col>
        <v-col cols="12" md="6">
          <v-img
            width="526"
            height="223"
            src="/svg/delete-account.svg"
          />
        </v-col>
      </v-row>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import AppFooter from '@/components/layouts/AppFooter'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { AppFooter },

  data () {
    return {
      unlockWord: null,
      deletingAccount: false
    }
  },

  head () {
    return {
      title: this.$t('meta.deleteAccount.title'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('meta.deleteAccount.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.deleteAccount.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.deleteAccount.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  methods: {
    deleteMyAccount () {
      this.deletingAccount = true
      new OblykApi(this.$axios, this.$auth)
        .delete('/current_users')
        .then(() => {
          this.$auth.logout('local').then(() => {
            this.$router.push('/success-account-deleting')
          })
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
        })
        .then(() => {
          this.deletingAccount = false
        })
    }
  }
}
</script>
