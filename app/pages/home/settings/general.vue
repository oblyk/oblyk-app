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

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, UserForm },
  mixins: [CurrentUserConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier mon profil'
      },
      en: {
        metaTitle: 'Edit my profile'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
