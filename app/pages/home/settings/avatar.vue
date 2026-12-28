<template>
  <div>
    <page-header
      :title="$t('actions.myAvatar')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <user-image-form
        v-if="currentUser"
        :user="currentUser"
        upload-type="avatar"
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
import UserImageForm from '~/components/users/forms/UserImageForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, UserImageForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.avatar.title')
    }
  }
}
</script>
