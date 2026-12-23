<template>
  <v-container v-if="contest">
    <v-breadcrumbs :items="breadcrumbs" />
    <contest-form
      :gym="contest.gym"
      :contest="contest"
      submit-methode="put"
    />
  </v-container>
</template>

<script>
import { GymFetchConcern } from '~/concerns/GymFetchConcern'
import ContestForm from '~/components/contests/forms/ContestForm'
import { ContestConcern, useContestConcern } from '~/concerns/ContestConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestForm },
  mixins: [GymFetchConcern, ContestConcern],

  setup () {
    return useContestConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.contests.contest.edit.title')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.contest?.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.contest?.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.contests'),
          to: `${this.contest?.gym?.app_paths?.admin}/contests`,
          exact: true
        },
        {
          title: this.$t('actions.edit'),
          to: `${this.contest?.app_admin_path}/edit`,
          exact: true
        }
      ]
    }
  }
}
</script>
