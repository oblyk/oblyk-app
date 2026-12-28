<template>
  <div>
    <page-header
      :title="$t('components.user.privacyParameters')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <user-privacy-form
        v-if="currentUser"
        :user="currentUser"
        submit-methode="put"
      />
      <v-skeleton-loader
        v-else
        type="article"
      />
    </v-container>
  </div>
</template>

<script>
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import UserPrivacyForm from '~/components/users/forms/PrivacyForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, UserPrivacyForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.privacy.title')
    }
  }
}
</script>
