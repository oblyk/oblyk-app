<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: gymSpaceGroup?.name || '…' })"
      :back-to="gym ? `${gym.app_paths.admin}/tree-structures` : null"
    />
    <spinner v-if="!gym || loadingGymSpaceGroup" />

    <v-container v-if="gym && !loadingGymSpaceGroup">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-space-group-form
            :gym="gym"
            :gym-space-group="gymSpaceGroup"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymSpaceGroupConcern } from '~/concerns/GymSpaceGroupConcern'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import GymSpaceGroupForm from '~/components/gymSpaceGroups/forms/GymSpaceGroupForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymSpaceGroupForm, Spinner },
  mixins: [GymSpaceGroupConcern, GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.spaceGroups.gymSpaceGroup.edit.title', { name: this.gymSpaceGroup?.name })
    }
  }
}
</script>
