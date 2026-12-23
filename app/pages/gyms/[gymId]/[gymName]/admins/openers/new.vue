<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
    <gym-opener-form
      :gym="gym"
      submit-methode="post"
    />
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymOpenerForm from '~/components/gyms/forms/GymOpenerForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymOpenerForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.openers.new.title')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.openers'),
          to: `${this.gym?.app_paths?.admin}/openers`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          to: `${this.gym?.app_paths?.admin}/openers/new`,
          exact: true
        }
      ]
    }
  }
}
</script>
