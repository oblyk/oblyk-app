<template>
  <div>
    <page-header
      :title="$t('components.user.partnerSearch')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <partner-form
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
import PartnerForm from '~/components/users/forms/PartnerForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, PartnerForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.partner.title')
    }
  }
}
</script>
