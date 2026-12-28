<template>
  <div>
    <page-header
      :title="$t('actions.createGroup')"
      :back-to="gym ? `${gym.app_paths.admin}/tree-structures` : null"
    />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-space-group-form
            :gym="gym"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymSpaceGroupForm from '~/components/gymSpaceGroups/forms/GymSpaceGroupForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymSpaceGroupForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.spaceGroups.new.title')
    }
  }
}
</script>
