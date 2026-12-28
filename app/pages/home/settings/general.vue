<template>
  <div>
    <page-header
      :title="$t('components.user.globalInformation')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <user-form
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
import UserForm from '~/components/users/forms/UserForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, UserForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.general.title')
    }
  }
}
</script>
