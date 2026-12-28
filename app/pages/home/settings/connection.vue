<template>
  <div>
    <page-header
      :title="$t('components.user.changePassword')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <connection-form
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
import ConnectionForm from '~/components/users/forms/ConnectionForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, ConnectionForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.connection.title')
    }
  }
}
</script>
