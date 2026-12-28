<template>
  <div>
    <page-header
      :title="$t('components.user.otherSetting')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <v-expansion-panels v-if="currentUser" flat gap="8">
        <!-- Export ascents and projects -->
        <v-expansion-panel>
          <v-expansion-panel-title class="font-weight-medium">
            {{ $t('components.user.exportAscentsOrProject') }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <export-ascents-or-projects-form />
          </v-expansion-panel-text>
        </v-expansion-panel>

        <!-- Delete account -->
        <v-expansion-panel>
          <v-expansion-panel-title class="font-weight-medium">
            {{ $t('components.user.deleteMyAccount') }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <delete-user-form :user="currentUser" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <v-skeleton-loader
        v-else
        type="article"
      />
    </v-container>
  </div>
</template>

<script>
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import DeleteUserForm from '~/components/users/forms/DeleteUserForm'
import ExportAscentsOrProjectsForm from '~/components/users/forms/ExportAscentsOrProjectsForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, ExportAscentsOrProjectsForm, DeleteUserForm },
  mixins: [CurrentUserConcern],

  head () {
    return {
      title: this.$t('meta.home.settings.others.title')
    }
  }
}
</script>
